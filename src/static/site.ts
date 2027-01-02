// Everything of siwon.it.kr that search engines and AI tools read besides the pages themselves:
// the tags and no-script text of `/` and `/games`, sitemap.xml, robots.txt and llms.txt.
import { aboutDescription, roles } from '../data/siteData.ts';
import { langs, updated, type Lang } from '../data/intros.ts';
import {
  SITE, author, entries, esc, fanGamesNotice, gameUrl, headTags, langName, languageValue, languageNote, listPath, pagePath, shareImage, type Entry,
} from './common.ts';
import { gamePage, itemList, listPage } from './pages.ts';

const siteName = "Siwon's Atelier";

export const homeHead = () =>
  headTags({
    title: siteName,
    description: "Siwon's Atelier - UX를 연구하는 프론트엔드 개발자, AI와 인터랙션 디자인을 실험하는 디자이너",
    url: `${SITE}/`,
    image: shareImage(entries[0].game.id, 'ko'),
    imageAlt: `${siteName}: ${entries[0].intro.copy.ko.name}`,
    locale: 'ko',
    siteName,
    graph: [{ '@type': 'WebSite', name: siteName, url: `${SITE}/`, author }],
  });

export const gamesHead = () =>
  headTags({
    title: `Games · ${siteName}`,
    description: '한 사람이 만든 무료 웹게임 열 개를 모았습니다. 퀴즈, 리듬, 타워 디펜스, 카트 레이싱, 3D RPG 같은 비공식 포켓몬 팬게임과 야구 경영, 이야기, 방탈출 오리지널 게임이 있습니다.',
    url: SITE + listPath.ko,
    image: shareImage(entries[0].game.id, 'ko'),
    imageAlt: entries[0].intro.copy.ko.name,
    locale: 'ko',
    siteName,
    alternates: Object.fromEntries(langs.map((l) => [l, SITE + listPath[l]])) as Record<Lang, string>,
    graph: [itemList('ko')],
  });

/** A missing address: the app sends the visitor to `/`, and the response itself says 404. */
export const missingHead = () => `<title>${esc(siteName)}</title>\n    <meta name="robots" content="noindex" />`;

const noscript = (html: string) =>
  `<noscript><div style="max-width:42em;margin:0 auto;padding:2em 1em;font:16px/1.7 sans-serif">${html}</div></noscript>`;

const gameLinks = () =>
  `<ul>${entries
    .map((e) => `<li><a href="${pagePath(e.game.id, 'ko')}">${esc(e.intro.copy.ko.name)}</a>: ${esc(e.intro.copy.ko.lead)}</li>`)
    .join('')}</ul>`;

const listLinks = `<p><a href="${listPath.en}" hreflang="en" lang="en">Games in English</a> · <a href="${listPath.ja}" hreflang="ja" lang="ja">日本語のゲーム紹介</a></p>`;

export const homeNoscript = () =>
  noscript(
    `<h1>Jungwon Park</h1><p>${esc(aboutDescription)}</p><ul>${roles.map((r) => `<li>${esc(r.title)}</li>`).join('')}</ul>` +
      `<h2><a href="/games">게임</a></h2>${gameLinks()}${listLinks}`,
  );

export const gamesNoscript = () =>
  noscript(
    `<h1>게임 소개</h1><p>직접 만든 포켓몬 팬 게임과 오리지널 게임입니다.</p>${gameLinks()}${listLinks}<p>${esc(fanGamesNotice.ko)}</p>`,
  );

const sitemap = () => {
  const groups: Partial<Record<Lang, string>>[] = [
    { ko: '/' },
    listPath,
    ...entries.map((e) => Object.fromEntries(langs.map((l) => [l, pagePath(e.game.id, l)])) as Record<Lang, string>),
  ];
  const urls = groups.flatMap((group) => {
    const found = langs.filter((l) => group[l]);
    const alternates =
      found.length > 1
        ? [...found.map((l) => [l, group[l]]), ['x-default', group.en]]
            .map(([l, path]) => `\n    <xhtml:link rel="alternate" hreflang="${l}" href="${SITE}${path}"/>`)
            .join('')
        : '';
    return found.map((l) => `  <url>\n    <loc>${SITE}${group[l]}</loc>\n    <lastmod>${updated}</lastmod>${alternates}\n  </url>`);
  });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`;
};

const llmsEntry = (e: Entry) => {
  const c = e.intro.copy.en;
  const { id } = e.game;
  const korean = e.intro.copy.ko.name === c.name ? '' : ` (${e.intro.copy.ko.name})`;
  return [
    `- [${c.name}](${gameUrl(e)})${korean}: ${c.lead}${e.game.status ? ' In development.' : ''}`,
    `  - About: ${langs.map((l) => `[${langName[l]}](${SITE}${pagePath(id, l)})`).join(', ')}`,
    `  - Game language: ${languageValue(id, 'en')}. ${languageNote(id, 'en')}`.trimEnd(),
    `  - Devices: ${c.devices}. Players: ${c.players}. Sign-in: ${c.account}.`,
    ...(c.needs ? [`  - Requires: ${c.needs}.${id === 'pangea' ? '' : ' No game files are provided.'}`] : []),
  ].join('\n');
};

const llms = () => `# Siwon's Atelier

> Free browser games made by Jungwon Park: seven unofficial, non-profit Pokémon fan games and three original games. No ads and no payments.

Game list: [English](${SITE}${listPath.en}), [한국어](${SITE}${listPath.ko}), [日本語](${SITE}${listPath.ja})

## Pokémon fan games

${fanGamesNotice.en}

${entries.filter((e) => e.intro.fan).map(llmsEntry).join('\n')}

## Original games

${entries.filter((e) => !e.intro.fan).map(llmsEntry).join('\n')}
`;

/** Every generated file except the pages built from index.html. Keys are paths in dist. */
export const siteFiles = (): Record<string, string> => ({
  ...Object.fromEntries(
    entries.flatMap((e) => langs.map((l) => [`${pagePath(e.game.id, l).slice(1)}.html`, gamePage(e, l)])),
  ),
  'en/games.html': listPage('en'),
  'ja/games.html': listPage('ja'),
  'sitemap.xml': sitemap(),
  'robots.txt': `Sitemap: ${SITE}/sitemap.xml\n`,
  'llms.txt': llms(),
});
