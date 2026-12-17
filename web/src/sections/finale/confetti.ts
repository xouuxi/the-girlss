/** A burst of paper squares, from the score. */
export function confetti(from: DOMRect) {
  for (let i = 0; i < 70; i++) {
    const c = document.createElement('i');
    c.style.cssText = `position:fixed;z-index:60;width:18px;height:18px;pointer-events:none;left:${from.left}px;top:${from.top}px;background:${['#e39db1', '#bce3a4', '#838f58', '#f1d1d9'][i % 4]}`;
    document.body.append(c);
    const x = (Math.random() - 0.25) * 800,
      y = -100 - Math.random() * 300;
    c.animate(
      [
        { translate: '0 0' },
        { translate: `${x * 0.6}px ${y}px`, offset: 0.4 },
        { translate: `${x}px ${y + 600}px`, rotate: '500deg', opacity: 0 },
      ],
      { duration: 1500 + Math.random() * 900, easing: 'cubic-bezier(.3,.6,.6,1)' },
    ).onfinish = () => c.remove();
  }
}
