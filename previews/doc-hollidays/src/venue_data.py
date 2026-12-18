import json
def I(n,d='',fav=False,p=None): return {"name":n,"price_cents":p,"description":d,"favorite":fav}
def S(s,items,note=''): return {"section":s,"note":note,"items":items}
drinks=[S("Doc's Snake Oil Elixirs",[I("Doc's Tati",'Bulleit, tea, lemon, sugar stick.',True),I("Earp's Energy Elixir",'Don Julio, watermelon Red Bull, lime.'),I('Black Tie Old Fashioned','Bulleit, Mr. Black, orange bitters, simple syrup, orange rind.'),I('Tombstone Tango','21 Seeds cucumber jalapeño tequila, triple sec, sour, lime.'),I('Titan Up','Don Julio, sour, lime juice, blue curaçao, red sugar rim.'),I('Espresso Martini',"Hand shaken. Smirnoff vanilla vodka, Kahlúa, St. Brendan's Irish cream, espresso."),I("Gunslinger's Ginger Glory",'Crown Peach, ginger beer, lemon.'),I("Wyatt's Dole Whip",'Pineapple RumChata, Rumhaven, pineapple juice.')]),
S('The Gunslinger Shots',[I("Doc's Dirty Tiny Tini",'Shot of Ketel One, olive juice.'),I("Kate's Bustle Bomb","Shot of Deep Eddy lemon, white Red Bull."),I('Sunny D Shot','Orange vodka, triple sec, Red Bull.')]),
S('Dust-Cutter Brews · Domestic',[I('Bud · Bud Light · Ultra · Busch Light · Yuengling'),I('Miller Lite · Miller High Life · Coors Light · Coors Banquet'),I('Pabst tall boy · Samuel Adams seasonal')]),
S('Dust-Cutter Brews · Import & Local',[I('Corona · Corona Light · Corona 0.0'),I('Modelo · Stella · Heineken · Blue Moon · Guinness'),I('Yazoo Gerst · Hop Perfect · Hefeweizen','Local.')]),
S('Seltzers & Such',[I('High Noon','Peach or pineapple.'),I('NUTRL · White Claw · Lucky One Lemonade'),I('Mom Water · Twisted Tea · Liquid Death · Suncruiser')],'Ask about our THC seltzers'),
S('Wine',[I('Barefoot','Pinot Grigio, Chardonnay or Cabernet.')])]
cover="https://static.wixstatic.com/media/85535a_17863809003a47d19e8ed3665c796b06~mv2.jpg/v1/fill/w_1800,h_760,q_85,enc_auto/docs.jpg"
cw=[['Black','#1a1718','#f2e6cf','#c9a25a'],['Brown','#4a3326','#f2e6cf','#c9a25a'],['Natural','#e9e0cc','#3b2416','#a8281e']]
V=dict(slug='doc-hollidays',name="Doc Holliday's Saloon",short='Doc’s',short_title='Doc’s',
 colors=dict(primary='#3b2416',deep='#21140c',accent='#c9a25a',accent_rgb='201,162,90',accent2='#a8281e',ink='#2a1a10'),
 hfont="'Rye',Georgia,serif",hfamily='Rye',hweight=400,
 logos=[dict(key='doc-logo',file='/home/claude/chg/lg/85535a_d62f70da1a504a68a2381330ca5254f1~mv2.png',label="Doc's logo")],
 colorways=cw,
 merch=[['Hats',"Doc's dad hat",'hat',32,"Embroidered Doc Holliday's logo on the front.",'doc_logo','m',False,[['Black','#1a1718','#f2e6cf','#c9a25a'],['Stone','#cbbd9f','#3b2416','#a8281e'],['Brown','#4a3326','#f2e6cf','#c9a25a']],'emb'],
  ['Tees',"Doc's saloon tee",'tee',34,'Logo on the chest, big logo on the back.','doc_logo','c',True],
  ['Tees',"Doc's front logo tee",'tee',34,'Big saloon logo across the front.','doc_logo','m',False],
  ['Tees',"Doc's long sleeve",'crew',42,'Logo on the chest and back.','doc_logo','c',True],
  ['Layers',"Doc's hoodie",'hoodie',68,'Logo on the chest, big logo on the back.','doc_logo','c',True],
  ['Layers',"Doc's bomber",'jacket',115,'Logo on the chest and back.','doc_logo','c',True,[['Black','#1a1718','#f2e6cf','#c9a25a'],['Army','#5b5a3c','#f2e6cf','#c9a25a'],['Navy','#1f2a44','#f2e6cf','#c9a25a']]]],
 feat_title="Wear Doc's",feat_lead="The dad hat and the saloon tee, with Doc's own logo. Made when you order and shipped to your door.",feat_pick=["Doc's dad hat","Doc's saloon tee"],
 story=dict(title='A saloon with some stories',steps=[['Since 2000',"Doc's has welcomed locals and wanderers into an Old West saloon just off Broadway."],['A buck on the wall','Sign a dollar and find your spot. Each year the dollars come down and go to charity.'],['Live music','Country favorites and new finds, with a Bloody Mary that means business.']]),
 ship=[['Ships home','Every made-to-order piece ships to your door, made by American Stock.'],['Made when you order','Each piece is printed or embroidered just for you. Zero inventory.'],['Their logo only',"Every piece uses Doc's own logo."]],
 footer="Doc Holliday's Saloon · 112 2nd Ave N · concept preview",sheet_tag='2ND AVE · SINCE 2000',ribbons=dict(food='Saloon Grub',drinks='Snake Oil Elixirs'),fav_label='Doc’s favorite',
 profile={"schema":"cshq.client_profile.v1","brand_profile":{"name":"Doc Holliday's Saloon","slug":"doc-hollidays","default_role":"venue","headline":"A little wild. All Nashville. Live music and cold drinks just off Broadway since 2000.","bio":"An Old West saloon on 2nd Avenue with a dollar wall that goes to charity every year.","logo_url":"https://static.wixstatic.com/media/85535a_d62f70da1a504a68a2381330ca5254f1~mv2.png","cover_url":cover,"cover_focus":50,"location":"112 2nd Ave N, Nashville, TN 37201","contact":{"phone":"(615) 953-2245"},"website":"https://www.dochollidaysnashville.com","highlights":["Since 2000","Live music","21+"],"theme":{"primary":"#3b2416","deep":"#21140c","accent":"#c9a25a","heading_font":"Rye"},"published":False},
  "storefront":{"name":"The Doc's Store","slug":"doc-hollidays","published":False},"hours":[["Thu–Mon","10 AM–3 AM"],["Tue–Wed","12 PM–3 AM"]],"menu":{"food":[],"drinks":drinks},"ordering":{"modes":["phone","staff"],"default_mode":"phone"},"top_friends":[{"name":"Center Stage HQ","role":"Store partner","url":"https://www.centerstagehq.app"}]})
json.dump(V,open('doc.json','w'),ensure_ascii=False)
