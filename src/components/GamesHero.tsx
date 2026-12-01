import { useCallback, useEffect, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent, PointerEvent, TouchEvent } from 'react';
import styled, { css, keyframes } from 'styled-components';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowDown, ArrowUpRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { games } from '../data/games';
import { typo } from '../styles/typography';
import { GameMeta, metaRow } from './GameMeta';

/* ─── Timing ─── */
const DWELL_MS = 7000; // how long one game stays on stage
const CUT_AT = 0.5; // share of the dwell after which the second shot cuts in
const SWIPE_PX = 44;
const EASE_OUT = [0.22, 1, 0.36, 1] as const;
const EASE_WIPE = [0.76, 0, 0.24, 1] as const;

/* Two columns: desktops and tablets on their side, plus phones held sideways. */
const SHORT = '@media (min-width: 620px) and (orientation: landscape) and (max-height: 540px)';
const WIDE = `@media (min-width: 900px), ${SHORT.replace('@media ', '')}`;
const pad2 = (n: number) => String(n).padStart(2, '0');

/* ─── Shell ─── */
const Root = styled.section`
  --accent: ${({ theme }) => theme.colors.primary};
  --gutter: ${({ theme }) => theme.layout.sectionPadXSm};
  position: relative;
  isolation: isolate;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  min-height: 100svh;
  padding: 64px var(--gutter) 28px;

  @media (min-width: 481px) {
    --gutter: ${({ theme }) => theme.layout.sectionPadX};
  }

  ${WIDE} {
    padding-top: 84px;
    padding-bottom: 44px;
  }

  ${SHORT} {
    padding-top: 56px;
    padding-bottom: 24px;
  }

  &:focus-visible {
    outline: none;
  }
`;

const Inner = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: ${({ theme }) => theme.layout.maxWidth};
  margin: 0 auto;
  min-width: 0;
`;

/* The current screenshot, blown up and blurred, lights the whole hero. It is drawn from the
   small thumbnail at a quarter of the size and scaled up, so the blur stays cheap on phones. */
const Backdrop = styled.div`
  position: absolute;
  inset: 0;
  z-index: -1;
  overflow: hidden;
  pointer-events: none;
  background: ${({ theme }) => theme.colors.background};

  &::after {
    content: '';
    position: absolute;
    inset: 0;
    background:
      linear-gradient(
        180deg,
        rgba(14, 16, 21, 0.78) 0%,
        rgba(14, 16, 21, 0.6) 16%,
        rgba(14, 16, 21, 0.66) 46%,
        rgba(14, 16, 21, 0.9) 76%,
        ${({ theme }) => theme.colors.background} 100%
      );
  }
`;

const BackdropLayer = styled(motion.div)`
  position: absolute;
  inset: 0;
`;

const BackdropImage = styled.img`
  position: absolute;
  top: 37.5%;
  left: 37.5%;
  width: 25%;
  height: 25%;
  max-width: none;
  object-fit: cover;
  transform: scale(4.7);
  filter: blur(14px) saturate(1.6) brightness(0.8);
`;

/* ─── Header row ─── */
const Head = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: ${({ theme }) => theme.spacing.md};
  min-height: 44px;
  margin-bottom: ${({ theme }) => theme.spacing.sm};

  ${WIDE} {
    margin-bottom: 0;
  }

  ${SHORT} {
    min-height: 40px;
  }
`;

const Eyebrow = styled.div`
  display: flex;
  align-items: baseline;
  gap: 14px;
  min-width: 0;
`;

const PageTitle = styled.h1`
  font-size: 0.8125rem;
  font-weight: 700;
  line-height: 1;
  letter-spacing: 0.28em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.colors.text};
`;

const PageSub = styled.p`
  ${typo('caption')}
  line-height: 1;
  color: rgba(222, 222, 222, 0.6);
  white-space: nowrap;

  @media (max-width: 359px) {
    display: none;
  }
`;

const Controls = styled.div`
  display: flex;
  align-items: center;
  gap: 2px;
  flex-shrink: 0;
`;

const Counter = styled.span`
  ${typo('caption')}
  min-width: 56px;
  display: inline-flex;
  justify-content: center;
  gap: 0.35em;
  letter-spacing: 0.06em;
  color: rgba(222, 222, 222, 0.55);
`;

const CounterNow = styled.span`
  position: relative;
  display: inline-grid;
  overflow: hidden;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.text};

  /* Old and new number share one cell while they trade places. */
  > * {
    grid-area: 1 / 1;
  }
`;

const IconButton = styled.button<{ $desktopOnly?: boolean }>`
  width: 44px;
  height: 44px;
  display: ${({ $desktopOnly }) => ($desktopOnly ? 'none' : 'flex')};
  align-items: center;
  justify-content: center;
  color: rgba(222, 222, 222, 0.7);
  transition: color ${({ theme }) => theme.transitions.fast};

  &:hover {
    color: ${({ theme }) => theme.colors.text};
  }

  &:focus-visible {
    outline: 1px solid var(--accent);
    outline-offset: -4px;
  }

  ${WIDE} {
    display: flex;
  }
`;

/* ─── Stage: screen + words ─── */
const Stage = styled.div`
  display: flex;
  flex-direction: column;
  gap: 22px;
  min-width: 0;
  touch-action: pan-y;

  ${WIDE} {
    flex: 1;
    display: grid;
    grid-template-columns: minmax(0, 0.42fr) minmax(0, 0.58fr);
    align-items: center;
    gap: clamp(28px, 4vw, 56px);
    padding: 24px 0 40px;
  }

  ${SHORT} {
    padding: 4px 0 18px;
  }
`;

const ScreenWrap = styled.div`
  position: relative;
  min-width: 0;

  ${WIDE} {
    order: 2;
    justify-self: end;
    /* The screen stays inside the content column, and never grows taller than the
       room the viewport leaves for it. */
    width: 100%;
    max-width: max(420px, calc((100svh - 392px) * 1.6));
  }

  ${SHORT} {
    max-width: max(300px, calc((100svh - 172px) * 1.6));
  }
`;

const Screen = styled.div`
  position: relative;
  aspect-ratio: 16 / 10;
  overflow: hidden;
  background: ${({ theme }) => theme.colors.surface};
  box-shadow:
    0 0 0 1px rgba(255, 255, 255, 0.1),
    0 32px 64px -28px rgba(0, 0, 0, 0.9);
`;

const ShotLayer = styled(motion.div)`
  position: absolute;
  inset: 0;
  overflow: hidden;
  will-change: clip-path, opacity;
`;

/* Until the full shot arrives, its thumbnail stands in, softened so it reads as light
   rather than as a broken image. */
const ShotInner = styled(motion.div)<{ $placeholder: string }>`
  position: absolute;
  inset: 0;

  &::before {
    content: '';
    position: absolute;
    inset: -6%;
    background: center / cover no-repeat ${({ $placeholder }) => `url(${$placeholder})`};
    filter: blur(12px);
  }
`;

const drift = keyframes`
  from { transform: scale(1); }
  to   { transform: scale(1.085); }
`;

const ShotImage = styled.img<{ $loaded: boolean; $origin: string; $still: boolean }>`
  position: relative;
  display: block;
  width: 100%;
  height: 100%;
  max-width: none;
  object-fit: cover;
  opacity: ${({ $loaded }) => ($loaded ? 1 : 0)};
  transition: opacity 0.5s ease;
  transform-origin: ${({ $origin }) => $origin};

  ${({ $still }) =>
    !$still &&
    css`
      animation: ${drift} 9s cubic-bezier(0.25, 0.4, 0.45, 1) both;
    `}
`;

/* Slight darkening toward the bottom edge so the shot marks stay readable on bright art. */
const ScreenShade = styled.div`
  position: absolute;
  inset: 0;
  z-index: 3;
  pointer-events: none;
  background: linear-gradient(180deg, rgba(14, 16, 21, 0) 62%, rgba(14, 16, 21, 0.42) 100%);
`;

const ShotMarks = styled.div`
  position: absolute;
  right: 12px;
  bottom: 12px;
  z-index: 4;
  display: flex;
  gap: 5px;
  pointer-events: none;
`;

const ShotMark = styled.span<{ $on: boolean }>`
  width: ${({ $on }) => ($on ? '18px' : '6px')};
  height: 2px;
  background: ${({ $on }) => ($on ? 'var(--accent)' : 'rgba(255, 255, 255, 0.45)')};
  transition: width 0.4s ease, background-color 0.4s ease;
`;

const Words = styled.div`
  min-width: 0;
  container-type: inline-size;

  ${WIDE} {
    order: 1;
  }
`;

/* Every game's words share one grid cell, so the block is as tall as the longest of them
   and nothing below it moves when the stage changes. */
const WordStack = styled.div`
  display: grid;
  min-width: 0;
`;

const WordBlock = styled(motion.div)`
  grid-area: 1 / 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: flex-start;

  /* Beside the screen, shorter blocks sit on the buttons rather than float above them. */
  ${WIDE} {
    align-self: end;
  }
`;

const Clip = styled.div`
  overflow: hidden;
  max-width: 100%;
  /* Room for descenders inside the clip. */
  padding-bottom: 0.14em;
  margin-bottom: -0.14em;
`;

const Meta = styled(motion.p)`
  ${metaRow}

  ${WIDE} {
    font-size: 0.875rem;
  }

  ${SHORT} {
    font-size: 0.8125rem;
  }
`;

const Title = styled(motion.h2)`
  margin-top: 6px;
  font-size: clamp(2rem, 10.4vw, 2.75rem);
  font-size: clamp(2rem, 11cqw, 4.5rem);
  font-weight: 800;
  line-height: 1.08;
  letter-spacing: -0.035em;
  white-space: nowrap;
  color: #f4f5f7;

  /* With room beside the screen the title is set large and may run to two lines. */
  ${WIDE} {
    margin-top: 14px;
    font-size: clamp(2.5rem, 4.3vw, 3.875rem);
    line-height: 1.04;
    white-space: normal;
  }

  ${SHORT} {
    margin-top: 4px;
    font-size: clamp(1.75rem, 11cqw, 2.5rem);
    white-space: nowrap;
  }
`;

const Tagline = styled(motion.p)`
  margin-top: 10px;
  max-width: 30em;
  font-size: 0.9375rem;
  line-height: 1.6;
  word-break: keep-all;
  color: rgba(222, 222, 222, 0.86);

  ${WIDE} {
    margin-top: 18px;
    font-size: 1.0625rem;
    line-height: 1.65;
  }

  ${SHORT} {
    margin-top: 8px;
    font-size: 0.875rem;
    line-height: 1.55;
  }
`;

const Actions = styled.div`
  display: flex;
  align-items: stretch;
  gap: 10px;
  margin-top: 20px;

  ${WIDE} {
    margin-top: 32px;
    gap: 12px;
  }

  ${SHORT} {
    margin-top: 14px;
  }
`;

const actionBase = css`
  min-height: 52px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-size: 1rem;
  line-height: 1;
  white-space: nowrap;

  &:active {
    transform: translateY(1px);
  }

  ${SHORT} {
    min-height: 44px;
    font-size: 0.9375rem;
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.text};
    outline-offset: 3px;
  }
`;

const PlayButton = styled.a`
  ${actionBase}
  flex: 1 1 auto;
  padding: 0 28px;
  font-weight: 700;
  color: #0e1015;
  background-color: #eef0f3;
  transition: background-color ${({ theme }) => theme.transitions.fast};

  svg {
    transition: transform ${({ theme }) => theme.transitions.normal};
  }

  &:hover {
    background-color: #ffffff;
  }

  &:hover svg {
    transform: translate(2px, -2px);
  }

  @media (min-width: 600px) {
    flex: 0 0 auto;
    min-width: 220px;
  }

  ${WIDE} {
    min-width: 200px;
    padding: 0 36px;
  }

  ${SHORT} {
    min-width: 0;
    padding: 0 24px;
  }
`;

const DetailButton = styled.a`
  ${actionBase}
  flex: 0 0 auto;
  padding: 0 20px;
  font-weight: 500;
  color: ${({ theme }) => theme.colors.text};
  background: rgba(14, 16, 21, 0.35);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.22);
  transition: box-shadow ${({ theme }) => theme.transitions.fast},
    background ${({ theme }) => theme.transitions.fast};

  &:hover {
    background: rgba(255, 255, 255, 0.06);
    box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.45);
  }

  ${WIDE} {
    padding: 0 26px;
  }
`;

const Hint = styled.p`
  ${typo('caption')}
  margin-top: 12px;
  word-break: keep-all;
  color: rgba(222, 222, 222, 0.5);
`;

/* ─── Lineup: every game, always on screen ─── */
const LineupWrap = styled.div`
  margin-top: auto;
  padding-top: 28px;
  min-width: 0;

  ${WIDE} {
    padding-top: 0;
  }
`;

const LineupHead = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 14px;
  font-size: 0.75rem;
  font-weight: 600;
  line-height: 1;
  letter-spacing: 0.04em;
  color: rgba(222, 222, 222, 0.55);

  &::before {
    content: '';
    order: 1;
    flex: 1;
    height: 1px;
    background: rgba(255, 255, 255, 0.12);
  }

  span:last-child {
    order: 2;
    letter-spacing: 0.06em;
  }

  ${WIDE} {
    margin-bottom: 18px;
  }
`;

const Lineup = styled.div`
  display: flex;
  gap: 10px;
  margin: 0 calc(-1 * var(--gutter));
  padding: 0 var(--gutter) 4px;
  overflow-x: auto;
  overscroll-behavior-x: contain;
  scroll-snap-type: x proximity;
  scroll-padding: 0 var(--gutter);
  scrollbar-width: none;
  -webkit-overflow-scrolling: touch;

  &::-webkit-scrollbar {
    display: none;
  }

  @media (min-width: 900px) {
    display: grid;
    grid-template-columns: repeat(${games.length}, minmax(0, 1fr));
    gap: clamp(10px, 1.1vw, 16px);
    margin: 0;
    padding: 0;
    overflow: visible;
  }
`;

const Card = styled.button<{ $active: boolean }>`
  flex: 0 0 112px;
  min-width: 0;
  display: flex;
  flex-direction: column;
  text-align: left;
  scroll-snap-align: start;
  opacity: ${({ $active }) => ($active ? 1 : 0.6)};
  transition: opacity 0.35s ease;

  &:hover {
    opacity: 1;
  }

  &:focus-visible {
    outline: 1px solid var(--accent);
    outline-offset: 3px;
    opacity: 1;
  }

  &:active img {
    transform: scale(1.02);
  }

  @media (min-width: 481px) {
    flex-basis: 136px;
  }
`;

const Track = styled.span`
  display: block;
  height: 2px;
  margin-bottom: 8px;
  background: rgba(255, 255, 255, 0.14);
  overflow: hidden;
`;

const Fill = styled.span<{ $full: boolean }>`
  display: block;
  height: 100%;
  background-color: var(--accent);
  transform-origin: 0 50%;
  transform: scaleX(${({ $full }) => ($full ? 1 : 0)});
`;

const CardThumb = styled.span<{ $active: boolean }>`
  position: relative;
  display: block;
  aspect-ratio: 16 / 10;
  overflow: hidden;
  background: ${({ theme }) => theme.colors.surface};
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.1);

  img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    transform: scale(${({ $active }) => ($active ? 1.06 : 1)});
    transition: transform 0.7s cubic-bezier(0.22, 1, 0.36, 1);
  }

  &::after {
    content: '';
    position: absolute;
    inset: 0;
    box-shadow: inset 0 0 0 1px
      ${({ $active }) => ($active ? 'var(--accent)' : 'rgba(255, 255, 255, 0.1)')};
    transition: box-shadow 0.35s ease;
  }
`;

const CardLabel = styled.span`
  display: flex;
  align-items: baseline;
  gap: 6px;
  margin-top: 8px;
  min-width: 0;
`;

const CardIndex = styled.span`
  font-size: 0.6875rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  color: rgba(222, 222, 222, 0.45);
`;

const CardTitle = styled.span`
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 0.8125rem;
  font-weight: 600;
  line-height: 1.3;
  letter-spacing: -0.01em;
  color: ${({ theme }) => theme.colors.text};
`;

const CardGenre = styled.span`
  display: none;
  margin-top: 2px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 0.75rem;
  line-height: 1.4;
  color: rgba(222, 222, 222, 0.5);

  @media (min-width: 900px) {
    display: block;
  }
`;

/* ─── Motion ─── */
type Trans = { dir: 1 | -1; kind: 'wipe' | 'cut'; reduced: boolean };

const layerVariants = {
  enter: (t: Trans) =>
    t.kind === 'wipe' && !t.reduced
      ? {
          clipPath: t.dir > 0 ? 'inset(0% 0% 0% 100%)' : 'inset(0% 100% 0% 0%)',
          opacity: 1,
          zIndex: 2,
        }
      : { clipPath: 'inset(0% 0% 0% 0%)', opacity: 0, zIndex: 2 },
  center: (t: Trans) => ({
    clipPath: 'inset(0% 0% 0% 0%)',
    opacity: 1,
    zIndex: 2,
    transition:
      t.kind === 'wipe' && !t.reduced
        ? { duration: 1, ease: EASE_WIPE }
        : { duration: t.reduced ? 0.4 : 0.9, ease: 'easeOut' },
  }),
  // The outgoing shot stays put underneath until the incoming one has covered it.
  exit: (t: Trans) => ({
    zIndex: 1,
    opacity: 1,
    transition: { duration: t.kind === 'wipe' && !t.reduced ? 1 : 0.9 },
  }),
};

const innerVariants = {
  enter: (t: Trans) =>
    t.kind === 'wipe' && !t.reduced ? { x: `${t.dir * 9}%`, scale: 1.12 } : { x: '0%', scale: 1 },
  center: {
    x: '0%',
    scale: 1,
    filter: 'brightness(1)',
    transition: { duration: 1.25, ease: EASE_OUT },
  },
  exit: (t: Trans) =>
    t.kind === 'wipe' && !t.reduced
      ? {
          x: `${t.dir * -7}%`,
          filter: 'brightness(0.4)',
          transition: { duration: 1, ease: EASE_WIPE },
        }
      : { x: '0%' },
};

const blockVariants = {
  hide: {
    opacity: 0,
    transition: { duration: 0.22, ease: 'easeIn' },
    transitionEnd: { visibility: 'hidden' as const },
  },
  show: {
    opacity: 1,
    visibility: 'visible' as const,
    transition: { duration: 0.2, delay: 0.24, delayChildren: 0.26, staggerChildren: 0.085 },
  },
};

const lineVariants = (reduced: boolean) => ({
  hide: reduced ? { y: '0%' } : { y: '104%', transition: { duration: 0.22 } },
  show: { y: '0%', transition: { duration: 0.85, ease: EASE_OUT } },
});

const fadeUpVariants = (reduced: boolean) => ({
  hide: reduced ? { opacity: 0, y: 0 } : { opacity: 0, y: 12, transition: { duration: 0.22 } },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE_OUT } },
});

const counterVariants = {
  enter: (dir: number) => ({ y: `${dir * 100}%` }),
  center: { y: '0%' },
  exit: (dir: number) => ({ y: `${dir * -100}%` }),
};

const KEN_BURNS_ORIGINS = ['32% 38%', '68% 60%', '62% 34%', '36% 64%'];

/**
 * Showcase at the top of /games: one game at a time on a large "screen" that cuts between
 * its key visual and the game in play, with the whole lineup as a strip underneath.
 */
export const GamesHero = () => {
  const reduced = !!useReducedMotion();
  const total = games.length;

  const [index, setIndex] = useState(0);
  const [shot, setShot] = useState<0 | 1>(0);
  const [trans, setTrans] = useState<Trans>({ dir: 1, kind: 'wipe', reduced });
  const [loaded, setLoaded] = useState<Record<string, boolean>>({});

  // Auto-advance runs only while nothing below says "hold on".
  const [userPaused, setUserPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [inView, setInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(() => !document.hidden);

  const rootRef = useRef<HTMLElement>(null);
  const lineupRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const fillRef = useRef<HTMLSpanElement>(null);
  const elapsed = useRef(0);
  const shotRef = useRef<0 | 1>(0);
  const requested = useRef(new Set<string>());
  const touch = useRef<{ x: number; y: number } | null>(null);

  const game = games[index];
  const [keyShot, playShot] = game.heroShots;
  const current = game.heroShots[shot];
  const keyReady = !!loaded[keyShot.src];
  const playReady = !!loaded[playShot.src];

  const markLoaded = useCallback((src: string) => {
    setLoaded((m) => (m[src] ? m : { ...m, [src]: true }));
  }, []);

  // A cached image can be complete before onLoad is attached. This ref callback must keep one
  // identity across renders: a new function each render would be re-run on every commit, set
  // state again and loop until React gives up (error #185).
  const checkCached = useCallback(
    (el: HTMLImageElement | null) => {
      const src = el?.getAttribute('src');
      if (el && src && el.complete && el.naturalWidth > 0) markLoaded(src);
    },
    [markLoaded],
  );

  /** Fetch an image ahead of the moment it is shown. */
  const warm = useCallback(
    (src: string) => {
      if (requested.current.has(src)) return;
      requested.current.add(src);
      const img = new Image();
      img.onload = () => markLoaded(src);
      img.src = src;
    },
    [markLoaded],
  );

  const select = useCallback(
    (next: number, dir: 1 | -1) => {
      elapsed.current = 0;
      shotRef.current = 0;
      setTrans({ dir, kind: 'wipe', reduced });
      setShot(0);
      setIndex(next);
    },
    [reduced],
  );

  const step = useCallback(
    (delta: 1 | -1) => select((index + delta + total) % total, delta),
    [index, select, total],
  );

  // Once the key visual is in, quietly fetch what comes next: this game's second shot and
  // the next game's key visual (plus its thumbnail, which lights the backdrop).
  useEffect(() => {
    if (!keyReady) return;
    const next = games[(index + 1) % total];
    if (!reduced) warm(playShot.src);
    warm(next.heroShots[0].src);
    warm(next.heroShots[0].thumb);
  }, [index, keyReady, playShot.src, reduced, total, warm]);

  useEffect(() => {
    const onVisibility = () => setTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      threshold: 0.3,
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const playing =
    !reduced && !userPaused && !hovered && !focused && inView && tabVisible && keyReady;

  // The clock. It only counts while playing, so a pause resumes exactly where it stopped.
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      elapsed.current += Math.min(now - last, 100);
      last = now;
      const p = Math.min(elapsed.current / DWELL_MS, 1);
      if (fillRef.current) fillRef.current.style.transform = `scaleX(${p})`;
      if (p >= CUT_AT && shotRef.current === 0 && playReady) {
        shotRef.current = 1;
        setTrans({ dir: 1, kind: 'cut', reduced: false });
        setShot(1);
      }
      if (p >= 1) {
        select((index + 1) % total, 1);
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, playReady, index, select, total]);

  // Keep the active card in view inside the strip (the page itself never scrolls for this).
  useEffect(() => {
    const strip = lineupRef.current;
    const card = cardRefs.current[index];
    if (!strip || !card || strip.scrollWidth <= strip.clientWidth) return;
    const left = card.offsetLeft - (strip.clientWidth - card.offsetWidth) / 2;
    strip.scrollTo({ left, behavior: reduced ? 'auto' : 'smooth' });
  }, [index, reduced]);

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowLeft') step(-1);
    if (e.key === 'ArrowRight') step(1);
  };

  const onTouchStart = (e: TouchEvent) => {
    touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };

  const onTouchEnd = (e: TouchEvent) => {
    if (!touch.current) return;
    const dx = e.changedTouches[0].clientX - touch.current.x;
    const dy = e.changedTouches[0].clientY - touch.current.y;
    touch.current = null;
    if (Math.abs(dx) > SWIPE_PX && Math.abs(dx) > Math.abs(dy) * 1.3) step(dx < 0 ? 1 : -1);
  };

  // A mouse resting on the stage or the lineup holds the current game; touch never "hovers".
  const hold = {
    onPointerEnter: (e: PointerEvent) => e.pointerType === 'mouse' && setHovered(true),
    onPointerLeave: (e: PointerEvent) => e.pointerType === 'mouse' && setHovered(false),
  };

  const line = lineVariants(reduced);
  const fadeUp = fadeUpVariants(reduced);

  return (
    <Root
      ref={rootRef}
      role="region"
      aria-roledescription="carousel"
      aria-label="게임 라인업"
      style={{ '--accent': game.accent } as CSSProperties}
      onKeyDown={onKeyDown}
      onFocus={(e) => {
        // Only keyboard focus holds the stage; a tapped button keeps focus on phones.
        if ((e.target as HTMLElement).matches(':focus-visible')) setFocused(true);
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false);
      }}
    >
      <Backdrop aria-hidden="true">
        <AnimatePresence initial={false}>
          <BackdropLayer
            key={game.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0.4 : 1.2, ease: 'easeInOut' }}
          >
            <BackdropImage src={keyShot.thumb} alt="" decoding="async" />
          </BackdropLayer>
        </AnimatePresence>
      </Backdrop>

      <Inner>
        <Head>
          <Eyebrow>
            <PageTitle>Games</PageTitle>
            <PageSub>브라우저에서 바로 플레이</PageSub>
          </Eyebrow>

          <Controls>
            <IconButton $desktopOnly onClick={() => step(-1)} aria-label="이전 게임">
              <ChevronLeft size={18} />
            </IconButton>
            <Counter aria-hidden="true">
              <CounterNow>
                <AnimatePresence initial={false} custom={trans.dir}>
                  <motion.span
                    key={index}
                    custom={trans.dir}
                    variants={reduced ? undefined : counterVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.5, ease: EASE_OUT }}
                  >
                    {pad2(index + 1)}
                  </motion.span>
                </AnimatePresence>
              </CounterNow>
              <span>/ {pad2(total)}</span>
            </Counter>
            <IconButton $desktopOnly onClick={() => step(1)} aria-label="다음 게임">
              <ChevronRight size={18} />
            </IconButton>
            {!reduced && (
              <IconButton
                onClick={() => setUserPaused((p) => !p)}
                aria-label={userPaused ? '자동 넘김 다시 시작' : '자동 넘김 멈춤'}
                aria-pressed={userPaused}
              >
                {userPaused ? <Play size={16} /> : <Pause size={16} />}
              </IconButton>
            )}
          </Controls>
        </Head>

        <Stage onTouchStart={onTouchStart} onTouchEnd={onTouchEnd} {...hold}>
          <ScreenWrap>
            <Screen>
              <AnimatePresence initial={false} custom={trans}>
                <ShotLayer
                  key={current.src}
                  custom={trans}
                  variants={layerVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                >
                  <ShotInner custom={trans} variants={innerVariants} $placeholder={current.thumb}>
                    <ShotImage
                      src={current.src}
                      alt={`${game.title} ${shot === 0 ? '대표 이미지' : '플레이 화면'}`}
                      decoding="async"
                      $loaded={!!loaded[current.src]}
                      $origin={KEN_BURNS_ORIGINS[(index * 2 + shot) % KEN_BURNS_ORIGINS.length]}
                      $still={reduced}
                      ref={checkCached}
                      onLoad={() => markLoaded(current.src)}
                      onError={() => markLoaded(current.src)}
                    />
                  </ShotInner>
                </ShotLayer>
              </AnimatePresence>
              <ScreenShade />
              {!reduced && (
                <ShotMarks aria-hidden="true">
                  <ShotMark $on={shot === 0} />
                  <ShotMark $on={shot === 1} />
                </ShotMarks>
              )}
            </Screen>
          </ScreenWrap>

          <Words>
            <WordStack aria-live={playing ? 'off' : 'polite'}>
              {games.map((g, i) => {
                const active = i === index;
                return (
                  <WordBlock
                    key={g.id}
                    variants={blockVariants}
                    initial="hide"
                    animate={active ? 'show' : 'hide'}
                    aria-hidden={!active}
                  >
                    <Clip>
                      <Meta variants={line}>
                        <GameMeta game={g} index={i} />
                      </Meta>
                    </Clip>
                    <Clip>
                      <Title variants={line}>{g.title}</Title>
                    </Clip>
                    <Tagline variants={fadeUp}>{g.tagline}</Tagline>
                  </WordBlock>
                );
              })}
            </WordStack>

            <Actions>
              <PlayButton
                href={game.link}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${game.title} 플레이하기 (새 탭에서 열림)`}
              >
                플레이하기 <ArrowUpRight size={18} strokeWidth={2.4} />
              </PlayButton>
              <DetailButton href={`#${game.id}`} aria-label={`${game.title} 자세히 보기`}>
                자세히 보기 <ArrowDown size={16} />
              </DetailButton>
            </Actions>
            <Hint>
              {game.note ? '플레이하려면 원작 게임 파일(롬)이 필요합니다.' : '설치 없이 브라우저에서 바로 열립니다.'}
            </Hint>
          </Words>
        </Stage>

        <LineupWrap {...hold}>
          <LineupHead aria-hidden="true">
            <span>전체 게임</span>
            <span>{pad2(total)}</span>
          </LineupHead>
          <Lineup ref={lineupRef} role="group" aria-label="전체 게임">
            {games.map((g, i) => {
              const active = i === index;
              return (
                <Card
                  key={g.id}
                  ref={(el) => {
                    cardRefs.current[i] = el;
                  }}
                  type="button"
                  $active={active}
                  aria-current={active ? 'true' : undefined}
                  aria-label={`${g.title}, ${g.genre}`}
                  onClick={() => i !== index && select(i, i > index ? 1 : -1)}
                >
                  <Track aria-hidden="true">
                    {active && <Fill key={g.id} ref={fillRef} $full={reduced} />}
                  </Track>
                  <CardThumb $active={active}>
                    <img src={g.heroShots[0].thumb} alt="" loading="lazy" decoding="async" />
                  </CardThumb>
                  <CardLabel>
                    <CardIndex>{pad2(i + 1)}</CardIndex>
                    <CardTitle>{g.title}</CardTitle>
                  </CardLabel>
                  <CardGenre>{g.genre}</CardGenre>
                </Card>
              );
            })}
          </Lineup>
        </LineupWrap>
      </Inner>
    </Root>
  );
};
