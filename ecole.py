# La version « école d'art » : http://localhost:5181/ecole/
# Part du site construit par build.py (mêmes textes, mêmes animations) et change le dessin.
# À lancer après build.py.
import os, re, shutil

os.chdir(os.path.dirname(os.path.abspath(__file__)))
os.makedirs('ecole/img', exist_ok=True)
for name in os.listdir('img'):
    shutil.copy('img/' + name, 'ecole/img/' + name)
for name in ['style.css', 'web.css', 'anim.css', 'art.css', 'site.js', 'anim.js']:
    shutil.copy(name, 'ecole/' + name)

# les lettres sous la souris : on part d'une graisse moyenne
art = open('art.js', encoding='utf-8').read()
assert 'Math.round(700 - near * 500)' in art
open('ecole/art.js', 'w', encoding='utf-8').write(art.replace('Math.round(700 - near * 500)', 'Math.round(500 - near * 280)'))

s = open('index.html', encoding='utf-8').read()

def sub(old, new, count=1):
    global s
    assert s.count(old) == count, (old, s.count(old))
    s = s.replace(old, new)

s = s.replace('<link rel="stylesheet" href="harmonie.css">\n', '')

# une seule famille de caractères
s, n = re.subn(r'<link href="https://fonts\.googleapis\.com/css2[^"]*" rel="stylesheet">',
    '<link href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@200..800&display=swap" rel="stylesheet">', s)
assert n == 1
sub('<html lang="en">', '<html lang="en" class="ec">')
sub('<link rel="stylesheet" href="art.css">', '<link rel="stylesheet" href="art.css">\n<link rel="stylesheet" href="ecole.css">')
sub('<script src="art.js"></script>', '<script src="art.js"></script>\n<script src="ecole.js"></script>')
sub('<a class="brand" href="#top">thegirlss</a>', '<a class="brand" href="#top" aria-label="thegirlss">the gir lss</a>')

# les grands ronds d'entrée, avant le sommaire
bubbles = ''.join('<a href="#%s"><span>%s</span></a>' % b for b in
    [('greenwashing', 'Green&shy;washing'), ('hm', 'H&amp;M'), ('proof', 'Data &amp; court'), ('shop', 'Shop smarter')])
mark = '<div class="page " data-name="contents">'
sub(mark, '<nav class="ec-bubbles" aria-label="Sections">%s</nav>\n\n%s' % (bubbles, mark))

open('ecole/index.html', 'w', encoding='utf-8', newline='').write(s)
print('ok')
