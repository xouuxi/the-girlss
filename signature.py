# La version « signature » : http://localhost:5181/signature/
# Les textes viennent du premier site (../the-girlss) ; le dessin est dans signature/signature.css et .js.
import os

os.chdir(os.path.dirname(os.path.abspath(__file__)))
src = open('../the-girlss/index.html', encoding='utf-8').read()
main = src[src.index('<main id="top">'):src.index('</main>') + 7].replace('src="img/', 'src="../img/')

def before(cls, name, html):
    global main
    mark = '<div class="page %s" data-name="%s">' % (cls, name)
    assert main.count(mark) == 1, mark
    main = main.replace(mark, html + mark)

def band(words, cls=''):
    one = ''.join('<span>%s</span>' % w for w in words)
    return '<div class="band %s" aria-hidden="true"><div>%s</div></div>\n' % (cls, one * 4)

before('', 'contents', band(['Greenwashing', 'H&amp;M', 'The real cost', 'Shop smarter'], 'petit'))
before('bg-pink', 'about us', band(['Reduce', 'Reuse', 'Recycle', 'Reware'], 'grand'))

nav = [('top', 'Cover'), ('contents', 'Contents'), ('greenwashing', 'Greenwashing'), ('hm', 'H&amp;M'), ('proof', 'Data'), ('shop', 'Shop smarter')]
page = '''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>the girlss — H&amp;M and the Greenwashing</title>
<link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter+Tight:wght@300..600&family=DM+Mono:wght@300;400&display=swap" rel="stylesheet">
<link rel="stylesheet" href="signature.css">
</head>
<body>
<div class="entree" aria-hidden="true"><p>The <em>Gi</em>rl<em>ss</em></p><b>0</b></div>
<header class="bar"><nav>''' + ''.join(
    '<a href="#%s"><i>%02d.</i>%s</a>' % (a, n + 1, t) for n, (a, t) in enumerate(nav)) + '''</nav><b class="progress"></b></header>
''' + main + '''
<script src="signature.js"></script>
</body>
</html>
'''
os.makedirs('signature', exist_ok=True)
open('signature/index.html', 'w', encoding='utf-8', newline='').write(page)
print('ok')
