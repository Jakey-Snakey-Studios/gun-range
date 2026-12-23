# Leaf textures packed without transparency (black background): rebuild alpha from brightness and bleed the leaf colour outward.
# python tools/fix_leaf_alpha.py in.glb out.glb
import sys,io,json,struct,numpy as np
from PIL import Image, ImageFilter
f,o=sys.argv[1:3]; b=open(f,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); B=b[28+n:]
src=lambda t:(j['textures'][t].get('extensions',{}).get('EXT_texture_webp') or j['textures'][t])['source']
S={src(m['pbrMetallicRoughness']['baseColorTexture']['index']) for m in j['materials'] if 'baseColorTexture' in m['pbrMetallicRoughness']}; blob=bytearray()
iv={im['bufferView']:i for i,im in enumerate(j['images'])}
for k,v in enumerate(j['bufferViews']):
    d=B[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']]
    if k in iv and iv[k] in S:
        im=Image.open(io.BytesIO(d)); print(f.split('/')[-1],im.mode,im.size)
        if im.mode!='RGBA':
            c=im.convert('RGB'); a=np.asarray(c).max(2).astype(float); al=np.clip((a-14)/34,0,1); acc=np.asarray(c).astype(float)*al[...,None]; w=al.copy(); out=np.asarray(c).astype(float).copy(); fill=w>.6
            for r in (2,4,8,16,32):
                bl=lambda x:np.asarray(Image.fromarray(x.astype(np.float32)).filter(ImageFilter.BoxBlur(r)) if 0 else Image.fromarray((np.clip(x,0,255)).astype(np.uint8)).filter(ImageFilter.BoxBlur(r))).astype(float)
                ww=bl(w*255)/255; q=np.stack([bl(acc[...,i]) for i in range(3)],2)/np.maximum(ww,.004)[...,None]; m=(~fill)&(ww>.02); out[m]=q[m]; fill|=m
            r=Image.fromarray(np.dstack([np.clip(out,0,255),al*255]).astype(np.uint8),'RGBA'); s=io.BytesIO(); r.save(s,'WEBP',quality=90,alpha_quality=95,exact=True); d=s.getvalue()
    while len(blob)%4: blob.append(0)
    v['byteOffset']=len(blob); v['byteLength']=len(d); blob.extend(d)
for m in j['materials']: m['alphaMode']='MASK'; m['alphaCutoff']=.4
while len(blob)%4: blob.append(0)
j['buffers']=[{'byteLength':len(blob)}]; s=json.dumps(j).encode(); s+=b' '*(-len(s)%4); open(o,'wb').write(struct.pack('<III',0x46546C67,2,28+len(s)+len(blob))+struct.pack('<II',len(s),0x4E4F534A)+s+struct.pack('<II',len(blob),0x4E4942)+bytes(blob))
