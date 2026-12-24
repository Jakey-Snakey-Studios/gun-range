# Pack only some parts of a Poly Haven model from the library.  python tools/pack_part.py <id> <node regex> <out name> [max texture px]
import json,sys,os,glob,re,urllib.parse
here=os.path.dirname(os.path.abspath(__file__)); ns={}; exec(open(os.path.join(here,'fetch_ph.py'),encoding='utf-8').read().split("mode, outd, res")[0],ns)
aid,rx,out=sys.argv[1:4]; cap=int(sys.argv[4]) if len(sys.argv)>4 else 512
g=glob.glob('C:/Users/jayda/Downloads/Game Assets/Models/Poly Haven/'+aid+'/*.gltf')[0]; j=json.load(open(g)); d=os.path.dirname(g); rd=lambda u:open(os.path.join(d,urllib.parse.unquote(u)),'rb').read()
B=[rd(b['uri']) for b in j['buffers']]; keep=[n for n in j['nodes'] if 'mesh' in n and re.search(rx,n['name'])]; blob=bytearray(); V=[]; A=[]; M=[]; mats={}; amap={}
SZ={5126:4,5125:4,5123:2,5121:1}; NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}
def ac(i):
    if i in amap: return amap[i]
    a=dict(j['accessors'][i]); v=j['bufferViews'][a['bufferView']]; n=SZ[a['componentType']]*NC[a['type']]; st=v.get('byteStride',n) or n; o=v.get('byteOffset',0)+a.pop('byteOffset',0); b=B[v['buffer']]
    raw=b[o:o+n*a['count']] if st==n else b''.join(b[o+k*st:o+k*st+n] for k in range(a['count']))
    while len(blob)%4: blob.append(0)
    V.append({'buffer':0,'byteOffset':len(blob),'byteLength':len(raw)}); blob.extend(raw); a['bufferView']=len(V)-1; A.append(a); amap[i]=len(A)-1; return amap[i]
for n in keep:
    m=j['meshes'][n['mesh']]; P=[]
    for p in m['primitives']: P.append({'attributes':{k:ac(v) for k,v in p['attributes'].items() if k!='TANGENT'},'indices':ac(p['indices']),'material':mats.setdefault(p['material'],len(mats))})
    n['mesh']=len(M); M.append({'name':n['name'],'primitives':P})
lo=[min(n.get('translation',[0,0,0])[k] for n in keep) for k in (0,2)]; hi=[max(n.get('translation',[0,0,0])[k] for n in keep) for k in (0,2)]
for n in keep: t=n.get('translation',[0,0,0]); n['translation']=[t[0]-(lo[0]+hi[0])/2,t[1],t[2]-(lo[1]+hi[1])/2]; n.pop('children',None)
MT=[j['materials'][i] for i in mats]; js=json.dumps(MT); tex=sorted({int(x) for x in re.findall(r'"index": (\d+)',js)}); T=[dict(j['textures'][i]) for i in tex]; im=[]; 
def rm(o):
    if isinstance(o,dict):
        for k,v in o.items():
            if k=='index': o[k]=tex.index(v)
            else: rm(v)
    elif isinstance(o,list): [rm(v) for v in o]
rm(MT); src=[]
for t in T:
    if t['source'] not in src: src.append(t['source'])
    t['source']=src.index(t['source'])
IM=[j['images'][s] for s in src]; files={x['uri']:rd(x['uri']) for x in IM}; files['x.bin']=bytes(blob)
o={k:j[k] for k in ('asset','extensionsUsed','samplers') if k in j}; o.update(scene=0,scenes=[{'nodes':list(range(len(keep)))}],nodes=keep,meshes=M,accessors=A,bufferViews=V,materials=MT,textures=T,images=IM,buffers=[{'uri':'x.bin','byteLength':len(blob)}])
print(out,ns['pack'](o,files,os.path.join(here,'..','assets','props',out+'.glb'),cap))
