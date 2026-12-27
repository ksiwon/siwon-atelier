// Writes the search tags of a game's own site from src/data/intros.ts into that game's repository.
//
//   node --experimental-strip-types tools/game-site.ts <id> [index.html] [public folder]
//
// Replaces title, description, canonical, og, twitter, JSON-LD and noscript in index.html and leaves
// every other line alone, then writes robots.txt, sitemap.xml and llms.txt. Running it again gives the
// same result, so run it after changing a game's languages or text. Paths default to the repositories
// next to this one.
import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { gameSite } from '../src/static/gameSite.ts';

const folders: Record<string, string> = {
  'radiant-platinum': 'radiant-platinum',
  'pokemon-aegis': 'pokemon-td',
  pokekart: 'pokekart/packages/client',
};
const [id, page, publicDir] = process.argv.slice(2);
const root = resolve(import.meta.dirname, '../..', folders[id] ?? id ?? '');
const site = gameSite(id);
const file = page ?? join(root, 'index.html');

const before = readFileSync(file, 'utf8');
const eol = before.includes('\r\n') ? '\r\n' : '\n';
const [headEnd, bodyStart] = [before.indexOf('</head>'), before.indexOf('<body')];
const titleTag = /<title>[^<]*<\/title>/;
if (headEnd < 0 || !titleTag.test(before.slice(0, headEnd))) throw new Error(`${file}: no <head> with a <title>`);

const owned =
  /[ \t]*(?:<meta\s+(?:name="(?:description|twitter:[^"]*)"|property="og:[^"]*")[^>]*>|<link\s+rel="canonical"[^>]*>|<script type="application\/ld\+json">[\s\S]*?<\/script>)[ \t]*/g;
const oneLine = !/\n[ \t]*<title>/.test(before);
const indent = /\n([ \t]*)<title>/.exec(before)?.[1] ?? '';
const tags = site.head.split('\n').map((l) => l.trim());
const head = before
  .slice(0, headEnd)
  // A line that held only owned tags goes away whole.
  .split('\n')
  .flatMap((line) => {
    if (!owned.test(line)) return [line];
    owned.lastIndex = 0;
    const rest = line.replace(owned, '');
    return rest.trim() ? [rest] : [];
  })
  .join('\n')
  .replace(/[ \t]*<meta\s+name="description"[^>]*>\r?\n?/, '')
  .replace(titleTag, () => tags.join(oneLine ? '' : eol + indent));

let body = before.slice(bodyStart).replace(/[ \t]*<noscript>[\s\S]*?<\/noscript>(?:\r?\n)?/g, '');
const script = /(\r?\n)?([ \t]*)<script type="module"/;
if (!script.test(body)) throw new Error(`${file}: no module script in <body>`);
body = body.replace(script, (whole, nl = '', space = '') => `${nl}${space}${site.noscript}${nl || (oneLine ? '' : eol)}${space}${whole.trimStart()}`);

writeFileSync(file, head + before.slice(headEnd, bodyStart) + body);
const out = publicDir ?? join(root, 'public');
for (const [name, text] of Object.entries(site.files)) writeFileSync(join(out, name), text);
console.log(`${id}: ${file}\n${out}: ${Object.keys(site.files).join(', ')}`);
