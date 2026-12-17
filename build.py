# La version site web du premier design (../the-girlss) : une seule page qui défile.
# Lit les fichiers du premier site sans les modifier.
import json, os, shutil

os.chdir(os.path.dirname(os.path.abspath(__file__)))
src = '../the-girlss/'

os.makedirs('img', exist_ok=True)
for name in os.listdir(src + 'img'):
    shutil.copy(src + 'img/' + name, 'img/' + name)
shutil.copy(src + 'style.css', 'style.css')

s = open(src + 'index.html', encoding='utf-8').read()

def sub(old, new):
    global s
    assert s.count(old) == 1, old
    s = s.replace(old, new)

sub('<link rel="stylesheet" href="journal.css">', '<link rel="stylesheet" href="web.css">')
sub('<main id="top">', '''<header class="top">
  <a class="brand" href="#top">thegirlss</a>
  <nav><a href="#contents">Contents</a><a href="#greenwashing">Greenwashing</a><a href="#hm">H&amp;M</a><a href="#proof">Data</a><a href="#shop">Shop smarter</a></nav>
  <span class="issue">Vol. 01 — 2026</span>
  <i class="progress"></i>
</header>

<main id="top">''')
a, b = s.index('<div class="fx" id="fx"'), s.index('<script src="site.js">')
s = s[:a] + s[b:]

sub('<link rel="stylesheet" href="web.css">', '<link rel="stylesheet" href="web.css">\n<link rel="stylesheet" href="anim.css">')
sub('<script src="site.js"></script>', '<script src="site.js"></script>\n<script src="anim.js"></script>')

# les bandeaux qui filent, entre deux parties (les mots viennent du magazine)
def band(before, words, back=False):
    mark = '<div class="page %s" data-name="%s">' % before
    spans = ''.join('<span>%s</span>' % w for w in words)
    cls = 'an-band an-back' if back else 'an-band'
    sub(mark, '<div class="%s" aria-hidden="true"><div>%s</div></div>\n\n%s' % (cls, spans, mark))

band(('', 'contents'), ['Greenwashing', 'H&amp;M', 'The real cost', 'Shop smarter'])
band(('bg-cream', 'the real cost'), ['Raw materials', 'Water', 'Production', 'Transportation'], True)
band(('bg-pink', 'about us'), ['Reduce', 'Reuse', 'Recycle', 'Reware'])
# les grandes pages typographiques
from art import SPREADS
for (cls, name), html in SPREADS:
    before = '<div class="page %s" data-name="%s">' % (cls, name)
    sub(before, html + before)
sub('wght@300..800&', 'wght@200..800&family=Instrument+Serif:ital@0;1&')
sub('<link rel="stylesheet" href="anim.css">', '<link rel="stylesheet" href="anim.css">\n<link rel="stylesheet" href="art.css">')
sub('<script src="anim.js"></script>', '<script src="anim.js"></script>\n<script src="art.js"></script>')

sub('<link rel="stylesheet" href="art.css">', '<link rel="stylesheet" href="art.css">\n<link rel="stylesheet" href="harmonie.css">')
open('index.html', 'w', encoding='utf-8', newline='').write(s)

js = open(src + 'site.js', encoding='utf-8').read()

def cut(a, b):
    return js[js.index(a):js.index(b)]

head = cut('const $ = ', '/* ── pages : un geste')
count = cut('function countUp(box)', "$('#prev').onclick")
tail = js[js.index('/* 100 carreaux */'):]
defile = open('defile.js', encoding='utf-8').read()
open('site.js', 'w', encoding='utf-8', newline='').write(head + defile + count + tail)

# le serveur d'aperçu
p = '../mon-appart-cosy/.claude/launch.json'
c = json.load(open(p, encoding='utf-8'))
if not any(x['name'] == 'girlss-web' for x in c['configurations']):
    model = next(x for x in c['configurations'] if x['name'] == 'the-girlss')
    e = json.loads(json.dumps(model).replace('5178', '5181').replace('../the-girlss', '../the-girlss-web'))
    e['name'] = 'girlss-web'
    c['configurations'].append(e)
    json.dump(c, open(p, 'w', encoding='utf-8'), indent=2, ensure_ascii=False)
print('ok')
