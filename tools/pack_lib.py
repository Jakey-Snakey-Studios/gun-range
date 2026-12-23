# Pack Poly Haven (CC0) models from the studio library into single GLBs with WebP textures.  python tools/pack_lib.py <max texture px> id [id ...]
import json,os,sys,glob,re,urllib.parse
here=os.path.dirname(os.path.abspath(__file__)); src=open(os.path.join(here,'fetch_ph.py'),encoding='utf-8').read(); ns={}; exec(src.split("mode, outd, res")[0],ns)
LIB='C:/Users/jayda/Downloads/Game Assets/Models/Poly Haven/'
def go(aid,cap):
    g=glob.glob(LIB+aid+'/*.gltf')[0]; j=json.load(open(g)); files={}
    for x in j['buffers']+j.get('images',[]): files[x['uri']]=open(os.path.join(os.path.dirname(g),urllib.parse.unquote(x['uri'])),'rb').read()
    acc=j['accessors']; names=[]
    for n in j['nodes']:
        if 'mesh' in n:
            a=acc[j['meshes'][n['mesh']]['primitives'][0]['attributes']['POSITION']]; names.append('%s t%s [%s]'%(n.get('name'),[round(v,1) for v in n.get('translation',[0,0,0])],' '.join('%.2f..%.2f'%(p,q) for p,q in zip(a['min'],a['max']))))
    t,s=ns['pack'](j,files,os.path.join(here,'..','assets','props',aid+'.glb'),cap); return '%s: %d tris %d KB\n   '%(aid,t,s//1024)+'\n   '.join(names[:14])
if __name__=='__main__':
    from concurrent.futures import ProcessPoolExecutor
    with ProcessPoolExecutor(6) as ex:
        for r in ex.map(go,sys.argv[2:],[int(sys.argv[1])]*len(sys.argv[2:])): print(r)
