# La version « presse » : http://localhost:5181/presse/
# Repart de la version signature (mêmes textes, mêmes animations) avec une vraie une de journal.
# À lancer après signature.py ; le dessin est dans presse/presse.css, presse.js et moteur.js.
import os, re, datetime

os.chdir(os.path.dirname(os.path.abspath(__file__)))
page = open('signature/index.html', encoding='utf-8').read()

# la couverture devient la une
debut = page.index('<section class="hero wrap">')
hero = page[debut:page.index('</section>', debut) + 10]
chapo = re.search(r'<p>(H&amp;M is often.*?)</p>', hero, re.S).group(1)
d = datetime.date.today()
date = d.strftime('%A ') + str(d.day) + d.strftime(' %B %Y')
rubriques = [('#greenwashing', 'Greenwashing', 3), ('#hm', 'Who is H&amp;M?', 4), ('#proof', 'Data &amp; court', 5), ('#shop', 'Shop smarter', 6)]
une = '''<section class="hero wrap">
  <div class="une">
    <div class="tete">
      <p class="oreille"><span>Edition</span><b>No.1</b></p>
      <p class="nom">The <em>Girlss</em></p>
      <p class="oreille d"><span>School project</span><b>TIP</b></p>
    </div>
    <p class="dateline"><span>%s</span><span>H&amp;M and the Greenwashing</span><span>Axelle Hertig · Aminatou Dialo · Neus Gumbau</span></p>
    <h1><span>Green on the surface:</span><span class="bandeau">when the “eco” T-shirt isn’t so clean.</span></h1>
    <div class="colonnes">
      <figure><img src="../img/cover.jpg" alt="A girl lying on a mountain of clothes"><figcaption>Fig. 01 — Cover story</figcaption></figure>
      <div class="article"><p class="rubrique">Cover story</p><p class="chapo">%s</p><p><a class="link" href="#contents">Read the issue ↘</a></p></div>
      <nav class="sommaire"><p class="rubrique">Inside</p>%s</nav>
    </div>
  </div>
</section>''' % (date, chapo, ''.join('<a href="%s"><span>%s</span><b>%d</b></a>' % r for r in rubriques))
page = page.replace(hero, une)

# les mises en page du magazine
import pages
page = pages.enrichir(page)

for a, b in [
    ('<html lang="en">', '<html lang="en" class="sous-presse">'),
    ('family=Instrument+Serif:ital@0;1', 'family=Instrument+Serif:ital@0;1&family=League+Spartan:wght@800&family=Newsreader:ital,opsz,wght@0,6..72,300..600;1,6..72,300..600'),
    ('<link rel="stylesheet" href="signature.css">', '<link rel="stylesheet" href="../signature/signature.css">\n<link rel="stylesheet" href="presse.css">'),
    # si la presse ne démarre pas, le site s'affiche quand même
    ('<script src="signature.js"></script>', '<script src="../signature/signature.js"></script>\n<script>setTimeout(function(){document.documentElement.classList.remove("sous-presse")},8000)</script>\n<script type="module" src="presse.js"></script>'),
]:
    assert page.count(a) == 1, a
    page = page.replace(a, b)
os.makedirs('presse', exist_ok=True)
open('presse/index.html', 'w', encoding='utf-8', newline='').write(page)
print('ok')
