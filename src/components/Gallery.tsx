import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import styled, { useTheme } from 'styled-components';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { Slide } from '../data/games';
import { typo } from '../styles/typography';

const Root = styled.div`
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;

  &:focus-visible {
    outline: 1px solid ${({ theme }) => theme.colors.borderHover};
    outline-offset: 4px;
  }
`;

/* While a shot is on its way, its thumbnail stands in (softened), so the frame is never empty. */
const Stage = styled.div<{ $background?: string; $placeholder?: string }>`
  position: relative;
  aspect-ratio: 16 / 10;
  overflow: hidden;
  background: ${({ $background, theme }) => $background ?? theme.colors.surface};
  box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.1);
  touch-action: pan-y;

  &::before {
    content: '';
    position: absolute;
    inset: -6%;
    background: ${({ $placeholder }) =>
      $placeholder ? `center / cover no-repeat url(${$placeholder})` : 'none'};
    filter: blur(12px);
  }
`;

const ZoomButton = styled.button`
  position: relative;
  display: block;
  width: 100%;
  height: 100%;
  cursor: zoom-in;

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.text};
    outline-offset: -2px;
  }
`;

const MainImage = styled.img<{ $contain: boolean; $loaded: boolean }>`
  display: block;
  width: 100%;
  height: 100%;
  object-fit: ${({ $contain }) => ($contain ? 'contain' : 'cover')};
  opacity: ${({ $loaded }) => ($loaded ? 1 : 0)};
  transition: opacity 0.35s ease;
`;

const NavButton = styled.button<{ $side: 'left' | 'right' }>`
  position: absolute;
  top: 50%;
  ${({ $side }) => ($side === 'left' ? 'left: 8px;' : 'right: 8px;')}
  transform: translateY(-50%);
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${({ theme }) => theme.colors.text};
  background: rgba(14, 16, 21, 0.72);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.12);
  opacity: 0;
  transition: opacity ${({ theme }) => theme.transitions.fast},
    background ${({ theme }) => theme.transitions.fast},
    box-shadow ${({ theme }) => theme.transitions.fast};

  ${Stage}:hover &,
  &:focus-visible {
    opacity: 1;
  }

  &:hover {
    background: rgba(14, 16, 21, 0.9);
    box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.32);
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.text};
    outline-offset: 2px;
  }

  @media (hover: none) {
    opacity: 1;
  }
`;

const Counter = styled.span`
  ${typo('caption')}
  position: absolute;
  right: 8px;
  bottom: 8px;
  padding: 1px 8px;
  letter-spacing: 0.04em;
  color: ${({ theme }) => theme.colors.textMuted};
  background: rgba(14, 16, 21, 0.72);
  pointer-events: none;
`;

const Thumbs = styled.div`
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: 1fr;
  gap: ${({ theme }) => theme.spacing.xs};
`;

/* The button is taller than the picture it frames, so a thumb is still easy to hit on a phone. */
const Thumb = styled.button<{ $active: boolean }>`
  min-width: 0;
  padding: 5px 0;
  opacity: ${({ $active }) => ($active ? 1 : 0.55)};
  transition: opacity ${({ theme }) => theme.transitions.fast};

  &:hover {
    opacity: 1;
  }

  &:focus-visible {
    outline: 1px solid ${({ theme }) => theme.colors.text};
    outline-offset: 1px;
    opacity: 1;
  }
`;

const ThumbFrame = styled.span<{ $active: boolean; $accent: string }>`
  position: relative;
  display: block;
  aspect-ratio: 16 / 10;
  overflow: hidden;
  background: ${({ theme }) => theme.colors.surface};

  &::after {
    content: '';
    position: absolute;
    inset: 0;
    box-shadow: inset 0 0 0 1px
      ${({ $active, $accent }) => ($active ? $accent : 'rgba(255, 255, 255, 0.1)')};
    transition: box-shadow ${({ theme }) => theme.transitions.fast};
  }
`;

const ThumbImage = styled.img`
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
`;

/* ─── Enlarged view ─── */
const Backdrop = styled.div`
  position: fixed;
  inset: 0;
  z-index: ${({ theme }) => theme.zIndex.modal};
  display: flex;
  align-items: center;
  justify-content: center;
  padding: ${({ theme }) => theme.spacing['2xl']} ${({ theme }) => theme.spacing.md};
  background: rgba(8, 9, 12, 0.94);
`;

const LargeImage = styled.img`
  display: block;
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
`;

const overlayButton = `
  position: absolute;
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const CloseButton = styled.button`
  ${overlayButton}
  top: 12px;
  right: 12px;
  color: ${({ theme }) => theme.colors.textMuted};
  transition: color ${({ theme }) => theme.transitions.fast};

  &:hover {
    color: ${({ theme }) => theme.colors.text};
  }
`;

const LargeNav = styled.button<{ $side: 'left' | 'right' }>`
  ${overlayButton}
  top: 50%;
  ${({ $side }) => ($side === 'left' ? 'left: 12px;' : 'right: 12px;')}
  transform: translateY(-50%);
  color: ${({ theme }) => theme.colors.textMuted};
  transition: color ${({ theme }) => theme.transitions.fast};

  &:hover {
    color: ${({ theme }) => theme.colors.text};
  }
`;

const LargeCounter = styled.span`
  ${typo('caption')}
  position: absolute;
  bottom: 12px;
  left: 50%;
  transform: translateX(-50%);
  color: ${({ theme }) => theme.colors.textDim};
`;

const SWIPE_PX = 40;

interface GalleryProps {
  slides: Slide[];
  title: string;
  /** Colour of the frame around the current thumbnail; the site accent by default. */
  accent?: string;
}

/** One large screenshot with prev/next buttons, a strip of small previews, and an enlarged view. */
export const Gallery = ({ slides, title, accent }: GalleryProps) => {
  const theme = useTheme();
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState<Record<string, boolean>>({});
  const [engaged, setEngaged] = useState(false);
  const touchX = useRef<number | null>(null);
  const zoomRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const count = slides.length;

  const go = (delta: number) => setIndex((i) => (i + delta + count) % count);

  // Only the shown slide is fetched up front. Once someone reaches for this gallery, warm the
  // neighbours so stepping feels instant; before that, a page full of galleries stays light.
  useEffect(() => {
    if (!engaged) return;
    [index + 1, index - 1].forEach((n) => {
      const slide = slides[(n + count) % count];
      new Image().src = slide.src;
    });
  }, [engaged, index, slides, count]);

  // Enlarged view: Esc closes, arrows step, page behind does not scroll.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
      if (e.key === 'ArrowLeft') setIndex((i) => (i - 1 + count) % count);
      if (e.key === 'ArrowRight') setIndex((i) => (i + 1) % count);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    closeRef.current?.focus();
    const zoomButton = zoomRef.current;
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      zoomButton?.focus();
    };
  }, [open, count]);

  const current = slides[index];
  const markLoaded = (src: string) => setLoaded((m) => (m[src] ? m : { ...m, [src]: true }));
  // A cached image can be complete before onLoad is attached. This ref callback must keep one
  // identity across renders: a new function each render would be re-run on every commit, set
  // state again and loop until React gives up (error #185).
  const checkCached = useCallback((el: HTMLImageElement | null) => {
    const src = el?.getAttribute('src');
    if (el && src && el.complete && el.naturalWidth > 0) {
      setLoaded((m) => (m[src] ? m : { ...m, [src]: true }));
    }
  }, []);

  return (
    <Root
      role="group"
      aria-roledescription="carousel"
      aria-label={`${title} 스크린샷`}
      tabIndex={0}
      onPointerEnter={() => setEngaged(true)}
      onTouchStart={() => setEngaged(true)}
      onFocus={() => setEngaged(true)}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') go(-1);
        if (e.key === 'ArrowRight') go(1);
      }}
    >
      <Stage
        $background={current.contain?.background}
        $placeholder={current.contain ? undefined : current.thumb}
        onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
        onTouchEnd={(e) => {
          if (touchX.current === null) return;
          const dx = e.changedTouches[0].clientX - touchX.current;
          touchX.current = null;
          if (Math.abs(dx) > SWIPE_PX) go(dx < 0 ? 1 : -1);
        }}
      >
        <ZoomButton ref={zoomRef} onClick={() => setOpen(true)} aria-label="스크린샷 크게 보기">
          <MainImage
            key={current.src}
            src={current.src}
            alt={`${title} 스크린샷 ${index + 1}`}
            $contain={!!current.contain}
            $loaded={!!loaded[current.src]}
            loading="lazy"
            decoding="async"
            ref={checkCached}
            onLoad={() => markLoaded(current.src)}
            onError={() => markLoaded(current.src)}
          />
        </ZoomButton>
        <NavButton $side="left" onClick={() => go(-1)} aria-label="이전 스크린샷">
          <ChevronLeft size={18} />
        </NavButton>
        <NavButton $side="right" onClick={() => go(1)} aria-label="다음 스크린샷">
          <ChevronRight size={18} />
        </NavButton>
        <Counter>{index + 1} / {count}</Counter>
      </Stage>

      <Thumbs>
        {slides.map((slide, i) => (
          <Thumb
            key={slide.src}
            $active={i === index}
            onClick={() => setIndex(i)}
            aria-label={`스크린샷 ${i + 1}`}
            aria-current={i === index}
          >
            <ThumbFrame $active={i === index} $accent={accent ?? theme.colors.primary}>
              <ThumbImage src={slide.thumb} alt="" loading="lazy" decoding="async" />
            </ThumbFrame>
          </Thumb>
        ))}
      </Thumbs>

      {open &&
        createPortal(
          <Backdrop
            role="dialog"
            aria-modal="true"
            aria-label={`${title} 스크린샷 ${index + 1} / ${count}`}
            onClick={() => setOpen(false)}
          >
            <LargeImage
              src={current.src}
              alt={`${title} 스크린샷 ${index + 1}`}
              onClick={(e) => e.stopPropagation()}
            />
            <CloseButton ref={closeRef} onClick={() => setOpen(false)} aria-label="닫기">
              <X size={22} />
            </CloseButton>
            <LargeNav
              $side="left"
              onClick={(e) => { e.stopPropagation(); go(-1); }}
              aria-label="이전 스크린샷"
            >
              <ChevronLeft size={28} />
            </LargeNav>
            <LargeNav
              $side="right"
              onClick={(e) => { e.stopPropagation(); go(1); }}
              aria-label="다음 스크린샷"
            >
              <ChevronRight size={28} />
            </LargeNav>
            <LargeCounter>{index + 1} / {count}</LargeCounter>
          </Backdrop>,
          document.body,
        )}
    </Root>
  );
};
