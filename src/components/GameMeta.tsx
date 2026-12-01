import styled, { css } from 'styled-components';
import type { Game } from '../data/games';

/** Layout for the line that holds a `GameMeta`; the hero and the list both use it. */
export const metaRow = css`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px 10px;
  font-size: 0.8125rem;
  font-weight: 500;
  line-height: 1.5;
  color: rgba(222, 222, 222, 0.78);
`;

const Index = styled.span<{ $accent: string }>`
  font-weight: 700;
  letter-spacing: 0.06em;
  color: ${({ $accent }) => $accent};
`;

const Rule = styled.span`
  width: 22px;
  height: 1px;
  background: rgba(255, 255, 255, 0.32);
`;

const Status = styled.span<{ $accent: string }>`
  padding: 1px 8px;
  font-size: 0.75rem;
  font-weight: 600;
  color: ${({ $accent }) => $accent};
  box-shadow: inset 0 0 0 1px ${({ $accent }) => $accent};
`;

/** "01 — genre [status]": the small line above a game's title. */
export const GameMeta = ({ game, index }: { game: Game; index: number }) => (
  <>
    <Index $accent={game.accent}>{String(index + 1).padStart(2, '0')}</Index>
    <Rule aria-hidden="true" />
    <span>{game.genre}</span>
    {game.status && <Status $accent={game.accent}>{game.status}</Status>}
  </>
);
