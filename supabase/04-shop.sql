-- =====================================================================
--  Indian Elite · 04-shop.sql   Jersey shop (orders, UPI payment proof, tracking)
--  Supabase > SQL Editor > New query > paste ALL > Run.   Safe to run again, never deletes data.
--  (Already included in 00-ALL-IN-ONE.sql. Run this file alone only if your database is older.)
--
--  How it is protected:
--   * Visitors can NOT read or write the orders table directly. They only use the functions below.
--   * Prices are re-calculated here from the catalogue (site_data key ie_shop), never trusted from the browser.
--   * Only owners (site_owners) can read, edit and delete orders, from Control Room > Jersey shop.
-- =====================================================================

create table if not exists public.shop_orders (
  id          uuid primary key default gen_random_uuid(),
  code        text unique not null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  name        text not null,
  phone       text not null,
  email       text not null default '',
  address     text not null,
  city        text not null,
  state       text not null,
  pincode     text not null,
  items       jsonb not null,
  subtotal    int  not null,
  shipping    int  not null default 0,
  total       int  not null,
  status      text not null default 'pending'
              check (status in ('pending','paid_submitted','confirmed','shipped','delivered','cancelled','refunded')),
  utr         text not null default '',
  courier     text not null default '',
  tracking    text not null default '',
  buyer_note  text not null default '',
  owner_note  text not null default ''
);
create index if not exists shop_orders_created on public.shop_orders (created_at desc);
create index if not exists shop_orders_phone   on public.shop_orders (phone);
create index if not exists shop_orders_utr     on public.shop_orders (utr) where utr <> '';

alter table public.shop_orders enable row level security;
revoke all on public.shop_orders from anon;
drop policy if exists "owner all shop_orders" on public.shop_orders;
create policy "owner all shop_orders" on public.shop_orders for all to authenticated
  using (public.is_owner()) with check (public.is_owner());

create or replace function public.shop_touch() returns trigger language plpgsql as $$
begin new.updated_at := now(); return new; end $$;
drop trigger if exists shop_orders_touch on public.shop_orders;
create trigger shop_orders_touch before update on public.shop_orders for each row execute function public.shop_touch();

-- The catalogue lives in site_data (key ie_shop) so the owner edits it in Control Room.
-- If it was never saved, these two official jerseys are sold at Rs 600 (same as the website kit section).
create or replace function public.shop_catalog() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare v text; j jsonb;
begin
  select value into v from public.site_data where key = 'ie_shop';
  begin j := v::jsonb; exception when others then j := null; end;
  if j is null or jsonb_typeof(j) <> 'object' or jsonb_typeof(j->'items') is distinct from 'array' then
    j := jsonb_build_object('open', true, 'print_price', 0, 'ship', jsonb_build_object('flat', 0, 'free_over', 0),
      'items', jsonb_build_array(
        jsonb_build_object('id','jersey-white','name','First Jersey (White)','price',600,'active',true,'custom',true,'limited',true,'pieces',100,'sizes',jsonb_build_array('S','M','L','XL','XXL')),
        jsonb_build_object('id','jersey-black','name','Second Jersey (Black)','price',600,'active',true,'custom',true,'limited',true,'pieces',100,'sizes',jsonb_build_array('S','M','L','XL','XXL'))));
  end if;
  return j;
end $$;

create or replace function public.shop_digits(p text) returns text language sql immutable as $$
  select right(regexp_replace(coalesce(p, ''), '\D', '', 'g'), 10) $$;

-- v98: limited edition jerseys. A jersey with "pieces" > 0 in the catalogue can only be sold until its pieces run out.
-- Counted: paid / confirmed / shipped / delivered orders, plus unpaid orders placed in the last 24 hours (they hold the piece). Cancelled and refunded orders free it.
create or replace function public.shop_used(p_id text) returns int
language sql stable security definer set search_path = public as $$
  select coalesce(sum((i->>'qty')::int), 0)::int
  from public.shop_orders o, jsonb_array_elements(o.items) i
  where i->>'id' = p_id
    and (o.status in ('paid_submitted','confirmed','shipped','delivered')
         or (o.status = 'pending' and o.created_at > now() - interval '24 hours')) $$;

create or replace function public.shop_stock() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare cat jsonb := public.shop_catalog(); x jsonb; r jsonb := '{}'::jsonb; pc int;
begin
  for x in select * from jsonb_array_elements(cat->'items') loop
    pc := coalesce((x->>'pieces')::int, 0);
    if pc > 0 then r := r || jsonb_build_object(x->>'id', greatest(0, pc - public.shop_used(x->>'id'))); end if;
  end loop;
  return r;
end $$;
grant execute on function public.shop_stock() to anon, authenticated;

create or replace function public.shop_place_order(p jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  cat jsonb := public.shop_catalog();
  nm text := btrim(coalesce(p->>'name', ''));
  ph text := public.shop_digits(p->>'phone');
  em text := btrim(coalesce(p->>'email', ''));
  ad text := btrim(coalesce(p->>'address', ''));
  ci text := btrim(coalesce(p->>'city', ''));
  stt text := btrim(coalesce(p->>'state', ''));
  pin text := btrim(coalesce(p->>'pincode', ''));
  bn text := left(btrim(coalesce(p->>'note', '')), 300);
  l jsonb; prod jsonb; lines jsonb := '[]'::jsonb;
  qty int; unit int; sub int := 0; ship int := 0; total int;
  pn text; pnum text; sz text; flat int; freeo int; pp int;
  v_code text; tries int := 0; pcs int; used int; inord int;
begin
  perform pg_advisory_xact_lock(hashtext('shop_stock'));
  if coalesce((cat->>'open')::boolean, true) = false then raise exception 'shop_closed'; end if;
  if char_length(nm) < 2 or char_length(nm) > 60 then raise exception 'bad_name'; end if;
  if ph !~ '^[6-9][0-9]{9}$' then raise exception 'bad_phone'; end if;
  if em <> '' and (char_length(em) > 120 or em !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$') then raise exception 'bad_email'; end if;
  if char_length(ad) < 8 or char_length(ad) > 200 then raise exception 'bad_address'; end if;
  if char_length(ci) < 2 or char_length(ci) > 60 or char_length(stt) < 2 or char_length(stt) > 40 then raise exception 'bad_address'; end if;
  if pin !~ '^[1-9][0-9]{5}$' then raise exception 'bad_pin'; end if;
  if jsonb_typeof(p->'items') is distinct from 'array' or jsonb_array_length(p->'items') < 1 or jsonb_array_length(p->'items') > 10 then raise exception 'bad_items'; end if;
  if (select count(*) from public.shop_orders where phone = ph and created_at > now() - interval '1 hour') >= 5 then raise exception 'too_many'; end if;

  pp := coalesce((cat->>'print_price')::int, 0);
  for l in select * from jsonb_array_elements(p->'items') loop
    select x into prod from jsonb_array_elements(cat->'items') x
      where x->>'id' = l->>'id' and coalesce((x->>'active')::boolean, true) limit 1;
    if prod is null then raise exception 'bad_items'; end if;
    qty := coalesce((l->>'qty')::int, 0);
    if qty < 1 or qty > 10 then raise exception 'bad_items'; end if;
    pcs := coalesce((prod->>'pieces')::int, 0);
    if pcs > 0 then
      select coalesce(sum((x->>'qty')::int), 0) into inord from jsonb_array_elements(lines) x where x->>'id' = prod->>'id';
      used := public.shop_used(prod->>'id');
      if used + inord + qty > pcs then raise exception 'no_stock'; end if;
    end if;
    sz := btrim(coalesce(l->>'size', ''));
    if jsonb_typeof(prod->'sizes') = 'array' and jsonb_array_length(prod->'sizes') > 0 then
      if not (prod->'sizes') ? sz then raise exception 'bad_size'; end if;
      if jsonb_typeof(prod->'soldout') = 'array' and (prod->'soldout') ? sz then raise exception 'sold_out'; end if;
    else sz := ''; end if;
    pn := upper(left(btrim(coalesce(l->>'pname', '')), 12));
    pnum := left(btrim(coalesce(l->>'pnum', '')), 2);
    if pn <> '' and pn !~ '^[A-Z0-9 .]+$' then raise exception 'bad_print'; end if;
    if pnum <> '' and pnum !~ '^[0-9]{1,2}$' then raise exception 'bad_print'; end if;
    if (pn <> '' or pnum <> '') and coalesce((prod->>'custom')::boolean, false) = false then pn := ''; pnum := ''; end if;
    unit := (prod->>'price')::int + case when pn <> '' or pnum <> '' then pp else 0 end;
    sub := sub + unit * qty;
    lines := lines || jsonb_build_array(jsonb_build_object('id', prod->>'id', 'name', prod->>'name', 'size', sz, 'qty', qty, 'unit', unit, 'pname', pn, 'pnum', pnum));
  end loop;

  flat := coalesce((cat->'ship'->>'flat')::int, 0); freeo := coalesce((cat->'ship'->>'free_over')::int, 0);
  ship := 0; -- jersey delivery is always free
  total := sub + ship;

  loop
    v_code := 'IE-' || upper(substr(md5(random()::text || clock_timestamp()::text), 1, 6));
    exit when not exists (select 1 from public.shop_orders so where so.code = v_code);
    tries := tries + 1; if tries > 8 then raise exception 'try_again'; end if;
  end loop;
  insert into public.shop_orders (code, name, phone, email, address, city, state, pincode, items, subtotal, shipping, total, buyer_note)
  values (v_code, nm, ph, em, ad, ci, stt, pin, lines, sub, ship, total, bn);
  return jsonb_build_object('code', v_code, 'subtotal', sub, 'shipping', ship, 'total', total, 'status', 'pending');
end $$;

create or replace function public.shop_pay(p_code text, p_phone text, p_utr text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare o public.shop_orders; u text := upper(regexp_replace(coalesce(p_utr, ''), '[^A-Za-z0-9]', '', 'g'));
begin
  select * into o from public.shop_orders where code = upper(btrim(coalesce(p_code, ''))) and phone = public.shop_digits(p_phone);
  if o.id is null then raise exception 'not_found'; end if;
  if char_length(u) < 8 or char_length(u) > 22 then raise exception 'bad_utr'; end if;
  if o.status not in ('pending', 'paid_submitted') then raise exception 'locked'; end if;
  if exists (select 1 from public.shop_orders x where x.utr = u and x.id <> o.id and x.status in ('paid_submitted','confirmed','shipped','delivered'))
     or exists (select 1 from public.entries e where upper(e.payload->>'pay_utr') = u) then raise exception 'utr_used'; end if;
  update public.shop_orders set utr = u, status = 'paid_submitted' where id = o.id;
  return jsonb_build_object('code', o.code, 'status', 'paid_submitted');
end $$;

create or replace function public.shop_track(p_code text, p_phone text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare o public.shop_orders;
begin
  select * into o from public.shop_orders where code = upper(btrim(coalesce(p_code, ''))) and phone = public.shop_digits(p_phone);
  if o.id is null then raise exception 'not_found'; end if;
  return jsonb_build_object('code', o.code, 'status', o.status, 'created_at', o.created_at, 'updated_at', o.updated_at,
    'items', o.items, 'subtotal', o.subtotal, 'shipping', o.shipping, 'total', o.total, 'courier', o.courier, 'tracking', o.tracking,
    'has_utr', o.utr <> '', 'name', split_part(o.name, ' ', 1));
end $$;

create or replace function public.shop_cancel(p_code text, p_phone text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare o public.shop_orders;
begin
  select * into o from public.shop_orders where code = upper(btrim(coalesce(p_code, ''))) and phone = public.shop_digits(p_phone);
  if o.id is null then raise exception 'not_found'; end if;
  if o.status <> 'pending' then raise exception 'locked'; end if;
  update public.shop_orders set status = 'cancelled' where id = o.id;
  return jsonb_build_object('code', o.code, 'status', 'cancelled');
end $$;

grant execute on function public.shop_catalog()                    to anon, authenticated;
grant execute on function public.shop_place_order(jsonb)           to anon, authenticated;
grant execute on function public.shop_pay(text, text, text)        to anon, authenticated;
grant execute on function public.shop_track(text, text)            to anon, authenticated;
grant execute on function public.shop_cancel(text, text)           to anon, authenticated;


-- v93: jersey delivery free, price Rs 600, owner UPI ID. Runs ONCE (marker row ie_mig_v93), so re-running this file never resets prices you changed later.
do $$
declare v text; j jsonb;
begin
  if exists (select 1 from public.site_data where key = 'ie_mig_v93') then return; end if;
  select value into v from public.site_data where key = 'ie_shop';
  begin j := v::jsonb; exception when others then j := null; end;
  if j is not null and jsonb_typeof(j) = 'object' then
    j := jsonb_set(j, '{ship}', '{"flat":0,"free_over":0}'::jsonb, true);
    if coalesce(j->>'upi','') = '' then j := jsonb_set(j, '{upi}', to_jsonb('7827488064-u0ff@axl'::text), true); end if;
    if jsonb_typeof(j->'items') = 'array' then
      j := jsonb_set(j, '{items}', (select coalesce(jsonb_agg(jsonb_set(e, '{price}', '600'::jsonb)), '[]'::jsonb) from jsonb_array_elements(j->'items') e), true);
    end if;
    update public.site_data set value = j::text where key = 'ie_shop';
  end if;
  insert into public.site_data (key, value) values ('ie_mig_v93', 'done') on conflict (key) do nothing;
end $$;

-- v98: mark the two existing jerseys as limited edition (100 pieces each). Runs ONCE (marker ie_mig_v98). Change the numbers any time in Control Room > Jersey shop.
do $$
declare v text; j jsonb;
begin
  if exists (select 1 from public.site_data where key = 'ie_mig_v98') then return; end if;
  select value into v from public.site_data where key = 'ie_shop';
  begin j := v::jsonb; exception when others then j := null; end;
  if j is not null and jsonb_typeof(j) = 'object' and jsonb_typeof(j->'items') = 'array' then
    j := jsonb_set(j, '{items}', (select coalesce(jsonb_agg(
           case when e ? 'pieces' then e else e || '{"limited":true,"pieces":100}'::jsonb end), '[]'::jsonb) from jsonb_array_elements(j->'items') e), true);
    update public.site_data set value = j::text where key = 'ie_shop';
  end if;
  insert into public.site_data (key, value) values ('ie_mig_v98', 'done') on conflict (key) do nothing;
end $$;

