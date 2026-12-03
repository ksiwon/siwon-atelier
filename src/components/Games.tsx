import { useCallback, useState } from 'react';
import styled, { css } from 'styled-components';
import { ArrowUpRight, Play } from 'lucide-react';
import { games } from '../data/games';
import { typo } from '../styles/typography';
import { Section, Container, List } from './Section';
import { Gallery } from './Gallery';
import { GamesHero } from './GamesHero';
import { GameMeta, metaRow } from './GameMeta';
import { TrailerDialog } from './TrailerDialog';

/* The hero above already opens the page, so the list starts closer to it than a normal section. */
const ListSection = styled(Section)`
  padding-top: ${({ theme }) => theme.spacing['3xl']};

  @media (max-width: 768px) {
    padding-top: ${({ theme }) => theme.spacing['2xl']};
  }
`;

/* Heading on the left, one line of context on the right; stacked on phones. */
const ListHead = styled.div`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: ${({ theme }) => theme.spacing.sm} ${({ theme }) => theme.spacing.xl};
  margin-bottom: ${({ theme }) => theme.spacing.lg};

  @media (max-width: 768px) {
    flex-direction: column;
  }
`;

const ListTitle = styled.h2`
  ${typo('title')}
  flex-shrink: 0;
  color: ${({ theme }) => theme.colors.text};
`;

const Intro = styled.p`
  ${typo('small')}
  word-break: keep-all;
  max-width: 34em;
  color: ${({ theme }) => theme.colors.textMuted};

  @media (min-width: 769px) {
    text-align: right;
  }
`;

/* One entry per game: screenshots on one side, text on the other, alternating. */
const Entry = styled.article<{ $flip: boolean }>`
  display: grid;
  grid-template-columns: ${({ $flip }) => ($flip ? '1fr 1.3fr' : '1.3fr 1fr')};
  gap: ${({ theme }) => theme.spacing['2xl']};
  align-items: center;
  padding: ${({ theme }) => theme.spacing['3xl']} 0;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  /* Landing here from the hero must clear the fixed navbar. */
  scroll-margin-top: 56px;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: ${({ theme }) => theme.spacing.lg};
    padding: ${({ theme }) => theme.spacing['2xl']} 0;
  }
`;

const GalleryCol = styled.div<{ $flip: boolean }>`
  min-width: 0;
  order: ${({ $flip }) => ($flip ? 2 : 1)};

  @media (max-width: 768px) {
    order: 1;
  }
`;

const Info = styled.div<{ $flip: boolean }>`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  min-width: 0;
  order: ${({ $flip }) => ($flip ? 1 : 2)};

  @media (max-width: 768px) {
    order: 2;
  }
`;

const Meta = styled.p`
  ${metaRow}
`;

const GameTitle = styled.h3`
  margin-top: 6px;
  font-size: clamp(1.625rem, 1.3rem + 1.2vw, 2.125rem);
  font-weight: 800;
  line-height: 1.15;
  letter-spacing: -0.03em;
  color: #f4f5f7;

  /* Padded so the linked title is a comfortable target without moving the text. */
  a {
    display: inline-block;
    padding: 7px 0;
    margin: -7px 0;
    transition: color ${({ theme }) => theme.transitions.fast};
  }

  a:hover {
    color: #ffffff;
  }

  a:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.text};
    outline-offset: 2px;
  }
`;

const Tagline = styled.p`
  ${typo('body')}
  margin-top: ${({ theme }) => theme.spacing.sm};
  line-height: 1.6;
  word-break: keep-all;
  color: ${({ theme }) => theme.colors.text};
`;

const Desc = styled.p`
  ${typo('small')}
  margin-top: ${({ theme }) => theme.spacing.md};
  line-height: 1.75;
  word-break: keep-all;
  color: ${({ theme }) => theme.colors.textMuted};
`;

const Note = styled.p`
  ${typo('caption')}
  margin-top: ${({ theme }) => theme.spacing.md};
  padding-left: 12px;
  border-left: 1px solid ${({ theme }) => theme.colors.borderHover};
  word-break: keep-all;
  color: rgba(222, 222, 222, 0.55);
`;

/* Same shape as the hero's buttons: square, hairline ring, fills on hover. */
const actionButton = css`
  min-height: 48px;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 0 22px;
  font-size: 0.9375rem;
  font-weight: 600;
  line-height: 1;
  color: ${({ theme }) => theme.colors.text};
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.22);
  transition: color ${({ theme }) => theme.transitions.fast},
    background-color ${({ theme }) => theme.transitions.fast},
    box-shadow ${({ theme }) => theme.transitions.fast};

  svg {
    transition: transform ${({ theme }) => theme.transitions.normal};
  }

  &:hover {
    color: #0e1015;
    background-color: #eef0f3;
    box-shadow: inset 0 0 0 1px #eef0f3;
  }

  &:hover svg {
    transform: translate(2px, -2px);
  }

  &:active {
    transform: translateY(1px);
  }

  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.colors.text};
    outline-offset: 3px;
  }
`;

const PlayLink = styled.a`
  ${actionButton}
`;

const TrailerButton = styled.button`
  ${actionButton}

  &:hover svg {
    transform: none;
  }
`;

/* The play button and, for games that need one, the ROM badge beside it. */
const PlayRow = styled.div`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px 12px;
  margin-top: ${({ theme }) => theme.spacing.lg};
`;

/* Same badge as the hero's: square, hairline ring. */
const RomBadge = styled.span`
  padding: 5px 8px;
  font-size: 0.75rem;
  font-weight: 600;
  line-height: 1;
  white-space: nowrap;
  color: ${({ theme }) => theme.colors.text};
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.32);
`;

const Footnote = styled.p`
  ${typo('caption')}
  max-width: 62em;
  margin-top: ${({ theme }) => theme.spacing.xl};
  line-height: 1.7;
  word-break: keep-all;
  color: ${({ theme }) => theme.colors.textMuted};
`;

export const Games = () => {
  const [trailerFor, setTrailerFor] = useState<string | null>(null);
  const closeTrailer = useCallback(() => setTrailerFor(null), []);
  const trailerGame = games.find((g) => g.id === trailerFor);

  return (
    <>
      <GamesHero />

      <ListSection id="games">
        <Container>
          <ListHead>
            <ListTitle>게임 소개</ListTitle>
            <Intro>
              직접 만든 포켓몬 팬 게임들과 오리지널 야구 경영 게임입니다. 대부분 브라우저에서 바로 플레이할 수 있고,
              일부는 원작 게임 파일(롬)이 필요합니다.
            </Intro>
          </ListHead>

          <List>
            {games.map((game, i) => {
              const flip = i % 2 === 1;
              return (
                <Entry key={game.id} id={game.id} $flip={flip}>
                  <GalleryCol $flip={flip}>
                    <Gallery slides={game.slides} title={game.title} accent={game.accent} />
                  </GalleryCol>

                  <Info $flip={flip}>
                    <Meta>
                      <GameMeta game={game} index={i} />
                    </Meta>
                    <GameTitle>
                      <a href={game.link} target="_blank" rel="noopener noreferrer">{game.title}</a>
                    </GameTitle>
                    <Tagline>{game.tagline}</Tagline>
                    <Desc>{game.description}</Desc>

                    {game.status && (
                      <Note>아직 개발 중인 게임입니다. 미완성인 부분이 있고 내용이 바뀔 수 있습니다.</Note>
                    )}
                    {game.note && <Note>{game.note}</Note>}

                    <PlayRow>
                      <PlayLink
                        href={game.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${game.title} 플레이하기 (새 탭에서 열림${game.note ? ', 원작 롬 필요' : ''})`}
                      >
                        플레이하기 <ArrowUpRight size={16} />
                      </PlayLink>
                      {game.trailer && (
                        <TrailerButton
                          type="button"
                          onClick={() => setTrailerFor(game.id)}
                          aria-haspopup="dialog"
                          aria-label={`${game.title} 소개 영상 보기`}
                        >
                          <Play size={15} /> 영상 보기
                        </TrailerButton>
                      )}
                      {game.note && <RomBadge>롬 필요</RomBadge>}
                    </PlayRow>
                  </Info>
                </Entry>
              );
            })}
          </List>

          <Footnote>
            포켓몬 팬 게임들은 비공식·비영리 팬 프로젝트입니다. Pokémon은 Nintendo, Creatures Inc., GAME FREAK inc.의
            상표이며, 이 게임들은 해당 회사들과 제휴하거나 후원받지 않았습니다. BGM Tycoon은 오리지널 게임으로,
            등장하는 구단과 선수는 모두 가상입니다.
          </Footnote>
        </Container>
      </ListSection>

      {trailerGame?.trailer && (
        <TrailerDialog trailer={trailerGame.trailer} title={trailerGame.title} onClose={closeTrailer} />
      )}
    </>
  );
};
