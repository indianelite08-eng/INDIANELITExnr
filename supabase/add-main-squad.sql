-- Run once in Supabase > SQL Editor. Adds the Main Squad; other squads are not touched.
update public.site_data
set value = jsonb_set(value::jsonb, '{lu2}', $j${"id":"lu2","n":"Main Squad","pill":"Main roster","live":true,"slots":[{"r":"","h":"IE.SHIV","nm":"","ds":"","uid":"2433224777","ph":"/img/main-shiv.webp","t":"p"},{"r":"","h":"IE.DEEPX","nm":"","ds":"","uid":"1980097488","ph":"/img/main-deepx.webp","t":"p"},{"r":"","h":"IE.SYPHER","nm":"","ds":"","uid":"1794385528","ph":"/img/main-sypher.webp","t":"p"},{"r":"","h":"IE.WHITE","nm":"","ds":"","uid":"1787348584","ph":"/img/main-white.webp","t":"p"},{"r":"","h":"IE.AIMGHOST","nm":"","ds":"","uid":"946724553","ph":"/img/main-aimghost.webp","t":"p"}],"o":0}$j$::jsonb)::text
where key = 'ie_pl_squads';
