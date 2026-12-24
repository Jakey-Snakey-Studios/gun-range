# Merge several models into one game file. Each input becomes a top node with its own name; pictures are shared, shrunk and saved as WebP. Animations and skins are kept.
# TEXDIRS=dir;dir gives more places to look for pictures.  python tools/pack_set.py out.glb maxpx "name=path[|node regex to keep]" ...
import sys,json,struct,os,re,io,hashlib,urllib.parse,copy
from PIL import Image
out,cap=sys.argv[1],int(sys.argv[2]); blob=bytearray(); O={'asset':{'version':'2.0','generator':'pack_set'},'scene':0,'scenes':[{'nodes':[]}],'nodes':[],'meshes':[],'materials':[],'textures':[],'images':[],'samplers':[{'magFilter':9729,'minFilter':9987,'wrapS':10497,'wrapT':10497}],'accessors':[],'bufferViews':[],'skins':[],'animations':[]}
SZ={5126:4,5125:4,5123:2,5122:2,5121:1,5120:1}; NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}; IMG={}; TEX={}; MAT={}
def add(raw):
    while len(blob)%4: blob.append(0)
    O['bufferViews'].append({'buffer':0,'byteOffset':len(blob),'byteLength':len(raw)}); blob.extend(raw); return len(O['bufferViews'])-1
for arg in sys.argv[3:]:
    name,p=arg.split('=',1); p,_,rx=p.partition('|'); d=os.path.dirname(p); b=open(p,'rb').read()
    if b[:4]==b'glTF': n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); B=[b[28+n:]]
    else:
        j=json.loads(b); B=[]
        for x in j['buffers']:
            u=x['uri']
            if u.startswith('data:'): import base64; B.append(base64.b64decode(u.split(',',1)[1]))
            else: B.append(open(os.path.join(d,urllib.parse.unquote(u)),'rb').read())
    N=j['nodes']; par={c:i for i,x in enumerate(N) for c in x.get('children',[])}; keep=set()
    joints={k for s in j.get('skins',[]) for k in s['joints']}|{s['skeleton'] for s in j.get('skins',[]) if 'skeleton' in s}
    for i,x in enumerate(N):
        if ('mesh' in x and (not rx or re.search(rx,x.get('name','')))) or i in joints:
            k=i
            while k is not None and k not in keep: keep.add(k); k=par.get(k)
    ids=sorted(keep); nm={o:len(O['nodes'])+1+q for q,o in enumerate(ids)}; am={}; mm={}
    def ac(i):
        if i in am: return am[i]
        a=copy.deepcopy(j['accessors'][i]); n=SZ[a['componentType']]*NC[a['type']]; a.pop('sparse',None)
        if 'bufferView' in a:
            v=j['bufferViews'][a['bufferView']]; st=v.get('byteStride',n) or n; o=v.get('byteOffset',0)+a.pop('byteOffset',0); q=B[v['buffer']]
            raw=q[o:o+n*a['count']] if st==n else b''.join(q[o+k*st:o+k*st+n] for k in range(a['count']))
        else: raw=bytes(n*a['count'])
        a['bufferView']=add(raw); O['accessors'].append(a); am[i]=len(O['accessors'])-1; return am[i]
    def tx(i,role):
        s=j['textures'][i]; s=s.get('extensions',{}).get('EXT_texture_webp',s)['source']; im=j['images'][s]
        if 'bufferView' in im: v=j['bufferViews'][im['bufferView']]; raw=B[v['buffer']][v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']]
        else:
            u=os.path.join(d,urllib.parse.unquote(im['uri']))
            for q in os.environ.get('TEXDIRS','').split(';'):
                if not os.path.exists(u): u=os.path.join(q,os.path.basename(u))
            raw=open(u,'rb').read()
        h=hashlib.md5(raw).hexdigest()+role
        if h not in TEX:
            I=Image.open(io.BytesIO(raw)); I=I.convert('RGBA' if I.mode in('RGBA','LA','P') and role=='c' and I.convert('RGBA').getextrema()[3][0]<250 else 'RGB'); c=cap if role in 'cn' else max(256,cap//2)
            if max(I.size)>c: k=c/max(I.size); I=I.resize((max(1,round(I.width*k)),max(1,round(I.height*k))),Image.LANCZOS)
            w=io.BytesIO(); I.save(w,'WEBP',quality=88 if role=='n' else 82,method=5); O['images'].append({'bufferView':add(w.getvalue()),'mimeType':'image/webp'}); O['textures'].append({'sampler':0,'extensions':{'EXT_texture_webp':{'source':len(O['images'])-1}}}); TEX[h]=len(O['textures'])-1
        return TEX[h]
    def mat(i):
        m=copy.deepcopy(j['materials'][i]); m.pop('extras',None); m['extensions']={k:v for k,v in m.get('extensions',{}).items() if k in('KHR_materials_emissive_strength','KHR_materials_unlit')}
        if not m['extensions']: m.pop('extensions')
        P=m.get('pbrMetallicRoughness',{})
        for o,k,r in((P,'baseColorTexture','c'),(P,'metallicRoughnessTexture','r'),(m,'normalTexture','n'),(m,'occlusionTexture','r'),(m,'emissiveTexture','e')):
            if k in o: o[k]['index']=tx(o[k]['index'],r); o[k].pop('extensions',None)
        s=json.dumps(m,sort_keys=True)
        if s not in MAT: O['materials'].append(m); MAT[s]=len(O['materials'])-1
        return MAT[s]
    def mesh(i):
        if i in mm: return mm[i]
        P=[]
        for p2 in j['meshes'][i]['primitives']:
            q={'attributes':{k:ac(v) for k,v in p2['attributes'].items() if k!='TANGENT' and not re.match(r'TEXCOORD_[2-9]',k)}}
            if 'indices' in p2: q['indices']=ac(p2['indices'])
            if 'material' in p2: q['material']=mat(p2['material'])
            if 'mode' in p2: q['mode']=p2['mode']
            P.append(q)
        O['meshes'].append({'name':j['meshes'][i].get('name',''),'primitives':P}); mm[i]=len(O['meshes'])-1; return mm[i]
    sk0=len(O['skins']); root={'name':name,'children':[nm[i] for i in ids if par.get(i) not in keep]}; O['scenes'][0]['nodes'].append(len(O['nodes'])); O['nodes'].append(root); used=set()
    for i in ids:
        x={k:v for k,v in N[i].items() if k in('name','translation','rotation','scale','matrix')}; ch=[nm[c] for c in N[i].get('children',[]) if c in keep]
        if ch: x['children']=ch
        if 'mesh' in N[i] and (not rx or re.search(rx,N[i].get('name',''))):
            x['mesh']=mesh(N[i]['mesh'])
            if 'skin' in N[i]: x['skin']=sk0+N[i]['skin']
        O['nodes'].append(x)
    for s in j.get('skins',[]):
        y={'joints':[nm[k] for k in s['joints']]}
        if 'inverseBindMatrices' in s: y['inverseBindMatrices']=ac(s['inverseBindMatrices'])
        if 'skeleton' in s: y['skeleton']=nm[s['skeleton']]
        O['skins'].append(y)
    for a in j.get('animations',[]):
        ch=[c for c in a['channels'] if c['target'].get('node') in keep]
        if ch: O['animations'].append({'name':name+':'+a.get('name','a'),'channels':[{'sampler':c['sampler'],'target':{'node':nm[c['target']['node']],'path':c['target']['path']}} for c in ch],'samplers':[{**s,'input':ac(s['input']),'output':ac(s['output'])} for s in a['samplers']]})
O['extensionsUsed']=['EXT_texture_webp']; O['buffers']=[{'byteLength':len(blob)}]
for k in [k for k,v in O.items() if v==[]]: del O[k]
js=json.dumps(O,separators=(',',':')).encode(); js+=b' '*(-len(js)%4); blob+=b'\0'*(-len(blob)%4)
os.makedirs(os.path.dirname(out) or '.',exist_ok=True); open(out,'wb').write(b'glTF'+struct.pack('<II',2,28+len(js)+len(blob))+struct.pack('<I',len(js))+b'JSON'+js+struct.pack('<I',len(blob))+b'BIN\0'+blob)
print(out,(28+len(js)+len(blob))//1024,'KB',len(O['meshes']),'meshes',len(O.get('images',[])),'pictures',[a['name'] for a in O.get('animations',[])][:20])
