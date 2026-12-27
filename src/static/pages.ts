// The static pages: `/games/<id>` in Korean, English and Japanese, and the English and Japanese
// lists. Plain HTML without scripts, in the look of the rest of the site (src/styles/theme.ts).
import { langs, updated, type Lang } from '../data/intros.ts';
import { theme } from '../styles/theme.ts';
import {
  SITE, breadcrumb, description, entries, esc, fanGamesNotice, fanNotice, gameUrl, headTags, langName, languageNote,
  languageNotice, languageValue, listPath, pagePath, romNotice, screenshot, shareImage, videoGame, type Entry,
} from './common.ts';

const ui = {
  ko: {
    games: '게임', play: '플레이하기', rom: '롬 필요', newTab: '새 탭에서 열림', facts: '한눈에 보기', genre: '장르', devices: '기기',
    price: '값', free: '무료. 광고와 결제 없음', account: '로그인', languages: '게임 언어', players: '인원', length: '걸리는 시간', needs: '필요한 것',
    about: '어떤 게임인가요', how: '하는 방법', screens: '화면', video: '소개 영상', faq: '자주 묻는 질문', others: '다른 게임', status: '개발 중',
    language: '언어', address: '주소',
    faqCommon: [
      ['무료인가요?', '네. 광고도 결제도 없습니다.'],
    ],
    faqFan: ['공식 포켓몬 게임인가요?', '아닙니다. 개인이 만든 비공식 비영리 팬게임이며 닌텐도, 게임프리크, 포켓몬 컴퍼니와 관계없습니다.'],
    details: '소개 보기',
    listTitle: '', listDescription: '', listLead: '',
  },
  en: {
    games: 'Games', play: 'Play', rom: 'Game files required', newTab: 'opens in a new tab', facts: 'At a glance', genre: 'Genre', devices: 'Devices',
    price: 'Price', free: 'Free, with no ads or payments', account: 'Sign-in', languages: 'Game language', players: 'Players', length: 'Length', needs: 'You need',
    about: 'What kind of game is it?', how: 'How to play', screens: 'Screenshots', video: 'Trailer (in Korean)', faq: 'Questions and answers', others: 'More games', status: 'In development',
    language: 'Language', address: 'Address',
    faqCommon: [
      ['Is it free?', 'Yes. There are no ads and no payments.'],
    ],
    faqFan: ['Is this an official Pokémon game?', 'No. It is an unofficial, non-profit fan game made by an individual, with no connection to Nintendo, GAME FREAK or The Pokémon Company.'],
    details: 'About this game',
    listTitle: 'Free Browser Games by Jungwon Park: Fan Games and Originals',
    listDescription: 'Ten free browser games by one developer: unofficial Pokémon fan games (quiz, rhythm, tower defense, kart racing, 3D RPGs) and original games (baseball GM sim, story game, escape room).',
    listLead: 'Ten free games that run in the browser: seven unofficial Pokémon fan games and three originals. Each page says what the game is, which devices and languages it supports, and what you need to play.',
  },
  ja: {
    games: 'ゲーム', play: '遊ぶ', rom: 'ゲームデータが必要', newTab: '新しいタブで開きます', facts: '基本情報', genre: 'ジャンル', devices: '対応機器',
    price: '料金', free: '無料。広告も課金もありません', account: 'ログイン', languages: 'ゲームの言語', players: '人数', length: 'プレイ時間', needs: '必要なもの',
    about: 'どんなゲームですか', how: '遊び方', screens: 'ゲーム画面', video: '紹介動画（韓国語）', faq: 'よくある質問', others: 'ほかのゲーム', status: '開発中',
    language: '言語', address: 'アドレス',
    faqCommon: [
      ['無料ですか？', 'はい。広告も課金もありません。'],
    ],
    faqFan: ['公式のポケモンゲームですか？', 'いいえ。個人が作った非公式・非営利のファンゲームで、任天堂、ゲームフリーク、株式会社ポケモンとは関係ありません。'],
    details: '紹介を見る',
    listTitle: 'ブラウザで遊べる無料ゲーム：Jungwon Parkのファンゲームとオリジナル作品',
    listDescription: '1人の開発者が作った無料のブラウザゲーム10本です。非公式のポケモンファンゲーム（クイズ、リズム、タワーディフェンス、カートレース、3D RPG）と、野球経営、物語、脱出のオリジナルゲームがあります。',
    listLead: 'ブラウザで動く無料ゲーム10本です。非公式のポケモンファンゲームが7本、オリジナルが3本あります。各ページに、どんなゲームか、対応機器と言語、必要なものを書いています。',
  },
};

const { colors, type, spacing, layout } = theme;
const typo = (level: keyof typeof type) => {
  const t = type[level];
  return `font-size:${t.size};font-weight:${t.weight};line-height:${t.line};letter-spacing:${t.tracking}`;
};

const css = `
*,*::before,*::after{margin:0;padding:0;box-sizing:border-box}
html{font-size:16px;-webkit-text-size-adjust:100%}
body{font-family:${theme.font};${typo('body')};font-variant-numeric:tabular-nums;background:${colors.background};color:${colors.text};word-break:keep-all;overflow-wrap:anywhere;-webkit-font-smoothing:antialiased}
:lang(en){word-break:normal}
:lang(ja){word-break:normal;line-break:strict}
html:lang(ja) body{font-family:'Pretendard JP Variable','Pretendard JP','Hiragino Sans','Yu Gothic UI',Meiryo,sans-serif}
a{color:inherit;text-decoration:none}
img,video{display:block;max-width:100%}
ul,ol{list-style:none}
:focus-visible{outline:2px solid ${colors.text};outline-offset:3px}
.wrap{max-width:calc(${layout.maxWidth} + 4rem);margin:0 auto;padding:0 ${layout.sectionPadX}}
nav.top{border-bottom:1px solid ${colors.border}}
nav.top .wrap{display:flex;align-items:center;justify-content:space-between;gap:${spacing.sm} ${spacing.lg};min-height:56px}
.logo{${typo('heading')};display:flex;align-items:center;gap:${spacing.sm};min-height:44px}
.logo img{width:22px;height:22px;object-fit:contain}
.links{display:flex;align-items:center;gap:${spacing.lg};${typo('small')};color:${colors.textMuted}}
.links a{padding:10px 0}
.links a:hover,.links [aria-current]{color:${colors.text}}
.langs{display:flex;gap:${spacing.md};padding-left:${spacing.lg};border-left:1px solid ${colors.border}}
main.wrap{padding-top:${spacing.xl};padding-bottom:${spacing['3xl']}}
.crumb{${typo('caption')};color:${colors.textMuted};margin-bottom:${spacing.lg}}
.crumb a{display:inline-block;padding:6px 0}
.crumb a:hover,.names a:hover,.more a:hover b{color:#fff;text-decoration:underline;text-underline-offset:3px}
.intro{display:grid;grid-template-columns:1.3fr 1fr;gap:${spacing['2xl']};align-items:center}
.intro .info{order:2;min-width:0}
.intro figure{order:1}
.shot{width:100%;aspect-ratio:16/10;object-fit:cover;background:${colors.surface}}
.meta{display:flex;align-items:center;flex-wrap:wrap;gap:4px 10px;font-size:.8125rem;font-weight:500;line-height:1.5;color:rgba(222,222,222,.78)}
.meta b{font-weight:700;letter-spacing:.06em;color:var(--accent)}
.meta i{width:22px;height:1px;background:rgba(255,255,255,.32)}
.meta .status{padding:1px 8px;font-size:.75rem;font-weight:600;color:var(--accent);box-shadow:inset 0 0 0 1px var(--accent)}
h1,.entry h2{margin-top:6px;font-size:clamp(1.625rem,1.3rem + 1.2vw,2.125rem);font-weight:800;line-height:1.2;letter-spacing:-.03em;color:#f4f5f7}
h2{${typo('title')};margin-bottom:${spacing.md}}
.lead{margin-top:${spacing.md};line-height:1.7}
.note{${typo('caption')};margin-top:${spacing.md};padding-left:12px;border-left:1px solid ${colors.borderHover};color:${colors.textMuted}}
.note.strong{color:${colors.text};border-color:var(--accent)}
.act{display:flex;align-items:center;flex-wrap:wrap;gap:10px 12px;margin-top:${spacing.lg}}
.btn{min-height:48px;display:inline-flex;align-items:center;gap:8px;padding:0 22px;font-size:.9375rem;font-weight:600;line-height:1;box-shadow:inset 0 0 0 1px rgba(255,255,255,.22);transition:color .15s ease,background-color .15s ease}
.btn.main{color:#0e1015;background:#eef0f3;box-shadow:none}
.btn:hover{color:#0e1015;background:#fff}
.badge{padding:5px 8px;font-size:.75rem;font-weight:600;line-height:1;box-shadow:inset 0 0 0 1px rgba(255,255,255,.32)}
section{margin-top:${spacing['3xl']}}
.cols{display:grid;grid-template-columns:1.3fr 1fr;gap:${spacing['2xl']}}
.cols section{margin-top:0}
.cols section+section{margin-top:${spacing['2xl']}}
.text p+p{margin-top:${spacing.md}}
.text p,.steps li,.qa p{color:#c4c4c4}
.steps{counter-reset:s}
.steps li{position:relative;padding-left:1.75rem}
.steps li+li{margin-top:${spacing.sm}}
.steps li::before{counter-increment:s;content:counter(s);position:absolute;left:0;font-weight:700;color:var(--accent)}
.facts{align-self:start;padding:${spacing.lg};background:${colors.surface}}
.facts dl{${typo('small')}}
.facts div{padding:10px 0;border-top:1px solid ${colors.border}}
.facts dt{${typo('caption')};color:${colors.textMuted}}
.facts dd a{text-decoration:underline;text-underline-offset:3px}
.shots{display:grid;grid-template-columns:1fr 1fr;gap:${spacing.lg}}
figcaption{${typo('caption')};margin-top:${spacing.sm};color:${colors.textMuted}}
video{width:100%;aspect-ratio:16/9;background:#000}
.wide{grid-column:1/-1}
.qa{display:grid;grid-template-columns:1fr 1fr;gap:${spacing.xl} ${spacing['2xl']}}
.qa h3{${typo('heading')};margin-bottom:${spacing.xs}}
.more{display:grid;grid-template-columns:repeat(3,1fr);gap:0 ${spacing.xl}}
.more a{display:block;padding:12px 0;border-top:1px solid ${colors.border};${typo('small')};color:${colors.textMuted}}
.more b{display:block;font-weight:600;color:${colors.text}}
.legal{${typo('caption')};line-height:1.7;margin-top:${spacing['3xl']};color:${colors.textMuted};max-width:62em}
.entry{padding:${spacing['2xl']} 0;border-bottom:1px solid ${colors.border}}
.entry .lead{font-size:1rem}
.names a{display:inline-block}
footer{padding:${spacing.xl} 0;${typo('caption')};color:${colors.textMuted}}
@media (max-width:768px){
.intro,.cols,.qa{grid-template-columns:1fr;gap:${spacing.lg}}
.intro .info,.intro figure{order:0}
.more{grid-template-columns:1fr 1fr}
section{margin-top:${spacing['2xl']}}
.cols{gap:${spacing['2xl']}}
}
@media (max-width:480px){
.wrap{padding:0 ${layout.sectionPadXSm}}
.links{gap:${spacing.md};font-size:.8125rem}
.langs{gap:12px;padding-left:${spacing.md}}
.shots{gap:${spacing.md} 10px}
.more{gap:0 ${spacing.md}}
}`.trim();

const font = (lang: Lang) =>
  'https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/' +
  (lang === 'ja'
    ? 'packages/pretendard-jp/dist/web/variable/pretendardvariable-jp-dynamic-subset.min.css'
    : 'dist/web/variable/pretendardvariable-dynamic-subset.min.css');

interface Page {
  lang: Lang;
  head: string;
  /** The same page in each language, for the language links. */
  paths: Record<Lang, string>;
  body: string;
  accent?: string;
}

const layoutPage = ({ lang, head, paths, body, accent = colors.primary }: Page) => `<!DOCTYPE html>
<html lang="${lang}">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="theme-color" content="${colors.background}" />
    <meta name="robots" content="max-image-preview:large" />
    <link rel="icon" type="image/png" href="/kaist-ball.png" />
    ${head}
    <link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin />
    <link rel="stylesheet" href="${font(lang)}" />
    <style>${css}</style>
  </head>
  <body style="--accent:${accent}">
    <nav class="top"><div class="wrap">
      <a class="logo" href="/"><img src="/kaist-ball.png" alt="" />Siwon</a>
      <div class="links">
        <a href="${listPath[lang]}">${ui[lang].games}</a>
        <span class="langs">${langs
          .map((l) =>
            l === lang
              ? `<a href="${paths[l]}" aria-current="page">${langName[l]}</a>`
              : `<a href="${paths[l]}" hreflang="${l}" lang="${l}">${langName[l]}</a>`,
          )
          .join('')}</span>
      </div>
    </div></nav>
    <main class="wrap">
${body}
    </main>
    <footer><div class="wrap">© ${updated.slice(0, 4)} Jungwon Park</div></footer>
  </body>
</html>
`;

const meta = (e: Entry, lang: Lang) =>
  `<p class="meta"><b>${String(e.index + 1).padStart(2, '0')}</b><i></i><span>${esc(e.intro.copy[lang].genre)}</span>${
    e.game.status ? `<span class="status">${ui[lang].status}</span>` : ''
  }</p>`;

const playRow = (e: Entry, lang: Lang, extra = '') => {
  const t = ui[lang];
  const name = e.intro.copy[lang].name;
  return `<div class="act"><a class="btn main" href="${gameUrl(e)}" target="_blank" rel="noopener" aria-label="${esc(
    `${name} ${t.play} (${t.newTab})`,
  )}">${t.play} <span aria-hidden="true">↗</span></a>${extra}${e.game.note ? `<span class="badge">${t.rom}</span>` : ''}</div>`;
};

const img = (e: Entry, i: number, lang: Lang, eager = false) =>
  `<img class="shot" src="${screenshot(e.game.id, e.intro.shots[i], lang)}" alt="${esc(e.intro.copy[lang].captions[i])}"${
    e.intro.contain && i > 0 ? ` style="object-fit:contain;background:${e.intro.contain}"` : ''
  }${eager ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"'} />`;

const list = (rows: [string, string | undefined][]) =>
  rows.filter(([, v]) => v).map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');

const absolute = (paths: Record<Lang, string>) =>
  Object.fromEntries(langs.map((l) => [l, SITE + paths[l]])) as Record<Lang, string>;

export const gamePage = (e: Entry, lang: Lang) => {
  const t = ui[lang];
  const c = e.intro.copy[lang];
  const { id } = e.game;
  const paths = Object.fromEntries(langs.map((l) => [l, pagePath(id, l)])) as Record<Lang, string>;
  const url = SITE + paths[lang];
  const notice = languageNotice(id, lang);
  const faq = [
    ...c.faq,
    ...t.faqCommon,
    ...(e.intro.fan ? [t.faqFan] : []),
  ];
  const languages = [languageValue(id, lang), languageNote(id, lang)].filter(Boolean).join(lang === 'ja' ? '。' : '. ');

  return layoutPage({
    lang,
    paths,
    accent: e.game.accent,
    head: headTags({
      title: c.title,
      description: description(e.intro, lang),
      url,
      image: shareImage(id, lang),
      imageAlt: `${c.name}: ${c.captions[0]}`,
      locale: lang,
      siteName: "Siwon's Atelier",
      alternates: absolute(paths),
      graph: [videoGame(e, lang, url), breadcrumb([[t.games, SITE + listPath[lang]], [c.name, url]])],
    }),
    body: `      <p class="crumb"><a href="${listPath[lang]}">${t.games}</a> / ${esc(c.name)}</p>
      <div class="intro">
        <div class="info">
          ${meta(e, lang)}
          <h1>${esc(c.name)}</h1>
          <p class="lead">${esc(c.lead)}</p>
          ${notice ? `<p class="note strong">${esc(notice)}</p>` : ''}
          ${e.intro.fan ? `<p class="note">${esc(fanNotice[lang])}</p>` : ''}
          ${playRow(e, lang)}
        </div>
        <figure>${img(e, 0, lang, true)}<figcaption>${esc(c.captions[0])}</figcaption></figure>
      </div>
      <section class="cols">
        <div>
          <section class="text"><h2>${t.about}</h2>${c.body.map((p) => `<p>${esc(p)}</p>`).join('')}</section>
          <section><h2>${t.how}</h2><ol class="steps">${c.how.map((p) => `<li>${esc(p)}</li>`).join('')}</ol>${
            e.game.note ? `<p class="note">${esc(romNotice[lang])}</p>` : ''
          }</section>
        </div>
        <div class="facts"><h2>${t.facts}</h2><dl>${list([
          [t.genre, esc(c.genre)],
          [t.price, t.free],
          [t.devices, esc(c.devices)],
          [t.players, esc(c.players)],
          [t.languages, esc(languages)],
          [t.account, esc(c.account)],
          [t.length, c.length && esc(c.length)],
          [t.needs, c.needs && esc(c.needs)],
          [t.address, `<a href="${gameUrl(e)}" target="_blank" rel="noopener">${gameUrl(e).slice(8, -1)}</a>`],
        ])}</dl></div>
      </section>
      <section><h2>${t.screens}</h2><div class="shots">${c.captions
        .slice(1)
        .map((cap, i) => `<figure>${img(e, i + 1, lang)}<figcaption>${esc(cap)}</figcaption></figure>`)
        .join('')}${
        e.game.trailer
          ? `<figure class="wide"><video controls preload="none" playsinline poster="${e.game.trailer.poster}" src="${e.game.trailer.src}" aria-label="${esc(`${c.name} ${t.video}`)}"></video><figcaption>${t.video}</figcaption></figure>`
          : ''
      }</div></section>
      <section><h2>${t.faq}</h2><div class="qa">${faq
        .map(([q, a]) => `<div><h3>${esc(q)}</h3><p>${esc(a)}</p></div>`)
        .join('')}</div></section>
      <section><h2>${t.others}</h2><div class="more">${entries
        .filter((o) => o !== e)
        .map((o) => `<a href="${pagePath(o.game.id, lang)}"><b>${esc(o.intro.copy[lang].name)}</b>${esc(o.intro.copy[lang].genre)}</a>`)
        .join('')}</div></section>`,
  });
};

export const listPage = (lang: 'en' | 'ja') => {
  const t = ui[lang];
  const url = SITE + listPath[lang];
  return layoutPage({
    lang,
    paths: listPath,
    head: headTags({
      title: t.listTitle,
      description: t.listDescription,
      url,
      image: shareImage(entries[0].game.id, lang),
      imageAlt: entries[0].intro.copy[lang].name,
      locale: lang,
      siteName: "Siwon's Atelier",
      alternates: absolute(listPath),
      graph: [itemList(lang)],
    }),
    body: `      <h1>${t.games}</h1>
      <p class="lead" style="max-width:46em">${t.listLead}</p>
${entries
  .map((e, i) => {
    const c = e.intro.copy[lang];
    const page = pagePath(e.game.id, lang);
    return `      <article class="entry intro" style="--accent:${e.game.accent}">
        <div class="info">
          ${meta(e, lang)}
          <h2 class="names"><a href="${page}">${esc(c.name)}</a></h2>
          <p class="lead">${esc(c.lead)}</p>
          <p class="note">${t.languages}: ${esc(languageValue(e.game.id, lang))}<br />${t.devices}: ${esc(c.devices)}</p>
          ${playRow(e, lang, `<a class="btn" href="${page}" aria-label="${esc(`${c.name}: ${t.details}`)}">${t.details}</a>`)}
        </div>
        <figure><a href="${page}" tabindex="-1" aria-hidden="true">${img(e, 0, lang, i === 0)}</a></figure>
      </article>`;
  })
  .join('\n')}
      <p class="legal">${esc(fanGamesNotice[lang])}</p>`,
  });
};

export const itemList = (lang: Lang) => ({
  '@type': 'ItemList',
  itemListElement: entries.map((e, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name: e.intro.copy[lang].name,
    url: SITE + pagePath(e.game.id, lang),
  })),
});
