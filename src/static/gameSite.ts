// What each game's own site (pokuiz.siwon.it.kr and so on) tells search engines and AI tools, from the
// same text as the pages here: head tags, no-script text, robots.txt, sitemap.xml and llms.txt.
// tools/game-site.ts writes these into the game's repository.
import { bilingualTitles, langs, type Lang } from '../data/intros.ts';
import {
  SITE, description, entries, esc, fanNotice, gameUrl, headTags, langName, languageNote,
  languageNotice, languageValue, pagePath, plays, romNotice, shareImage, videoGame, type Entry,
} from './common.ts';

/** Games that ship their own 1200×630 share image. The others use the one on siwon.it.kr. */
const ownImage: Record<string, [path: string, alt: string]> = {
  pokekart: ['brand/og-image.jpg', 'PokeKart 로고와 카트를 탄 피카츄·리자몽·팬텀'],
  pokerhythm: ['og.jpg', 'PokeRhythm 게임 화면'],
  'bgm-tycoon': ['shots/card.jpg', '야구 GM 타이쿤 게임 화면'],
  horse: ['assets/og.jpg', '섬에서 말이 온다 게임 화면'],
  escape: ['share.jpg', '등불을 든 손과 열쇠점의 초록색 문'],
};
/** Radiant's docs/COPYRIGHT.md (section 11) keeps game screens out of its app shell, share card included. */
const noImage = ['radiant-platinum'];
/** Share cards that show the bare name; bgm-tycoon's tests hold it to that. */
const nameOnlyCard = ['bgm-tycoon'];
/** Rules a site already has in its robots.txt. */
const robotsRules: Record<string, string> = {
  escape: 'User-agent: *\nAllow: /\nDisallow: /rooms/\nDisallow: /img/\n\n',
};

/** Korean and English everywhere, Japanese once the game has it. */
const shown = (id: string): Lang[] => langs.filter((l) => l !== 'ja' || plays(id, l));

const head = (e: Entry) => {
  const { id } = e.game;
  const ko = e.intro.copy.ko;
  const own = ownImage[id];
  const english = plays(id, 'en');
  const image = noImage.includes(id) ? undefined : own ? gameUrl(e) + own[0] : shareImage(id, 'ko');
  return headTags({
    title: (english && bilingualTitles[id]) || ko.title,
    cardTitle: nameOnlyCard.includes(id) ? ko.name : undefined,
    description: description(e.intro, 'ko') + (english ? ` ${e.intro.copy.en.lead}` : ''),
    url: gameUrl(e),
    image,
    imageAlt: own ? own[1] : `${ko.name}: ${ko.captions[0]}`,
    locale: 'ko',
    siteName: ko.name,
    graph: [
      {
        ...videoGame(e, 'ko'),
        image,
        subjectOf: langs.map((l) => ({ '@type': 'WebPage', url: SITE + pagePath(id, l), inLanguage: l })),
      },
    ],
  });
};

const more: Record<Lang, string> = {
  ko: '게임 소개와 하는 방법',
  en: 'About the game and how to play',
  ja: 'ゲームの紹介と遊び方',
};
const turnOn: Record<Lang, string> = {
  ko: '게임을 하려면 브라우저 설정에서 자바스크립트를 켜 주세요.',
  en: 'Turn on JavaScript in your browser to play.',
  ja: '遊ぶには、ブラウザの設定でJavaScriptを有効にしてください。',
};

/** Read by people without JavaScript; browsers with it neither draw nor announce any of this. */
const noscript = (e: Entry) =>
  `<noscript><div style="position:fixed;inset:0;z-index:9;overflow:auto;padding:24px;background:#fff;color:#111;font:16px/1.7 sans-serif;user-select:text">${shown(e.game.id)
    .map((l) => {
      const c = e.intro.copy[l];
      const lines = [
        c.lead, ...c.body, languageNotice(e.game.id, l), e.game.note ? romNotice[l] : '', e.intro.fan ? fanNotice[l] : '', turnOn[l],
      ].filter(Boolean);
      return `<section lang="${l}"><h1>${esc(c.name)}</h1>${lines.map((p) => `<p>${esc(p)}</p>`).join('')}<p><a href="${SITE}${pagePath(e.game.id, l)}">${more[l]}</a></p></section>`;
    })
    .join('')}</div></noscript>`.replace(' This page is an introduction in English.', '').replace('このページは日本語の紹介です。', '');

const llms = (e: Entry) => {
  const { id } = e.game;
  const c = e.intro.copy.en;
  const names = e.intro.alternateNames.filter((n) => n !== c.name);
  return `# ${c.name}

> ${c.lead}

${c.body.join('\n\n')}

- Play: ${gameUrl(e)}
- Also known as: ${names.join(', ')}
- Price: free, no ads or payments
- Game language: ${languageValue(id, 'en')}. ${languageNote(id, 'en')}`.trimEnd() + `
- Devices: ${c.devices}
- Players: ${c.players}
- Sign-in: ${c.account}${c.length ? `\n- Length: ${c.length}` : ''}${c.needs ? `\n- Requires: ${c.needs}.${id === 'pangea' ? '' : ' No game files are provided.'}` : ''}${e.game.status ? '\n- Status: in development' : ''}

${e.intro.fan ? `${fanNotice.en}\n\n` : ''}## More

${langs.map((l) => `- [${more[l]} (${langName[l]})](${SITE}${pagePath(id, l)})`).join('\n')}
- [Other games by the same developer](${SITE}/llms.txt)
`;
};

export interface GameSite {
  head: string;
  noscript: string;
  /** Goes into the folder the game serves at its root. */
  files: Record<'robots.txt' | 'sitemap.xml' | 'llms.txt', string>;
}

export const gameSite = (id: string): GameSite => {
  const e = entries.find((x) => x.game.id === id);
  if (!e) throw new Error(`unknown game "${id}"; known: ${entries.map((x) => x.game.id).join(', ')}`);
  return {
    head: head(e),
    noscript: noscript(e),
    files: {
      'robots.txt': `${robotsRules[id] ?? ''}Sitemap: ${gameUrl(e)}sitemap.xml\n`,
      'sitemap.xml': `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url>\n    <loc>${gameUrl(e)}</loc>\n  </url>\n</urlset>\n`,
      'llms.txt': llms(e),
    },
  };
};
