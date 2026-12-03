import { useEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

/**
 * Route changes land at the top; `/#section` links scroll to that section.
 * Back/forward keep the position the browser restores.
 */
export const ScrollManager = () => {
  const { pathname, hash, key } = useLocation();
  const navType = useNavigationType();
  const firstRun = useRef(true);

  useEffect(() => {
    const isFirst = firstRun.current;
    firstRun.current = false;

    // Back/forward, and in-page `#id` anchor clicks (which reach the router as POP too):
    // the browser has already put the page where it belongs. The very first render is also
    // POP, but then a hash still has to be honoured here, because its target did not exist
    // yet when the browser looked for it.
    if (navType === 'POP' && !isFirst) return;

    if (hash) {
      // The hash is an element id, not a CSS selector: `#1` or `#_=_` must not throw.
      let id = hash.slice(1);
      try {
        id = decodeURIComponent(id);
      } catch {
        // Malformed escape sequence: fall back to the raw text.
      }
      const target = id ? document.getElementById(id) : null;
      if (target) {
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
      }
      return;
    }

    if (navType !== 'POP') window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname, hash, key, navType]);

  return null;
};
