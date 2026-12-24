# Gloved hands and pistol ("Pistol Animations (BLENDER)" by martinezequielgorno, Sketchfab, CC BY 4.0) -> assets/fp/fp_gloves.glb. Keeps Idle, Fire and Reload_Fast; loose rounds dropped.   python tools/pack_hands.py
import json,os,io,numpy as np
from PIL import Image
here=os.path.dirname(os.path.abspath(__file__)); ns={}; exec(open(os.path.join(here,'fetch_ph.py'),encoding='utf-8').read().split("mode, outd, res")[0],ns)
d='C:/Users/jayda/Downloads/Game Assets/Models/FPS/Pistol Animations (martinezequielgorno)/'; j=json.load(open(d+'scene.gltf',encoding='utf-8')); B=open(d+'scene.bin','rb').read()
for n in j['nodes']:
    if 'mesh' in n and j['materials'][j['meshes'][n['mesh']]['primitives'][0]['material']]['name'][:5] in ('shell','bulle'): n.pop('mesh'); n.pop('skin',None)
used=sorted({n['mesh'] for n in j['nodes'] if 'mesh' in n}); j['meshes']=[j['meshes'][i] for i in used]
for n in j['nodes']:
    if 'mesh' in n: n['mesh']=used.index(n['mesh'])
j['animations']=[a for a in j['animations'] if a['name'] in ('Idle','Fire','Reload_Fast')]
SZ={5126:4,5125:4,5123:2,5121:1}; NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}; blob=bytearray(); V=[]; A=[]; M={}
def ac(i):
    if i in M: return M[i]
    a=dict(j['accessors'][i]); v=j['bufferViews'][a['bufferView']]; n=SZ[a['componentType']]*NC[a['type']]; st=v.get('byteStride') or n; o=v.get('byteOffset',0)+a.pop('byteOffset',0)
    r=np.lib.stride_tricks.as_strided(np.frombuffer(B,np.uint8)[o:],(a['count'],n),(st,1)).tobytes()
    while len(blob)%4: blob.append(0)
    V.append({'buffer':0,'byteOffset':len(blob),'byteLength':len(r)}); blob.extend(r); a['bufferView']=len(V)-1; A.append(a); M[i]=len(A)-1; return M[i]
for m in j['meshes']:
    for p in m['primitives']: p['attributes']={k:ac(v) for k,v in p['attributes'].items() if k!='TANGENT' and k!='TEXCOORD_1'}; p['indices']=ac(p['indices'])
for s in j['skins']: s['inverseBindMatrices']=ac(s['inverseBindMatrices'])
for a in j['animations']:
    for s in a['samplers']: s['input']=ac(s['input']); s['output']=ac(s['output'])
mt=j['materials'][:5]; mt[0]['name']='watch'; mt[1]['name']='arms'; mt[2]['name']='sleeve'; mt[3]['name']='grip'; mt[4]['name']='steel'
for m in mt[:3]: m.pop('extensions',None); m['pbrMetallicRoughness'].update(metallicFactor=0,roughnessFactor=.52)
mt[0]['pbrMetallicRoughness'].update(metallicFactor=.6,roughnessFactor=.35); mt[2]['pbrMetallicRoughness']['roughnessFactor']=.85; [m.pop('doubleSided',None) for m in mt[3:]]
im=[]; tx=[]
def rm(o):
    for k,v in (o.items() if isinstance(o,dict) else []):
        if k=='index':
            u=j['images'][j['textures'][v]['source']]['uri']
            if u not in im: im.append(u); tx.append({'source':len(tx),'sampler':0})
            o[k]=im.index(u)
        else: rm(v)
[rm(m) for m in mt]; files={'x.bin':bytes(blob)}
for u in im:
    p=Image.open(d+u).convert('RGB')
    if 'arm-diff.tif_base' in u or 'sleeve-diff.tif_base' in u: # the leather and cloth are painted almost black: lift them so folds show indoors
        a=np.asarray(p).astype(np.float32); w=a.shape[1]; k=np.ones(w); k[:int(w*.5) if 'arm' in u else w]=0; k=k[None,:,None]; a=a*k+(np.minimum(a*1.7+16,255))*(1-k); p=Image.fromarray(a.astype(np.uint8))
    if 'material' in u and p.width>1024: p=p.resize((1024,1024),Image.LANCZOS)
    o=io.BytesIO(); p.save(o,'PNG'); files[u]=o.getvalue()
o={'asset':{'version':'2.0'},**{k:j[k] for k in ('scene','scenes','nodes','meshes','skins','animations')},'accessors':A,'bufferViews':V,'materials':mt,'samplers':[{'magFilter':9729,'minFilter':9987}],'textures':tx,'images':[{'uri':u} for u in im],'buffers':[{'uri':'x.bin','byteLength':len(blob)}]}
f=os.path.join(here,'..','assets','fp','fp_gloves.glb'); ns['pack'](o,files,f,2048); print(os.path.getsize(f)//1024,'KB')
