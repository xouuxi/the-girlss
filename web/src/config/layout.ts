/* The page spans the whole screen (viewport-fit=cover): the nav bar also covers the notch / status bar area. */
const probe = document.createElement('div');
probe.style.cssText = 'position:fixed;top:0;visibility:hidden;pointer-events:none;padding-top:env(safe-area-inset-top,0px)';
document.body.append(probe);
const SAFE_TOP = probe.offsetHeight;
probe.remove();

/** Height of the fixed nav bar, in px. Mirrors --header in styles (58px + the top safe area). */
export const HEADER_HEIGHT = 58 + SAFE_TOP;
