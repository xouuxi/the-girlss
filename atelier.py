# La version « atelier » : http://localhost:5181/atelier/
# Les textes viennent du premier site (../the-girlss) ; le dessin est dans atelier/atelier.css et .js.
import os, re

os.chdir(os.path.dirname(os.path.abspath(__file__)))
src = open('../the-girlss/index.html', encoding='utf-8').read()
main = src[src.index('<main id="top">'):src.index('</main>') + 7]
main = main.replace('src="img/', 'src="../img/')

def band(words, cls=''):
    one = ''.join('<span>%s</span>' % w for w in words)
    return '<div class="band %s" aria-hidden="true"><div>%s</div></div>\n' % (cls, one * 4)

def before(cls, name, html):
    global main
    mark = '<div class="page %s" data-name="%s">' % (cls, name)
    assert main.count(mark) == 1, mark
    main = main.replace(mark, html + mark)

before('', 'contents', band(['Greenwashing', 'H&amp;M', 'The real cost', 'Shop smarter']))
before('bg-cream', 'the real cost', band(['Raw materials', 'Water', 'Production', 'Transportation'], 'pink back'))
before('bg-pink', 'about us', band(['Reduce', 'Reuse', 'Recycle', 'Reware']))

page = '''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>the girlss — H&amp;M and the Greenwashing</title>
<link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Plus+Jakarta+Sans:wght@300..700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="atelier.css">
</head>
<body>
<header class="bar">
  <a href="#top">thegirlss</a><i>/</i><span id="where">cover</span>
  <nav><a href="#contents">Contents</a><a href="#hm">H&amp;M</a><a href="#proof">Data</a><a href="#shop">Shop smarter</a></nav>
  <b class="progress"></b>
</header>
''' + main + '''
<script src="atelier.js"></script>
</body>
</html>
'''
os.makedirs('atelier', exist_ok=True)
open('atelier/index.html', 'w', encoding='utf-8', newline='').write(page)
print('ok')
