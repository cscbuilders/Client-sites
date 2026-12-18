import json
M=json.load(open('baro_menu.json'))
for k in M:
    for s_ in M[k]:
        for it in s_['items']:
            if it['name']=='Blt': it['name']='BLT'
for s in M['food']:
    for it in s['items']:
        if it['name'] in ('Nashville Hot Chicken & Waffle','Shrimp & Grits (GF)','Hot Honey Pepperoni'): it['favorite']=True
M['food'][-1]['items'][0]['name']='Hook & Cook';M['food'][-1]['items'][0]['description']='You catch it, we cook it. Per person.'
cover="https://static.wixstatic.com/media/85535a_fd0e713dd8374e6d94ec8956a00fd7c9~mv2.jpg/v1/fill/w_1800,h_760,q_85,enc_auto/barometer.jpg"
V=dict(slug='barometer',name='Barometer Waterfront Grille',short='Barometer',short_title='Barometer',
 colors=dict(primary='#173a5e',deep='#0e2640',accent='#f05a28',accent_rgb='240,90,40',accent2='#3d7bd9',ink='#10263d'),
 hfont="'Anton',Impact,sans-serif",hfamily='Anton',hweight=400,
 logos=[dict(key='baro-logo',file='/home/claude/chg/lg/85535a_ac781a61e59e4e30859acb59ec76708d~mv2.png',label='Barometer logo')],
 colorways=[['Navy','#1f2a44','#f3e6c8','#f05a28'],['White','#f4f4f2','#173a5e','#f05a28'],['Heather grey','#9a9a9a','#173a5e','#f05a28']],
 merch=[['Hats','Barometer dad hat','hat',32,'Embroidered Barometer logo on the front.','baro_logo','m',False,[['Navy','#1f2a44','#f3e6c8','#f05a28'],['Stone','#cbbd9f','#173a5e','#f05a28'],['White','#f4f4f2','#173a5e','#f05a28']],'emb'],
  ['Tees','Barometer waterfront tee','tee',34,'Logo on the chest, big logo on the back.','baro_logo','c',True],
  ['Tees','Barometer front logo tee','tee',34,'Big neon logo across the front.','baro_logo','m',False],
  ['Tees','Barometer long sleeve','crew',42,'Logo on the chest and back. Good for sun on the dock.','baro_logo','c',True],
  ['Layers','Barometer hoodie','hoodie',68,'Logo on the chest, big logo on the back.','baro_logo','c',True],
  ['Layers','Barometer bomber','jacket',115,'Logo on the chest and back.','baro_logo','c',True,[['Black','#1a1718','#f3e6c8','#f05a28'],['Navy','#1f2a44','#f3e6c8','#f05a28'],['Army','#5b5a3c','#f3e6c8','#f05a28']]]],
 feat_title='Wear the Barometer',feat_lead='The dad hat and the waterfront tee, with their own neon logo. Made when you order and shipped to your door.',feat_pick=['Barometer dad hat','Barometer waterfront tee'],
 story=dict(title='Forecast: good times',steps=[['On the water','Gulf seafood, coastal plates and handhelds at Sportsman\'s Marina on Terry Cove.'],['Home of the $10 pizza','Plus Hook & Cook: you catch it, they cook it.'],['Come by boat','Pull up to the dock, roll in by golf cart, or park and walk in.']]),
 ship=[['Ships home','Every made-to-order piece ships to your door, made by American Stock.'],['Made when you order','Each piece is printed or embroidered just for you. Zero inventory.'],['Their logo only','Every piece uses Barometer\'s own logo.']],
 footer='Barometer Waterfront Grille · 27842 Canal Rd, Orange Beach · concept preview',sheet_tag='ORANGE BEACH · ON THE WATER',ribbons=dict(food='Come Hungry',drinks='Cold Drinks'),fav_label='Barometer favorite',
 profile={"schema":"cshq.client_profile.v1","brand_profile":{"name":"Barometer Waterfront Grille","slug":"barometer","default_role":"venue","headline":"Waterfront bites. Cold drinks. Live music. Home of the $10 pizza.","bio":"Gulf seafood and coastal plates on the water at Sportsman's Marina in Orange Beach.","logo_url":"https://static.wixstatic.com/media/85535a_ac781a61e59e4e30859acb59ec76708d~mv2.png","cover_url":cover,"cover_focus":55,"location":"27842 Canal Rd, Orange Beach, AL 36561","contact":{"phone":""},"website":"https://www.barometerorangebeach.com","highlights":["On the water","$10 pizza","Come by boat"],"theme":{"primary":"#173a5e","deep":"#0e2640","accent":"#f05a28","heading_font":"Anton"},"published":False},
  "storefront":{"name":"The Barometer Store","slug":"barometer","published":False},"hours":[["Mon–Thu","11 AM–8 PM"],["Friday","10 AM–9 PM"],["Sat–Sun","10 AM–8 PM"]],"menu":M,"ordering":{"modes":["phone","staff"],"default_mode":"phone"},"top_friends":[{"name":"Center Stage HQ","role":"Store partner","url":"https://www.centerstagehq.app"}]})
json.dump(V,open('baro.json','w'),ensure_ascii=False)
