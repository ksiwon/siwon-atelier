export interface Slide {
  /** Full-size image, loaded only when the slide is shown. */
  src: string;
  /** Small preview for the thumbnail strip. */
  thumb: string;
  /** Show the whole image (letterboxed on `background`) instead of cropping to the frame. */
  contain?: { background: string };
  /** Where a slide is cropped to fit a frame, the part to keep (CSS `object-position`). */
  objectPosition?: string;
}

/** A landscape (16:9) trailer, kept under the 25 MiB static-asset limit. */
export interface Trailer {
  src: string;
  /** Still shown before the video starts. */
  poster: string;
}

export interface Game {
  id: string;
  title: string;
  /** One line: what kind of game this is. */
  tagline: string;
  /** A short paragraph for someone who has never heard of the game. */
  description: string;
  genre: string;
  /** Screenshots, in display order — the first one is shown initially. */
  slides: Slide[];
  link: string;
  /** Shown next to the genre while a game is not finished. */
  status?: string;
  /** Something a player needs to know before starting. */
  note?: string;
  /** One restrained colour per game. It marks the game's number and status badge, the frame
   *  of the current thumbnail, and in the hero the progress bar, shot marks and focus rings.
   *  Buttons do not use it. */
  accent: string;
  /** The two shots the hero cuts between: the key visual first, then the game in play. */
  heroShots: [Slide, Slide];
  trailer?: Trailer;
}

/** `/game-video/<id>.mp4` with its poster `/game-video/<id>.webp`. */
const trailer = (id: string): Trailer => ({
  src: `/game-video/${id}.mp4`,
  poster: `/game-video/${id}.webp`,
});

/** `/game-art/<dir>/1.webp … <count>.webp`, each with a `t<n>.webp` thumbnail. */
const slides = (dir: string, count: number, contain: Record<number, string> = {}): Slide[] =>
  Array.from({ length: count }, (_, i) => {
    const n = i + 1;
    return {
      src: `/game-art/${dir}/${n}.webp`,
      thumb: `/game-art/${dir}/t${n}.webp`,
      contain: contain[n] ? { background: contain[n] } : undefined,
    };
  });

/** Hero shots are picked by file name, so key art that is not a gallery slide can be used too.
 *  `contain` is the colour to letterbox on, for a shot that must be shown whole. */
const shot = (
  dir: string,
  name: number | string,
  opts: { contain?: string; objectPosition?: string } = {},
): Slide => ({
  src: `/game-art/${dir}/${name}.webp`,
  thumb: `/game-art/${dir}/t${name}.webp`,
  contain: opts.contain ? { background: opts.contain } : undefined,
  objectPosition: opts.objectPosition,
});

const ROM_NOTE =
  '플레이하려면 원작 게임 파일(롬)이 필요합니다. 내 브라우저 안에서만 쓰이며 어디에도 업로드되지 않습니다.';

export const games: Game[] = [
  {
    id: 'pokekart',
    title: 'PokeKart',
    tagline: '내가 고른 포켓몬 파트너와 기술을 주고받으며 달리는 카트 레이스.',
    description:
      '알로라 지방을 배경으로 한 3D 카트 레이싱입니다. 좋아하는 포켓몬을 파트너로 골라 카트에 태우고, 달리는 중에 기술을 쏘고 도구를 써서 상대를 따돌립니다. 혼자서 봇과 겨루는 레이스와 그랑프리, 타임어택, 미션은 물론 친구들과 온라인으로 함께 달릴 수도 있습니다.',
    genre: '3D 카트 레이싱',
    // 1 title, 2 racing, 3 start grid, 4 rainbow course, 5 partner select, 6 mode select
    slides: slides('pokekart', 6),
    link: 'https://pokekart.siwon.it.kr',
    accent: '#ffd23f',
    heroShots: [shot('pokekart', 1), shot('pokekart', 2)],
    trailer: trailer('pokekart'),
  },
  {
    id: 'cosmic-gold',
    title: 'Cosmic Gold',
    tagline: '하트골드를 자유롭게 걸어 다니고, 엔딩 그 이후의 이야기까지.',
    description:
      '성도지방을 3D로 옮겨, 1인칭과 3인칭을 오가며 어디든 자유롭게 돌아다닐 수 있습니다. 원작의 마을과 체육관, 사천왕까지 처음부터 끝까지 다시 모험하고, 챔피언이 된 뒤에는 원작에 없던 새로운 이야기가 이어집니다.',
    genre: '3D 리메이크 RPG',
    slides: slides('cosmic-gold', 6),
    link: 'https://cosmic.siwon.it.kr',
    accent: '#f2a93b',
    heroShots: [shot('cosmic-gold', 1), shot('cosmic-gold', 2)],
    trailer: trailer('cosmic-gold'),
    note: ROM_NOTE,
  },
  {
    id: 'radiant-platinum',
    title: 'Radiant Platinum',
    tagline: '포켓몬스터 플래티넘을 3D로 다시 모험합니다.',
    description:
      '닌텐도 DS 시절의 신오지방을 입체적인 세계에서 처음부터 다시 걸어 볼 수 있습니다. 이야기와 배틀은 원작 그대로이며, 두 화면으로 나뉘어 있던 조작은 한 화면에 모아 브라우저에서 편하게 즐길 수 있게 만들었습니다.',
    genre: '3D 리메이크 RPG',
    slides: slides('radiant-platinum', 6),
    link: 'https://radiant.siwon.it.kr',
    accent: '#c9d1de',
    heroShots: [shot('radiant-platinum', 1), shot('radiant-platinum', 3)],
    trailer: trailer('radiant-platinum'),
    note: ROM_NOTE,
  },
  {
    id: 'pokemon-aegis',
    title: 'Pokemon Aegis',
    tagline: '모든 포켓몬이 등장하는 타워 디펜스.',
    description:
      '1025마리의 포켓몬을 길목에 배치하고 진화시키며 몰려오는 적을 막아내는 전략 게임입니다. 사람이 사라진 성도지방의 비밀을 따라가는 스토리 모드, 여덟 개의 맵에서 끝없이 버티는 싱글 플레이, 타워 디펜스에 오토배틀을 섞은 대전까지 즐길 수 있고, 모은 코인으로 칭호와 이름표를 꾸밀 수 있습니다.',
    genre: '타워 디펜스',
    // 1 grass-map battle, 2 desert-map battle, 3 map select, 4 Pokémon pick, 5 story chapters, 6 login
    slides: slides('pokemon-aegis', 6),
    link: 'https://aegis.siwon.it.kr',
    accent: '#5ea2f2',
    heroShots: [shot('pokemon-aegis', 1), shot('pokemon-aegis', 2)],
    trailer: trailer('pokemon-aegis'),
  },
  {
    id: 'pokerhythm',
    title: 'Pokerhythm',
    tagline: '포켓몬 BGM을 직접 연주하듯 치는 리듬 게임.',
    description:
      '포켓몬 1~7세대의 마을, 도로, 체육관, 배틀 음악을 키보드로 치는 게임입니다. 4키와 6키로 내려오는 노트를 치거나, 키 하나로 길을 따라가는 얼불춤으로 같은 곡을 칠 수 있습니다. 곡마다 쉬움, 보통, 어려움, 극한 네 단계가 있고 순위표에서 다른 사람과 점수를 겨룹니다.',
    genre: '리듬 게임',
    slides: slides('pokerhythm', 5),
    link: 'https://pokerhythm.siwon.it.kr',
    accent: '#f0875a',
    heroShots: [shot('pokerhythm', 1), shot('pokerhythm', 4)],
    trailer: trailer('pokerhythm'),
  },
  {
    id: 'pokuiz',
    title: 'Pokuiz',
    tagline: '혼자 풀어도, 링크 하나로 친구를 불러도 되는 포켓몬 퀴즈.',
    description:
      '울음소리, 실루엣, 도감 설명으로 포켓몬을 맞히는 퀴즈와 고난도 모의고사를 혼자 풀 수 있습니다. 링크 하나로 친구들을 부르면 속도전, 캐치마인드, 라이어 게임, 포켓몬 끝말잇기, 텔레파시 같은 파티 게임을 실시간으로 함께 즐길 수 있습니다. 로그인 없이 닉네임만 정하면 됩니다.',
    genre: '퀴즈 · 파티 게임',
    // 1 home, 2 party games, 3 silhouette quiz answer, 4 catchmind, 5 liar game, 6 mock exam
    slides: slides('pokuiz', 6),
    link: 'https://pokuiz.siwon.it.kr',
    accent: '#f0789a',
    heroShots: [shot('pokuiz', 1), shot('pokuiz', 4)],
    trailer: trailer('pokuiz'),
  },
  {
    id: 'pangea',
    title: 'Pangea',
    tagline: '관동·성도·호연·신오가 하나로 이어진 새로운 세계.',
    description:
      '네 지방이 일본 지도처럼 하나로 연결된 거대한 세계를 두 발로 여행하는 포켓몬 팬게임입니다. 완전히 새로운 이야기를 따라가며 모든 지방을 누빌 수 있습니다.',
    genre: '3D RPG',
    // 1 title screen, 2 world map, 3–6 region maps (map only, no title)
    slides: slides('pangea', 6, { 2: '#62a5d3', 3: '#62a5d3', 4: '#60a6d3', 5: '#60a6d3', 6: '#60a6d3' }),
    link: 'https://pangea.siwon.it.kr',
    accent: '#58c8b4',
    // The world map is shown whole, on the same sea colour as in the gallery.
    heroShots: [shot('pangea', 1), shot('pangea', 2, { contain: '#62a5d3' })],
    trailer: trailer('pangea'),
    status: '개발 중',
    note: ROM_NOTE,
  },
  {
    id: 'bgm-tycoon',
    title: '야구 GM 타이쿤',
    tagline: '단장과 감독을 같이 맡는 야구 경영 게임.',
    description:
      '열 개 구단이 팀당 144경기를 치르는 가상의 리그에서 한 구단을 맡습니다. 영입과 드래프트, 예산과 시설 투자는 단장으로, 라인업과 불펜, 도루와 대타 같은 승부처 작전은 감독으로 정합니다. 경기는 도트 구장에서 타석마다 중계되고, 시즌이 끝나면 그해 투자한 돈이 어떻게 돌아왔는지 결산에서 볼 수 있습니다. 첫 경기까지의 겨울 업무는 코치에게 맡기고 시작해도 됩니다. 웹 말고도 앱인토스와 원스토어 판이 있습니다.',
    genre: '야구 경영 시뮬레이션',
    // 1 club home (let the coach run the winter), 2 in-game call, 3 walk-off home run, 4 lineup, 5 free agency, 6 season review
    slides: slides('bgm-tycoon', 6),
    link: 'https://bgm.siwon.it.kr',
    accent: '#63cf88',
    heroShots: [shot('bgm-tycoon', 'key'), shot('bgm-tycoon', 1)],
    trailer: trailer('bgm-tycoon'),
  },
  {
    id: 'horse',
    title: '섬에서 말이 온다',
    tagline: '말이 사라진 나라에, 말 한 마리가 찾아온다.',
    description:
      '사전에서 「말」이라는 짐승의 뜻이 지워지자 나라의 말이 모두 사라졌습니다. 여러 해가 지난 겨울, 말을 하지 않는 나루 앞에 말 한 마리가 찾아옵니다. 「눈」과 「길」처럼 낱말을 이어 길을 만들고, 말과 함께 눈밭과 강과 바다를 건너는 2D 스토리 게임입니다.',
    genre: '스토리 어드벤처',
    // 1 first meeting, 2 word bridge, 3 the red line, 4 flipped word, 5 river boat, 6 sea
    slides: slides('horse', 6),
    link: 'https://horse.siwon.it.kr',
    accent: '#7fb0a6',
    heroShots: [shot('horse', 'key'), shot('horse', 1)],
    trailer: trailer('horse'),
  },
  {
    id: 'escape',
    title: '안에서 잠긴 방',
    tagline: '밤에만 여는 열쇠점에서, 안에서 잠긴 방들을 여는 이야기.',
    description:
      '밤에만 문을 여는 열쇠점의 뒷방에서 눈을 뜹니다. 사람들이 맡기고 간 물건을 들고 사진관, 사무실, 방송실, 수족관, 밤기차로 이어지는 아홉 개의 방을 차례로 엽니다. 등불을 비춰 있어야 할 물건의 빈자리를 찾고, 벽과 문을 두드려 소리를 듣고, 방 주인이 하지 못한 말을 알아내야 합니다. 소리로 푸는 문제가 많지만 자막도 함께 나옵니다. 은둔과 고립을 다루는 이야기입니다.',
    genre: '1인칭 방탈출',
    // 1 the key shop, 2 photo studio, 3 broadcast room, 4 closed aquarium, 5 upside-down room, 6 night train
    slides: slides('escape', 6),
    link: 'https://escape.siwon.it.kr',
    accent: '#d2a366',
    heroShots: [shot('escape', 'key'), shot('escape', 1)],
    trailer: trailer('escape'),
  },
];
