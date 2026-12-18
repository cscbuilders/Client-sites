import json
def I(n,p=None,d='',fav=False): return {"name":n,"price_cents":(round(p*100) if p else None),"description":d,"favorite":fav}
def S(s,items,note=''): return {"section":s,"note":note,"items":items}
L='/home/claude/vkit/lg/'
def merch(k,short,cw,hatcw):
    return [['Hats',f'{short} dad hat','hat',32,f'Embroidered {short} logo on the front.',k,'m',False,hatcw,'emb'],
     ['Tees',f'{short} logo tee','tee',34,'Logo on the chest, big logo on the back.',k,'c',True],
     ['Tees',f'{short} front logo tee','tee',34,'Big logo across the front.',k,'m',False],
     ['Layers',f'{short} hoodie','hoodie',68,'Logo on the chest, big logo on the back.',k,'c',True]]
def prof(name,slug,headline,bio,logo,cover,loc,hl,theme,hours,menu,site):
    return {"schema":"cshq.client_profile.v1","brand_profile":{"name":name,"slug":slug,"default_role":"venue","headline":headline,"bio":bio,"logo_url":logo,"cover_url":cover,"cover_focus":50,"location":loc,"contact":{"phone":""},"website":site,"highlights":hl,"theme":theme,"published":False},
     "storefront":{"name":f"The {name} Store","slug":slug,"published":False},"hours":hours,"menu":menu,"ordering":{"modes":["phone","staff"],"default_mode":"phone"},"top_friends":[{"name":"Center Stage HQ","role":"Store partner","url":"https://www.centerstagehq.app"},{"name":"Cumberland Hospitality Group","role":"Family","url":"https://previews.centerstagehq.app/cumberland-hospitality-group/"}]}
SHIP=[['Ships home','Every made-to-order piece ships to your door, made by American Stock.'],['Made when you order','Each piece is printed or embroidered just for you. Zero inventory.'],['Their logo only','Every piece uses the venue\'s own logo.']]
V={}
# ---- Bootleggers
c=dict(primary='#2b1d12',deep='#1a110a',accent='#d9a441',accent_rgb='217,164,65',accent2='#8c2f1c',ink='#24180f')
V['boot']=dict(slug='bootleggers',name='Bootleggers Inn',short='Bootleggers',short_title='Bootleggers',colors=c,
 hfont="'Rye',Georgia,serif",hfamily='Rye',hweight=400,
 logos=[dict(key='boot-logo',file=L+'boot_d.png',file_light=L+'boot.png',label='Bootleggers Inn logo')],
 colorways=[['Black','#1a1718','#f2efe8','#d9a441'],['Heather grey','#9a9a9a','#2b1d12','#d9a441'],['Army','#5b5a3c','#f2efe8','#d9a441']],
 merch=merch('boot_logo','Bootleggers',None,[['Black','#1a1718','#f2efe8','#d9a441'],['Stone','#cbbd9f','#2b1d12','#d9a441'],['Navy','#1f2a44','#f2efe8','#d9a441']]),
 feat_title='Wear the moonshine bar',feat_lead='The dad hat and the logo tee, with the real Bootleggers Inn logo. Made when you order and shipped to your door.',feat_pick=['Bootleggers dad hat','Bootleggers logo tee'],
 story=dict(title="Nashville's only moonshine bar",steps=[['40+ moonshines','Start with a flight, stay for a jar. Apple Pie and Peach next to fruit-infused pours, bourbons and Tennessee whiskeys.'],['Live music every day','Bands all day and night on Broadway, with line dancing upstairs.'],['Merch at the bar too','Their tees, hats and glassware are at the bar. The made-to-order line ships to your door.']]),
 ship=SHIP,footer='Bootleggers Inn · 207 Broadway, Nashville · concept preview',sheet_tag='207 BROADWAY · MOONSHINE BAR',ribbons=dict(food='Bar Bites',drinks='Moonshine &amp; More'),fav_label='Bootleggers favorite',
 profile=prof('Bootleggers Inn','bootleggers',"Nashville's only moonshine bar. 40+ moonshines, live music all day, line dancing upstairs.",'Broadway nights, Bootleggers spirit. Since Prohibition ended, they\'ve been making up for lost time.',
  'https://static.wixstatic.com/media/89abd1_46ee402b8baa471e9e05d4ace0db4e6b~mv2.webp','https://static.wixstatic.com/media/85535a_33058787a2cd43d6b64910b056081faf~mv2.jpg','207 Broadway, Nashville, TN 37201',['40+ moonshines','Live music daily','Line dancing upstairs'],
  dict(primary=c['primary'],deep=c['deep'],accent=c['accent'],heading_font='Rye'),[['Mon–Wed','Noon–2 AM'],['Thu–Sun','10 AM–2 AM']],
  {"food":[],"drinks":[S('Moonshine',[I('Moonshine flight',None,'The best way to find your flavor.',True),I('Apple Pie',None,'A Southern classic.'),I('Peach',None,'A Southern classic.'),I('Fruit-infused moonshines',None,'Ask your bartender what\'s pouring.')],'40+ flavors'),S('Whiskey',[I('Bourbons',None,''),I('Tennessee whiskeys',None,'')],'Ask for the full list')]},'https://www.bootleggersnashville.com'))
# ---- Whiskey Bent
c=dict(primary='#1c1414',deep='#110c0c',accent='#c8202b',accent_rgb='200,32,43',accent2='#e0b25a',ink='#1c1010')
shop=[('Whiskey Bent Logo Tee','WBLogoTee.png?v=1790784086','$25'),('WB Unisex Truck Tee','WBTruckTee.png?v=1790783807','$25'),('WB Holler & Swaller Tee','WBHoller_SwallerTee.png?v=1790783878','$25'),('WB Day Drinking Hoodie','WBDAYDRINKINGHOODIE_b49c48b5-2d14-45bb-8218-47e86ed1dfd4.png?v=1787255058','$55'),('Carmel/Black Oval Logo Hat','WBCarmelBlackRichardsonOvalLogohat.png?v=1790871799','$30'),('Heather Gray/Black Logo Hat','WBHeathergray_BLkLogoHat.png?v=1790869901','$30')]
V['wb']=dict(slug='whiskey-bent',name='Whiskey Bent Saloon',short='Whiskey Bent',short_title='Whiskey Bent',colors=c,
 hfont="'Rye',Georgia,serif",hfamily='Rye',hweight=400,
 logos=[dict(key='wb-logo',file=L+'wb.png',label='Whiskey Bent Saloon logo')],
 colorways=[['Black','#1a1718','#f2efe8','#c8202b'],['Heather grey','#9a9a9a','#1c1414','#c8202b'],['White','#f4f4f2','#1c1414','#c8202b']],
 merch=merch('wb_logo','Whiskey Bent',None,[['Black','#1a1718','#f2efe8','#c8202b'],['Stone','#cbbd9f','#1c1414','#c8202b'],['Navy','#1f2a44','#f2efe8','#c8202b']]),
 feat_title='Wear the heartbeat of Broadway',feat_lead='The dad hat and the logo tee, with the real Whiskey Bent Saloon logo. Made when you order and shipped to your door.',feat_pick=['Whiskey Bent dad hat','Whiskey Bent logo tee'],
 instock=[dict(n=n,img='https://cdn.shopify.com/s/files/1/0437/2656/9635/files/'+f,price=p,d='From the Whiskey Bent store.',buy='Ships from Whiskey Bent') for n,f,p in shop],
 instock_title='In stock now',instock_lead='Whiskey Bent\'s own gear, sold right here and shipped from Whiskey Bent.',
 story=dict(title='The heartbeat of Broadway',steps=[['Live bands all day','Bands from morning to late night, plus a DJ and dance club on the third floor.'],['Line dancing lessons','Saturdays at 4 PM and 5:30 PM. All skill levels, no partner needed.'],['Whiskey and good times','Try the Whiskey Bent Old Fashioned, and book the Frontier Room for private events.']]),
 ship=SHIP,footer='Whiskey Bent Saloon · Broadway, Nashville · concept preview',sheet_tag='BROADWAY · NASHVILLE',ribbons=dict(food='Bar Bites',drinks='Whiskey &amp; Cocktails'),fav_label='Whiskey Bent favorite',
 profile=prof('Whiskey Bent Saloon','whiskey-bent','The heartbeat of Broadway. Live music, whiskey and line dancing.','Live bands all day on Broadway in the heart of Nashville, with line dancing lessons every Saturday.',
  'https://whiskeybentnash.com/assets/wb-logo-CKvSESaI.png','https://whiskeybentnash.com/assets/line-dancing-C2T7T0rG.jpg','Broadway, Nashville, TN',['Live bands daily','Line dancing lessons','Whiskey'],
  dict(primary=c['primary'],deep=c['deep'],accent=c['accent'],heading_font='Rye'),[],
  {"food":[],"drinks":[S('Featured',[I('Whiskey Bent Old Fashioned',None,'A house favorite.',True),I('Cocktails',None,'Ask your bartender what\'s featured tonight.')]),S('Whiskey',[I('Whiskey tastings',None,'Ask about a tasting.')])]},'https://whiskeybentnash.com'))
# ---- Tiki
c=dict(primary='#0f4a54',deep='#0a2f36',accent='#f2a43a',accent_rgb='242,164,58',accent2='#e2574c',ink='#0b3239')
V['tiki']=dict(slug='tiki-raw-bar',name='Tiki & Raw Bar',short='Tiki',short_title='Tiki',colors=c,
 hfont="'Anton',Impact,sans-serif",hfamily='Anton',hweight=400,
 logos=[dict(key='tiki-logo',file=L+'tiki_d.png',file_light=L+'tiki.png',label='Tiki & Raw Bar logo')],
 colorways=[['Navy','#1f2a44','#f2efe8','#f2a43a'],['White','#f4f4f2','#0f4a54','#f2a43a'],['Heather grey','#9a9a9a','#0f4a54','#f2a43a']],
 merch=merch('tiki_logo','Tiki',None,[['Navy','#1f2a44','#f2efe8','#f2a43a'],['Stone','#cbbd9f','#0f4a54','#f2a43a'],['White','#f4f4f2','#0f4a54','#f2a43a']]),
 feat_title='Wear the Tiki',feat_lead='The dad hat and the logo tee, with the real Tiki & Raw Bar logo. Made when you order and shipped to your door.',feat_pick=['Tiki dad hat','Tiki logo tee'],
 story=dict(title='Open air, on the water',steps=[['Raw bar favorites','Oysters and fresh tuna, plus burgers, nachos and fried green beans.'],['Tiki drinks','Signature tiki drinks and a Bushwacker on the sand.'],['Come by boat','At Sportsman Marina on Terry Cove, right next to Barometer.']]),
 ship=SHIP,footer='Tiki & Raw Bar by Barometer · 27844 Canal Rd, Orange Beach · concept preview',sheet_tag='ORANGE BEACH · ON THE WATER',ribbons=dict(food='Raw Bar &amp; Bites',drinks='Tiki Drinks'),fav_label='Tiki favorite',
 profile=prof('Tiki & Raw Bar','tiki-raw-bar','Open-air raw bar and tiki drinks on the water in Orange Beach.','Tiki & Raw Bar by Barometer, at Sportsman Marina on Terry Cove.',
  'https://static.wixstatic.com/media/89abd1_f56f851f941147d2b2db4fdfe9d85742~mv2.png','img/cover.jpg','27844 Canal Rd, Orange Beach, AL 36561',['Raw bar','Tiki drinks','On the water'],
  dict(primary=c['primary'],deep=c['deep'],accent=c['accent'],heading_font='Anton'),[],
  {"food":[S('Raw Bar',[I('Oysters',None,'A raw bar favorite.',True),I('Fresh tuna',None,'')]),S('Game Day Classics',[I('Burgers',None,''),I('Nachos',None,''),I('Fried green beans',None,'')])],"drinks":[S('Tiki Drinks',[I('Bushwacker',None,'',True),I('Signature tiki drinks',None,'Ask your bartender.')])]},''))
for k,v in V.items(): json.dump(v,open(f'{k}.json','w'),ensure_ascii=False)
print('ok')
