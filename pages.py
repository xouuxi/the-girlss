"""Les mises en page du magazine (PDF « Girl2.0 ») ajoutées à la version presse.
   Les visuels viennent du PDF ; les textes en sont recopiés."""


def img(nom, cls='', alt='', ext='jpg'):
    return '<figure class="%s"><img src="../img/%s.%s" alt="%s"></figure>' % (cls, nom, ext, alt)


def page(nom, cls, corps):
    return '<div class="page %s" data-name="%s">\n<div class="fit">\n%s\n</div>\n</div>\n\n' % (cls, nom, corps)


def chapitre(nom, cls, corps, ancre=''):
    return page(nom, cls, '<section class="wrap chapter"%s>\n%s\n</section>' % (' id="%s"' % ancre if ancre else '', corps))


def affiche(nom, cls, corps, aria):
    return page(nom, cls, '<section class="affiche" aria-label="%s">\n%s\n</section>' % (aria, corps))


def titre(t, sur='', sous=''):
    return '<div class="titre">%s<h2 data-lines>%s</h2>%s</div>' % (
        '<p class="sur">%s</p>' % sur if sur else '', t, '<p class="sous">%s</p>' % sous if sous else '')


def p(*textes):
    return ''.join('<p>%s</p>' % t for t in textes)


def debut_fin(s, nom):
    i = s.index('data-name="%s"' % nom)
    i = s.rindex('<div class="page', 0, i)
    f = s.index('</div>\n</div>\n', i) + len('</div>\n</div>\n')
    return i, f


def avant(s, nom, html):
    i, _ = debut_fin(s, nom)
    return s[:i] + html + s[i:]


def apres(s, nom, html):
    _, f = debut_fin(s, nom)
    return s[:f] + '\n' + html + s[f:]


def a_la_place(s, nom, html):
    i, f = debut_fin(s, nom)
    return s[:i] + html + s[f:]


def change(s, a, b):
    assert s.count(a) == 1, a
    return s.replace(a, b)


# ── 2-3 · l'édito et la photo des autrices ──
EDITO = chapitre('editor', 'm-rose edito', '''<div class="deux">
  <div>
    <h2 class="lettre" data-lines>Dear reader,</h2>
    <p class="bienvenue">welcome to our<br>very first issue</p>
    <div class="text">%s</div>
    <p class="signature">Axelle Hertig · Aminatou Diallo · Neus Gumbau</p>
  </div>
  %s
</div>''' % (p(
    'The Girlss is a magazine born out of a school project (TIP) — a chance to combine our studies with something we’re genuinely passionate about: fashion, design, image. We’re three girls with different personalities, brought together by the same eye for aesthetics. For this project, we wanted to build more than a simple assignment — a real issue, designed and made as one.',
    'For this first feature, we chose to look closely at H&amp;M and greenwashing. Fashion is everywhere around us; but behind the clothes, the campaigns and the carefully built visuals, there are often questions we’d rather not see. Through this magazine, we wanted to take a closer look at the environmental narrative of one of the biggest fashion brands in the world.',
    'Researching, fact-checking, writing, laying it all out — this work let us explore both sides of what we love: the creative world of fashion, and the reality behind it.',
    'Happy reading — and stay critical.'), img('selfie', 'selfie')))

# ── 4-5 · le sommaire en double page ──
ENTREES = [
    ('Introduction', 'Fashion looks good: but what’s really happening behind the clothes?', 7, 'greenwashing'),
    ('What is greenwashing?', 'The definition, and why brands do it in the first place.', 8, 'greenwashing'),
    ('7 signs to spot it', 'A checklist to read between the lines.', 10, 'signs'),
    ('Real labels vs. false promises', 'What the ISO 14021 standard actually requires.', 12, 'labels'),
    ('It looks simple. It isn’t.', 'The hidden journey of a T-shirt.', 15, 'cost'),
    ('Who is H&amp;M?', 'The fast-fashion giant – and why we chose it.', 18, 'hm'),
    ('The Conscious collection', '“Don’t worry, I’m conscious.” The launch, and the fine print.', 20, 'conscious'),
    ('The Higg Index affair', 'When the data told a completely different story.', 28, 'proof'),
    ('When greenwashing goes to court', 'The 2022 class action, and how it ended.', 29, 'court'),
    ('H&amp;M by the numbers', 'Figures need context.', 31, 'numbers'),
    ('Follow the T-shirt', 'Making it, moving it, after we buy it.', 33, 'tshirt'),
    ('The balance sheet', 'Is H&amp;M really green? How to shop smarter.', 38, 'balance'),
]


def volet(mot, photos, debut):
    lignes = ''.join('<li><a href="#%s"><b>%02d</b><span><strong>%s</strong>%s<i>P. %02d</i></span></a></li>' % (a, debut + k, t, d, n, a) if False else
                     '<li><a href="#%s"><b>%02d</b><span><strong>%s</strong><em>%s</em><i>P. %02d</i></span></a></li>' % (a, debut + k, t, d, n)
                     for k, (t, d, n, a) in enumerate(ENTREES[debut - 1:debut + 5]))
    return '<div class="volet"><div class="trois">%s</div><p class="enorme" aria-hidden="true">%s</p><ol>%s</ol></div>' % (
        ''.join(img(x) for x in photos), mot, lignes)


SOMMAIRE = page('contents', 'm-papier', '<section class="wrap som" id="contents" aria-label="Contents">\n%s\n%s\n</section>' % (
    volet('CONT', ['market', 'rocks', 'hood'], 1), volet('ENTS', ['usa', 'shadow', 'sea'], 7)))

# ── 9 · la couture ──
COUTURE = affiche('sewing', 'm-olive', '<div class="couture">%s%s%s</div>' % (img('couture'), img('bouton'), img('tissu', 'haut')), 'Sewing machine, button and fabric')

# ── 11 · la règle d'or ──
REGLE = affiche('golden rule', 'm-papier', '''%s
<p class="regle"><b>The golden rule</b>If a claim sounds impressive but you cannot understand exactly what it means, look closer.</p>''' % img('studio', 'centre'), 'The golden rule')

# ── 12 · vrais labels et fausses promesses ──
LABELS = chapitre('real labels', 'm-noir', titre('Real labels vs. false promises') + '''
<div class="deux egal">
  <div class="text">%s</div>
  <div class="text">%s</div>
</div>
<p class="resultat"><span>The result?</span>A label can make a product look greener than its real impact.</p>
%s
<p class="source">Source: ISO 14021:2016, “Environmental labels and declarations — Self-declared environmental claims”.</p>''' % (
    p('The word “recyclable” is not just a marketing adjective. It is covered by the standard ISO 14021:2016, which sets requirements for environmental claims made by companies.',
      'For a product to be called “recyclable”, three conditions must be met under the conditions set out in ISO 14021. First, collection and sorting systems must exist to send the product to a recycling facility. Second, facilities capable of actually processing the material must be available. And finally, the product must be effectively collected and recycled.',
      'In other words, being technically recyclable is not enough.'),
    p('A product can be recyclable in theory, but if there is no system to collect it, no facility able to process it, or if it simply ends up in the bin, the claim tells only part of the story.',
      'This is where things can become misleading.',
      'Sometimes, the problem comes from a misunderstanding of what environmental claims actually require. Other times, a brand may want to offer consumers a concrete action — sort it, return it, recycle it — without being able to guarantee what happens further down the chain.'),
    img('metro', 'large', 'Model in the London underground')), 'labels')

# ── 13-14 · les films et la page FASHION ──
FILMS = affiche('campaign films', 'm-noir', '<div class="films">%s%s%s</div>' % (img('film1'), img('film2', 'vert'), img('film3')), 'Campaign stills')
FASHION = affiche('fashion', 'm-noir', '<h2 class="fashion"><span>FA</span><span>SHI</span><span>ON</span></h2>', 'Fashion')

# ── 17 · le jean et le sac rouge ──
JEAN = affiche('jeans', 'm-noir', img('jeans', 'cadre', 'Jeans, a red bag full of flowers and a watering can'), 'Jeans')

# ── 25-27 · la robe verte, « It’s different », les chaussures ──
ROBE = affiche('green dress', 'm-noir', img('green', 'plein', 'Woman in a green tulle dress under a cloudy sky'), 'Green dress')
DIFFERENT = affiche('different', 'm-olive', '<h2 class="geant-serif" data-lines>It’s different.</h2>', 'It’s different')
CHAUSSURES = affiche('shoes', 'm-olive', '''%s
<p class="legende-affiche">But Conscious wasn’t the only controversy.</p>''' % img('shoes', 'chaussures', 'A pair of black pointed mules', 'webp'), 'Shoes')

# ── 28 · le collage du Higg Index ──
COLLAGE_HIGG = '''    <div class="collage higg">%s%s%s%s</div>
''' % (img('ciel', 'ciel'), img('profil', 'profil'), img('marcheur', 'haut'), img('tentes', 'haut'))

# ── 29 · le collage du tribunal ──
COLLAGE_COUR = '''  <div class="collage cour">%s%s%s%s</div>
''' % (img('lunettes', 'lunettes'), img('tunnel', 'tunnel'), img('volet', 'volet-img'), img('cafe', 'cafe'))

# ── 30 et 32 · les deux affiches graphiques ──
VIOLET = affiche('purple portrait', 'm-blanc', img('violet', 'centre affiche-img'), 'Purple and green portrait')
TRAME = affiche('halftone', 'm-menthe', img('halftone', 'centre affiche-img', 'Green halftone portrait', 'webp'), 'Halftone portrait')


# ── 33-36 · suivre le T-shirt ──
def releves(lignes):
    return '<dl class="releves">%s</dl>' % ''.join(
        '<div data-rise><dt><small>%s</small><b>%s</b>%s</dt><dd>%s</dd></div>' % (quoi, combien, '<em>%s</em>' % note if note else '', p(*texte))
        for quoi, combien, note, texte in lignes)


def bref(t, *textes):
    return '<div class="bref" data-rise><h3>%s</h3>%s</div>' % (t, p(*textes))


def source(t):
    return '<p class="source">%s</p>' % t


SUIVRE = chapitre('follow the T-shirt', 'm-menthe', titre('H&amp;M’s Environmental Footprint', 'Follow the T-shirt') + '''
<div class="intro">%s</div>
<ol class="etapes">
  <li><a href="#making"><b>01</b><span><strong>Making it</strong>Materials, water, factories</span><i>P. 34</i></a></li>
  <li><a href="#moving"><b>02</b><span><strong>Moving &amp; selling it</strong>Emissions, transport, packaging</span><i>P. 35</i></a></li>
  <li><a href="#after"><b>03</b><span><strong>After we buy it</strong>Wearing, washing, second-hand</span><i>P. 36</i></a></li>
</ol>''' % p('A T-shirt has three lives. It is made. It is moved and sold. It is worn — and eventually discarded.',
             'We followed its journey through H&amp;M Group’s 2025 Annual and Sustainability Report, looking at what the company’s figures reveal about its environmental impact — and what they leave out.')
    + source('Sources: H&amp;M Group, Annual and Sustainability Report 2025; United Nations Environment Programme (UNEP), Minimizing fashion’s environmental footprint.'), 'tshirt')

FABRIQUER = chapitre('making it', 'm-creme', titre('Making it', '', 'Materials, water, factories') + '<div class="intro">%s</div>' % p(
    'Before a T-shirt reaches a shop, its journey has already begun. Fibres must be grown or produced, fabrics dyed and finished, and garments manufactured. These stages require water, energy and chemicals.',
    'The scale of the problem goes beyond one brand. According to the United Nations Environment Programme, the textile sector accounts for an estimated 2–8% of global greenhouse gas emissions, uses around 215 trillion litres of water annually and contributes to pollution throughout its supply chain. These are industry-wide estimates, not measurements of H&amp;M alone.',
    'So what does H&amp;M report about its own production?') + releves([
        ('Water', '−22.8%', '', ['H&amp;M reports a 22.8% reduction in freshwater use among its wet-processing suppliers, compared with 2022. This exceeds its original 10% target.', 'However, the figure concerns specific suppliers — not every T-shirt H&amp;M sells.']),
        ('Recycled materials', '32%', '', ['In 2025, 32% of H&amp;M’s materials came from recycled sources.', 'The company also reports that 91% of its materials were recycled or sustainably sourced. But “sustainably sourced” follows H&amp;M’s own criteria and does not mean that every material is impact-free.']),
        ('Suppliers using coal', '−108', '', ['The number of suppliers reporting on-site coal boilers decreased by 108 between 2022 and 2025.', 'H&amp;M aims to phase out on-site coal boilers by 2026. Whether this target is fully achieved remains to be seen.'])])
    + bref('In short — and remember sign 03: watch the words',
           'H&amp;M reports measurable progress in freshwater use, recycled materials and the reduction of coal boilers among its suppliers. However, these figures apply to specific parts of its supply chain and do not describe the environmental impact of every garment it sells.',
           'The distinction matters: progress in production is meaningful, but it does not automatically make the entire business model sustainable. A percentage can show improvement, but its meaning depends on what is measured, which suppliers are included and how the result is calculated.')
    + source('Sources: H&amp;M Group, Annual and Sustainability Report 2025; UNEP.'), 'making')

TRANSPORTER = chapitre('moving it', 'm-blanc', titre('Moving &amp; selling it', '', 'Emissions: the carbon footprint') + '''<div class="intro">%s</div>
<div class="deux egal">
  <div class="text"><h3>Scopes 1 &amp; 2</h3>%s</div>
  <div class="text"><h3>Scope 3</h3>%s</div>
</div>
<div class="intro"><h3>The transport question</h3>%s</div>
<div class="deux egal chiffres">
  <div><b>−41%%</b><small>Scopes 1 &amp; 2</small><p>Emissions reduction since 2019.</p></div>
  <div><b>−34.6%%</b><small>Scope 3</small><p>Supply-chain and other indirect emissions since 2019.</p></div>
</div>''' % (
    p('Once made, a T-shirt travels from the factory to a warehouse, then to a store — or directly to our doorstep.',
      'Transport, factories and energy all contribute to fashion’s carbon footprint. To measure its emissions, H&amp;M uses three categories called “scopes”.'),
    p('H&amp;M reports a 41% reduction in direct and energy-related emissions compared with 2019.',
      'These emissions mainly come from the company’s own operations, such as stores, offices and warehouses.'),
    p('The largest part of the footprint lies across the supply chain: materials, factories and transport.',
      'H&amp;M reports a 34.6% reduction in scope 3 emissions compared with 2019. This is a long-term reduction, not a decrease compared with the previous year.'),
    p('Transport is included in scope 3, but H&amp;M does not present it as a separate figure here.',
      'This means we cannot tell from the overall percentage exactly how much transport emissions have decreased.'))
    + bref('Blind spot', 'A lower overall carbon footprint does not tell us which stage improved the most. Materials, factories and transport are grouped together — making the impact of each harder to see.')
    + source('Sources: H&amp;M Group, Annual and Sustainability Report 2025; Greenhouse Gas Protocol.'), 'moving')

APRES = chapitre('after we buy it', 'm-creme', titre('After we buy it', '', 'We wear it. We wash it. We replace it.') + '<div class="intro">%s</div>' % p(
    'A T-shirt’s journey does not end when it leaves the shop. It continues through washing, reuse, resale — and eventually disposal.',
    'H&amp;M highlights second-hand as a way to extend the life of clothing. But how much does it actually change the business?') + releves([
        ('Second-hand', '26', 'markets with resale availability', ['H&amp;M Group reports resale availability in 26 markets, including through Sellpy.', 'Buying second-hand can extend a garment’s life and reduce the need for new production — if it replaces the purchase of a new item.']),
        ('How big is it?', '0.8%', 'of turnover from resale in 2025', ['In 2025, resale represented 0.8% of H&amp;M Group’s total turnover.', 'This is the share of revenue from resale, not the percentage of clothes recycled or reused.', 'Second-hand exists at H&amp;M, but it remains a small part of its overall business.']),
        ('Microplastics', '—', '', ['Synthetic fabrics such as polyester and nylon can release tiny plastic fibres during washing.', 'These microfibres can enter wastewater and contribute to pollution. Their quantity depends on the fabric and washing conditions.', 'H&amp;M’s overall reporting does not provide a single figure for the microfibres released by each garment.'])])
    + bref('In short — and remember sign 01: look beyond the product', 'Second-hand can extend the life of clothing. But resale alone does not make an entire business model circular — especially when most sales still concern new products.')
    + source('Sources: H&amp;M Group, Annual and Sustainability Report 2025; UNEP.'), 'after')

# ── 37 · le bilan ──
CHANGE = ['Freshwater use among wet-processing suppliers decreased by 22.8% compared with 2022.', '32% of H&amp;M’s materials came from recycled sources in 2025.', 'The number of suppliers reporting on-site coal boilers decreased by 108 between 2022 and 2025.', 'Scope 1 and 2 emissions decreased by 41% compared with 2019.', 'Scope 3 emissions decreased by 34.6% compared with 2019.', 'H&amp;M reports progress towards its environmental targets, including land-related targets.']
RESTE = ['Recycled materials still represent only part of the materials used by H&amp;M.', 'The water-use figure applies to specific wet-processing suppliers, not every garment sold.', 'Scope 3 includes materials, factories and transport, making it difficult to identify the contribution of each stage separately.', 'H&amp;M’s business continues to rely heavily on the production and sale of new clothing.', 'The environmental impact of individual garments cannot be determined from the company’s overall figures alone.']


def cote(cls, sur, t, liste):
    return '<div class="%s"><p class="sur">%s</p><h3>%s</h3><ul>%s</ul></div>' % (cls, sur, t, ''.join('<li>%s</li>' % x for x in liste))


BILAN = chapitre('promises vs reality', 'm-creme', titre('The balance sheet', 'After following the T-shirt') + '<div class="intro">%s</div>' % p(
    'H&amp;M has reported measurable environmental progress. Its 2025 report shows reductions in freshwater use and emissions, a growing share of recycled materials and fewer suppliers reporting on-site coal boilers.',
    'These figures matter. They show that changes are taking place across parts of the company’s operations and supply chain.',
    'But progress in individual areas does not automatically mean that the entire business model is sustainable. The scale of production, the materials still used, and the environmental impact of the supply chain remain important parts of the picture.')
    + '<div class="deux egal cotes">%s%s</div>' % (cote('change', 'On one side', 'What is changing', CHANGE), cote('reste', 'On the other', 'What remains', RESTE))
    + '<div class="intro">%s</div>' % p('H&amp;M’s environmental progress is measurable in several areas, but the figures do not tell the whole story.',
                                        'The company has made changes to parts of its production and supply chain. At the same time, its business model continues to depend on large-scale clothing production.')
    + '<p class="quote" data-lines>The question is therefore not simply whether H&amp;M has made environmental efforts.</p>'
    + '<div class="intro">%s</div>' % p('It is whether those efforts are sufficient to address the impact of the entire business model — and whether consumers have enough information to judge the difference between a green promise and measurable progress.')
    + source('Sources: H&amp;M Group, “Sustainability Disclosure 2024”, hmgroup.com; climate-guardian.com, “Fast Fashion: Environmental Impact and Challenges”.'), 'balance')

# ── 38 · les sept signes appliqués à H&M ──
VERDICTS = [
    ('Look beyond the product', 'Partially documented', 'H&amp;M has introduced environmental initiatives across its business, but its Conscious Collection played a particularly important role in its sustainability communication. The existence of individual initiatives does not automatically mean that the entire business model has changed.'),
    ('Ask for numbers', 'Evidence found', 'H&amp;M publishes measurable environmental targets, including reductions in freshwater use and emissions. However, the figures must be read with their reference years, scope and measurement methods in mind.'),
    ('Watch the words', 'Evidence of criticism', 'Terms such as “Conscious” and “sustainable” have been criticised for being too vague when they are not supported by clear information. Consumers need to know what these claims mean for each product.'),
    ('Look at the whole company', 'Partially documented', 'H&amp;M reports progress across several parts of its operations and supply chain. However, its business continues to rely heavily on producing and selling new clothing. Environmental initiatives must therefore be considered alongside the scale of its overall activity.'),
    ('Check the supply chain', 'Partially documented', 'H&amp;M provides information about water use, materials, emissions and suppliers. Yet some impacts, such as transport emissions, are not always presented separately. This makes it difficult to assess every stage of a garment’s journey.'),
    ('Who is responsible?', 'Not established in our research', 'H&amp;M publishes environmental targets and reports on its progress. However, the information available to consumers does not always make it easy to understand how environmental decisions are made or how the company is held accountable.'),
    ('What happens when they are criticised?', 'Evidence found', 'H&amp;M has faced criticism over environmental claims, including the Conscious Collection and the Higg Index controversy. The Commodore lawsuit ended without a ruling on the allegations and without H&amp;M admitting wrongdoing.'),
]

VERDICT = chapitre('really green?', 'm-blanc verdict', titre('So… is H&amp;M really green?', '', 'Remember the 7 signs? Let’s put H&amp;M to the test.')
    + '<ol class="verdicts">%s</ol>' % ''.join('<li data-rise><b>%02d</b><div><strong>%s</strong><p>%s</p></div><em>%s</em></li>' % (k + 1, t, d, v) for k, (t, v, d) in enumerate(VERDICTS))
    + '<div class="conclusion"><h3>The balance</h3>%s<p class="devise">Green is the new black — but a green image is not the same as a measured environmental impact.</p></div>' % p(
        'H&amp;M demonstrates measurable environmental progress in certain areas, but its environmental communication and its overall business model must be considered together. Some of the seven signs are supported by documented initiatives and measurable figures. Others remain difficult to assess because the available information is incomplete or does not cover every stage of production.',
        'The evidence does not support a simple answer based only on a green label or a single statistic. It shows why environmental claims need to be examined in context.'))

# ── 39, 41, 44 ──
CONFONDEZ = affiche('green image', 'm-olive claire', '''<h2 class="geant-serif" data-lines>Don’t confuse a green image with a green impact.</h2>
<p class="trio">A beautiful campaign can make a product look sustainable.<br>A green label can make us feel responsible.<br>A number can make a claim look scientific.</p>
<p class="trio">But as consumers, we can still ask questions. Because the greener a claim sounds, the more important it becomes to ask: What is actually behind it?</p>''', 'Green image, green impact')
FRIPERIE = affiche('thrift store', 'm-creme', img('friperie', 'cadre', 'Woman browsing a rack in a thrift store'), 'Second-hand')
DOS = affiche('back cover', 'm-noir', img('tas', 'plein', 'A pile of clothes'), 'Back cover')


def enrichir(s):
    s = apres(s, 'cover story', EDITO)
    s = a_la_place(s, 'contents', SOMMAIRE)
    s = avant(s, '7 ways to spot it', COUTURE)
    s = change(s, '<section class="wrap chapter ways">', '<section class="wrap chapter ways" id="signs">')
    s = apres(s, '7 ways to spot it', REGLE + LABELS + FILMS + FASHION)
    s = apres(s, 'green is the new black', JEAN)
    s = apres(s, 'how much is recycled?', ROBE + DIFFERENT + CHAUSSURES)

    s = change(s, '    <div class="grid">\n      <div class="c-1-4 text" data-rise>\n        <h3>What is the Higg Index?',
               COLLAGE_HIGG + '    <div class="grid">\n      <div class="c-1-4 text" data-rise>\n        <h3>What is the Higg Index?')
    s = change(s, '  <div class="grid">\n    <figure class="c-1-4 ratio-34" data-wipe><img src="../img/glasses.jpg" alt=""></figure>\n    <div class="c-5-12">',
               COLLAGE_COUR + '  <div class="grid cour-texte">\n    <div class="c-5-12" id="court">')
    s = apres(s, 'going to court', VIOLET)

    # les chiffres de la page 31 (les anciens pourcentages sont remplacés par le dossier T-shirt)
    i = s.index('    <div><dt data-count="29.5"')
    f = s.index('  </dl>', i)
    s = s[:i] + s[f:]
    s = change(s, '<p class="rule-note"><b>Context</b> Numbers can show progress. But they also need context.</p>',
               '<p class="rule-note"><b>Context</b> Numbers can show progress. But they also need context. At this scale, every percentage counts. So let’s give the numbers some context. Remember our T-shirt? Let’s follow it one more time — this time with H&amp;M’s own figures.</p>')
    s = change(s, '<dl class="numbers">', '<dl class="numbers" id="numbers">')

    s = a_la_place(s, 'promises vs reality', TRAME + SUIVRE + FABRIQUER + TRANSPORTER + APRES + BILAN)
    s = a_la_place(s, 'really green?', VERDICT + CONFONDEZ)
    s = apres(s, 'shop smarter', FRIPERIE)
    s = apres(s, 'about us', DOS)

    # les couleurs de ces deux pages sont celles du magazine
    s = change(s, '<div class="page bg-olive" data-name="green is the new black">', '<div class="page m-olive" data-name="green is the new black">')
    s = change(s, '<div class="page bg-pink" data-name="don’t worry">', '<div class="page m-rose" data-name="don’t worry">')
    # « Reweare », comme dans le magazine
    return s.replace('Reware', 'Reweare').replace('Aminatou Dialo ', 'Aminatou Diallo ')


CSS = r'''
/* ═════════ les mises en page du magazine ═════════ */
.page.m-papier { background: var(--fond); }
.page.m-blanc { background: #fff; }
.page.m-creme { background: #f7f5ee; }
.page.m-rose { background: #f1d1d9; --encre: #5b2231; --trait: #5b2231; --fond: #f1d1d9; color: var(--encre); }
.page.m-menthe { background: #bce3a4; --fond: #bce3a4; }
.page.m-olive, .page.m-olive .plan { background: #838f58; }
.page.m-olive { --fond: #838f58; --encre: #14180c; --trait: #14180c; color: var(--encre); }
.page.m-olive.claire { --encre: #fbf8ee; --trait: #fbf8ee; }
.page.m-noir { background: #050505; --fond: #050505; --encre: #f7f5ee; --trait: #f7f5ee; color: var(--encre); }
.page.m-olive .plan .cases { display: none; }

.affiche { height: calc(100svh - 58px); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4vh; overflow: hidden; }
.affiche figure { margin: 0; }
.affiche img, .collage img, .som img, .selfie img, .large img { display: block; width: 100%; height: 100%; object-fit: cover; }
.affiche .plein { width: 100%; height: 100%; }
.affiche .cadre { height: 86%; aspect-ratio: 2 / 3; max-width: 90%; }
.affiche .centre { height: 74%; aspect-ratio: 3 / 4; max-width: 90%; }
.affiche .affiche-img { height: 100%; aspect-ratio: 990 / 1400; max-width: 100%; }
.affiche .chaussures { height: 68%; aspect-ratio: 1060 / 1500; max-width: 100%; }
.legende-affiche, .regle { max-width: 34em; margin: 0; padding: 0 var(--bord); text-align: center; font: 400 clamp(18px, 1.6vw, 26px)/1.4 var(--texte); }
.regle b { display: block; font: 400 clamp(26px, 2.6vw, 44px)/1.2 var(--serif); }
.geant-serif { max-width: 11em; margin: 0; padding: 0 var(--bord); text-align: center; font: 400 clamp(56px, 10vw, 190px)/.98 var(--serif); letter-spacing: -.03em; }
.claire .geant-serif { font-size: clamp(46px, 7vw, 130px); }
.trio { max-width: 40em; margin: 0; padding: 0 var(--bord); text-align: center; font: 400 clamp(16px, 1.5vw, 24px)/1.5 var(--texte); }
.fashion { margin: 3vh 0 0; font: 800 min(34svh, 31vw)/.8 "League Spartan", sans-serif; letter-spacing: -.02em; text-align: center; }
.fashion span { display: block; }
.couture { display: grid; grid-template: 1fr 1fr / 1.5fr 1fr; gap: 12px; width: 100%; height: 100%; }
.couture figure { min-height: 0; }
.couture .haut { grid-area: 1 / 2 / 3 / 3; }
.films { display: flex; flex-direction: column; gap: 10px; width: 100%; height: 100%; padding: 10px; }
.films figure { flex: 1; min-height: 0; }
.films .vert { border-block: 8px solid #838f58; }

.deux { display: grid; grid-template-columns: 1.1fr .9fr; gap: clamp(30px, 6vw, 110px); align-items: center; }
.deux.egal { grid-template-columns: 1fr 1fr; align-items: start; }
.deux > * { min-width: 0; }
.edito .lettre { margin: 0; font: italic 400 clamp(70px, 10vw, 180px)/.95 var(--serif); }
.bienvenue { margin: 10px 0 34px; font: 400 clamp(32px, 4vw, 70px)/1 var(--serif); }
.signature { margin-top: 30px; font: 400 11px/1.6 var(--mono); text-transform: uppercase; letter-spacing: .1em; }
.selfie { margin: 0; aspect-ratio: 1131 / 1600; }
.text p + p, .intro p + p, .bref p + p, .releves dd p + p { margin-top: .9em; }
.intro { max-width: 46em; margin: 0 auto clamp(34px, 6vh, 70px); font: 400 clamp(17px, 1.3vw, 21px)/1.55 var(--texte); }
.titre { margin: 0 0 clamp(36px, 6vh, 80px); padding: 2vh 0; border-bottom: 1px solid var(--encre); text-align: center; }
.titre h2 { margin: 0 auto; font: 400 clamp(52px, 8.6vw, 156px)/.98 var(--serif); letter-spacing: -.035em; text-wrap: balance; }
.sur { font: 400 11px/1.5 var(--mono); text-transform: uppercase; letter-spacing: .12em; }
.sous { margin-top: 10px; font: italic 400 clamp(20px, 2vw, 32px)/1.3 var(--texte); }
.source { margin-top: 40px; font: 400 11px/1.6 var(--mono); opacity: .75; }
.resultat { max-width: 18em; margin: clamp(40px, 7vh, 80px) auto; text-align: center; font: italic 400 clamp(30px, 3.6vw, 64px)/1.15 var(--serif); }
.resultat span { display: block; margin-bottom: 12px; font: 400 12px var(--mono); text-transform: uppercase; letter-spacing: .14em; color: #bce3a4; }
.m-noir .titre h2 { color: #bce3a4; }
.large { margin: 0; aspect-ratio: 2 / 1; }

.som { display: grid; grid-template-columns: 1fr 1fr; gap: clamp(24px, 4vw, 70px); padding-block: 50px 90px; }
.volet { min-width: 0; }
.som .trois { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2.4%; }
.som .trois figure { margin: 0; aspect-ratio: 9 / 10; }
.enorme { margin: 2vh 0 4vh; text-align: center; font: 400 19.5vw/.86 var(--serif); letter-spacing: -.02em; }
.som ol { display: grid; grid-template: repeat(3, auto) / 1fr 1fr; grid-auto-flow: column; gap: 22px 24px; list-style: none; padding: 0; }
.som li a { display: flex; gap: 14px; color: inherit; text-decoration: none; }
.som li b { font: 400 clamp(34px, 3.6vw, 64px)/1 var(--serif); }
.som li strong { display: block; font: 400 clamp(18px, 1.4vw, 24px)/1.15 var(--serif); }
.som li em { display: block; font: 400 13px/1.45 var(--texte); font-style: normal; }
.som li i { font: 400 10px/2 var(--mono); font-style: normal; color: #838f58; }

.collage { display: grid; gap: clamp(10px, 1.4vw, 24px); margin-bottom: clamp(40px, 7vh, 80px); }
.collage figure { margin: 0; min-width: 0; }
.collage.higg { grid-template-columns: 1.6fr 1fr 1fr; }
.higg .ciel { grid-column: 1 / -1; aspect-ratio: 4 / 1; }
.higg .profil { aspect-ratio: 1; align-self: start; }
.higg .haut { aspect-ratio: 267 / 719; max-height: 70svh; width: 100%; }
.collage.cour { grid-template-columns: repeat(12, 1fr); }
.cour .lunettes { grid-column: 1 / 7; aspect-ratio: 790 / 727; }
.cour .tunnel { grid-column: 4 / -1; grid-row: 2; aspect-ratio: 3 / 2; }
.cour .volet-img { grid-column: 1 / 4; grid-row: 2; aspect-ratio: 374 / 628; align-self: start; }
.cour .cafe { grid-column: 7 / -1; grid-row: 1; aspect-ratio: 790 / 727; }
.chapter:has(.timeline) .grid.cour-texte > div { grid-column: 3 / 11; }

.etapes { max-width: 60em; margin: 0 auto; padding: 0; list-style: none; }
.etapes a { display: flex; align-items: center; gap: clamp(16px, 3vw, 40px); padding: 22px 0; border-top: 1px solid var(--encre); color: inherit; text-decoration: none; }
.etapes b { font: 400 clamp(48px, 6vw, 100px)/1 var(--serif); color: #4f5a2c; }
.etapes span { flex: 1; font: 400 16px/1.4 var(--texte); }
.etapes strong { display: block; font: 400 clamp(28px, 3vw, 50px)/1.1 var(--serif); }
.etapes i { font: 400 11px var(--mono); font-style: normal; }
.releves { max-width: 66em; margin: 0 auto; }
.releves > div { display: grid; grid-template-columns: 1fr 2.2fr; gap: 30px; padding: 30px 0; border-top: 1px solid #838f58; }
.releves small, .chiffres small { display: block; font: 400 11px/1.6 var(--mono); text-transform: uppercase; letter-spacing: .12em; color: #5d6a35; }
.releves b, .chiffres b { display: block; font: 400 clamp(52px, 7vw, 120px)/1.05 var(--serif); }
.releves em { display: block; font: italic 400 15px/1.4 var(--texte); color: #5d6a35; }
.releves dd { margin: 0; font: 400 clamp(16px, 1.2vw, 19px)/1.55 var(--texte); }
.bref { max-width: 46em; margin: clamp(30px, 6vh, 60px) auto 0; padding-top: 24px; border-top: 1px solid var(--encre); font: 400 clamp(16px, 1.2vw, 19px)/1.55 var(--texte); }
.bref h3 { margin-bottom: 14px; }
.chapter .deux + .intro { margin-top: clamp(34px, 6vh, 70px); }
.chiffres > div { padding: 28px; background: #edeadd; }
.cotes { margin: 0 0 clamp(34px, 6vh, 70px); align-items: stretch; }
.cotes > div { padding: clamp(18px, 2.4vw, 40px); }
.cotes .change { background: #bce3a4; }
.cotes .reste { background: #616b37; color: #fbf8ee; }
.cotes h3 { margin: 6px 0 20px; font-size: clamp(28px, 2.8vw, 46px); }
.cotes ul { padding: 0; list-style: none; }
.cotes li { padding: 14px 0; border-top: 1px solid currentColor; font: 400 16px/1.45 var(--texte); }
.verdict .titre h2, .verdicts b, .conclusion { color: #6f7b45; }
.verdicts { max-width: 76em; margin: 0 auto; padding: 0; list-style: none; }
.verdicts li { display: grid; grid-template-columns: minmax(60px, 1fr) 6fr 1.6fr; gap: 24px; align-items: center; padding: 20px 0; border-bottom: 1px solid #838f58; }
.verdicts b { font: 400 clamp(40px, 6vw, 104px)/1 var(--serif); }
.verdicts strong { display: block; margin-bottom: 4px; font: 400 12px/1.6 var(--mono); text-transform: uppercase; letter-spacing: .08em; }
.verdicts p { margin: 0; font: 400 clamp(14px, 1.1vw, 17px)/1.5 var(--texte); }
.verdicts em { text-align: center; font: italic 400 clamp(17px, 1.6vw, 28px)/1.2 var(--serif); }
.conclusion { max-width: 50em; margin: 50px auto 0; text-align: center; font: 400 clamp(18px, 1.6vw, 26px)/1.45 var(--serif); }
.conclusion h3 { margin-bottom: 14px; }
.conclusion p + p { margin-top: .8em; }
.devise { font: 400 12px/1.7 var(--mono); text-transform: uppercase; letter-spacing: .08em; }
.chapter.last .rrr li { justify-content: center; font: 800 clamp(48px, 9vw, 170px)/1.02 "League Spartan", sans-serif; text-transform: uppercase; border: 0; }
.chapter.last .rrr li:last-child { color: #838f58; }

html.photo .chapter figure { clip-path: none; }

@media (max-width: 900px) {
  .deux, .deux.egal, .som { grid-template-columns: 1fr; }
  .enorme { font-size: 40vw; }
  .som ol { grid-template: none / 1fr; grid-auto-flow: row; }
  .releves > div { grid-template-columns: 1fr; gap: 8px; }
  .verdicts li { grid-template-columns: 56px 1fr; gap: 6px 14px; }
  .verdicts em { grid-column: 2; text-align: left; }
  .collage.higg { grid-template-columns: 1fr 1fr; }
  .higg .profil { grid-column: 1 / -1; }
  .higg .ciel { aspect-ratio: 2 / 1; }
  .chapter:has(.timeline) .grid.cour-texte > div { grid-column: 1 / -1; }
  .fashion { font-size: 40vw; }
}
'''
