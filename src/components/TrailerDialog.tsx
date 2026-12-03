import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import styled from 'styled-components';
import { X } from 'lucide-react';
import type { Trailer } from '../data/games';

const Backdrop = styled.div`
  position: fixed;
  inset: 0;
  z-index: ${({ theme }) => theme.zIndex.modal};
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 64px ${({ theme }) => theme.spacing.md};
  background: rgba(8, 9, 12, 0.94);
  overscroll-behavior: contain;
`;

/* As large as the window allows while staying 16:9. */
const Frame = styled.div`
  width: min(100%, calc((100vh - 128px) * 16 / 9));
  aspect-ratio: 16 / 9;
  background: #000;
  box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.1);
`;

const Video = styled.video`
  display: block;
  width: 100%;
  height: 100%;
`;

const CloseButton = styled.button`
  position: absolute;
  top: 12px;
  right: 12px;
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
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

interface TrailerDialogProps {
  trailer: Trailer;
  title: string;
  onClose: () => void;
}

/** The game's landscape trailer, full window, playing with sound once opened. */
export const TrailerDialog = ({ trailer, title, onClose }: TrailerDialogProps) => {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  // Esc closes, Tab stays between the video and the close button, the page behind does not scroll,
  // and focus goes back to whatever opened the dialog.
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab') {
        const items = dialogRef.current?.querySelectorAll<HTMLElement>('video, button');
        if (!items || items.length === 0) return;
        const first = items[0];
        const last = items[items.length - 1];
        const active = document.activeElement;
        if (!dialogRef.current?.contains(active)) {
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
    const root = document.documentElement;
    const prevOverflow = root.style.overflow;
    root.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    closeRef.current?.focus();
    return () => {
      window.removeEventListener('keydown', onKey);
      root.style.overflow = prevOverflow;
      opener?.focus();
    };
  }, [onClose]);

  return createPortal(
    <Backdrop
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={`${title} 소개 영상`}
      onClick={onClose}
    >
      <Frame onClick={(e) => e.stopPropagation()}>
        <Video
          src={trailer.src}
          poster={trailer.poster}
          controls
          autoPlay
          playsInline
          preload="auto"
          aria-label={`${title} 소개 영상`}
        />
      </Frame>
      <CloseButton ref={closeRef} onClick={onClose} aria-label="닫기">
        <X size={22} />
      </CloseButton>
    </Backdrop>,
    document.body,
  );
};
