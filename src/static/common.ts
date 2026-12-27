import { games } from '../data/games.ts';
import { gameLanguages, intros, languageNotes, langs, type Intro, type Lang } from '../data/intros.ts';

export const SITE = 'https://siwon.it.kr';

/** The list pages. Korean uses the existing `/games` screen. */
export const listPath: Record<Lang, string> = { ko: '/games', en: '/en/games', ja: '/ja/games' };
export const pagePath = (id: string, lang: Lang) => `${listPath[lang]}/${id}`;
/** The language of the pictures a page shows; Korean ones have no folder of their own. */
const screenFolder = (id: string, lang: Lang) => {
  const { screens } = gameLanguages[id];
  const found = lang === 'ko' ? 'ko' : [lang, 'en' as const].find((l) => screens.includes(l)) ?? 'ko';
  return found === 'ko' ? '' : found;
};
export const screenshot = (id: string, shot: number, lang: Lang) =>
  `/${['game-art', id, screenFolder(id, lang), `${shot}.webp`].filter(Boolean).join('/')}`;
/** 1200×630 share image, made by tools/share-images.py. */
export const shareImage = (id: string, lang: Lang) =>
  `${SITE}/game-og/${[id, screenFolder(id, lang)].filter(Boolean).join('-')}.jpg`;

export const htmlLocale: Record<Lang, string> = { ko: 'ko_KR', en: 'en_US', ja: 'ja_JP' };
export const langName: Record<Lang, string> = { ko: '한국어', en: 'English', ja: '日本語' };

const languageWords: Record<Lang, Record<Lang, string>> = {
  ko: { ko: '한국어', en: '영어', ja: '일본어' },
  en: { ko: 'Korean', en: 'English', ja: 'Japanese' },
  ja: { ko: '韓国語', en: '英語', ja: '日本語' },
};

const join = (words: string[], lang: Lang) =>
  lang === 'en' && words.length > 1
    ? `${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}`
    : words.join(lang === 'ja' ? '、' : ', ');

export const languageList = (id: string, lang: Lang) =>
  join(gameLanguages[id].play.map((l) => languageWords[lang][l]), lang);
/** As a value in a table: says "only" when there is just one. */
export const languageValue = (id: string, lang: Lang) => {
  const only = gameLanguages[id].play.length === 1;
  return languageList(id, lang) + (only ? { ko: '', en: ' only', ja: 'のみ' }[lang] : '');
};
export const languageNote = (id: string, lang: Lang) => languageNotes[id]?.[lang] ?? '';
export const plays = (id: string, lang: Lang) => gameLanguages[id].play.includes(lang);

/** Shown near the top when the game cannot be played in the language of the page. */
export const languageNotice = (id: string, lang: Lang) => {
  if (plays(id, lang)) return '';
  const list = languageList(id, lang);
  return {
    ko: `게임은 ${list}로만 나옵니다.`,
    en: `The game itself is in ${list} only. This page is an introduction in English.`,
    ja: `ゲームの中の言葉は${list}だけです。このページは日本語の紹介です。`,
  }[lang];
};

/** Meta description, with the language limit added where it applies. */
export const description = (i: Intro, lang: Lang) => {
  const text = i.copy[lang].description;
  if (plays(i.id, lang)) return text;
  const list = languageList(i.id, lang);
  return text + { ko: ` ${list}로만 나옵니다.`, en: ` In ${list} only.`, ja: `ゲームは${list}のみです。` }[lang];
};

export interface Entry {
  intro: Intro;
  game: (typeof games)[number];
  index: number;
}

/** Same order and numbering as the `/games` screen. */
export const entries: Entry[] = games.map((game, index) => {
  const intro = intros.find((i) => i.id === game.id);
  if (!intro || !gameLanguages[game.id]) throw new Error(`src/data/intros.ts has no text for "${game.id}"`);
  for (const lang of langs) {
    if (intro.copy[lang].captions.length !== intro.shots.length) {
      throw new Error(`"${game.id}" (${lang}): ${intro.shots.length} shots but ${intro.copy[lang].captions.length} captions`);
    }
  }
  return { intro, game, index };
});

/** The address of the game itself, always with the trailing slash the game's own canonical uses. */
export const gameUrl = (e: Entry) => e.game.link.replace(/\/?$/, '/');

export const fanNotice: Record<Lang, string> = {
  ko: '비공식·비영리 팬 프로젝트입니다. Pokémon은 Nintendo, Creatures Inc., GAME FREAK inc.의 상표이며, 이 게임은 닌텐도, 게임프리크, 포켓몬 컴퍼니와 관계없습니다.',
  en: 'This is an unofficial, non-profit fan project. Pokémon is a trademark of Nintendo, Creatures Inc. and GAME FREAK inc. The game is not affiliated with or endorsed by Nintendo, GAME FREAK or The Pokémon Company.',
  ja: '非公式・非営利のファンプロジェクトです。Pokémonは任天堂、クリーチャーズ、ゲームフリークの商標であり、このゲームは任天堂、ゲームフリーク、株式会社ポケモンとは関係ありません。',
};

/** The same notice for a page that lists several games. */
export const fanGamesNotice: Record<Lang, string> = {
  ko: '여기 있는 포켓몬 게임은 비공식·비영리 팬 프로젝트입니다. Pokémon은 Nintendo, Creatures Inc., GAME FREAK inc.의 상표이며, 이 게임들은 닌텐도, 게임프리크, 포켓몬 컴퍼니와 관계없습니다.',
  en: 'The Pokémon games here are unofficial, non-profit fan projects. Pokémon is a trademark of Nintendo, Creatures Inc. and GAME FREAK inc. The games are not affiliated with or endorsed by Nintendo, GAME FREAK or The Pokémon Company.',
  ja: 'ここにあるポケモンのゲームは、非公式・非営利のファンプロジェクトです。Pokémonは任天堂、クリーチャーズ、ゲームフリークの商標であり、これらのゲームは任天堂、ゲームフリーク、株式会社ポケモンとは関係ありません。',
};

/** For the games that need the player's own files. */
export const romNotice: Record<Lang, string> = {
  ko: '원작 게임 파일은 제공하지 않습니다. 고른 파일은 내 브라우저 안에서만 쓰이고 어디에도 올라가지 않습니다.',
  en: 'Original game files are not provided. The files you choose are used only inside your browser and are not uploaded anywhere.',
  ja: '原作のゲームデータは提供していません。選んだファイルはお使いのブラウザの中だけで使われ、どこにもアップロードされません。',
};

export const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const json = (data: unknown) =>
  `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;

export const author = { '@type': 'Person', name: 'Jungwon Park', url: `${SITE}/` };
/** Game sites and game entries carry the site's name, not the real name. */
const maker = { '@type': 'Person', name: 'Siwon', url: `${SITE}/` };

/** Only what is true and known: no ratings, no review counts. */
export const videoGame = (e: Entry, lang: Lang, page?: string) => {
  const { id, schema, alternateNames, copy } = e.intro;
  const [minValue, maxValue] = schema.players;
  return {
    '@type': 'VideoGame',
    '@id': `${gameUrl(e)}#game`,
    name: copy[lang].name,
    alternateName: alternateNames.filter((n) => n !== copy[lang].name),
    description: copy[lang].lead,
    url: gameUrl(e),
    ...(page && { mainEntityOfPage: page }),
    image: shareImage(id, lang),
    genre: schema.genre,
    inLanguage: gameLanguages[id].play,
    gamePlatform: 'Web browser',
    operatingSystem: schema.mobile ? 'Web browser (desktop and mobile)' : 'Web browser (desktop)',
    applicationCategory: 'GameApplication',
    playMode: schema.playMode.map((m) => `https://schema.org/${m}`),
    numberOfPlayers: { '@type': 'QuantitativeValue', minValue, maxValue },
    isAccessibleForFree: true,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'KRW', url: gameUrl(e) },
    author: maker,
  };
};

export interface Head {
  title: string;
  /** Title of the share card, when it should be shorter than `title`. */
  cardTitle?: string;
  description: string;
  url: string;
  /** Omit both for a page without a share picture. */
  image?: string;
  imageAlt?: string;
  locale: Lang;
  siteName: string;
  /** The same page in each language; omit for pages that exist once. */
  alternates?: Record<Lang, string>;
  graph?: object[];
}

/** Title, description, canonical, hreflang, share card and structured data. */
export const headTags = (h: Head) =>
  [
    `<title>${esc(h.title)}</title>`,
    `<meta name="description" content="${esc(h.description)}" />`,
    `<link rel="canonical" href="${h.url}" />`,
    ...(h.alternates
      ? [
          ...langs.map((l) => `<link rel="alternate" hreflang="${l}" href="${h.alternates![l]}" />`),
          `<link rel="alternate" hreflang="x-default" href="${h.alternates.en}" />`,
        ]
      : []),
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${esc(h.siteName)}" />`,
    `<meta property="og:locale" content="${htmlLocale[h.locale]}" />`,
    ...(h.alternates
      ? langs.filter((l) => l !== h.locale).map((l) => `<meta property="og:locale:alternate" content="${htmlLocale[l]}" />`)
      : []),
    `<meta property="og:title" content="${esc(h.cardTitle ?? h.title)}" />`,
    `<meta property="og:description" content="${esc(h.description)}" />`,
    `<meta property="og:url" content="${h.url}" />`,
    ...(h.image
      ? [
          `<meta property="og:image" content="${h.image}" />`,
          `<meta property="og:image:width" content="1200" />`,
          `<meta property="og:image:height" content="630" />`,
          `<meta property="og:image:alt" content="${esc(h.imageAlt ?? h.title)}" />`,
        ]
      : []),
    `<meta name="twitter:card" content="${h.image ? 'summary_large_image' : 'summary'}" />`,
    ...(h.graph ? [json({ '@context': 'https://schema.org', '@graph': h.graph })] : []),
  ].join('\n    ');

export const breadcrumb = (items: [name: string, url: string][]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })),
});
