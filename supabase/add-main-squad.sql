-- Run once in Supabase > SQL Editor. Sets the three squads and their names:
-- IE Pros, IE Main Squad (main roster) and IE Ultimate (third squad, slots open). Players and photos are kept.
update public.site_data
set value = (
  jsonb_set(
    jsonb_set(
      jsonb_set(value::jsonb, '{lu2,n}', '"IE Main Squad"'::jsonb),
      '{lu1,o}', '1'::jsonb),
    '{lu3}', coalesce(value::jsonb->'lu3', '{"id":"lu3","pill":"Announcing soon","live":false,"slots":[{"r":"IGL","h":"","nm":"","ds":"","t":"t"},{"r":"Rusher","h":"","nm":"","ds":"","t":"t"},{"r":"Sniper","h":"","nm":"","ds":"","t":"t"},{"r":"Support","h":"","nm":"","ds":"","t":"t"},{"r":"Flanker","h":"","nm":"","ds":"","t":"t"}]}'::jsonb) || '{"n":"IE Ultimate","o":2}'::jsonb
  )
)::text
where key = 'ie_pl_squads';
