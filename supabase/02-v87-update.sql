-- =====================================================================
--  Indian Elite  ·  02-v87-update.sql
--  What this adds (all safe to re-run, nothing is deleted):
--   A. Security: form spam can no longer fake "approved"/"verified"/slot, and status/room
--      look-ups are rate-limited so a stranger cannot guess registration IDs.
--   B. Desk: one-tap Approve / Verify / Waitlist / Reject done on the server (reg_desk_act, reg_desk_bulk).
--   C. Signups: newsletter / WhatsApp-channel subscribers (no duplicates).
--   D. Media: a public storage bucket "media" for gallery photos and sponsor logos (owner uploads only).
--   E. Backup: daily snapshot of the whole site (site_backups) + one-click restore of site content.
--  Run:  Supabase > SQL Editor > New query > paste ALL > Run.
--  Needs 01-base.sql to have been run once (older projects already have it).
-- =====================================================================

-- owner (kept in sync with 01-base.sql)
create table if not exists public.site_owners (email text primary key);
insert into public.site_owners (email) values ('babitabansal386@gmail.com') on conflict do nothing;

-- ---------------------------------------------------------------------
-- A1. Clean every public form submission before it is stored
--     Name starts with "aa_" so it runs BEFORE all the other entry triggers.
-- ---------------------------------------------------------------------
create or replace function public.aa_entries_sanitize() returns trigger
language plpgsql security definer set search_path = public as $$
declare t text;
begin
  if public.is_owner() then return new; end if;          -- the owner (Control Room) may set anything
  if jsonb_typeof(new.payload) is distinct from 'object' then raise exception 'bad_payload'; end if;
  t := coalesce(new.payload->>'type','other');
  if length(t) > 40 then raise exception 'bad_type'; end if;
  -- visitors can never set review fields: they are decided by the owner / the server only
  new.payload := new.payload - array['verified','verifiedAt','verifiedBy','slot','note','reviewed','source','ip','ua','released'];
  if t <> 'tournament_registration' then
    new.payload := jsonb_set(new.payload, '{status}', '"pending"');   -- LFG posts etc. need your approval
  end if;
  return new;
end $$;
drop trigger if exists aa_entries_sanitize on public.entries;
create trigger aa_entries_sanitize before insert on public.entries for each row execute function public.aa_entries_sanitize();

-- Visitors may only INSERT (never read, change or delete): re-assert it.
alter table public.entries enable row level security;
drop policy if exists "anyone can send" on public.entries;
create policy "anyone can send" on public.entries for insert to anon, authenticated
  with check (pg_column_size(payload) < 4000 and jsonb_typeof(payload) = 'object');

-- registration IDs must be unique and well-formed (the page makes them, the server double-checks)
create or replace function public.reg_id_guard() returns trigger
language plpgsql security definer set search_path = public as $$
declare rid text;
begin
  if new.payload->>'type' is distinct from 'tournament_registration' then return new; end if;
  rid := upper(coalesce(new.payload->>'reg_id',''));
  if rid !~ '^IE-REG-[A-Z0-9]{6,10}$' then raise exception 'bad_reg_id'; end if;
  if exists (select 1 from public.entries e where e.payload->>'type'='tournament_registration' and upper(e.payload->>'reg_id')=rid) then
    raise exception 'dup_reg_id';
  end if;
  new.payload := jsonb_set(new.payload, '{reg_id}', to_jsonb(rid));
  return new;
end $$;
drop trigger if exists ab_reg_id_guard on public.entries;
create trigger ab_reg_id_guard before insert on public.entries for each row execute function public.reg_id_guard();

-- ---------------------------------------------------------------------
-- A2. Rate-limit "Check status" and "Room ID" look-ups (8 tries / 10 min per ID+device)
-- ---------------------------------------------------------------------
create table if not exists public.lookup_attempts (
  k text primary key, n int not null default 0, since timestamptz not null default now());
alter table public.lookup_attempts enable row level security;
revoke all on public.lookup_attempts from anon, authenticated;

create or replace function public.lookup_guard(p_id text) returns void
language plpgsql security definer set search_path = public as $$
declare hdr json; v_ip text; v_key text; v_n int;
begin
  begin hdr := nullif(current_setting('request.headers', true),'')::json; exception when others then hdr := null; end;
  v_ip := trim(split_part(coalesce(hdr->>'x-forwarded-for', hdr->>'cf-connecting-ip', hdr->>'x-real-ip','-'), ',', 1));
  v_key := md5(upper(trim(coalesce(p_id,''))) || '|' || v_ip);
  delete from public.lookup_attempts where since < now() - interval '10 minutes';
  insert into public.lookup_attempts as l (k, n) values (v_key, 1)
    on conflict (k) do update set n = l.n + 1 returning l.n into v_n;
  if v_n > 8 then raise exception 'rate_limited'; end if;
end $$;
revoke all on function public.lookup_guard(text) from public, anon, authenticated;

create or replace function public.reg_status(p_id text, p_wa text)
returns json language plpgsql security definer set search_path = public as $$
declare e record;
begin
  perform public.lookup_guard(p_id);
  select * into e from entries
   where payload->>'type'='tournament_registration' and upper(payload->>'reg_id')=upper(trim(p_id))
     and right(regexp_replace(coalesce(payload->>'whatsapp',''),'\D','','g'),4)=right(regexp_replace(coalesce(p_wa,''),'\D','','g'),4)
   limit 1;
  if not found then return json_build_object('found',false); end if;
  return json_build_object('found',true,'team',e.payload->>'team','tournament',e.payload->>'tournament',
    'status',coalesce(e.payload->>'status','pending'),'note',coalesce(e.payload->>'note',''),
    'verified',coalesce(e.payload->>'verified','false')='true',
    'slot',case when (e.payload->>'slot') ~ '^[0-9]+$' then (e.payload->>'slot')::int end);
end $$;
grant execute on function public.reg_status(text,text) to anon, authenticated;

-- reg_rooms writes the attempt counter, so it can no longer be "stable"
create or replace function public.reg_rooms(p_id text, p_wa text) returns json
language plpgsql volatile security definer set search_path = public as $$
declare e record; tn text; tm text; res json; d text;
begin
  d := right(regexp_replace(coalesce(p_wa,''),'\D','','g'),4);
  if length(d) < 4 or length(coalesce(p_id,'')) < 6 then return json_build_object('found',false); end if;
  perform public.lookup_guard(p_id);
  select * into e from public.entries
   where payload->>'type'='tournament_registration' and upper(payload->>'reg_id')=upper(trim(p_id))
     and right(regexp_replace(coalesce(payload->>'whatsapp',''),'\D','','g'),4)=d
   limit 1;
  if not found then return json_build_object('found',false); end if;
  if coalesce(e.payload->>'status','pending') <> 'approved' then
    return json_build_object('found',true,'approved',false,'groups','[]'::json);
  end if;
  tn := e.payload->>'tournament'; tm := lower(trim(e.payload->>'team'));
  select json_build_object('found',true,'approved',true,'verified',coalesce(e.payload->>'verified','false')='true',
         'team',e.payload->>'team','tournament',tn,
         'groups',coalesce(json_agg(g order by g.grp),'[]'::json)) into res
  from (
    select r.grp, max(r.starts_at) as starts_at, bool_or(r.released) as released,
           case when bool_or(r.released)
                then json_agg(json_build_object('match',r.match_no,'map',r.map,'room_id',r.room_id,'room_pw',r.room_pw) order by r.match_no)
                else '[]'::json end as rooms
      from public.tourney_rooms r
     where r.tournament = tn and tm = any(r.teams)
     group by r.grp) g;
  return res;
end $$;
revoke all on function public.reg_rooms(text,text) from public;
grant execute on function public.reg_rooms(text,text) to anon, authenticated;

-- ---------------------------------------------------------------------
-- B. Desk: one call per action. The server picks the slot, so two admins
--    tapping at once can never give two teams the same slot.
--    actions: approve | verify | unverify | waitlist | reject | restore
-- ---------------------------------------------------------------------
create or replace function public.reg_desk_one(p_id uuid, p_action text, p_note text default null) returns jsonb
language plpgsql security definer set search_path = public as $$
declare cur jsonb; tn text; sl int; r jsonb;
begin
  if not public.is_owner() then raise exception 'not_owner' using errcode = '42501'; end if;
  select payload into cur from public.entries where id = p_id and payload->>'type' = 'tournament_registration' for update;
  if cur is null then raise exception 'not_found' using errcode = 'P0002'; end if;
  tn := cur->>'tournament';
  perform pg_advisory_xact_lock(hashtext('slot:' || coalesce(tn,'')));
  if p_action in ('approve','restore') then
    if coalesce(cur->>'status','pending') <> 'approved' or coalesce(cur->>'slot','') !~ '^[0-9]+$' then
      select min(g) into sl from generate_series(1, 2000) g
       where not exists (select 1 from public.entries e where e.id <> p_id
              and e.payload->>'type'='tournament_registration' and e.payload->>'tournament'=tn
              and coalesce(e.payload->>'status','pending')='approved' and e.payload->>'slot'=g::text);
      cur := cur || jsonb_build_object('status','approved','slot',sl);
    end if;
  elsif p_action = 'verify' then
    if coalesce(cur->>'status','pending') <> 'approved' then raise exception 'not_approved'; end if;
    cur := cur || jsonb_build_object('verified',true,'verifiedAt',to_jsonb(now()),'verifiedBy',auth.jwt()->>'email');
  elsif p_action = 'unverify' then
    cur := (cur || jsonb_build_object('verified',false)) - 'verifiedAt' - 'verifiedBy';
  elsif p_action = 'waitlist' then
    cur := (cur || jsonb_build_object('status','waitlist','verified',false)) - 'slot';
  elsif p_action = 'reject' then
    cur := (cur || jsonb_build_object('status','rejected','verified',false)) - 'slot';
  else
    raise exception 'bad_action';
  end if;
  if p_note is not null then cur := cur || jsonb_build_object('note', left(p_note, 300)); end if;
  update public.entries set payload = cur where id = p_id returning payload into r;
  return r;
end $$;

create or replace function public.reg_desk_act(p_id uuid, p_action text, p_note text default null) returns jsonb
language sql security definer set search_path = public as $$ select public.reg_desk_one(p_id, p_action, p_note) $$;

create or replace function public.reg_desk_bulk(p_ids uuid[], p_action text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare i uuid; ok int := 0; skipped int := 0;
begin
  if not public.is_owner() then raise exception 'not_owner' using errcode = '42501'; end if;
  foreach i in array coalesce(p_ids,'{}') loop
    begin perform public.reg_desk_one(i, p_action); ok := ok + 1;
    exception when others then skipped := skipped + 1; end;
  end loop;
  return jsonb_build_object('done', ok, 'skipped', skipped);
end $$;

revoke all on function public.reg_desk_one(uuid,text,text) from public, anon, authenticated;
revoke all on function public.reg_desk_act(uuid,text,text) from public, anon;
revoke all on function public.reg_desk_bulk(uuid[],text) from public, anon;
grant execute on function public.reg_desk_act(uuid,text,text) to authenticated;
grant execute on function public.reg_desk_bulk(uuid[],text) to authenticated;

-- ---------------------------------------------------------------------
-- C. Signups (newsletter / WhatsApp channel): one row per phone/email, silently ignores repeats
-- ---------------------------------------------------------------------
create unique index if not exists entries_subscribe_uniq
  on public.entries ((lower(payload->>'contact')))
  where payload->>'type' = 'subscribe';

create or replace function public.ac_subscribe_check() returns trigger
language plpgsql security definer set search_path = public as $$
declare c text;
begin
  if new.payload->>'type' is distinct from 'subscribe' then return new; end if;
  c := trim(coalesce(new.payload->>'contact',''));
  if length(c) < 5 or length(c) > 80 then raise exception 'bad_contact'; end if;
  new.payload := jsonb_build_object('type','subscribe','contact',c,
      'kind', case when c like '%@%' then 'email' else 'whatsapp' end,
      'status','approved','src', left(coalesce(new.payload->>'src','site'),30));
  return new;
end $$;
drop trigger if exists ac_subscribe_check on public.entries;
create trigger ac_subscribe_check before insert on public.entries for each row execute function public.ac_subscribe_check();

-- ---------------------------------------------------------------------
-- D. Media bucket for gallery photos and sponsor logos
--    Everyone can VIEW; only the owner can upload, replace or delete. Max 4 MB, images only.
-- ---------------------------------------------------------------------
do $$ begin
  insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('media','media', true, 4194304, array['image/jpeg','image/png','image/webp'])
  on conflict (id) do update set public = true, file_size_limit = 4194304,
       allowed_mime_types = array['image/jpeg','image/png','image/webp'];
exception when others then raise notice 'Storage is not available here (%): gallery uploads will use pasted links instead.', sqlerrm;
end $$;

do $$ begin
  drop policy if exists "media public read"  on storage.objects;
  drop policy if exists "media owner insert" on storage.objects;
  drop policy if exists "media owner update" on storage.objects;
  drop policy if exists "media owner delete" on storage.objects;
  create policy "media public read"  on storage.objects for select using (bucket_id = 'media');
  create policy "media owner insert" on storage.objects for insert to authenticated with check (bucket_id = 'media' and public.is_owner());
  create policy "media owner update" on storage.objects for update to authenticated using (bucket_id = 'media' and public.is_owner());
  create policy "media owner delete" on storage.objects for delete to authenticated using (bucket_id = 'media' and public.is_owner());
exception when others then raise notice 'Storage policies skipped (%).', sqlerrm;
end $$;

-- ---------------------------------------------------------------------
-- E. Backups: a full snapshot (site content, registrations, applications, signups, points table,
--    room rows, vote totals). Daily at 03:00 IST (21:30 UTC) when pg_cron is on; also one tap in Elite HQ.
--    The last 30 are kept. Download a copy now and then (Elite HQ > Backup) so a copy lives outside Supabase too.
-- ---------------------------------------------------------------------
create table if not exists public.site_backups (
  id bigserial primary key, taken_at timestamptz not null default now(),
  note text not null default 'auto', size_kb int, data jsonb not null);
alter table public.site_backups enable row level security;
drop policy if exists "owner reads backups" on public.site_backups;
drop policy if exists "owner deletes backups" on public.site_backups;
create policy "owner reads backups"   on public.site_backups for select to authenticated using (public.is_owner());
create policy "owner deletes backups" on public.site_backups for delete to authenticated using (public.is_owner());
revoke all on public.site_backups from anon;
grant select, delete on public.site_backups to authenticated;

create or replace function public.take_backup(p_note text default 'auto') returns bigint
language plpgsql security definer set search_path = public as $$
declare d jsonb; nid bigint;
begin
  -- allowed: the owner from Elite HQ, or the database's own scheduler (no web login at all)
  if auth.jwt() is not null and not public.is_owner() then raise exception 'not_owner' using errcode = '42501'; end if;
  d := jsonb_build_object(
    'version', 87, 'taken_at', now(),
    'site_data', coalesce((select jsonb_agg(to_jsonb(s)) from public.site_data s), '[]'::jsonb),
    'entries',   coalesce((select jsonb_agg(to_jsonb(e)) from public.entries e), '[]'::jsonb),
    'standings', coalesce((select jsonb_agg(to_jsonb(x)) from public.standings x), '[]'::jsonb),
    'rooms',     coalesce((select jsonb_agg(to_jsonb(r)) from public.tourney_rooms r), '[]'::jsonb),
    'votes',     coalesce((select jsonb_agg(jsonb_build_object('poll',poll,'choice',choice,'n',n)) from
                   (select poll, choice, count(*) n from public.votes group by poll, choice) v), '[]'::jsonb));
  insert into public.site_backups (note, size_kb, data) values (left(coalesce(p_note,'auto'),60), (pg_column_size(d)/1024)::int, d)
    returning id into nid;
  delete from public.site_backups where id not in (select id from public.site_backups order by taken_at desc limit 30);
  return nid;
end $$;
revoke all on function public.take_backup(text) from public, anon;
grant execute on function public.take_backup(text) to authenticated;

-- Put the website content (tournaments, banner, squads, merch...) back exactly as it was in a backup.
-- Registrations are never overwritten by this; they stay as they are right now.
create or replace function public.restore_site_data(p_backup bigint) returns int
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if not public.is_owner() then raise exception 'not_owner' using errcode = '42501'; end if;
  perform public.take_backup('before restore #' || p_backup);
  insert into public.site_data (key, value, updated_at)
    select x->>'key', x->>'value', now() from public.site_backups b, jsonb_array_elements(b.data->'site_data') x where b.id = p_backup
  on conflict (key) do update set value = excluded.value, updated_at = now();
  get diagnostics n = row_count;
  return n;
end $$;
revoke all on function public.restore_site_data(bigint) from public, anon;
grant execute on function public.restore_site_data(bigint) to authenticated;

-- nightly schedule (works only if the pg_cron extension is enabled: Database > Extensions > pg_cron)
do $$ begin
  create extension if not exists pg_cron;
  perform cron.schedule('ie-backup', '30 21 * * *', $c$select public.take_backup('nightly')$c$);
  perform cron.schedule('ie-purge',  '30 20 * * *', $c$select public.purge_old_analytics(120)$c$);
  raise notice 'Nightly backup is scheduled.';
exception when others then
  raise notice 'pg_cron is not enabled yet, so nothing runs by itself. Enable it (Database > Extensions) and run this file again. You can still press "Back up now" in Elite HQ.';
end $$;

select public.is_owner() as "you_are_owner_if_true_when_signed_in_in_elite_hq", (select count(*) from public.site_owners) as owners;
notify pgrst, 'reload schema';
