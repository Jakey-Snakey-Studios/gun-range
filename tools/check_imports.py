# Every name a game file imports must really be exported by the file it comes from: a wrong one stops the whole game, and node --check does not see it.
# python tools/check_imports.py [next]
import re,os,sys
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..',*(sys.argv[1:2] or ['next']),'src'); src={f:open(os.path.join(D,f),encoding='utf8').read() for f in os.listdir(D) if f.endswith('.js')}; bad=0
def exports(f,seen=()):
    s=src[f]; E=set(re.findall(r'export\s+(?:async\s+)?(?:function\*?|class|const|let|var)\s+([\w$]+)',s))
    for m in re.findall(r'export\s+(?:const|let)\s+([^;]*);',s): E|=set(re.findall(r'(?:^|,\s)([\w$]+)\s*=',m))
    for b in re.findall(r'export\s*\{([^}]*)\}',s): E|={x.split(' as ')[-1].strip() for x in b.split(',') if x.strip()}
    for g in re.findall(r"export\s*\*\s*from\s*'\./([\w-]+\.js)'",s):
        if g not in seen: E|=exports(g,(*seen,f))
    return E
for f,s in src.items():
    for names,g in re.findall(r"import\s*\{([^}]*)\}\s*from\s*'\./([\w-]+\.js)'",s):
        if g not in src: print('NO FILE',f,g); bad+=1; continue
        miss={x.split(' as ')[0].strip() for x in names.split(',') if x.strip()}-exports(g)
        if miss: print('MISSING',f,'wants',', '.join(sorted(miss)),'from',g); bad+=1
print('imports ok' if not bad else '%d wrong'%bad); sys.exit(bool(bad))
