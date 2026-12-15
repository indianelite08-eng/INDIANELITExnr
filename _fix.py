import os,io,re
root='.'
def rep(path, pairs):
    s=io.open(path,'r',encoding='utf-8').read()
    o=s
    for a,b in pairs:
        s=s.replace(a,b)
    if s!=o:
        io.open(path,'w',encoding='utf-8',newline='').write(s)
        print('changed',path)

# branding: careful order to avoid double
# use "Garena Free Fire India" where appropriate, keep "Free Fire UID" etc readable
brand_pairs=[
    ('Free Fire India Esports – Indian Elite · Born to Dominate','Garena Free Fire India Esports – Indian Elite · Born to Dominate'),
    ('Indian Elite Esports – Born to Dominate','Indian Elite Esports – Born to Dominate'),
    ('Free Fire esports organisation from India','Garena Free Fire India esports organisation from India'),
    ('Free Fire esports team from India','Garena Free Fire India esports team from India'),
    ('Indian Elite is a Free Fire esports team from India.','Indian Elite is a Garena Free Fire India esports team from India.'),
    ('Indian Elite is a professional Free Fire esports organisation from India.','Indian Elite is a professional Garena Free Fire India esports organisation from India.'),
    ('Indian Elite is a Free Fire esports organisation from India,','Indian Elite is a Garena Free Fire India esports organisation from India,'),
    ('A Free Fire esports team from India.','A Garena Free Fire India esports team from India.'),
    ('Free Fire · India Esports','Garena Free Fire India · Esports'),
    ('love of Free Fire.','love of Garena Free Fire India.'),
    ('every Indian Free Fire player','every Indian Garena Free Fire India player'),
    ('Any Free Fire player from India.','Any Garena Free Fire India player from India.'),
    ('All seven Free Fire maps','All seven Garena Free Fire India maps'),
    ('A quick playbook for every Free Fire role,','A quick playbook for every Garena Free Fire India role,'),
    ('Which Free Fire role are you?','Which Garena Free Fire India role are you?'),
    ('to the Free Fire community','to the Garena Free Fire India community'),
    ('Free Fire Tournaments','Garena Free Fire India Tournaments'),
    ('Free Fire players.','Garena Free Fire India players.'),
    ('a Free Fire esports community','a Garena Free Fire India esports community'),
    ('My Free Fire role is ','My Garena Free Fire India role is '),
    ('Free Fire esports · India','Garena Free Fire India esports'),
    ('Free Fire, India Esports','Garena Free Fire India Esports'),
    ('Indian Elite, a Free Fire esports team from India.','Indian Elite, a Garena Free Fire India esports team from India.'),
    ('"Free Fire"','"Garena Free Fire India"'),
    ('Free Fire tournaments,','Garena Free Fire India tournaments,'),
    ('"sport": "Esports (Free Fire)"','"sport": "Esports (Garena Free Fire India)"'),
    ('(a Free Fire esports community)','(a Garena Free Fire India esports community)'),
    ('Free Fire UID','Garena Free Fire India UID'),
    ('your real Free Fire UID','your real Garena Free Fire India UID'),
    ('your Free Fire password','your Garena Free Fire India password'),
    ('run Free Fire smoothly','run Garena Free Fire India smoothly'),
    ('Lists what a Free Fire team needs online','Lists what a Garena Free Fire India team needs online'),
    ('"Indian Elite | Free Fire esports from India"','"Indian Elite | Garena Free Fire India esports"'),
    ('Indian Elite | Free Fire esports from India','Indian Elite | Garena Free Fire India esports'),
    ('Indian Elite | Born to dominate | Free Fire','Indian Elite | Born to dominate | Garena Free Fire India'),
    ('all seven Free Fire maps','all seven Garena Free Fire India maps'),
    ('Free Fire role','Garena Free Fire India role'),
    ('Garena Free Fire India esports · India','Garena Free Fire India esports'),
]

for base in ['site/index.html','site/privacy.html','site/terms.html','site/rules.html','site/squads.html','site/tournaments.html','site/community.html','site/shop.html','site/register.html','site/results.html','site/awards.html','site/gallery.html','site/dream.html','site/player.html','site/404.html']:
    if os.path.exists(base): rep(base, brand_pairs)
for p in ['src/js/index.06.js','src/js/index.08.js','src/js/register.02.js','src/js/admin.01.js','src/js/tournaments.02.js','src/js/ui.js','src/manifest.json']:
    if os.path.exists(p): rep(p, brand_pairs)

# staff changes
rep('site/index.html', [
    ('<div class="fc sf rv"><div class="hx">A</div><div><h3>Manager</h3><small>Akansh</small><p>Schedules, tournaments and day-to-day team operations.</p></div></div><div class="fc sf rv"><div class="hx">A</div><div><h3>Manager</h3><small>Aryan</small><p>Schedules, tournaments and day-to-day team operations.</p></div></div>',
     '<div class="fc sf rv"><div class="hx">A</div><div><h3>Head Manager</h3><small>Aryan</small><p>Leads schedules, tournaments and day-to-day team operations.</p></div></div><div class="fc sf rv"><div class="hx">K</div><div><h3>Manager</h3><small>Krishna</small><p>Supports schedules, tournaments and day-to-day team operations.</p></div></div>'),
])
# also update js default name arrays/descriptions
rep('src/js/index.06.js', [
    ('manager:"Schedules, tournaments and day-to-day team operations.",','manager:"Supports schedules, tournaments and day-to-day team operations.",headmanager:"Leads schedules, tournaments and day-to-day team operations.",'),
    ('<option value="Manager">','<option value="Head Manager"><option value="Manager">'),
    ('coach:"Coach",manager:"Manager",caster:"Caster",','coach:"Coach",manager:"Manager",headmanager:"Head Manager",caster:"Caster",'),
    ('["Coach","Manager","Caster","Partner","Crew","Founder"]','["Coach","Head Manager","Manager","Caster","Partner","Crew","Founder"]'),
])
rep('src/js/ui.js', [
    ('["Management", "/#f", "Akansh and Aryan"]','["Management", "/#f", "Aryan and Krishna"]'),
])
rep('src/js/admin.01.js', [
    ('["IGL","Rusher","Sniper","Support","Nader","Flanker","Substitute","Pro","Captain","Coach","Manager"]','["IGL","Rusher","Sniper","Support","Nader","Flanker","Substitute","Pro","Captain","Coach","Head Manager","Manager"]'),
    ('Coach, Manager, Caster, Partner, Crew or any title you like.','Coach, Head Manager, Manager, Caster, Partner, Crew or any title you like.'),
])
print('done')
