# The walnut semi-auto, the match pistol and the scoped rifle (Sketchfab, CC BY 4.0) -> assets/fp/*.glb, in metres, muzzle down -Z, moving parts kept apart.
# python -I tools/pack_guns.py [fp_rifle.glb ...]   no names = all of them
import json,os,sys,numpy as np
here=os.path.dirname(os.path.abspath(__file__)); ns={}; exec(open(os.path.join(here,'fetch_ph.py'),encoding='utf-8').read().split("mode, outd, res")[0],ns)
LIB='C:/Users/jayda/Downloads/Game Assets/Models/Guns/Sketchfab (CC BY)/'
def mat(n):
    if 'matrix' in n: return np.array(n['matrix']).reshape(4,4).T
    x,y,z,w=n.get('rotation',[0,0,0,1]); s=n.get('scale',[1,1,1]); M=np.eye(4)
    M[:3,:3]=np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])*np.array(s); M[:3,3]=n.get('translation',[0,0,0]); return M
def gun(folder,out,parts,X,cap,alpha):
    if sys.argv[1:] and out not in sys.argv[1:]: return
    d=LIB+folder+'/'; j=json.load(open(d+'scene.gltf',encoding='utf-8')); B=[open(d+b['uri'],'rb').read() for b in j['buffers']]; W={}
    def go(i,P):
        W[i]=P@mat(j['nodes'][i]); [go(c,W[i]) for c in j['nodes'][i].get('children',[])]
    [go(r,X) for r in j['scenes'][0]['nodes']]
    T={5126:np.float32,5125:np.uint32,5123:np.uint16}; N={'SCALAR':1,'VEC2':2,'VEC3':3}
    def rd(i):
        a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]; t=T[a['componentType']]; n=N[a['type']]; o=v.get('byteOffset',0)+a.get('byteOffset',0); st=v.get('byteStride',0) or n*t().itemsize
        r=np.frombuffer(B[v['buffer']][o:o+st*(a['count']-1)+n*t().itemsize],np.uint8); r=np.lib.stride_tricks.as_strided(r,(a['count'],n*t().itemsize),(st,1)).copy(); return r.view(t).reshape(a['count'],n)
    blob=bytearray(); V=[]; A=[]; M=[]; ND=[]; ms=[]
    def put(x,ty,ct,mm=False):
        while len(blob)%4: blob.append(0)
        V.append({'buffer':0,'byteOffset':len(blob),'byteLength':x.nbytes}); blob.extend(x.tobytes()); a={'bufferView':len(V)-1,'componentType':ct,'count':len(x),'type':ty}
        if mm: a.update(min=x.min(0).tolist(),max=x.max(0).tolist())
        A.append(a); return len(A)-1
    for name,ids in parts.items():
        if ids is None: ids=[i for i,n in enumerate(j['nodes']) if 'mesh' in n and i in W and not any(i in (q or []) for q in parts.values())]
        P=[];Q=[];U=[];I=[];k=0; m0=None
        for i in ids:
            p=j['meshes'][j['nodes'][i]['mesh']]['primitives'][0]; m0=p['material']; m=W[i]; a=p['attributes']; v=rd(a['POSITION'])@m[:3,:3].T+m[:3,3]; n=rd(a['NORMAL'])@np.linalg.inv(m[:3,:3]); n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9); P.append(v);Q.append(n);U.append(rd(a['TEXCOORD_0']));I.append(rd(p['indices']).reshape(-1).astype(np.uint32)+k); k+=len(v)
        P=np.concatenate(P).astype(np.float32); print(' ',name,len(np.concatenate(I))//3,P.min(0).round(4),P.max(0).round(4))
        M.append({'name':name,'primitives':[{'attributes':{'POSITION':put(P,'VEC3',5126,True),'NORMAL':put(np.concatenate(Q).astype(np.float32),'VEC3',5126),'TEXCOORD_0':put(np.concatenate(U).astype(np.float32),'VEC2',5126)},'indices':put(np.concatenate(I),'SCALAR',5125),'material':ms.index(m0) if m0 in ms else (ms.append(m0) or len(ms)-1)}]}); ND.append({'name':name,'mesh':len(M)-1})
    mts=[j['materials'][m] for m in ms]; im=[]; tx=[]
    def rm(o):
        for k,v in (o.items() if isinstance(o,dict) else []):
            if k=='index':
                s=j['images'][j['textures'][v]['source']]['uri']
                if s not in im: im.append(s); tx.append({'source':len(tx),'sampler':0})
                o[k]=im.index(s)
            else: rm(v)
    for mt in mts:
        [mt.pop(k,None) for k in ('alphaMode','doubleSided')]; g=mt.pop('extensions',None); mt['name']='gun'
        if g: mt.clear(); mt.update(name='glass',pbrMetallicRoughness={'baseColorFactor':[.012,.016,.03,1],'metallicFactor':.0,'roughnessFactor':.06})
        rm(mt)
    files={'x.bin':bytes(blob),**{u:open(d+u,'rb').read() for u in im}}
    o={'asset':{'version':'2.0'},'scene':0,'scenes':[{'nodes':list(range(len(ND)))}],'nodes':ND,'meshes':M,'accessors':A,'bufferViews':V,'materials':mts,'samplers':[{'magFilter':9729,'minFilter':9987}],'textures':tx,'images':[{'uri':u} for u in im],'buffers':[{'uri':'x.bin','byteLength':len(blob)}]}
    f=os.path.join(here,'..','assets','fp',out); ns['pack'](o,files,f,cap); print(out,os.path.getsize(f)//1024,'KB')
E=np.eye(4)
gun('Italian Hunting Shotgun','fp_semi.glb',{'bolt':[9],'body':None},E,2048,0)
S=1.85e-4; X=np.diag([-S,S,-S,1.0]); X[:3,3]=[0,0,920*S]
gun('HK P9s Sport','fp_match.glb',{'body':[21,23,29],'trigger':[25],'hammer':[27],'slide':[33],'mag':[31]},X,2048,0)
# "Winchester Model 70" by martlab: already in metres. The loose cartridge (node 4) stays out
gun('Winchester Model 70','fp_rifle.glb',{'body':[6],'bolt':[10,12],'sleeve':[8],'scope':[14],'glass':[15]},E,2048,0)
