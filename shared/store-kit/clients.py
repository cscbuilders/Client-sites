# slug, title, google fonts, brand images, looks (a,b,c), extra css
def look(paper,card,ink,mute,line,alt,pop,on,dark,darkink,hi,acc,ov,**x):
    d={'paper':paper,'card':card,'ink':ink,'mute':mute,'line':line,'alt':alt,'gold':pop,'on':on,'nav':dark,'navink':darkink,'heroink':darkink,'herobg':dark,'heroov':ov,'sigbg':dark,'sigink':darkink,'ton':pop,'tonink':on,'stbg':dark,'stink':darkink,'stacc':hi,'acc':acc,'stage':'#eceef1','scheme':'dark' if int(paper[1:3],16)<110 else 'light'}
    d.update({k.replace('_',''):v for k,v in x.items()});return d
def ov(c,a=.94,b=.55): # left to right cover tint
    r,g,bl=(int(c[i:i+2],16) for i in (1,3,5));return f'linear-gradient(90deg,rgba({r},{g},{bl},{a}),rgba({r},{g},{bl},{(a+b)/2}) 48%,rgba({r},{g},{bl},{b}))'
F={}
F['pr']=dict(slug='princes-hot-chicken',title='Prince’s Hot Chicken',fonts='family=Alfa+Slab+One&family=Lobster',fh="'Alfa Slab One',serif",hw='400',cover='pr_cover2.jpg',logos={'logoL':'pr_l','logoD':'pr_d'},eng='pr_d',
 a=look('#fff8e8','#ffffff','#2a0d0c','#6d4a42','#ecd9b4','#fdeec9','#c8202c','#ffffff','#3a0a0d','#fff3d6','#ffc629','#b11a26',ov('#3a0a0d'),ton='#ffc629',tonink='#3a0a0d'),
 b=look('#1a0a09','#2a1210','#fff3dc','#d9b9a5','#4a2520','#230e0c','#ffc629','#2a0d0c','#0f0504','#fff3d6','#ffc629','#ffc629',ov('#0f0504',.95,.5),ton='#c8202c',tonink='#ffffff'),
 c=look('#ffd45c','#fff6da','#2a0d0c','#5b3524','#dba82a','#ffc629','#b11a26','#ffffff','#b11a26','#fff6da','#ffd45c','#8f101c',ov('#8f101c'),ton='#2a0d0c',tonink='#ffd45c'),
 sheet="--shbg:#f1e2c6 repeating-linear-gradient(0deg,transparent 0 62px,rgba(120,80,30,.16) 62px 64px);--shink:#1c120c;--shacc:#b11a26;--shbd:6px solid #b11a26;--sh4bg:#b11a26;--sh4ink:#ffe08a")
F['pp']=dict(slug='pancake-pantry',title='The Pancake Pantry',fonts='family=Grenze+Gotisch:wght@700&family=Yellowtail&family=Londrina+Solid:wght@900',fh="'Grenze Gotisch',serif",hw='700',cover='pp_cover2.jpg',logos={'logoL':'pp_l','logoD':'pp_d1','oval':'pp_d'},eng='pp_d1',
 a=look('#fffaf0','#ffffff','#1c1611','#675847','#eadcc0','#fff1d6','#c4731a','#ffffff','#1c1611','#fff4dd','#f0ae4a','#9c5409',ov('#1c1611',.94,.66),ton='#fff4dd',tonink='#1c1611'),
 b=look('#1c1611','#2a211a','#fff4dd','#cdb898','#463829','#231b14','#f0ae4a','#1c1611','#0f0b08','#fff4dd','#f0ae4a','#f0ae4a',ov('#0f0b08',.95,.68)),
 c=look('#f7d9d3','#fffaf6','#2b1513','#6e423d','#e7b8b0','#f2c7bf','#a32e2e','#ffffff','#6d1f20','#fff4ee','#ffd2ad','#8d2526',ov('#4e1415',.94,.7)),
 sheet="--shbg:#fff4dd;--shink:#1c1611;--shacc:#1c1611;--shbd:3px double #1c1611;--sh4ink:#9c5409;--sh4p:0 0 4px;--shlogo:logoD",css="h1,h2{letter-spacing:-.005em}.sheet h4{border-bottom:2px solid #1c1611;border-radius:0;font-size:25px}.sheet .mh b{font-size:38px}")
F['eb']=dict(slug='eastside-bowl',title='Eastside Bowl',fonts='family=Shrikhand&family=Yellowtail&family=Righteous',fh="'Shrikhand',serif",hw='400',cover='eb_c1.jpg',logos={'logoL':'eb_l','logoD':'eb_l'},
 a=look('#fbf6e6','#ffffff','#1a1611','#5f5745','#e4dabb','#f3ebcd','#c95a17','#ffffff','#17130f','#fff6df','#e2a832','#b04c0f',ov('#17130f',.9,.2),ton='#98a037',tonink='#14110a'),
 b=look('#17130f','#241e17','#fff6df','#cbbd9c','#3f3629','#1e1913','#e2a832','#17130f','#0d0b08','#fff6df','#e2a832','#e2a832',ov('#0d0b08',.9,.15),ton='#c95a17',tonink='#ffffff'),
 c=look('#98a037','#f8f4dc','#17130f','#4b4a2c','#767d24','#8a922e','#e2a832','#17130f','#17130f','#fff6df','#e2a832','#17130f',ov('#17130f',.9,.2),ton='#d66a24',tonink='#14110a'),
 sheet="--shbg:#fffdf4;--shink:#17130f;--shacc:#c95a17;--shbd:0;--sh4ink:#c95a17;--sh4p:0;--shrad:18px",css=".sheet{border-top:14px solid #98a037;box-shadow:0 -10px 0 #d66a24,0 -20px 0 #e2a832,0 20px 40px rgba(0,0,0,.35);margin-top:20px}[data-look=c] .lead{color:#23240c}")
F['jd']=dict(slug='john-dalys',title='John Daly’s Nashville',fonts='family=Archivo+Black&family=Yellowtail',fh="'Archivo Black',sans-serif",hw='400',cover='jdg_f9.jpg',logos={'logoL':'jd_l','logoD':'jd_d'},coverpos='center 62%',
 a=look('#121214','#1d1d21','#f5f3ee','#b5b1a8','#37363c','#17171a','#f08a24','#17110a','#08080a','#f5f3ee','#f08a24','#f5a04a',ov('#08080a',.94,.5)),
 b=look('#f6f3ec','#ffffff','#17140f','#5f5a50','#dfd8c9','#ebe6da','#b9540c','#ffffff','#17140f','#f6f3ec','#f5a04a','#a3480a',ov('#17140f',.94,.45)),
 c=look('#12382a','#1a4a38','#f3f5ec','#bdd0c3','#2f6350','#0e2e22','#f5a04a','#12251c','#0a2219','#f3f5ec','#f5a04a','#f5a04a',ov('#0a2219',.94,.5)),
 sheet="--shbg:#fbf8ef;--shink:#17140f;--shacc:#1f5a3a;--shbd:8px solid #1f5a3a;--sh4bg:#1f5a3a;--sh4ink:#fff",css="h1,h2{letter-spacing:-.02em}")
F['dc']=dict(slug='dc-sports-bar',title='DC Sports Bar & Grill',fonts='family=Fredoka:wght@700&family=Lobster',fh="'Fredoka',sans-serif",hw='700',cover=None,logos={'logoL':'dc_full_l','logoD':'dc_full_d','monoL':'dc_mono_l','monoD':'dc_mono_d'},
 a=look('#f5f5f3','#ffffff','#141414','#5a5a5e','#dcdcda','#e9e9e6','#c91c25','#ffffff','#101012','#ffffff','#ff6168','#b81720','radial-gradient(60% 90% at 76% 50%,rgba(201,28,37,.5),transparent)'),
 b=look('#111113','#1c1c20','#f5f5f3','#b3b3b8','#36363c','#17171a','#d61f26','#ffffff','#060607','#ffffff','#ff6168','#ff6168','radial-gradient(60% 90% at 76% 50%,rgba(201,28,37,.42),transparent)'),
 c=look('#14224a','#1d2f62','#f2f5ff','#b9c5e6','#33487f','#101b3c','#d61f26','#ffffff','#0b1430','#ffffff','#ff8a90','#ff8a90','radial-gradient(60% 90% at 76% 50%,rgba(201,28,37,.5),transparent)'),
 sheet="--shbg:#faf7f0;--shink:#141414;--shacc:#b81720;--shbd:3px solid #b81720;--sh4ink:#b81720;--sh4p:0 0 3px;--shsh:0 0 0 12px #141414,0 24px 40px rgba(0,0,0,.4)",css=".hero{background-image:repeating-linear-gradient(90deg,rgba(255,255,255,.05) 0 2px,transparent 2px 9.09%)}.sheet h4{border-bottom:2px solid #141414;border-radius:0}.sheet .ln i{border:0}.heroart{--logow:430px}")
F['se']=dict(slug='sound-emporium',title='Sound Emporium Studios',fonts='family=Caprasimo&family=Yellowtail',fh="'Caprasimo',serif",hw='400',cover='se_cover.jpg',logos={'logoL':'se_l','logoD':'se_d'},
 a=look('#1b1612','#28211b','#f6ecd6','#c9b998','#42372c','#221b16','#e0912f','#1b1612','#0f0c09','#f6ecd6','#f0ab55','#f0ab55',ov('#0f0c09',.92,.25)),
 b=look('#f6ecd6','#fffaf0','#1b1612','#66573f','#dfcfa9','#eddfbf','#9c4f12','#ffffff','#1b1612','#f6ecd6','#f0ab55','#8a440d',ov('#1b1612',.92,.25)),
 c=look('#17343a','#1f454c','#f6ecd6','#b9cfcb','#356068','#122a2f','#f0ab55','#14282c','#0c1f23','#f6ecd6','#f0ab55','#f0ab55',ov('#0c1f23',.92,.25)),
 sheet="--shbg:#f3e6c8 linear-gradient(90deg,transparent 43px,rgba(168,82,26,.35) 43px 45px,transparent 45px);--shink:#1b1612;--shacc:#8a440d;--shbd:1px solid #c9b583;--sh4ink:#8a440d;--sh4p:0;--shrad:3px",css=".sheet{padding-left:58px}.sheet .mh{text-align:left}.sheet .mh img{margin-left:0}")
F['pw']=dict(slug='pinewood-social',title='Pinewood Social',fonts='family=Anton&family=Yesteryear',fh="'Anton',sans-serif",hw='400',cover='pw_cover.jpg',logos={'logoL':'pw_l','logoD':'pw_d'},stock='pw_merch.jpg',ht='uppercase',rad='6px',
 a=look('#ffffff','#f6f8f7','#17191a','#586062','#dbe2e0','#eef4f2','#1d7567','#ffffff','#101415','#ffffff','#7fd6c5','#1d7567',ov('#101415',.9,.15),ton='#6cc5b4',tonink='#0f1b19'),
 b=look('#101415','#1b2122','#f3f7f6','#aebab7','#343e3f','#161b1c','#6cc5b4','#0f1b19','#070a0a','#ffffff','#7fd6c5','#7fd6c5',ov('#070a0a',.9,.1)),
 c=look('#f3ebde','#fffaf2','#22180f','#66533f','#ddceb7','#e9dcc8','#8a4a21','#ffffff','#2a1c11','#fff6ea','#8fdccd','#7a3f1a',ov('#22180f',.9,.2)),
 sheet="--shbg:#ffffff;--shink:#17191a;--shacc:#17191a;--shbd:2px solid #17191a;--sh4ink:#2a9382;--sh4p:0;--shrad:0",css="h1,h2{letter-spacing:.01em}.sheet h4{font-size:26px}.sheet .mh b{background:#6cc5b4;display:inline-block;padding:4px 34px;border-radius:0 0 8px 8px;letter-spacing:.14em}.card,.way,.ctrl,.big,.cstage{border-radius:6px}")
F['gt']=dict(slug='game-terminal',title='Game Terminal',fonts='family=Bowlby+One&family=Lobster&family=Press+Start+2P',fh="'Bowlby One',sans-serif",hw='400',cover='gt_cover.jpg',logos={'logoL':'gt_l','logoD':'gt_l'},rad='8px',
 a=look('#24544a','#2d6559','#fbf7dc','#c4dccf','#417a6c','#1f4a41','#f3dc3d','#17191a','#122c27','#fbf7dc','#f3dc3d','#f3dc3d',ov('#122c27',.92,.2),ton='#d42323',tonink='#ffffff'),
 b=look('#14121f','#201d31','#f4f2ff','#b6b1d4','#3a3558','#191727','#f3dc3d','#17191a','#0a0913','#ffffff','#f3dc3d','#f3dc3d',ov('#0a0913',.9,.1),ton='#d42323',tonink='#ffffff'),
 c=look('#fbf3c4','#fffdee','#17191a','#57543a','#e0d48c','#f5e99d','#c81f1f','#ffffff','#17191a','#fffdee','#f3dc3d','#b01818',ov('#17191a',.9,.15),ton='#24544a',tonink='#fbf3c4'),
 sheet="--shbg:#4b8a7c;--shink:#ffffff;--shacc:#f3dc3d;--shbd:5px solid #f3dc3d;--sh4ink:#17191a;--sh4bg:#f3dc3d;--sh4al:center;--shrad:4px",css=".sheet{background:#2d6559}.sheet .mh b{font-size:40px}.sheet .ln em{color:#f3dc3d}")
F['fs']=dict(slug='fogg-street',title='Fogg Street Lawn Club',fonts='family=Uncial+Antiqua&family=Yellowtail',fh="'Uncial Antiqua',serif",hw='400',cover=None,logos={'logoL':'fs_l','logoD':'fs_d','lionL':'fs_lion_l','lionD':'fs_lion_d'},
 a=look('#f7f5ee','#ffffff','#141c38','#535b76','#dcd9cb','#edeade','#b41f2a','#ffffff','#16224f','#ffffff','#f2c230','#a31a25','radial-gradient(70% 100% at 80% 50%,#2c3f86,transparent)',ton='#f2c230',tonink='#16224f',heroart='lionL'),
 b=look('#101834','#1a2550','#f5f3ea','#b7bfdb','#34427a','#0d142b','#f2c230','#16224f','#090e20','#ffffff','#f2c230','#f2c230','radial-gradient(70% 100% at 80% 50%,#22306b,transparent)',ton='#b41f2a',tonink='#ffffff',heroart='lionL'),
 c=look('#17402a','#1f5237','#f5f5e9','#bcd3c2','#37694d','#123522','#f2c230','#14301f','#0d2818','#ffffff','#f2c230','#f2c230','radial-gradient(70% 100% at 80% 50%,#2a6a45,transparent)',ton='#b41f2a',tonink='#ffffff',heroart='lionL'),
 sheet="--shbg:#ffffff;--shink:#141414;--shacc:#16224f;--shbd:3px solid #141414;--sh4ink:#fff;--sh4bg:#16224f;--shrad:0",css=".hero{background-image:repeating-linear-gradient(90deg,rgba(255,255,255,.045) 0 54px,transparent 54px 108px)}.heroart img{max-height:440px}.sheet .mh img{max-width:min(280px,86%)}")
F['ht']=dict(slug='honky-tonk-central',title='Honky Tonk Central',fonts='family=Rye&family=Lobster',fh="'Rye',serif",hw='400',cover='ht_cover_b.jpg',logos={'logoL':'ht_l','logoD':'ht_d'},neon='ht_logo.jpg',coverpos='center 40%',
 a=look('#fdf8f3','#ffffff','#1b2350','#5a5f7d','#e5d9d2','#f6e9e4','#b8262c','#ffffff','#222f6c','#ffffff','#ffd7a8','#a81f26',ov('#1a2456',.95,.6),ton='#b8262c',tonink='#ffffff'),
 b=look('#0c0d16','#171a2c','#f5f3f0','#b5b9d0','#333858','#11131f','#e2343a','#ffffff','#05060c','#ffffff','#7fa0ff','#ff6a6f',ov('#05060c',.93,.35),ton='#2a3a82',tonink='#ffffff'),
 c=look('#2b1a10','#3b2517','#fbeedd','#d6bb9f','#5a3b26','#23150c','#f0b03f','#2b1a10','#170d06','#fbeedd','#f0b03f','#f0b03f',ov('#170d06',.94,.4),ton='#b8262c',tonink='#ffffff'),
 sheet="--shbg:#ffffff;--shink:#222f6c;--shacc:#b8262c;--shbd:10px solid #b8262c;--sh4ink:#b8262c;--sh4p:0;--shrad:16px",css=".sheet{outline:3px dashed #222f6c;outline-offset:-22px;padding:34px clamp(26px,4vw,40px) 30px}.sheet h4{font-size:25px}")
F['tb']=dict(slug='this-bar',title='Morgan Wallen’s This Bar',fonts='family=Bebas+Neue&family=Alfa+Slab+One&family=Rye',fh="'Bebas Neue',sans-serif",hw='400',cover='tb_cover.jpg',logos={'logoL':'tb_l','logoD':'tb_d','stackL':'tb_sl','stackD':'tb_sd'},stock='tb_stock.jpg',ht='uppercase',coverpos='center 60%',
 a=look('#151412','#1f1d1a','#f1ede0','#b9b3a1','#34302a','#1a1815','#ff8200','#141210','#0c0b0a','#e3dfc8','#ffbc7d','#ff8200',ov('#0c0b0a',.94,.45),ton='#ff8200',tonink='#141210'),
 b=look('#f7f6f0','#ffffff','#1d2a30','#5c6368','#dfddd8','#ebeae4','#34657f','#ffffff','#1d2a30','#f7f6f0','#ffbc7d','#c96500',ov('#14222b',.93,.45),ton='#34657f',tonink='#ffffff'),
 c=look('#14212a','#1b2d38','#eef1f2','#a9bcc6','#2d4552','#101b22','#e3dfc8','#14212a','#0b141a','#e3dfc8','#ff8200','#ff8200',ov('#0b141a',.93,.4),ton='#e3dfc8',tonink='#14212a'),
 sheet="--shbg:#e9e2c9 repeating-linear-gradient(0deg,transparent 0 46px,rgba(120,80,30,.10) 46px 47px);--shink:#1d1c1a;--shacc:#94450b;--shbd:3px solid #1d1c1a;--sh4ink:#94450b;--sh4p:0;--shrad:6px;--shlogo:logoD",
 css="h1,h2,h3{letter-spacing:.01em}.sheet{outline:2px dashed #1d1c1a;outline-offset:-14px}.sheet h4{font-size:26px}.sheet .mh b{font-family:'Rye',serif;font-size:30px}")
F['ho']=dict(slug='honest-outdoors',title='Honest Outdoors Oklahoma',fonts='family=Smokum&family=Playfair+Display:ital,wght@1,700',fh="'Smokum',serif",hw='400',cover=None,logos={'logoL':'ho_l','logoD':'ho_d'},ht='uppercase',
 a=look('#2a1a0b','#3a2512','#f6ead6','#cdb595','#5a3c1e','#23160a','#f36f21','#1f1307','#1a0f05','#f6ead6','#ff8a3d','#f36f21','radial-gradient(70% 100% at 78% 55%,rgba(243,111,33,.38),transparent)',ton='#f36f21',tonink='#1f1307'),
 b=look('#fbf4e8','#ffffff','#2a1a0b','#6b5440','#e8d6bd','#f5e6cf','#e8601c','#ffffff','#452c0d','#fbf4e8','#fb7a05','#c94e12','radial-gradient(70% 100% at 78% 55%,rgba(251,122,5,.35),transparent)',ton='#452c0d',tonink='#fbf4e8'),
 c=look('#fb7a05','#fff3e4','#1f1307','#4a2c10','#d9660a','#f06e00','#452c0d','#ffffff','#452c0d','#fff3e4','#ffb066','#452c0d','radial-gradient(70% 100% at 78% 55%,rgba(251,122,5,.4),transparent)',ton='#1f1307',tonink='#fb7a05'),
 sheet="--shbg:#f6ead6;--shink:#2a1a0b;--shacc:#c94e12;--shbd:3px solid #2a1a0b;--sh4ink:#c94e12;--sh4p:0",css="h1{letter-spacing:.02em}.hero{background-image:repeating-linear-gradient(90deg,rgba(255,255,255,.03) 0 2px,transparent 2px 64px)}")
F['sm']=dict(slug='6-strings-and-me',title='6 Strings & Me',fonts='family=Rye&family=Playfair+Display:ital,wght@1,700',fh="'Rye',serif",hw='400',cover=None,logos={'logoL':'sm_l','logoD':'sm_d'},
 a=look('#231817','#2f201d','#f4e9d2','#c9b79a','#4a352c','#1c1312','#d9a94e','#1b120d','#160f0e','#f4e9d2','#f3d98f','#d9a94e','radial-gradient(70% 100% at 78% 55%,rgba(217,169,78,.32),transparent)',ton='#d9a94e',tonink='#1b120d'),
 b=look('#f6efdc','#fffaf0','#2b1d14','#6b5643','#e6d7b5','#efe3c3','#b07d1c','#ffffff','#231817','#f4e9d2','#f3d98f','#8a5a12','radial-gradient(70% 100% at 78% 55%,rgba(217,169,78,.30),transparent)',ton='#231817',tonink='#f4e9d2'),
 c=look('#0d1220','#141b2e','#eef1fb','#a8b1cc','#26304d','#0a0f1a','#e8b75a','#0d1220','#070b14','#eef1fb','#ffe3a1','#e8b75a','radial-gradient(70% 100% at 78% 55%,rgba(232,183,90,.30),transparent)',ton='#e8b75a',tonink='#0d1220'),
 sheet="--shbg:#f4e9d2;--shink:#231817;--shacc:#8a5a12;--shbd:3px solid #231817;--sh4ink:#8a5a12;--sh4p:0",css="h1{letter-spacing:.01em}")
