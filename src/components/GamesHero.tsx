import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  CSSProperties,
  KeyboardEvent,
  PointerEvent,
  ReactElement,
  TouchEvent,
} from 'react';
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
const TOUCH_HOLD_MS = 4000; // how long a touch keeps the stage from advancing on its own
const WORDS_OUT_S = 0.22; // the outgoing game's words fade for this long…
const WORDS_IN_DELAY_S = 0.24; // …and the incoming game's words start after this
const EASE_OUT = [0.22, 1, 0.36, 1] as const;
const EASE_WIPE = [0.76, 0, 0.24, 1] as const;

/* Two columns: desktops and tablets on their side, plus phones held sideways. */
const SHORT = '@media (min-width: 620px) and (orientation: landscape) and (max-height: 540px)';
const WIDE = `@media (min-width: 900px), ${SHORT.replace('@media ', '')}`;
/* A phone held sideways that is still too narrow for the lineup to become a grid. */
const SHORT_STRIP =
  '@media (min-width: 620px) and (max-width: 899px) and (orientation: landscape) and (max-height: 540px)';
const pad2 = (n: number) => String(n).padStart(2, '0');

const ROM_HINT = '플레이하려면 원작 게임 파일(롬)이 필요합니다.';
const NO_INSTALL_HINT = '설치 없이 브라우저에서 바로 열립니다.';
const IN_DEVELOPMENT_HINT = '아직 개발 중인 게임입니다. 미완성인 부분이 있고 내용이 바뀔 수 있습니다.';
const HOLD_NOTE = '화면이나 목록에 마우스를 올리거나 조작하는 동안에는 잠시 멈춥니다';

/** Data-saver mode: nothing is fetched ahead, and the stage waits to be asked before it runs. */
const prefersSaveData = () =>
  (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;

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

/* The second half of the line only where the header row has room for it. */
const PageSubMore = styled.span`
  @media (max-width: 599px) {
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
   rather than as a broken image. A shot that is shown whole sits on a flat colour instead,
   which also fills the bars beside it; that colour is drawn here, on the part that slides and
   dims during a wipe, and reaches far enough past the frame to stay under it throughout. */
const ShotInner = styled(motion.div)<{ $placeholder: string; $fill?: string }>`
  position: absolute;
  inset: 0;

  &::before {
    content: '';
    position: absolute;
    ${({ $placeholder, $fill }) =>
      $fill
        ? css`
            inset: -12%;
            background: ${$fill};
          `
        : css`
            inset: -6%;
            background: center / cover no-repeat url(${$placeholder});
            filter: blur(12px);
          `}
  }
`;

const drift = keyframes`
  from { transform: scale(1); }
  to   { transform: scale(1.085); }
`;

const ShotImage = styled.img<{
  $loaded: boolean;
  $origin: string;
  $still: boolean;
  $contain: boolean;
  $position?: string;
}>`
  position: relative;
  display: block;
  width: 100%;
  height: 100%;
  max-width: none;
  object-fit: ${({ $contain }) => ($contain ? 'contain' : 'cover')};
  object-position: ${({ $position }) => $position ?? 'center'};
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

const WordBlock = styled(motion.div)<{ $active: boolean }>`
  grid-area: 1 / 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  /* Hidden blocks leave the page once their fade is over. This is CSS rather than part of the
     animation on purpose: if the fade is cut short because the game comes straight back, the
     end state still follows the prop, where an animation's "when done" step would hide the
     block that is now on show. */
  visibility: ${({ $active }) => ($active ? 'visible' : 'hidden')};
  transition: visibility 0s linear ${({ $active }) => ($active ? '0s' : `${WORDS_OUT_S}s`)};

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

  /* On the narrowest phones the two buttons only fit side by side with less padding (see
     below); should even that be too wide, the second one drops to its own row rather than
     being cut off at the edge. */
  @media (max-width: 359px) {
    flex-wrap: wrap;
    gap: 8px;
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

  @media (max-width: 359px) {
    padding: 0 16px;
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

  @media (max-width: 359px) {
    padding: 0 12px;
  }
`;

/* What to know before pressing play. Every game's note shares one grid cell, like the words
   above, so the block is as tall as the longest note and the lineup below never moves. */
const HintStack = styled.div`
  display: grid;
  min-width: 0;
  margin-top: 12px;
`;

const Hint = styled.div<{ $active: boolean }>`
  grid-area: 1 / 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
  opacity: ${({ $active }) => ($active ? 1 : 0)};
  visibility: ${({ $active }) => ($active ? 'visible' : 'hidden')};
  transition: opacity 0.2s ease, visibility 0s linear ${({ $active }) => ($active ? '0s' : '0.2s')};
`;

const HintLine = styled.p`
  ${typo('caption')}
  display: flex;
  align-items: baseline;
  gap: 8px;
  min-width: 0;
  word-break: keep-all;
  color: rgba(222, 222, 222, 0.78);
`;

/* Same badge as the one beside the play button in the list below. */
const RomBadge = styled.span`
  flex-shrink: 0;
  padding: 5px 8px;
  font-size: 0.75rem;
  font-weight: 600;
  line-height: 1;
  white-space: nowrap;
  color: ${({ theme }) => theme.colors.text};
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.32);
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
  /* The strip below keeps 4px of its own above the cards (see Lineup). */
  margin-bottom: 10px;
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

  ${SHORT_STRIP} {
    margin-bottom: 14px;
  }
`;

/* A box that scrolls sideways also clips what sticks out above and below it, so the strip
   keeps 4px on both sides for the cards' focus ring (3px offset + 1px line). */
const Lineup = styled.div`
  display: flex;
  gap: 10px;
  margin: 0 calc(-1 * var(--gutter));
  padding: 4px var(--gutter);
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
  transition: background-color 0.2s ease;

  /* While something is briefly holding the stage, the bar goes grey: stopped, not stuck. */
  ${Root}[data-held] & {
    background-color: rgba(255, 255, 255, 0.55);
  }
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

  /* Ten narrow columns: the number sits above so the title gets the full width. */
  @media (min-width: 900px) {
    flex-direction: column;
    align-items: stretch;
    gap: 2px;
  }
`;

const CardIndex = styled.span`
  font-size: 0.6875rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  color: rgba(222, 222, 222, 0.7);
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

  @media (min-width: 900px) {
    font-size: 0.75rem;
  }
`;

const CardGenre = styled.span`
  display: none;
  margin-top: 2px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 0.75rem;
  line-height: 1.4;
  color: rgba(222, 222, 222, 0.7);

  @media (min-width: 900px) {
    display: block;
  }
`;

/* ─── Motion ─── */
/* `seq` counts transitions: every wipe and every cut puts a new layer on the screen, and the
   count is that layer's id (see LayerStack). */
type Trans = { dir: 1 | -1; kind: 'wipe' | 'cut'; reduced: boolean; seq: number };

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

/* Opacity only. Whether a block is visible at all is WordBlock's CSS, not a step that runs
   "when the fade is done" — see the note there. */
const blockVariants = {
  hide: {
    opacity: 0,
    transition: { duration: WORDS_OUT_S, ease: 'easeIn' },
  },
  show: {
    opacity: 1,
    transition: {
      duration: 0.2,
      delay: WORDS_IN_DELAY_S,
      delayChildren: 0.26,
      staggerChildren: 0.085,
    },
  },
};

const lineVariants = (reduced: boolean) => ({
  hide: reduced ? { y: '0%' } : { y: '104%', transition: { duration: WORDS_OUT_S } },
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

/* ─── Layers that replace one another ─── */
type LayerStackProps = {
  /** Id of the layer on show. Each new id brings a new layer in; an id is never used twice. */
  id: number;
  /** Handed to the variants of the layer coming in and of the ones going out. */
  custom?: unknown;
  /** The layer on show. Layers on their way out keep the content they last had. */
  children: ReactElement;
};

/**
 * Shows `children` as the newest of a stack of layers, and keeps each replaced layer mounted
 * until its exit animation is over.
 *
 * Every layer has an AnimatePresence to itself rather than all of them sharing one. Shared,
 * this version of framer-motion (10.18) loses track of its children once changes overlap: a
 * child whose key comes back while it is still leaving is never let go of (next, then
 * previous, within a second), and when three changes run into one another a child that is
 * still leaving is dropped on the spot. Both show as the picture underneath vanishing and the
 * dark frame flashing through. With a single child that comes once and goes once, under an
 * id that is never reused, AnimatePresence has nothing to mix up.
 */
const LayerStack = ({ id, custom, children }: LayerStackProps) => {
  const [first] = useState(id);
  const [ids, setIds] = useState([id]);
  // A new id joins the list in the very render that asks for it, so that the layer it
  // replaces is still mounted to animate out. (Setting state while rendering is the
  // documented way to derive state from a prop; React re-renders at once with the new list.)
  const list = ids[ids.length - 1] === id ? ids : [...ids, id];
  if (list !== ids) setIds(list);

  return (
    <>
      {list.map((layer) => (
        <AnimatePresence
          key={layer}
          initial={layer !== first}
          custom={custom}
          onExitComplete={() => setIds((now) => now.filter((other) => other !== layer))}
        >
          {layer === id ? children : null}
        </AnimatePresence>
      ))}
    </>
  );
};

/**
 * Showcase at the top of /games: one game at a time on a large "screen" that cuts between
 * its key visual and the game in play, with the whole lineup as a strip underneath.
 */
export const GamesHero = () => {
  const reduced = !!useReducedMotion();
  const total = games.length;

  const [index, setIndex] = useState(0);
  const [shot, setShot] = useState<0 | 1>(0);
  const [trans, setTrans] = useState<Trans>({ dir: 1, kind: 'wipe', reduced, seq: 0 });
  // How many times a game has been put on stage: the id of the backdrop and counter layers,
  // as `trans.seq` is the screen's, except that it stays put when the screen only cuts.
  const [visit, setVisit] = useState(0);
  // The game the words, the note and the buttons are showing. It follows `index` a moment
  // later, when the new game's words start to appear, so that a button never opens a game
  // other than the one whose title is on screen.
  const [shownIndex, setShownIndex] = useState(0);
  const [loaded, setLoaded] = useState<Record<string, boolean>>({});

  // Auto-advance runs only while nothing below says "hold on".
  const [saveData] = useState(prefersSaveData);
  const [userPaused, setUserPaused] = useState(saveData);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [touchHeld, setTouchHeld] = useState(false);
  const [inView, setInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(() => !document.hidden);

  const rootRef = useRef<HTMLElement>(null);
  const lineupRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const fillRef = useRef<HTMLSpanElement>(null);
  const elapsed = useRef(0);
  const shotRef = useRef<0 | 1>(0);
  const seqRef = useRef(0);
  const requested = useRef(new Set<string>());
  const touch = useRef<{ x: number; y: number } | null>(null);
  const touchTimer = useRef<number | undefined>(undefined); // set while a touch hold is running

  const game = games[index];
  const shown = games[shownIndex];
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
      seqRef.current += 1;
      setTrans({ dir, kind: 'wipe', reduced, seq: seqRef.current });
      setVisit((v) => v + 1);
      setShot(0);
      setIndex(next);
    },
    [reduced],
  );

  const step = useCallback(
    (delta: 1 | -1) => select((index + delta + total) % total, delta),
    [index, select, total],
  );

  // A finger on the stage or the lineup holds the current game for a few seconds after the
  // last touch, the way a resting mouse does: without it the strip would be pulled back to
  // the active card while it is being scrolled by hand.
  const holdForTouch = useCallback(() => {
    setTouchHeld(true);
    window.clearTimeout(touchTimer.current);
    touchTimer.current = window.setTimeout(() => {
      touchTimer.current = undefined;
      setTouchHeld(false);
    }, TOUCH_HOLD_MS);
  }, []);

  useEffect(() => () => window.clearTimeout(touchTimer.current), []);

  // The words leave first and the new ones come in after; the buttons change over with them.
  useEffect(() => {
    const timer = window.setTimeout(() => setShownIndex(index), WORDS_IN_DELAY_S * 1000);
    return () => window.clearTimeout(timer);
  }, [index]);

  // Once the key visual is in, quietly fetch what comes next: this game's second shot and
  // the next game's key visual (plus its thumbnail, which lights the backdrop). In data-saver
  // mode nothing is fetched ahead until the visitor starts the stage themselves.
  useEffect(() => {
    if (!keyReady || (saveData && userPaused)) return;
    const next = games[(index + 1) % total];
    if (!reduced) warm(playShot.src);
    warm(next.heroShots[0].src);
    warm(next.heroShots[0].thumb);
  }, [index, keyReady, playShot.src, reduced, saveData, total, userPaused, warm]);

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

  // What could run at all, and what is briefly keeping it from running.
  const runnable = !reduced && !userPaused && inView && tabVisible && keyReady;
  const held = runnable && (hovered || focused || touchHeld);
  const playing = runnable && !held;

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
        seqRef.current += 1;
        setTrans({ dir: 1, kind: 'cut', reduced: false, seq: seqRef.current });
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

  // A mouse resting on the stage or the lineup holds the current game. Touch never "hovers",
  // so a finger (or pen) put down there holds it for a few seconds instead.
  const hold = {
    onPointerEnter: (e: PointerEvent) => e.pointerType === 'mouse' && setHovered(true),
    onPointerLeave: (e: PointerEvent) => e.pointerType === 'mouse' && setHovered(false),
    onPointerDown: (e: PointerEvent) => e.pointerType !== 'mouse' && holdForTouch(),
  };

  // Dragging the strip keeps the hold alive for as long as it moves, momentum included. A
  // scroll only ever extends a hold that a touch began: the strip also scrolls by itself when
  // the stage advances (see above), and that must not stop the stage.
  const onLineupScroll = () => {
    if (touchTimer.current !== undefined) holdForTouch();
  };

  const line = lineVariants(reduced);
  const fadeUp = fadeUpVariants(reduced);

  return (
    <Root
      ref={rootRef}
      role="region"
      aria-roledescription="carousel"
      aria-label="게임 라인업"
      data-held={held ? '' : undefined}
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
        <LayerStack id={visit}>
          <BackdropLayer
            key={visit}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0.4 : 1.2, ease: 'easeInOut' }}
          >
            <BackdropImage src={keyShot.thumb} alt="" decoding="async" />
          </BackdropLayer>
        </LayerStack>
      </Backdrop>

      <Inner>
        <Head>
          <Eyebrow>
            <PageTitle>Games</PageTitle>
            <PageSub>
              브라우저에서 플레이<PageSubMore> · 일부는 원작 롬 필요</PageSubMore>
            </PageSub>
          </Eyebrow>

          <Controls>
            <IconButton $desktopOnly onClick={() => step(-1)} aria-label="이전 게임">
              <ChevronLeft size={18} />
            </IconButton>
            <Counter aria-hidden="true">
              <CounterNow>
                <LayerStack id={visit} custom={trans.dir}>
                  <motion.span
                    key={visit}
                    custom={trans.dir}
                    variants={reduced ? undefined : counterVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.5, ease: EASE_OUT }}
                  >
                    {pad2(index + 1)}
                  </motion.span>
                </LayerStack>
              </CounterNow>
              <span>/ {pad2(total)}</span>
            </Counter>
            <IconButton $desktopOnly onClick={() => step(1)} aria-label="다음 게임">
              <ChevronRight size={18} />
            </IconButton>
            {!reduced && (
              <IconButton
                onClick={() => setUserPaused((p) => !p)}
                aria-label="자동 넘김 멈춤"
                aria-pressed={userPaused}
                // Shown whenever the stage runs by itself, not only while it is held: a mouse
                // that has moved up here to ask why nothing advances is no longer holding it.
                title={userPaused ? undefined : HOLD_NOTE}
              >
                {userPaused ? <Play size={16} /> : <Pause size={16} />}
              </IconButton>
            )}
          </Controls>
        </Head>

        <Stage onTouchStart={onTouchStart} onTouchEnd={onTouchEnd} {...hold}>
          <ScreenWrap>
            <Screen>
              <LayerStack id={trans.seq} custom={trans}>
                <ShotLayer
                  key={trans.seq}
                  custom={trans}
                  variants={layerVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                >
                  <ShotInner
                    custom={trans}
                    variants={innerVariants}
                    $placeholder={current.thumb}
                    $fill={current.contain?.background}
                  >
                    <ShotImage
                      src={current.src}
                      alt={`${game.title} ${shot === 0 ? '대표 이미지' : '플레이 화면'}`}
                      decoding="async"
                      $loaded={!!loaded[current.src]}
                      $origin={KEN_BURNS_ORIGINS[(index * 2 + shot) % KEN_BURNS_ORIGINS.length]}
                      $still={reduced || !!current.contain}
                      $contain={!!current.contain}
                      $position={current.objectPosition}
                      ref={checkCached}
                      onLoad={() => markLoaded(current.src)}
                      onError={() => markLoaded(current.src)}
                    />
                  </ShotInner>
                </ShotLayer>
              </LayerStack>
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
                    $active={active}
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
                href={shown.link}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${shown.title} 플레이하기 (새 탭에서 열림${shown.note ? ', 원작 롬 필요' : ''})`}
              >
                플레이하기 <ArrowUpRight size={18} strokeWidth={2.4} />
              </PlayButton>
              <DetailButton href={`#${shown.id}`} aria-label={`${shown.title} 자세히 보기`}>
                자세히 보기 <ArrowDown size={16} />
              </DetailButton>
            </Actions>
            <HintStack>
              {games.map((g, i) => {
                const active = i === shownIndex;
                return (
                  <Hint key={g.id} $active={active} aria-hidden={!active}>
                    <HintLine>
                      {g.note && <RomBadge>롬 필요</RomBadge>}
                      <span>{g.id === 'pangea' ? 'ROM 세 개만 준비하세요.' : g.note ? ROM_HINT : NO_INSTALL_HINT}</span>
                    </HintLine>
                    {g.status && <HintLine>{IN_DEVELOPMENT_HINT}</HintLine>}
                  </Hint>
                );
              })}
            </HintStack>
          </Words>
        </Stage>

        <LineupWrap {...hold}>
          <LineupHead aria-hidden="true">
            <span>전체 게임</span>
            <span>{pad2(total)}</span>
          </LineupHead>
          <Lineup ref={lineupRef} role="group" aria-label="전체 게임" onScroll={onLineupScroll}>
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
                  aria-label={`${g.title}, ${g.genre}${g.status ? `, ${g.status}` : ''}${g.note ? ', 원작 롬 필요' : ''}`}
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
