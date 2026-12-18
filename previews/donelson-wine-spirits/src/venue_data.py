import json
def I(n,p=None,d='',fav=False): return {"name":n,"price_cents":(round(p*100) if p else None),"description":d,"favorite":fav}
def S(s,items,note=''): return {"section":s,"note":note,"items":items}
L='/home/claude/don/'
c=dict(primary='#4a1626',deep='#2a0c15',accent='#c9a45c',accent_rgb='201,164,92',accent2='#7a2236',ink='#2a0c15')
cw=[['Black','#1a1718','#f2efe8','#c9a45c'],['Maroon','#5a1a2a','#f2efe8','#c9a45c'],['Heather grey','#9a9a9a','#4a1626','#c9a45c']]
hat=[['Black','#1a1718','#f2efe8','#c9a45c'],['Stone','#cbbd9f','#4a1626','#c9a45c'],['Maroon','#5a1a2a','#f2efe8','#c9a45c']]
k='dws_logo'
merch=[['Hats','Donelson dad hat','hat',32,'Embroidered Donelson mansion logo on the front.',k,'m',False,hat,'emb'],
 ['Tees','Donelson logo tee','tee',34,'Logo on the chest, big mansion logo on the back.',k,'c',True],
 ['Tees','Donelson front logo tee','tee',34,'Big mansion logo across the front.',k,'m',False],
 ['Tees','Donelson long sleeve','crew',42,'Logo on the chest and back.',k,'c',True],
 ['Layers','Donelson hoodie','hoodie',68,'Logo on the chest, big mansion logo on the back.',k,'c',True]]
shelves={"food":[],"drinks":[
 S('Wine',[I('Red, white & rosé',None,'Everyday bottles to special-occasion pours.'),I('Bubbles',None,'Champagne and sparkling for the celebration.')]),
 S('Spirits',[I('Tennessee whiskey & bourbon',None,'Local favorites and hard-to-find bottles.',True),I('Moonshine',None,'Tennessee shine, flavored and straight.'),I('Vodka, tequila, rum & gin',None,'The full lineup for the party.')]),
 S('Party pickup',[I('Ask the staff',None,'Planning a party or an event? They will help you stock it.')])]}
cover='img/cover.jpg'
V=dict(slug='donelson-wine-spirits',name='Donelson Wine & Spirits',short='Donelson',short_title='Donelson',colors=c,
 hfont="'Rye',Georgia,serif",hfamily='Rye',hweight=400,
 logos=[dict(key='dws-logo',file=L+'logo_dark.png',file_light=L+'logo_white.png',label='Donelson Wine & Spirits mansion logo')],
 colorways=cw,merch=merch,
 feat_title='Wear the mansion',feat_lead='The dad hat and the logo tee, with the real Donelson Wine &amp; Spirits mansion logo. Made when you order and shipped to your door.',feat_pick=['Donelson dad hat','Donelson logo tee'],
 story=dict(title="Donelson's neighborhood bottle shop",steps=[['Since 1979','A Lebanon Pike fixture at McGavock Pike for more than four decades.'],['Family of Cumberland Hospitality','Sister store to the Nashville Palace and Scoreboard, just down the road in Music Valley.'],['Merch with no inventory','The store sells bottles. Center Stage HQ handles the shirts and hats, made and shipped by American Stock.']]),
 ship=[['Ships home','Every made-to-order piece ships to your door, made by American Stock.'],['Made when you order','Each piece is printed or embroidered just for you. Zero inventory.'],['Their logo only','Every piece uses the store\'s own mansion logo.']],
 footer='Donelson Wine &amp; Spirits · 2501 Lebanon Pike, Nashville · concept preview',sheet_tag='LEBANON PIKE · SINCE 1979',ribbons=dict(food='',drinks='On the Shelves'),fav_label='Local favorite',
 profile={"schema":"cshq.client_profile.v1","brand_profile":{"name":"Donelson Wine & Spirits","slug":"donelson-wine-spirits","default_role":"venue","headline":"Donelson's neighborhood wine and liquor store on Lebanon Pike, since 1979.","bio":"Wine, whiskey, moonshine and more, at Lebanon Pike and McGavock Pike. Part of the Cumberland Hospitality Group family.","logo_url":"https://static.wixstatic.com/media/89abd1_126dc38668604c498b2518fd8a7bbf9b~mv2.png","cover_url":cover,"cover_focus":50,"location":"2501 Lebanon Pike, Nashville, TN 37214","contact":{"phone":"(615) 889-3582"},"website":"https://www.cumberlandhospitalitygroup.com","highlights":["Since 1979","Wine & spirits","Lebanon Pike"],"theme":{"primary":c['primary'],"deep":c['deep'],"accent":c['accent'],"heading_font":"Rye"},"published":False},
  "storefront":{"name":"The Donelson Store","slug":"donelson-wine-spirits","published":False},"hours":[],"menu":shelves,"ordering":{"modes":["staff"],"default_mode":"staff"},
  "top_friends":[{"name":"Center Stage HQ","role":"Store partner","url":"https://www.centerstagehq.app"},{"name":"Cumberland Hospitality Group","role":"Family","url":"https://www.cumberlandhospitalitygroup.com"}]})
json.dump(V,open('donelson.json','w'),ensure_ascii=False)
