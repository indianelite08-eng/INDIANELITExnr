-- =====================================================================
-- Indian Elite v88 — UPI entry-fee payment reference check
-- Run AFTER 01-base.sql and 02-v87-update.sql. Safe to re-run.
--   * a registration may carry pay_utr (the UPI reference the player paid with) and pay_amt
--   * pay_utr must look like a real UPI reference (10-22 letters/digits) and can only be used ONCE
--   * the same reference can never be used by two different teams (stops one payment covering many teams)
-- =====================================================================

create or replace function public.ad_utr_check() returns trigger
language plpgsql security definer set search_path = public as $$
declare u text; a numeric;
begin
  if new.payload->>'type' is distinct from 'tournament_registration' then return new; end if;
  if public.is_owner() then return new; end if;
  u := upper(regexp_replace(coalesce(new.payload->>'pay_utr',''), '\s', '', 'g'));
  if u = '' then
    new.payload := new.payload - 'pay_utr' - 'pay_amt';
    return new;
  end if;
  if u !~ '^[A-Z0-9]{10,22}$' then raise exception 'bad_utr'; end if;
  if exists (select 1 from public.entries e
              where e.payload->>'type' = 'tournament_registration'
                and upper(e.payload->>'pay_utr') = u) then
    raise exception 'utr_taken';
  end if;
  begin a := (new.payload->>'pay_amt')::numeric; exception when others then a := null; end;
  new.payload := (new.payload - 'pay_utr' - 'pay_amt')
                 || jsonb_build_object('pay_utr', u)
                 || case when a is not null and a >= 0 and a < 100000 then jsonb_build_object('pay_amt', a) else '{}'::jsonb end;
  return new;
end $$;

drop trigger if exists ad_utr_check on public.entries;
create trigger ad_utr_check before insert on public.entries for each row execute function public.ad_utr_check();

create index if not exists entries_utr_idx on public.entries ((upper(payload->>'pay_utr')))
  where payload->>'type' = 'tournament_registration' and payload ? 'pay_utr';

-- public: is this payment reference already used? (lets the form warn before submitting; returns only true/false)
create or replace function public.utr_used(p_utr text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.entries e
                  where e.payload->>'type' = 'tournament_registration'
                    and upper(e.payload->>'pay_utr') = upper(regexp_replace(coalesce(p_utr,''), '\s', '', 'g')));
$$;
grant execute on function public.utr_used(text) to anon, authenticated;
