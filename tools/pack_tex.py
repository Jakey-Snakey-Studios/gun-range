# ambientCG / Poly Haven surface sets from the library -> assets/tex/*_c|_n|_r.webp (1K).  python tools/pack_tex.py name [name ...]
import sys,glob,os
from PIL import Image
L='C:/Users/jayda/Downloads/Game Assets/Textures/'; O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets','tex')
for n in sys.argv[1:]:
    for s,pats,q in (('c',('*_Color.jpg','*_diff_*'),86),('n',('*NormalGL.jpg','*_nor_gl_*'),92),('r',('*_Roughness.jpg','*_rough_*'),82)):
        f=[x for p in pats for x in glob.glob(L+n+'/'+p)]
        if not f: print('missing',n,s); continue
        im=Image.open(f[0]).convert('RGB'); im.thumbnail((1024,1024)); im.save(os.path.join(O,n+'_'+s+'.webp'),quality=q)
    print(n)
