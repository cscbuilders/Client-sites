import json, struct, os, sys
CITY='/home/claude/dl/KayKit-City-Builder-Bits-1.0/addons/kaykit_city_builder_bits/Assets/gltf/'
HEX='/home/claude/dl/hex/addons/kaykit_medieval_hexagon_pack/Assets/gltf/decoration/nature/'
PICK=[('c',CITY,n) for n in ['streetlight','bench','firehydrant','trash_A','dumpster','bush','watertower','car_sedan','car_hatchback','car_stationwagon','car_taxi','trafficlight_A','box_A']]+[('h',HEX,n) for n in ['tree_single_A','tree_single_B','rock_single_A','rock_single_C','mountain_A_grass_trees','mountain_B_grass','cloud_big','cloud_small','waterlily_A','waterplant_A','hill_single_A']]
out={'asset':{'version':'2.0'},'scene':0,'scenes':[{'nodes':[]}],'nodes':[],'meshes':[],'accessors':[],'bufferViews':[],'buffers':[{}],'materials':[{'name':'c','pbrMetallicRoughness':{'metallicFactor':0,'roughnessFactor':1}},{'name':'h','pbrMetallicRoughness':{'metallicFactor':0,'roughnessFactor':1}}]}
blob=bytearray(); info={}
for pre,d,n in PICK:
    g=json.load(open(d+n+'.gltf')); assert len(g['buffers'])==1, n
    bin_=open(d+g['buffers'][0]['uri'],'rb').read()
    while len(blob)%4: blob.append(0)
    base=len(blob); blob+=bin_
    bv0=len(out['bufferViews']); ac0=len(out['accessors']); me0=len(out['meshes']); no0=len(out['nodes'])
    for bv in g['bufferViews']:
        bv=dict(bv); bv['buffer']=0; bv['byteOffset']=bv.get('byteOffset',0)+base; out['bufferViews'].append(bv)
    for a in g['accessors']:
        a=dict(a)
        if 'bufferView' in a: a['bufferView']+=bv0
        out['accessors'].append(a)
    mn=[1e9]*3; mx=[-1e9]*3
    for m in g['meshes']:
        m=json.loads(json.dumps(m))
        for p in m['primitives']:
            p['attributes']={k:v+ac0 for k,v in p['attributes'].items() if k in ('POSITION','NORMAL','TEXCOORD_0')}
            if 'indices' in p: p['indices']+=ac0
            p['material']=0 if pre=='c' else 1
            a=out['accessors'][p['attributes']['POSITION']]
            mn=[min(mn[i],a['min'][i]) for i in range(3)]; mx=[max(mx[i],a['max'][i]) for i in range(3)]
        out['meshes'].append(m)
    for nd in g['nodes']:
        nd=dict(nd)
        if 'mesh' in nd: nd['mesh']+=me0
        if 'children' in nd: nd['children']=[c+no0 for c in nd['children']]
        nd.pop('skin',None); out['nodes'].append(nd)
    roots=[r+no0 for r in g['scenes'][g.get('scene',0)]['nodes']]
    out['nodes'].append({'name':pre+'_'+n,'children':roots}); out['scenes'][0]['nodes'].append(len(out['nodes'])-1)
    info[pre+'_'+n]=[round(mx[i]-mn[i],2) for i in range(3)]+[round(mn[1],2)]
    assert 'skins' not in g and 'animations' not in g, n
while len(blob)%4: blob.append(0)
out['buffers'][0]={'byteLength':len(blob)}
js=json.dumps(out,separators=(',',':')).encode()
while len(js)%4: js+=b' '
glb=struct.pack('<III',0x46546C67,2,12+8+len(js)+8+len(blob))+struct.pack('<II',len(js),0x4E4F534A)+js+struct.pack('<II',len(blob),0x004E4942)+bytes(blob)
open('live/models/pack1.glb','wb').write(glb); print(len(glb)); print(json.dumps(info))
