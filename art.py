# Les grandes pages typographiques, glissées entre les parties (appelé par build.py).
# Les mots viennent du magazine.

def spread(kind, label, inner, tall):
    return ('<section class="ar ar-%s" style="--tall:%s">\n  <div class="ar-pin">\n'
            '    <p class="ar-label">%s</p>\n%s\n  </div>\n</section>\n\n' % (kind, tall, label, inner))

wash = spread('wash', 'The word of the issue', '''    <h2 class="ar-giant" aria-label="Greenwashing"><span data-t="Green">Green</span><span data-t="washing">washing</span></h2>
    <p class="ar-def">from the French <em>“éco-blanchissement”</em> — eco-whitening</p>''', '260svh')

vague = ['Conscious', 'Green', 'Natural', 'Eco-friendly', 'Sustainable']
words = spread('words', 'The words on the label', '''    <div class="ar-stage">
%s
    </div>
    <p class="ar-ask"><em>Better for the planet?</em> Compared to what?</p>''' %
    '\n'.join('      <p class="ar-word">%s</p>' % w for w in vague), '420svh')

def read(label, text):
    return spread('read', label, '    <p class="ar-quote">%s</p>' % text, '240svh')

zoom = spread('zoom', 'So, what is really going on?', '''    <p class="ar-hm" aria-label="H&amp;M"><span class="ar-h">H</span>&amp;M</p>
    <p class="ar-under"><em>Is H&amp;M really telling us the whole truth?</em></p>''', '280svh')

# (page devant laquelle on insère) -> planche
SPREADS = [
    (('', 'fashion looks good'), wash),
    (('bg-olive', 'green is the new black'), words),
    (('', 'who is H&amp;M?'), read('Before we start', 'Behind a green label, there may be <em>more than meets the eye.</em>')),
    (('bg-dark', 'the Higg Index'), zoom),
    (('', 'reduce, reuse'), read('The question to keep', 'The greener a claim sounds, the more important it becomes to ask: <em>what is actually behind it?</em>')),
]
