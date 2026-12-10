-- =====================================================================
--  Indian Elite · ALL-IN-ONE for a BRAND-NEW Supabase project
--  Owner email: indianelite08@gmail.com
--  Paste this whole file in Supabase > SQL Editor > New query > Run.
--  (It is 01-base + 02-v87-update + 03-v88-update joined. Safe to re-run.)
-- =====================================================================


-- ############ 01-base.sql ############
-- =====================================================================
--  Indian Elite  ·  01-base.sql   (the database, consolidated in v87)
--  Replaces setup.sql, RUN-THIS-ONE.sql, rooms.sql, community.sql, features.sql,
--  security.sql and repair.sql from older versions: every function now appears ONCE.
--  Owner login email is already set to indianelite08@gmail.com.
--  Supabase > SQL Editor > New query > paste ALL > Run. Safe to run again, never deletes data.
--  New project?  Run this file, then 02-v87-update.sql.
--  Existing project?  You only need 02-v87-update.sql (this file is safe to re-run too).
-- =====================================================================

-- =====================================================================
--  Indian Elite · complete database setup
--  Supabase dashboard -> SQL Editor -> New query -> paste ALL of this -> Run.
--  Safe to run again at any time (it never deletes your data).
-- =====================================================================

-- 1) WHO IS THE OWNER ---------------------------------------------------
--    Put your own login email below (the one you use in the Control Room).
--    You can add more than one owner later with another insert.
create table if not exists public.site_owners (email text primary key);
insert into public.site_owners (email) values ('indianelite08@gmail.com') on conflict do nothing;

create or replace function public.is_owner() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.site_owners o
                 where lower(o.email) = lower(coalesce(auth.jwt() ->> 'email', '')));
$$;
revoke all on public.site_owners from anon, authenticated;
alter table public.site_owners enable row level security;      -- nobody can read the owner list from the website

-- 1b) CLEAN SLATE FOR POLICIES -------------------------------------------------
--    Removes any older/unknown access rules on these 4 tables so only the safe
--    rules below exist (your data is NOT touched, only the access rules).
do $$ declare r record; begin
  for r in select policyname, tablename from pg_policies
           where schemaname = 'public' and tablename in ('site_data','entries','analytics_events')
  loop execute format('drop policy %I on public.%I', r.policyname, r.tablename); end loop;
end $$;

-- 2) SITE CONTENT (tournaments, streams, merch, themes ...) ---
create table if not exists public.site_data (
  key text primary key, value text, updated_at timestamptz not null default now());
alter table public.site_data enable row level security;
drop policy if exists "public read"  on public.site_data;
drop policy if exists "owner write"  on public.site_data;
create policy "public read" on public.site_data for select using (true);
create policy "owner write" on public.site_data for all to authenticated
  using (public.is_owner()) with check (public.is_owner());

-- 3) FORM ENTRIES (tryout applications and other forms) ---------------------
create table if not exists public.entries (
  id uuid primary key default gen_random_uuid(),
  payload jsonb not null,
  created_at timestamptz not null default now());
alter table public.entries enable row level security;
drop policy if exists "anyone can send" on public.entries;
drop policy if exists "owner reads"     on public.entries;
create policy "anyone can send" on public.entries for insert to anon, authenticated
  with check (pg_column_size(payload) < 4000);
create policy "owner reads" on public.entries for all to authenticated
  using (public.is_owner()) with check (public.is_owner());

-- 4) VISITOR ANALYTICS (anonymous: no IP, no cookies) -----------------------
create table if not exists public.analytics_events (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  sid text, vid text,
  ev text not null, path text, ref text,
  device text, browser text, os text, theme text, w int, lang text,
  props jsonb not null default '{}'::jsonb);
create index if not exists analytics_events_time_idx on public.analytics_events (created_at desc);
create index if not exists analytics_events_ev_idx   on public.analytics_events (ev, created_at desc);
alter table public.analytics_events enable row level security;
drop policy if exists "visitors log"  on public.analytics_events;
drop policy if exists "owner reads analytics" on public.analytics_events;
create policy "visitors log" on public.analytics_events for insert to anon, authenticated
  with check (length(ev) <= 40 and pg_column_size(props) < 2000);
create policy "owner reads analytics" on public.analytics_events for select to authenticated
  using (public.is_owner());
create policy "owner deletes analytics" on public.analytics_events for delete to authenticated
  using (public.is_owner());

create or replace function public.purge_old_analytics(keep_days int default 120) returns void
language sql security definer set search_path = public as $$
  delete from public.analytics_events where created_at < now() - make_interval(days => keep_days);
$$;
revoke all on function public.purge_old_analytics(int) from public, anon, authenticated;
-- Optional automatic clean-up every night (enable "pg_cron" in Database -> Extensions first):
-- select cron.schedule('ie-purge', '30 3 * * *', $$select public.purge_old_analytics(120)$$);

-- (scrim bookings were removed from the site. To delete the old table and its data run:
--  drop view if exists public.scrim_taken; drop table if exists public.scrim_bookings;)

-- 6) PERMISSIONS --------------------------------------------------------------
grant select on public.site_data to anon, authenticated;
grant insert, update, delete on public.site_data to authenticated;
grant insert on public.entries, public.analytics_events to anon, authenticated;
grant select, update, delete on public.entries to authenticated;
grant select, delete on public.analytics_events to authenticated;

-- Done. Next: Authentication -> Sign In / Providers -> Email -> keep "Confirm email" ON, so nobody can use an owner's address without owning it.

-- 7) TOURNAMENT HUB: public team list + find-teammates board ----------------------
-- Public list of APPROVED teams only (no phone numbers, no UIDs).
create or replace function public.reg_public(p_tournament text default null)
returns json language sql security definer set search_path = public as $$
  select coalesce(json_agg(json_build_object('team',payload->>'team','tag',payload->>'tag','city',payload->>'city','tournament',payload->>'tournament') order by created_at),'[]'::json)
  from entries where payload->>'type'='tournament_registration' and payload->>'status'='approved'
   and (p_tournament is null or payload->>'tournament'=p_tournament);
$$;
-- Find-teammates board: only posts you approved in the Control Room, newest first, last 21 days.
create or replace function public.lfg_list()
returns json language sql security definer set search_path = public as $$
  select coalesce(json_agg(json_build_object('ign',payload->>'ign','role',payload->>'role','kd',payload->>'kd','city',payload->>'city','contact',payload->>'contact','msg',payload->>'msg','looking',payload->>'looking','at',created_at) order by created_at desc),'[]'::json)
  from entries where payload->>'type'='lfg' and payload->>'status'='approved' and created_at > now() - interval '21 days';
$$;
grant execute on function public.reg_public(text) to anon, authenticated;
grant execute on function public.lfg_list() to anon, authenticated;

-- 8) VISITOR IP / DEVICE STAMP ON ENTRIES (owner-only) ---------------------------------
create or replace function public.entry_meta() returns trigger language plpgsql security definer set search_path = public as $$
declare hdr json; ip text;
begin
  begin
    hdr := nullif(current_setting('request.headers', true),'')::json;
    ip := trim(split_part(coalesce(hdr->>'x-forwarded-for', hdr->>'cf-connecting-ip', hdr->>'x-real-ip',''), ',', 1));
    new.payload := coalesce(new.payload,'{}'::jsonb) || jsonb_build_object('ip', ip, 'ua', left(coalesce(hdr->>'user-agent',''),200));
  exception when others then null;
  end;
  return new;
end $$;
drop trigger if exists entry_meta on public.entries;
create trigger entry_meta before insert on public.entries for each row execute function public.entry_meta();
drop trigger if exists entry_meta on public.entries;
create trigger entry_meta before insert on public.entries for each row execute function public.entry_meta();

-- 9) REGISTRATION RULES: duplicates, slots, solo/duo/squad size (final version) -------
-- and the number of players for Solo (1), Duo (2) and Squad (players per squad, plus 1 optional sub).
drop function if exists public.reg_check(text,text,text[],text,text);
create or replace function public.reg_check(p_tournament text, p_team text, p_uids text[], p_wa text default '', p_email text default '', p_igns text[] default '{}')
returns json language plpgsql security definer set search_path = public as $$
declare c int; tt boolean; u text[]; ig text[]; wt boolean; et boolean; w text; em text; tn text; ni text[];
begin
  w := right(regexp_replace(coalesce(p_wa,''),'\D','','g'),10);
  em := lower(trim(coalesce(p_email,'')));
  tn := regexp_replace(lower(coalesce(p_team,'')),'[^a-z0-9]','','g');
  select coalesce(array_agg(lower(regexp_replace(trim(x),'\s+',' ','g'))),'{}') into ni from unnest(coalesce(p_igns,'{}')) x where trim(coalesce(x,''))<>'';
  select count(*) into c from entries
   where payload->>'type'='tournament_registration' and payload->>'tournament'=p_tournament
     and coalesce(payload->>'status','pending')<>'rejected';
  select exists(select 1 from entries
   where payload->>'type'='tournament_registration' and payload->>'tournament'=p_tournament
     and coalesce(payload->>'status','pending')<>'rejected'
     and tn<>'' and regexp_replace(lower(coalesce(payload->>'team','')),'[^a-z0-9]','','g')=tn) into tt;
  select exists(select 1 from entries
   where payload->>'type'='tournament_registration' and payload->>'tournament'=p_tournament
     and coalesce(payload->>'status','pending')<>'rejected' and length(w)=10
     and right(regexp_replace(coalesce(payload->>'whatsapp',''),'\D','','g'),10)=w) into wt;
  select exists(select 1 from entries
   where payload->>'type'='tournament_registration' and payload->>'tournament'=p_tournament
     and coalesce(payload->>'status','pending')<>'rejected' and em<>''
     and lower(trim(coalesce(payload->>'email','')))=em) into et;
  select coalesce(array_agg(distinct r->>'uid'),'{}') into u from entries e,
     lateral jsonb_array_elements(case when jsonb_typeof(e.payload->'roster')='array' then e.payload->'roster' else '[]'::jsonb end) r
   where e.payload->>'type'='tournament_registration' and e.payload->>'tournament'=p_tournament
     and coalesce(e.payload->>'status','pending')<>'rejected' and (r->>'uid')=any(coalesce(p_uids,'{}'));
  select coalesce(array_agg(distinct r->>'ign'),'{}') into ig from entries e,
     lateral jsonb_array_elements(case when jsonb_typeof(e.payload->'roster')='array' then e.payload->'roster' else '[]'::jsonb end) r
   where e.payload->>'type'='tournament_registration' and e.payload->>'tournament'=p_tournament
     and coalesce(e.payload->>'status','pending')<>'rejected'
     and lower(regexp_replace(trim(coalesce(r->>'ign','')),'\s+',' ','g'))=any(ni);
  return json_build_object('count',c,'team_taken',tt,'uid_taken',to_json(u),'ign_taken',to_json(ig),'wa_taken',wt,'email_taken',et);
end $$;
grant execute on function public.reg_check(text,text,text[],text,text,text[]) to anon, authenticated;

create or replace function public.reg_guard() returns trigger language plpgsql security definer set search_path = public as $$
declare r json; cap int; t jsonb; uids text[]; igns text[]; ros jsonb; cnt int; sqn int; ft text; rt text;
begin
  if new.payload->>'type' is distinct from 'tournament_registration' then return new; end if;
  -- one registration at a time per tournament, so two people cannot sneak the same UID / number in together
  perform pg_advisory_xact_lock(hashtext('reg:'||coalesce(new.payload->>'tournament','')));
  begin
    ros := case when jsonb_typeof(new.payload->'roster')='array' then new.payload->'roster' else '[]'::jsonb end;
    select array_agg(x->>'uid'), array_agg(x->>'ign'), count(*) into uids, igns, cnt from jsonb_array_elements(ros) x;
    if cnt is not null and cnt>0 and (select count(distinct x->>'uid') from jsonb_array_elements(ros) x) < cnt then raise exception 'uid_taken'; end if;
    if cnt is not null and cnt>0 and (select count(distinct lower(trim(x->>'ign'))) from jsonb_array_elements(ros) x) < cnt then raise exception 'ign_taken'; end if;
    r := public.reg_check(new.payload->>'tournament', new.payload->>'team', coalesce(uids,'{}'), new.payload->>'whatsapp', new.payload->>'email', coalesce(igns,'{}'));
    if (r->>'team_taken')::boolean then raise exception 'team_taken'; end if;
    if json_array_length(r->'uid_taken')>0 then raise exception 'uid_taken'; end if;
    if json_array_length(r->'ign_taken')>0 then raise exception 'ign_taken'; end if;
    if (r->>'wa_taken')::boolean then raise exception 'wa_taken'; end if;
    if (r->>'email_taken')::boolean then raise exception 'email_taken'; end if;
    begin
      select x into t from site_data s, jsonb_array_elements(s.value::jsonb) x
       where s.key='ie_tourneys' and x->>'n'=new.payload->>'tournament' limit 1;
    exception when others then t := null; end;
    if t is not null then
      cap := nullif(t->>'sl','')::int; if cap is not null and cap<=0 then cap := null;
      end if;
      begin sqn := nullif(t->>'sq','')::int; exception when others then sqn := null; end;
      if sqn is null or sqn<1 or sqn>6 then sqn := 4; end if;
      ft := lower(coalesce(t->>'ft','')); rt := lower(coalesce(new.payload->>'rtype',''));
      if ft in ('solo','duo','squad') then
        if rt<>ft then raise exception 'wrong_type'; end if;
      elsif rt<>'' and ((sqn=1 and rt<>'solo') or (sqn=2 and rt='squad')) then raise exception 'wrong_type';
      end if;
      if rt='solo' and cnt<>1 then raise exception 'bad_roster'; end if;
      if rt='duo' and cnt<>2 then raise exception 'bad_roster'; end if;
      if rt='squad' and (cnt<sqn or cnt>sqn+1) then raise exception 'bad_roster'; end if;
      if cap is not null and (r->>'count')::int >= cap then raise exception 'full'; end if;
    end if;
  exception when others then
    if sqlerrm in ('team_taken','uid_taken','ign_taken','wa_taken','email_taken','wrong_type','bad_roster','full') then raise; end if;
  end;
  return new;
end $$;
drop trigger if exists reg_guard on public.entries;
create trigger reg_guard before insert on public.entries for each row execute function public.reg_guard();
drop trigger if exists reg_guard on public.entries;
create trigger reg_guard before insert on public.entries for each row execute function public.reg_guard();

-- 10) AUTO-APPROVE + AUTO SLOT -----------------------------------------------------------
create or replace function public.zz_reg_autoslot() returns trigger
language plpgsql security definer set search_path = public as $$
declare n int; top int;
begin
  if new.payload->>'type' is distinct from 'tournament_registration' then return new; end if;
  perform pg_advisory_xact_lock(hashtext('slot:' || coalesce(new.payload->>'tournament','')));
  select coalesce(max((e.payload->>'slot')::int),0)+1 into top from public.entries e
    where e.payload->>'type'='tournament_registration'
      and e.payload->>'tournament'=new.payload->>'tournament'
      and coalesce(e.payload->>'status','pending')='approved'
      and (e.payload->>'slot') ~ '^[0-9]+$';
  select min(g) into n from generate_series(1,top) g
    where not exists (select 1 from public.entries e
      where e.payload->>'type'='tournament_registration'
        and e.payload->>'tournament'=new.payload->>'tournament'
        and coalesce(e.payload->>'status','pending')='approved'
        and e.payload->>'slot'=g::text);
  new.payload := new.payload || jsonb_build_object('status','approved','verified',false,'slot',coalesce(n,top));
  return new;
end $$;
drop trigger if exists zz_reg_autoslot on public.entries;
create trigger zz_reg_autoslot before insert on public.entries
  for each row execute function public.zz_reg_autoslot();

-- 11) PLAYER STATUS PAGE -----------------------------------------------------------------
create or replace function public.reg_status(p_id text, p_wa text)
returns json language plpgsql security definer set search_path = public as $$
declare e record;
begin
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

-- 12) OWNER: approve / verify / reject in one safe call ---------------------------------
-- New way: one safe server function. It checks you are the owner, changes only the
-- registration you pressed, refuses a slot number that another team already has,
-- and returns the saved row so the page can confirm it really was stored.
create or replace function public.reg_admin_set(p_id uuid, p_patch jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare r jsonb; cur jsonb; tn text; sl text;
begin
  if not public.is_owner() then raise exception 'not_owner' using errcode = '42501'; end if;
  select payload into cur from public.entries where id = p_id;
  if cur is null then raise exception 'not_found' using errcode = 'P0002'; end if;
  cur := cur || coalesce(p_patch, '{}'::jsonb);
  tn := cur ->> 'tournament'; sl := cur ->> 'slot';
  if cur ->> 'status' = 'approved' and sl is not null and sl <> 'null' and exists (
       select 1 from public.entries e
        where e.id <> p_id and e.payload ->> 'type' = 'tournament_registration'
          and e.payload ->> 'tournament' = tn and e.payload ->> 'status' = 'approved'
          and e.payload ->> 'slot' = sl) then
    raise exception 'slot_taken' using errcode = '23505';
  end if;
  update public.entries set payload = cur where id = p_id returning payload into r;
  return r;
end $$;

create or replace function public.reg_admin_ping() returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object('owner', public.is_owner(), 'email', auth.jwt() ->> 'email');
$$;

revoke all on function public.reg_admin_set(uuid, jsonb) from public, anon;
revoke all on function public.reg_admin_ping() from public, anon;
grant execute on function public.reg_admin_set(uuid, jsonb) to authenticated;
grant execute on function public.reg_admin_ping() to authenticated;
notify pgrst, 'reload schema';

-- 13) PRIVATE ROOM ID / PASSWORD -----------------------------------------------------------
-- ===== Room ID / password (IDP) — private. Run in the Supabase SQL editor (safe to re-run). =====
-- Room IDs used to sit inside the public tournament JSON. They now live here: only the owner can read or
-- write the table; players get their own room through reg_rooms() after proving registration ID + last 4 digits.
create table if not exists public.tourney_rooms (
  id uuid primary key default gen_random_uuid(),
  tournament text not null,
  grp text not null,
  match_no int not null default 1,
  map text not null default '',
  starts_at text not null default '',
  room_id text not null default '',
  room_pw text not null default '',
  teams text[] not null default '{}',      -- lower-case team names in this group
  released boolean not null default false, -- false = hidden from players
  updated_at timestamptz not null default now(),
  unique (tournament, grp, match_no)
);
alter table public.tourney_rooms enable row level security;
drop policy if exists "owner all" on public.tourney_rooms;
create policy "owner all" on public.tourney_rooms for all to authenticated
  using (public.is_owner()) with check (public.is_owner());
revoke all on public.tourney_rooms from anon;
grant select, insert, update, delete on public.tourney_rooms to authenticated;

create or replace function public.reg_rooms(p_id text, p_wa text) returns json
language plpgsql stable security definer set search_path = public as $$
declare e record; tn text; tm text; res json; d text;
begin
  d := right(regexp_replace(coalesce(p_wa,''),'\D','','g'),4);
  if length(d) < 4 or length(coalesce(p_id,'')) < 6 then return json_build_object('found',false); end if;
  select * into e from public.entries
   where payload->>'type'='tournament_registration' and upper(payload->>'reg_id')=upper(trim(p_id))
     and right(regexp_replace(coalesce(payload->>'whatsapp',''),'\D','','g'),4)=d
   limit 1;
  if not found then return json_build_object('found',false); end if;
  if coalesce(e.payload->>'status','pending') <> 'approved' then
    return json_build_object('found',true,'approved',false,'groups','[]'::json);
  end if;
  tn := e.payload->>'tournament'; tm := lower(trim(e.payload->>'team'));
  select json_build_object('found',true,'approved',true,'groups',coalesce(json_agg(g order by g.grp),'[]'::json)) into res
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
notify pgrst, 'reload schema';


-- 14) FAN POLLS --------------------------------------------------------------------------------
-- Indian Elite Fan Zone: fan polls with one vote per IP address (run ONCE in Supabase > SQL Editor; safe to re-run)
create table if not exists public.votes (
  id bigserial primary key, poll text not null, choice text not null, ip text not null,
  created_at timestamptz default now(), unique (poll, ip));
alter table public.votes enable row level security;
drop policy if exists "owner reads votes" on public.votes;
create policy "owner reads votes" on public.votes for select to authenticated using (public.is_owner());

create or replace function public.vote_tally(p_poll text) returns json language sql security definer set search_path = public as $$
  select coalesce(json_object_agg(choice, c), '{}'::json) from (select choice, count(*) c from public.votes where poll = p_poll group by choice) t;
$$;

create or replace function public.cast_vote(p_poll text, p_choice text) returns json language plpgsql security definer set search_path = public as $$
declare hdr json; v_ip text; n int;
begin
  begin hdr := nullif(current_setting('request.headers', true), '')::json; exception when others then hdr := null; end;
  v_ip := trim(split_part(coalesce(hdr->>'x-forwarded-for', hdr->>'cf-connecting-ip', hdr->>'x-real-ip', ''), ',', 1));
  if v_ip = '' or length(coalesce(p_poll,'')) not between 1 and 60 or length(coalesce(p_choice,'')) not between 1 and 80 then
    return json_build_object('ok', false, 'error', 'bad_request');
  end if;
  insert into public.votes (poll, choice, ip) values (p_poll, p_choice, v_ip) on conflict (poll, ip) do nothing;
  get diagnostics n = row_count;
  return json_build_object('ok', true, 'counted', n > 0, 'tally', public.vote_tally(p_poll));
end $$;
grant execute on function public.vote_tally(text) to anon, authenticated;
grant execute on function public.cast_vote(text, text) to anon, authenticated;


-- 15) POINTS TABLE ROWS (optional) -------------------------------------------------------------
-- Run once: Supabase -> SQL Editor -> paste -> Run. Safe to run again. Needs setup.sql to have been run first.
create table if not exists public.standings (
  id uuid primary key default gen_random_uuid(),
  tournament text not null, team text not null,
  matches int not null default 0, wins int not null default 0, kills int not null default 0, points int not null default 0,
  updated_at timestamptz not null default now());
alter table public.standings enable row level security;
drop policy if exists "public read" on public.standings;
drop policy if exists "owner write" on public.standings;
create policy "public read" on public.standings for select using (true);
create policy "owner write" on public.standings for all to authenticated using (public.is_owner()) with check (public.is_owner());
-- Add or edit rows in Table Editor -> standings. Registrations arrive in the existing 'entries' table (payload.type = 'tournament_registration').


-- 16) FLOOD GUARD -------------------------------------------------------------------------------
-- Indian Elite: anti-spam / flood protection for public forms. Run ONCE in Supabase > SQL Editor.
-- Stops bots flooding registrations/applications. Normal players are never affected.
create or replace function public.entries_flood_guard() returns trigger language plpgsql security definer set search_path = public as $$
declare t text := coalesce(new.payload->>'type','other'); per_min int; per_hour int;
begin
  select count(*) into per_min  from public.entries where coalesce(payload->>'type','other')=t and created_at > now() - interval '1 minute';
  select count(*) into per_hour from public.entries where coalesce(payload->>'type','other')=t and created_at > now() - interval '1 hour';
  if per_min  >= 30  then raise exception 'Too many submissions right now. Please try again in a minute.'; end if;
  if per_hour >= 400 then raise exception 'Too many submissions. Please try again later.'; end if;
  if length(new.payload::text) > 3900 then raise exception 'Submission too large'; end if;
  return new;
end $$;
drop trigger if exists entries_flood_guard on public.entries;
create trigger entries_flood_guard before insert on public.entries for each row execute function public.entries_flood_guard();


-- ############ 02-v87-update.sql ############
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
insert into public.site_owners (email) values ('indianelite08@gmail.com') on conflict do nothing;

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


-- ############ 03-v88-update.sql ############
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
