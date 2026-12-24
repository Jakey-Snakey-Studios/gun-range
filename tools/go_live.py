# Copy the test page over the live game: next/src -> src, next/index.src.html -> index.src.html, then build index.html.
# python tools/go_live.py        (the version is read from next/src/main.js; nothing is pushed)
import glob, os, re, subprocess, sys
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(root)
rd = lambda p: open(p, encoding='utf-8', newline='').read()
def wr(p, s): open(p, 'w', encoding='utf-8', newline='').write(s)
v = re.search(r"VERSION = '([0-9.]+)'", rd('next/src/main.js')).group(1)
new = {os.path.basename(f) for f in glob.glob('next/src/*.js')}
# the live files sit one folder higher, so the shared libraries are one step up instead of two
for f in sorted(new): wr('src/' + f, rd('next/src/' + f).replace("'../../lib/", "'../lib/"))
left = {os.path.basename(f) for f in glob.glob('src/*.js')} - new
wr('index.src.html', rd('next/index.src.html'))
subprocess.run([sys.executable, 'tools/build_index.py', v], check=True)
far = [f for f in glob.glob('src/*.js') if '../../' in rd(f)]
lost = [m for f in glob.glob('src/*.js') for m in re.findall(r"from '(\.\.?/[^']+)'", rd(f)) if not os.path.exists(os.path.join('src', m))]
page = rd('index.html'); lost += [m for m in re.findall(r'"(\./(?:src|lib)/[^"?]+\.js)\?v=', page) if not os.path.exists(m)]
print('live copy', v, '| files', len(new), '| no longer in the test page:', sorted(left) or 'none', '| reaching outside the game:', far or 'none', '| missing:', sorted(set(lost)) or 'none', '| test-page marks:', page.count('next/') + page.count('noindex'))
sys.exit(1 if far or lost or 'next/' in page or 'noindex' in page else 0)
