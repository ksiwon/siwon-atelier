import { useCallback, useEffect, useRef, useState } from 'react';
import type { TouchEvent } from 'react';
import { createPortal } from 'react-dom';
import styled, { useTheme } from 'styled-components';
import { ChevronLeft, ChevronRight, Play, X } from 'lucide-react';
import type { Slide, Trailer } from '../data/games';
import { typo } from '../styles/typography';

const Root = styled.div`
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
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

/* The trailer sits in the first slot: its poster until someone presses play, then the video itself. */
const StageVideo = styled.video`
  position: relative;
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
  background: #000;
`;

const BigPlay = styled.button`
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;

  span {
    width: 76px;
    height: 76px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    color: #0e1015;
    background: rgba(244, 245, 247, 0.92);
    box-shadow: 0 6px 28px rgba(0, 0, 0, 0.45);
    transition: transform ${({ theme }) => theme.transitions.fast},
      background ${({ theme }) => theme.transitions.fast};
  }

  svg {
    margin-left: 4px;
  }

  &:hover span {
    transform: scale(1.06);
    background: #ffffff;
  }

  &:focus-visible {
    outline: none;
  }

  &:focus-visible span {
    outline: 2px solid ${({ theme }) => theme.colors.text};
    outline-offset: 4px;
  }

  @media (max-width: 768px) {
    span {
      width: 60px;
      height: 60px;
    }
  }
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

/* Marks the trailer's thumbnail as a video. */
const ThumbPlay = styled.span`
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ffffff;
  background: rgba(0, 0, 0, 0.28);

  svg {
    filter: drop-shadow(0 1px 3px rgba(0, 0, 0, 0.7));
  }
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
  /* Pinch-zoom on the shot is fine; a drag must not scroll or chain to the page behind. */
  overscroll-behavior: contain;
  touch-action: pinch-zoom;
`;

const LargeImage = styled.img`
  display: block;
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
`;

const LargeVideo = styled.video`
  display: block;
  width: min(100%, calc((100vh - 128px) * 16 / 9));
  aspect-ratio: 16 / 9;
  background: #000;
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

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.text};
    outline-offset: 2px;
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

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.text};
    outline-offset: 2px;
  }
`;

const LargeCounter = styled.span`
  ${typo('caption')}
  position: absolute;
  bottom: 12px;
  left: 50%;
  transform: translateX(-50%);
  color: ${({ theme }) => theme.colors.textMuted};
`;

const SWIPE_PX = 40;

interface GalleryProps {
  slides: Slide[];
  title: string;
  /** Shown first, ahead of the screenshots: poster and a play button until it is started. */
  trailer?: Trailer;
  /** Colour of the frame around the current thumbnail; the site accent by default. */
  accent?: string;
}

type Item = { kind: 'video'; trailer: Trailer } | { kind: 'image'; slide: Slide };

/** The trailer (if any) then the screenshots: one large view with prev/next buttons, a strip of
 *  small previews, and an enlarged view. */
export const Gallery = ({ slides, title, accent, trailer }: GalleryProps) => {
  const theme = useTheme();
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState<Record<string, boolean>>({});
  const [engaged, setEngaged] = useState(false);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const hoverTimer = useRef<number | undefined>(undefined);
  const zoomRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const thumbRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  const items: Item[] = [
    ...(trailer ? [{ kind: 'video' as const, trailer }] : []),
    ...slides.map((slide) => ({ kind: 'image' as const, slide })),
  ];
  const count = items.length;

  // Stepping is a real use of the gallery, so it also lets the neighbours start loading.
  const go = (delta: number) => {
    setEngaged(true);
    setIndex((i) => (i + delta + count) % count);
  };
  const show = (i: number) => {
    setEngaged(true);
    setIndex(i);
  };

  const onSwipeStart = (e: TouchEvent) => {
    // A second finger means a pinch, not a swipe.
    touchStart.current =
      e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
  };
  const onSwipeEnd = (e: TouchEvent) => {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start) return;
    const dx = e.changedTouches[0].clientX - start.x;
    const dy = e.changedTouches[0].clientY - start.y;
    // Mostly-horizontal only: a vertical page scroll that drifts sideways must not turn the slide.
    if (Math.abs(dx) > SWIPE_PX && Math.abs(dx) > Math.abs(dy) * 1.3) go(dx < 0 ? 1 : -1);
  };
  const onSwipeCancel = () => {
    touchStart.current = null;
  };

  useEffect(() => () => window.clearTimeout(hoverTimer.current), []);

  // Roving tabindex: while the keyboard is in the thumbnail strip, focus follows the current slide.
  useEffect(() => {
    const active = document.activeElement;
    if (
      active &&
      active !== thumbRefs.current[index] &&
      thumbRefs.current.includes(active as HTMLButtonElement)
    ) {
      thumbRefs.current[index]?.focus();
    }
  }, [index]);

  // Only the shown slide is fetched up front. Once someone reaches for this gallery, warm the
  // neighbours so stepping feels instant; before that, a page full of galleries stays light.
  useEffect(() => {
    if (!engaged) return;
    [index + 1, index - 1].forEach((n) => {
      const item = items[(n + count) % count];
      if (item.kind === 'image') new Image().src = item.slide.src;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [engaged, index, slides, count]);

  // Stepping away from the trailer stops it; coming back shows the poster and play button again.
  useEffect(() => {
    if (items[index]?.kind === 'video') return;
    videoRef.current?.pause();
    setStarted(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  const playTrailer = () => {
    setEngaged(true);
    setStarted(true);
    void videoRef.current?.play();
  };

  // Enlarged view: Esc closes, arrows step, Tab stays inside, page behind does not scroll.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
      if (e.key === 'ArrowLeft') setIndex((i) => (i - 1 + count) % count);
      if (e.key === 'ArrowRight') setIndex((i) => (i + 1) % count);
      if (e.key === 'Tab') {
        const dialog = dialogRef.current;
        const buttons = dialog?.querySelectorAll<HTMLButtonElement>('button');
        if (!dialog || !buttons || buttons.length === 0) return;
        const first = buttons[0];
        const last = buttons[buttons.length - 1];
        const active = document.activeElement;
        if (!dialog.contains(active)) {
          e.preventDefault();
          first.focus();
        } else if (e.shiftKey && active === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && active === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    // The viewport scrolls on <html> (it has its own overflow), so that is the element to lock;
    // hiding overflow on <body> alone would not stop the page behind.
    const root = document.documentElement;
    const prevOverflow = root.style.overflow;
    root.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    closeRef.current?.focus();
    const zoomButton = zoomRef.current;
    return () => {
      window.removeEventListener('keydown', onKey);
      root.style.overflow = prevOverflow;
      zoomButton?.focus();
    };
  }, [open, count]);

  const currentItem = items[index];
  const current = currentItem.kind === 'image' ? currentItem.slide : null;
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
      aria-label={trailer ? `${title} 소개 영상과 스크린샷` : `${title} 스크린샷`}
      onFocus={() => setEngaged(true)}
      onKeyDown={(e) => {
        // Keys from the enlarged view bubble here through the portal; its window listener
        // already steps, so stepping here too would move two slides per press.
        if (open) return;
        // The video's own controls use the arrows to seek.
        if ((e.target as HTMLElement).tagName === 'VIDEO') return;
        if (e.key === 'ArrowLeft') go(-1);
        if (e.key === 'ArrowRight') go(1);
      }}
    >
      <Stage
        $background={currentItem.kind === 'video' ? '#000' : current?.contain?.background}
        $placeholder={currentItem.kind === 'video' || current?.contain ? undefined : current?.thumb}
        onTouchStart={onSwipeStart}
        onTouchEnd={onSwipeEnd}
        onTouchCancel={onSwipeCancel}
        // A mouse that settles on the shot is about to use it; one passing over while scrolling is not.
        onPointerEnter={(e) => {
          if (e.pointerType !== 'mouse') return;
          window.clearTimeout(hoverTimer.current);
          hoverTimer.current = window.setTimeout(() => setEngaged(true), 200);
        }}
        onPointerLeave={() => window.clearTimeout(hoverTimer.current)}
      >
        {currentItem.kind === 'video' ? (
          <>
            <StageVideo
              ref={videoRef}
              src={currentItem.trailer.src}
              poster={currentItem.trailer.poster}
              controls={started}
              playsInline
              preload="none"
              aria-label={`${title} 소개 영상`}
              onEnded={() => setStarted(false)}
            />
            {!started && (
              <BigPlay type="button" onClick={playTrailer} aria-label={`${title} 소개 영상 재생`}>
                <span><Play size={30} fill="currentColor" /></span>
              </BigPlay>
            )}
          </>
        ) : current && (
          <ZoomButton ref={zoomRef} onClick={() => setOpen(true)} aria-label="스크린샷 크게 보기">
            <MainImage
              key={current.src}
              src={current.src}
              alt={`${title} 스크린샷 ${index + 1 - (trailer ? 1 : 0)}`}
              $contain={!!current.contain}
              $loaded={!!loaded[current.src]}
              loading="lazy"
              decoding="async"
              ref={checkCached}
              onLoad={() => markLoaded(current.src)}
              onError={() => markLoaded(current.src)}
            />
          </ZoomButton>
        )}
        {/* Pointer-only: the keyboard steps with ←/→ from the zoom button or the thumbnails. */}
        <NavButton $side="left" tabIndex={-1} onClick={() => go(-1)} aria-label="이전 스크린샷">
          <ChevronLeft size={18} />
        </NavButton>
        <NavButton $side="right" tabIndex={-1} onClick={() => go(1)} aria-label="다음 스크린샷">
          <ChevronRight size={18} />
        </NavButton>
        {!started && <Counter>{index + 1} / {count}</Counter>}
      </Stage>

      <Thumbs>
        {items.map((item, i) => (
          <Thumb
            key={item.kind === 'video' ? item.trailer.src : item.slide.src}
            ref={(el) => {
              thumbRefs.current[i] = el;
            }}
            tabIndex={i === index ? 0 : -1}
            $active={i === index}
            onClick={() => show(i)}
            aria-label={item.kind === 'video' ? '소개 영상' : `스크린샷 ${i + 1 - (trailer ? 1 : 0)}`}
            aria-current={i === index}
          >
            <ThumbFrame $active={i === index} $accent={accent ?? theme.colors.primary}>
              {item.kind === 'video' ? (
                <>
                  <ThumbImage src={item.trailer.poster} alt="" loading="lazy" decoding="async" />
                  <ThumbPlay><Play size={14} fill="currentColor" /></ThumbPlay>
                </>
              ) : (
                <ThumbImage src={item.slide.thumb} alt="" loading="lazy" decoding="async" />
              )}
            </ThumbFrame>
          </Thumb>
        ))}
      </Thumbs>

      {open &&
        createPortal(
          <Backdrop
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label={`${title} 스크린샷 ${index + 1} / ${count}`}
            onClick={() => setOpen(false)}
            onTouchStart={onSwipeStart}
            onTouchEnd={onSwipeEnd}
            onTouchCancel={onSwipeCancel}
          >
            {currentItem.kind === 'video' ? (
              <LargeVideo
                src={currentItem.trailer.src}
                poster={currentItem.trailer.poster}
                controls
                playsInline
                preload="none"
                aria-label={`${title} 소개 영상`}
                onClick={(e) => e.stopPropagation()}
              />
            ) : current && (
              <LargeImage
                src={current.src}
                alt={`${title} 스크린샷 ${index + 1 - (trailer ? 1 : 0)}`}
                onClick={(e) => e.stopPropagation()}
              />
            )}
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
