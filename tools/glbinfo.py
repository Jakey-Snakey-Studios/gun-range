import sys,json,struct
for f in sys.argv[1:]:
    b=open(f,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); A=j['accessors']; t=0; lo=[9e9]*3; hi=[-9e9]*3
    for m in j['meshes']:
        for p in m['primitives']:
            t+=A[p['indices']]['count']//3 if 'indices' in p else 0
    print(f.split('/')[-1],len(b)//1024,'KB',t,'tris',[x.get('name') for x in j['nodes']][:6],len(j.get('images',[])),'img',[ (A[p['attributes']['POSITION']]['min'],A[p['attributes']['POSITION']]['max']) for m in j['meshes'][:1] for p in m['primitives'][:1]],j['nodes'][0].get('scale'),j.get('extensionsUsed'))
