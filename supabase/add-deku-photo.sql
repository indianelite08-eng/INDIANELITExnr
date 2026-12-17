-- Run once in Supabase > SQL Editor.
update public.site_data
set value = jsonb_set(value::jsonb, '{lu1,slots,0}', (value::jsonb #> '{lu1,slots,0}') || '{"h": "IE.DEKU", "ph": "/img/deku.webp"}'::jsonb)::text
where key = 'ie_pl_squads' and value::jsonb #>> '{lu1,slots,0,h}' = 'Ze Deku';
