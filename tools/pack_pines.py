# Three pines (LOD1) out of LOLIPOP's CC BY pine pack, into assets/props/pines.glb.  python tools/pack_pines.py
import json,struct,io,os
from PIL import Image
f="C:/Users/jayda/Downloads/Game Assets/Models/Nature/Sketchfab/pine_pack.glb"; b=open(f,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); B=b[28+n:]
pick=['Pine_big_1','Pine_big_2','Pine_big_3']; blob=bytearray(); V=[];A=[];I=[];T=[];M=[];ME=[];N=[];im={};mm={}
def view(d,**k):
    while len(blob)%4: blob.append(0)
    V.append(dict(buffer=0,byteOffset=len(blob),byteLength=len(d),**k)); blob.extend(d); return len(V)-1
def acc(i):
    a=dict(j['accessors'][i]); v=j['bufferViews'][a['bufferView']]; sz={5126:4,5125:4,5123:2,5121:1}[a['componentType']]*{'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']]; st=v.get('byteStride',sz); o=v.get('byteOffset',0)+a.get('byteOffset',0)
    d=B[o:o+sz*a['count']] if st==sz else b''.join(B[o+k*st:o+k*st+sz] for k in range(a['count'])); a['bufferView']=view(d); a['byteOffset']=0; A.append(a); return len(A)-1
def tex(t,cap):
    s=j['textures'][t['index']]['source']
    if s not in im:
        v=j['bufferViews'][j['images'][s]['bufferView']]; p=Image.open(io.BytesIO(B[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']])); p.thumbnail((cap,cap),Image.LANCZOS); o=io.BytesIO(); p.save(o,'WEBP',quality=88); I.append(dict(bufferView=view(o.getvalue()),mimeType='image/webp')); T.append(dict(extensions={'EXT_texture_webp':{'source':len(I)-1}})); im[s]=len(T)-1
    r=dict(index=im[s]); 
    if 'texCoord' in t: r['texCoord']=t['texCoord']
    if 'extensions' in t: r['extensions']=t['extensions']
    return r
def mat(i):
    if i in mm: return mm[i]
    m=j['materials'][i]; p=m['pbrMetallicRoughness']; q=dict(name=m['name'],doubleSided=True,pbrMetallicRoughness=dict(metallicFactor=0,roughnessFactor=.95))
    if 'baseColorTexture' in p: q['pbrMetallicRoughness']['baseColorTexture']=tex(p['baseColorTexture'],1024)
    if 'normalTexture' in m: q['normalTexture']=tex(m['normalTexture'],1024)
    if 'Clusters' in m['name']: q['alphaMode']='MASK'; q['alphaCutoff']=.4
    M.append(q); mm[i]=len(M)-1; return mm[i]
for nm in pick:
    P=[]
    for nd in j['nodes']:
        if 'mesh' in nd and nd['name'].startswith(nm+'_LOD1'):
            for p in j['meshes'][nd['mesh']]['primitives']: P.append(dict(attributes={k:acc(v) for k,v in p['attributes'].items() if k in('POSITION','NORMAL','TEXCOORD_0','TANGENT')},indices=acc(p['indices']),material=mat(p['material'])))
    ME.append(dict(primitives=P)); N.append(dict(name=nm,mesh=len(ME)-1,rotation=[-.7071068,0,0,.7071068]))
while len(blob)%4: blob.append(0)
g=dict(asset={'version':'2.0'},extensionsUsed=['EXT_texture_webp','KHR_texture_transform'],extensionsRequired=['EXT_texture_webp'],scenes=[{'nodes':list(range(len(N)))}],scene=0,nodes=N,meshes=ME,materials=M,textures=T,images=I,accessors=A,bufferViews=V,buffers=[{'byteLength':len(blob)}])
s=json.dumps(g).encode(); s+=b' '*(-len(s)%4); o='assets/props/pines.glb'; open(o,'wb').write(struct.pack('<III',0x46546C67,2,28+len(s)+len(blob))+struct.pack('<II',len(s),0x4E4F534A)+s+struct.pack('<II',len(blob),0x4E4942)+bytes(blob)); print(os.path.getsize(o)//1024,'KB',[m['name'] for m in M],len(I))
