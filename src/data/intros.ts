// ─── Text of the static game pages ────────────────────────────────────────────
// `/games/<id>`, `/en/games/<id>`, `/ja/games/<id>`, the sitemap, llms.txt and the search tags of
// every game site are made from this file at build time (see src/static/). The app does not load it.
//
// When a game gets a new language, change its line in `gameLanguages`. The facts table, the
// "Korean only" notice, the FAQ, the structured data, llms.txt and the pictures all follow it.

export type Lang = 'ko' | 'en' | 'ja';
export const langs: Lang[] = ['ko', 'en', 'ja'];

/**
 * play: languages the released game can be played in.
 * screens: languages with their own screenshots. Korean ones are /game-art/<id>/N.webp; for 'en' add
 * /game-art/<id>/en/N.webp with the same numbers as `shots`, then run tools/share-images.py.
 * A page without its own pictures uses the English ones if there are any, otherwise the Korean ones.
 */
export const gameLanguages: Record<string, { play: Lang[]; screens: Lang[] }> = {
  pokuiz: { play: ['ko', 'en', 'ja'], screens: ['ko'] },
  'pokemon-aegis': { play: ['ko', 'en', 'ja'], screens: ['ko'] },
  pokerhythm: { play: ['ko', 'en', 'ja'], screens: ['ko'] },
  pokekart: { play: ['ko', 'en', 'ja'], screens: ['ko'] },
  'radiant-platinum': { play: ['ko', 'en', 'ja'], screens: ['ko'] },
  'cosmic-gold': { play: ['ko'], screens: ['ko'] },
  pangea: { play: ['ko'], screens: ['ko'] },
  'bgm-tycoon': { play: ['ko'], screens: ['ko'] },
  horse: { play: ['ko'], screens: ['ko'] },
  escape: { play: ['ko'], screens: ['ko'] },
};

/** Added after the language list. Empty this once Radiant's title and install screens are translated. */
export const languageNotes: Record<string, Record<Lang, string>> = {
  'radiant-platinum': {
    ko: '게임 안의 글은 가지고 있는 롬의 언어로 나옵니다. 패치노트는 한국어로만 적습니다.',
    en: 'In-game text follows the language of your own ROM. Patch notes are written in Korean only.',
    ja: 'ゲーム内の文章は、お持ちのROMの言語で表示されます。パッチノートは韓国語のみです。',
  },
};

/**
 * `<title>` of the game's own site once it can be played in English. Until then the Korean title of
 * its page is used. After a change: node --experimental-strip-types tools/game-site.ts <id>
 */
export const bilingualTitles: Record<string, string> = {
  pokuiz: 'Pokuiz: 포켓몬 퀴즈 팬게임 · Pokémon Quiz Fan Game',
  'pokemon-aegis': 'Aegis: 포켓몬 타워 디펜스 팬게임 · Pokémon Tower Defense Fan Game',
  pokerhythm: 'PokeRhythm: 포켓몬 리듬 팬게임 · Pokémon Rhythm Fan Game',
  pokekart: 'PokeKart: 포켓몬 카트 레이싱 팬게임 · Pokémon Kart Racing Fan Game',
  'radiant-platinum': 'Radiant Platinum: 플래티넘 3D 팬게임 · 3D Fan Remake of Pokémon Platinum',
};

/** The day the text below last changed; used as `lastmod` in the sitemap. */
export const updated = '2026-12-27';

export interface Copy {
  /** Heading of the page. */
  name: string;
  /** `<title>`: the game's name first, then what it is. */
  title: string;
  description: string;
  /** First sentence: what kind of game this is. */
  lead: string;
  body: string[];
  how: string[];
  genre: string;
  devices: string;
  players: string;
  account: string;
  /** Rough time to finish, for games with an end. */
  length?: string;
  /** What the player has to bring. */
  needs?: string;
  /** Captions, in the order of `Intro.shots`. */
  captions: string[];
  faq: [question: string, answer: string][];
}

export interface Intro {
  id: string;
  /** Pokémon fan game: shows the unofficial-project notice. */
  fan: boolean;
  /** Names people may search for, in Korean, English and Japanese. */
  alternateNames: string[];
  /** schema.org */
  schema: { genre: string[]; playMode: string[]; players: [min: number, max: number]; mobile: boolean };
  /** Screenshot numbers in /game-art/<id>/. The first one opens the page and is the shared image. */
  shots: number[];
  /** Show these shots whole, on this colour, instead of cropping them. */
  contain?: string;
  copy: Record<Lang, Copy>;
}

const intro = (i: Intro) => i;

export const intros: Intro[] = [
  intro({
    id: 'pokekart',
    fan: true,
    alternateNames: ['PokeKart', '포케카트', 'ポケカート'],
    schema: { genre: ['Racing', 'Kart racing'], playMode: ['SinglePlayer', 'MultiPlayer'], players: [1, 8], mobile: true },
    shots: [2, 3, 4, 5, 6],
    copy: {
      ko: {
        name: 'PokeKart',
        title: 'PokeKart: 포켓몬 카트 레이싱 웹게임 (비공식 팬게임)',
        description: '포켓몬 427마리 가운데 파트너를 골라 기술과 도구를 쓰며 달리는 무료 3D 카트 레이싱입니다. 혼자 달리거나 온라인으로 최대 8명이 겨룹니다. 설치 없이 브라우저에서 열리는 비공식 팬게임입니다.',
        lead: 'PokeKart는 포켓몬을 카트에 태우고 기술을 주고받으며 달리는 3D 카트 레이싱 게임입니다.',
        body: [
          '포켓몬 427마리 가운데 한 마리를 파트너로 고르고, 알로라 지방을 배경으로 한 24개 코스를 달립니다. 포켓몬마다 기술 네 개를 쓰고 타입 상성이 그대로 적용됩니다. 기술에 맞으면 느려지고, HP가 다 떨어지면 잠시 멈췄다가 다시 출발합니다.',
          '모드는 배틀 레이스, VS 레이스, 타임어택, 그랑프리, 주인 포켓몬 레이스, 미션, 배틀로열, 코인 쟁탈전으로 여덟 가지입니다. 온라인에서는 방을 만들고 방 코드를 알려 주면 친구와 같이 달릴 수 있습니다.',
        ],
        how: [
          '처음에 키보드, 게임패드, 조이콘, 터치 가운데 쓸 기기를 고르면 조작법이 나옵니다.',
          '경기와 코스를 고르고 파트너 포켓몬을 정합니다.',
          '달리면서 기술로 상대를 맞히고, 아이템 박스에서 나온 도구를 씁니다.',
        ],
        genre: '3D 카트 레이싱',
        devices: 'PC 크롬·엣지 권장. 휴대폰과 태블릿은 가로 화면',
        players: '혼자, 온라인 최대 8명',
        account: '필요 없음. 기록을 남기려면 닉네임으로 프로필을 만들 수 있음',
        captions: ['기술을 쓰며 달리는 레이스', '출발 직전의 여덟 카트', '무지개색 우주 코스', '파트너 고르기', '경기 고르기'],
        faq: [
          ['친구와 같이 하려면 어떻게 하나요?', '첫 화면의 「온라인 대전」에서 방을 만들고 방 코드를 알려 주세요. 최대 8명까지 들어올 수 있습니다. 연결 상태에 따라 끊기거나 늦을 수 있습니다.'],
          ['휴대폰에서도 되나요?', '됩니다. 가로로 돌려서 화면 단추로 조작합니다. PC가 더 편합니다.'],
        ],
      },
      en: {
        name: 'PokeKart',
        title: 'PokeKart: Pokémon Kart Racing in the Browser (Fan Game)',
        description: 'A free, unofficial Pokémon kart racing game you play in the browser. Pick one of 427 Pokémon, use its moves while you race, and drive solo or online with up to 8 players. No download.',
        lead: 'PokeKart is a 3D kart racing game where you put a Pokémon in a kart and trade moves with the other racers.',
        body: [
          'You pick one of 427 Pokémon as your partner and race on 24 courses themed around the Alola region. Each Pokémon brings four moves, and type matchups work as they do in the main games. A hit slows you down, and running out of HP stops your kart for a moment before you set off again.',
          'There are eight modes: Battle Race, VS Race, Time Attack, Grand Prix, Totem Pokémon races, missions, a balloon battle and a coin battle. To race with friends online, create a room and share its code.',
        ],
        how: [
          'Choose keyboard, gamepad, Joy-Con or touch at the start, and the game shows you the controls.',
          'Pick a mode and a course, then your partner Pokémon.',
          'Hit rivals with your moves while driving, and use the items you get from item boxes.',
        ],
        genre: '3D kart racing',
        devices: 'Computer with Chrome or Edge recommended. Phones and tablets work in landscape',
        players: 'Solo, or up to 8 online',
        account: 'Not needed. You can make a nickname profile to keep your records',
        captions: ['Racing with moves in hand', 'Eight karts on the starting line', 'A rainbow course in space', 'Choosing a partner', 'Choosing a mode'],
        faq: [
          ['How do I play with friends?', 'Open the online menu on the title screen, create a room and share the room code. Up to 8 players can join. Races can stutter or lag when a connection is poor.'],
          ['Does it work on phones?', 'Yes, in landscape with on-screen buttons. A computer is more comfortable.'],
        ],
      },
      ja: {
        name: 'PokeKart',
        title: 'PokeKart：ポケモンのカートレース（非公式ファンゲーム）',
        description: '427匹のポケモンからパートナーを選び、わざを出しながら走る無料の3Dカートレースです。ひとりでも、オンラインで最大8人でも遊べます。ダウンロード不要、ブラウザで動く非公式ファンゲームです。',
        lead: 'PokeKartは、ポケモンをカートに乗せ、わざを出し合いながら走る3Dカートレースゲームです。',
        body: [
          '427匹のポケモンから1匹をパートナーに選び、アローラ地方を舞台にした24のコースを走ります。ポケモンはわざを4つ使え、タイプ相性もそのまま働きます。わざを受けると遅くなり、HPがなくなると少し止まってから走り直します。',
          'モードは、バトルレース、VSレース、タイムアタック、グランプリ、ぬしポケモンレース、ミッション、風船を割り合うバトル、コインの取り合いの8種類です。オンラインでは、部屋を作ってコードを伝えれば友達と走れます。',
        ],
        how: [
          '最初にキーボード、ゲームパッド、Joy-Con、タッチから使うものを選ぶと、操作方法が表示されます。',
          'モードとコースを選び、パートナーのポケモンを決めます。',
          '走りながらわざを当て、アイテムボックスから出た道具を使います。',
        ],
        genre: '3Dカートレース',
        devices: 'パソコンのChrome・Edgeを推奨。スマホとタブレットは横向き',
        players: 'ひとり、オンラインで最大8人',
        account: '不要。記録を残したいときはニックネームでプロフィールを作れます',
        captions: ['わざを出しながら走るレース', 'スタート直前の8台', '虹色の宇宙コース', 'パートナー選び', 'モード選び'],
        faq: [
          ['友達と遊ぶにはどうすればいいですか？', 'タイトル画面のオンライン対戦で部屋を作り、部屋のコードを伝えてください。最大8人まで入れます。通信の状態によっては、止まったり遅れたりすることがあります。'],
          ['スマホでも遊べますか？', '遊べます。横向きにして画面のボタンで操作します。パソコンのほうが快適です。'],
        ],
      },
    },
  }),
  intro({
    id: 'cosmic-gold',
    fan: true,
    alternateNames: ['Cosmic Gold', '코스믹 골드', 'コズミックゴールド'],
    schema: { genre: ['Role-playing game'], playMode: ['SinglePlayer'], players: [1, 1], mobile: false },
    shots: [2, 5, 3, 4, 6],
    copy: {
      ko: {
        name: 'Cosmic Gold',
        title: 'Cosmic Gold: 하트골드를 3D로 다시 만든 비공식 팬게임',
        description: '포켓몬스터 하트골드를 브라우저에서 도는 3D 게임으로 다시 만들고, 엔딩 뒤의 이야기를 새로 붙인 무료 비공식 팬게임입니다. 본인이 가진 원작 게임 파일이 필요합니다.',
        lead: 'Cosmic Gold는 포켓몬스터 하트골드를 3D로 다시 만들고 엔딩 뒤에 새 이야기를 이어 붙인 비공식 팬게임입니다.',
        body: [
          '에뮬레이터가 아니라, 가지고 있는 원작 파일에서 지도와 대사와 규칙을 읽어 3D로 새로 세운 게임입니다. 성도와 관동을 칸에 매이지 않고 걸어 다니고, 1인칭과 3인칭을 언제든 바꿀 수 있습니다. 체육관 열여섯 곳과 사천왕, 레드와의 대결까지 이어집니다.',
          '전당등록 뒤에는 관동에서 다시 움직이는 로켓단, 세레비의 시간여행 같은 원작에 없던 이야기가 나옵니다. 배틀에는 페어리 타입을 비롯한 최신 시리즈의 규칙을 넣었고, 도감은 최대 477종까지 모을 수 있습니다.',
        ],
        how: [
          '설치 화면에서 본인이 가진 한국판 하트골드 롬과 브릴리언트 다이아몬드·샤이닝 펄 게임 데이터 폴더를 고릅니다.',
          '브라우저가 그 자리에서 변환해 저장합니다. 처음 한 번 몇 분이 걸리고 1.3GB쯤 씁니다.',
          '키보드로 움직이고, V 키로 1인칭과 3인칭을 바꿉니다.',
        ],
        genre: '3D 리메이크 RPG',
        devices: 'PC 전용. 크롬이나 엣지',
        players: '혼자',
        account: '필요 없음',
        needs: '본인이 가진 한국판 하트골드 롬과 브릴리언트 다이아몬드·샤이닝 펄 게임 데이터',
        captions: ['너도밤나무숲 사당 앞', '방울탑', '물가 마을', '새로 쓴 비주기 이야기', '신도유적의 장면'],
        faq: [
          ['원작과 무엇이 다른가요?', '3D로 자유롭게 걸어 다니고, 엔딩 뒤 이야기와 전설의 포켓몬 이벤트를 더했습니다. 야생과 트레이너의 레벨도 새로 맞췄습니다. 통신 기능은 없고 배틀프런티어는 배틀팩토리만 있습니다.'],
          ['휴대폰에서도 되나요?', '안 됩니다. 노트북 이상의 PC에서 해 주세요.'],
        ],
      },
      en: {
        name: 'Cosmic Gold',
        title: 'Cosmic Gold: Unofficial 3D Fan Remake of Pokémon HeartGold',
        description: 'A free, unofficial 3D fan remake of Pokémon HeartGold that runs in the browser, with a new story after the ending. You need your own copies of the original game files.',
        lead: 'Cosmic Gold is an unofficial fan game that rebuilds Pokémon HeartGold in 3D and continues the story after the ending.',
        body: [
          'It is not an emulator. The game reads the maps, dialogue and rules from the files you own and builds a new 3D world from them. You walk freely around Johto and Kanto instead of moving tile by tile, and switch between first and third person whenever you like. It covers all sixteen Gyms, the Elite Four and the battle with Red.',
          'After the Hall of Fame there is a new story: Team Rocket returns in Kanto, and Celebi takes you back in time. Battles use rules from recent Pokémon games, including the Fairy type, and you can collect up to 477 species.',
        ],
        how: [
          'On the installation screen, choose your own Korean HeartGold ROM and your Pokémon Brilliant Diamond or Shining Pearl game data folder.',
          'The browser converts the files on your computer. This happens once, takes a few minutes and uses about 1.3 GB.',
          'Move with the keyboard and press V to switch between first and third person.',
        ],
        genre: '3D remake RPG',
        devices: 'Computer only, with Chrome or Edge',
        players: 'Solo',
        account: 'Not needed',
        needs: 'Your own Korean HeartGold ROM and Brilliant Diamond or Shining Pearl game data',
        captions: ['The shrine in Ilex Forest', 'Bell Tower', 'A waterside town', 'Giovanni in the new story', 'A scene at the Sinjoh Ruins'],
        faq: [
          ['How is it different from the original?', 'You explore freely in 3D, and there is a new story and legendary Pokémon events after the ending. Wild and trainer levels were rebalanced. There are no link features, and the Battle Factory is the only Battle Frontier facility.'],
          ['Can I use an English HeartGold ROM?', 'No. Only the Korean version is supported, so the game text is in Korean.'],
          ['Does it work on phones?', 'No. It needs a laptop or desktop computer.'],
        ],
      },
      ja: {
        name: 'Cosmic Gold',
        title: 'Cosmic Gold：ハートゴールドを3Dで作り直した非公式ファンゲーム',
        description: 'ポケットモンスター ハートゴールドをブラウザで動く3Dゲームとして作り直し、エンディング後の物語を加えた無料の非公式ファンゲームです。ご自身でお持ちの原作ゲームデータが必要です。',
        lead: 'Cosmic Goldは、ポケットモンスター ハートゴールドを3Dで作り直し、エンディングの後に新しい物語を加えた非公式ファンゲームです。',
        body: [
          'エミュレーターではありません。お持ちの原作データからマップ、セリフ、ルールを読み取り、3Dの世界を新しく組み立てます。ジョウトとカントーをマス目にしばられずに歩き、一人称と三人称をいつでも切り替えられます。16のジム、四天王、レッドとの対決まで遊べます。',
          '殿堂入りの後は、カントーで再び動き出すロケット団や、セレビィの時間旅行など、原作になかった物語が続きます。バトルにはフェアリータイプなど最近のシリーズのルールを取り入れ、図鑑は最大477種まで集められます。',
        ],
        how: [
          'インストール画面で、お持ちの韓国版ハートゴールドのROMと、ブリリアントダイヤモンド・シャイニングパールのゲームデータのフォルダーを選びます。',
          'ブラウザがその場で変換して保存します。最初の一度だけ数分かかり、約1.3GBを使います。',
          'キーボードで動き、Vキーで一人称と三人称を切り替えます。',
        ],
        genre: '3DリメイクRPG',
        devices: 'パソコン専用。ChromeまたはEdge',
        players: 'ひとり',
        account: '不要',
        needs: 'ご自身でお持ちの韓国版ハートゴールドのROMと、ブリリアントダイヤモンド・シャイニングパールのゲームデータ',
        captions: ['ウバメのもりの祠', 'スズのとう', '水辺の町', '新しい物語のサカキ', 'シントいせきの場面'],
        faq: [
          ['原作と何が違いますか？', '3Dで自由に歩け、エンディング後の物語と伝説のポケモンのイベントを加えました。野生のポケモンとトレーナーのレベルも調整しています。通信機能はなく、バトルフロンティアはバトルファクトリーだけです。'],
          ['日本語版のROMは使えますか？', '使えません。韓国版だけに対応しているため、ゲーム内の文章は韓国語です。'],
          ['スマホでも遊べますか？', '遊べません。ノートパソコン以上のパソコンが必要です。'],
        ],
      },
    },
  }),
  intro({
    id: 'radiant-platinum',
    fan: true,
    alternateNames: ['Radiant Platinum', '레디언트 플래티넘', 'ラディアントプラチナ'],
    schema: { genre: ['Role-playing game'], playMode: ['SinglePlayer'], players: [1, 1], mobile: false },
    shots: [2, 4, 5, 3, 6],
    copy: {
      ko: {
        name: 'Radiant Platinum',
        title: 'Radiant Platinum: 플래티넘을 3D로 다시 만든 비공식 팬게임',
        description: '포켓몬스터 플래티넘을 브라우저에서 도는 3D 게임으로 다시 만든 무료 비공식 팬게임입니다. 떡잎마을에서 명예의 전당까지 할 수 있고, 본인이 가진 원작 게임 파일이 필요합니다.',
        lead: 'Radiant Platinum은 포켓몬스터 플래티넘을 브라우저에서 도는 3D 게임으로 다시 만든 비공식 팬게임입니다.',
        body: [
          '에뮬레이터가 아니라, 가지고 있는 원작 파일에서 지도와 대사와 규칙을 읽어 3D로 새로 세운 게임입니다. 신오지방의 계단과 다리, 물 높이까지 원작의 값을 따르고, 1인칭과 3인칭을 바꿔 가며 걸을 수 있습니다.',
          '떡잎마을에서 출발해 체육관과 깨어진 세계, 사천왕과 챔피언을 지나 명예의 전당까지 이어집니다. 두 화면으로 나뉘어 있던 가방과 포켓치와 메뉴는 한 화면에 모았습니다.',
        ],
        how: [
          '설치 화면에서 본인이 가진 플래티넘 롬(한국어판, 영어판, 일본어판)과 브릴리언트 다이아몬드 게임 데이터 폴더를 고릅니다.',
          '브라우저가 그 자리에서 변환해 저장합니다. 처음 한 번 10~15분쯤 걸리고 1.7GB쯤 씁니다.',
          '키보드로 움직입니다. 다음부터는 변환 없이 바로 열립니다.',
        ],
        genre: '3D 리메이크 RPG',
        devices: 'PC 전용. 크롬이나 엣지',
        players: '혼자',
        account: '필요 없음',
        needs: '본인이 가진 플래티넘 롬과 브릴리언트 다이아몬드 게임 데이터',
        captions: ['나무 집이 있는 마을', '분수가 있는 도시', '풀밭에서 벌이는 배틀', '챔피언 난천과의 대결', '깨어진 세계'],
        faq: [
          ['원작과 다른 점이 있나요?', '이야기와 배틀은 원작을 따릅니다. 통신, 콘테스트, 지하통로는 없고 배틀프런티어는 배틀팩토리만 있습니다. 전당등록 뒤에는 예전 배포 이벤트를 게임 안에서 받을 수 있습니다.'],
          ['휴대폰에서도 되나요?', '안 됩니다. 노트북 이상의 PC에서 해 주세요.'],
        ],
      },
      en: {
        name: 'Radiant Platinum',
        title: 'Radiant Platinum: Unofficial 3D Fan Remake of Pokémon Platinum',
        description: 'A free, unofficial 3D fan remake of Pokémon Platinum that runs in the browser, playable from Twinleaf Town to the Hall of Fame. You need your own copies of the original game files.',
        lead: 'Radiant Platinum is an unofficial fan game that rebuilds Pokémon Platinum as a 3D game running in the browser.',
        body: [
          'It is not an emulator. The game reads the maps, dialogue and rules from the files you own and builds a new 3D Sinnoh from them. Stairs, bridges and water levels follow the original data, and you can walk around in first or third person.',
          'It runs from Twinleaf Town through the Gyms, the Distortion World, the Elite Four and the Champion to the Hall of Fame. The Bag, Pokétch and menus that were split over two screens now share one.',
        ],
        how: [
          'On the installation screen, choose your own Platinum ROM (English, Korean or Japanese) and your Pokémon Brilliant Diamond game data folder.',
          'The browser converts the files on your computer. This happens once, takes about 10 to 15 minutes and uses about 1.7 GB.',
          'Move with the keyboard. After the first time the game opens without converting again.',
        ],
        genre: '3D remake RPG',
        devices: 'Computer only, with Chrome or Edge',
        players: 'Solo',
        account: 'Not needed',
        needs: 'Your own Platinum ROM and Brilliant Diamond game data',
        captions: ['A town of wooden houses', 'A city with a fountain', 'A battle in the grass', 'Facing Champion Cynthia', 'The Distortion World'],
        faq: [
          ['How is it different from the original?', 'The story and battles follow the original. Link features, contests and the Underground are not included, and the Battle Factory is the only Battle Frontier facility. After the Hall of Fame you can receive the old distribution events inside the game.'],
          ['Does it work on phones?', 'No. It needs a laptop or desktop computer.'],
        ],
      },
      ja: {
        name: 'Radiant Platinum',
        title: 'Radiant Platinum：プラチナを3Dで作り直した非公式ファンゲーム',
        description: 'ポケットモンスター プラチナをブラウザで動く3Dゲームとして作り直した無料の非公式ファンゲームです。フタバタウンから殿堂入りまで遊べます。ご自身でお持ちの原作ゲームデータが必要です。',
        lead: 'Radiant Platinumは、ポケットモンスター プラチナをブラウザで動く3Dゲームとして作り直した非公式ファンゲームです。',
        body: [
          'エミュレーターではありません。お持ちの原作データからマップ、セリフ、ルールを読み取り、3Dのシンオウ地方を新しく組み立てます。階段や橋、水面の高さは原作のデータのとおりで、一人称と三人称を切り替えて歩けます。',
          'フタバタウンから始まり、ジム、やぶれたせかい、四天王とチャンピオンを経て殿堂入りまで続きます。2画面に分かれていたバッグ、ポケッチ、メニューは1画面にまとめました。',
        ],
        how: [
          'インストール画面で、お持ちのプラチナのROM（日本語版、英語版、韓国語版）と、ブリリアントダイヤモンドのゲームデータのフォルダーを選びます。',
          'ブラウザがその場で変換して保存します。最初の一度だけ10〜15分ほどかかり、約1.7GBを使います。',
          'キーボードで動きます。2回目からは変換なしですぐに開きます。',
        ],
        genre: '3DリメイクRPG',
        devices: 'パソコン専用。ChromeまたはEdge',
        players: 'ひとり',
        account: '不要',
        needs: 'ご自身でお持ちのプラチナのROMと、ブリリアントダイヤモンドのゲームデータ',
        captions: ['木の家が並ぶ町', '噴水のある街', '草むらでのバトル', 'チャンピオンのシロナとの対決', 'やぶれたせかい'],
        faq: [
          ['原作と違うところはありますか？', '物語とバトルは原作のとおりです。通信、コンテスト、ちかつうろはなく、バトルフロンティアはバトルファクトリーだけです。殿堂入りの後は、昔の配布イベントをゲームの中で受け取れます。'],
          ['スマホでも遊べますか？', '遊べません。ノートパソコン以上のパソコンが必要です。'],
        ],
      },
    },
  }),
  intro({
    id: 'pokemon-aegis',
    fan: true,
    alternateNames: ['Aegis', 'Pokemon Aegis', 'Pokémon Aegis', '포켓몬 아이기스', 'ポケモンイージス'],
    schema: { genre: ['Tower defense', 'Strategy', 'Auto battler'], playMode: ['SinglePlayer', 'MultiPlayer'], players: [1, 8], mobile: true },
    shots: [1, 2, 5, 6, 3, 4],
    copy: {
      ko: {
        name: 'Pokemon Aegis',
        title: 'Aegis: 포켓몬 1025마리가 나오는 타워 디펜스 (비공식 팬게임)',
        description: '포켓몬 1025마리를 길목에 세워 몰려오는 적을 막는 무료 타워 디펜스입니다. 스토리와 싱글, 오토배틀을 섞은 최대 8명 대전이 있고 설치 없이 브라우저에서 됩니다. 비공식 팬게임입니다.',
        lead: 'Pokemon Aegis는 포켓몬을 길목에 세워 몰려오는 적을 막는 타워 디펜스 게임입니다.',
        body: [
          '1세대부터 9세대까지 1025마리가 모두 나옵니다. 싸우는 동안 포켓몬이 레벨을 올려 진화하고, 메가진화와 거다이맥스도 합니다. 타입과 세대를 맞추면 시너지가 붙어 어떤 포켓몬을 어디에 놓을지가 중요합니다.',
          '싱글 플레이에서는 맵 여덟 개 가운데 하나를 골라 50웨이브를 막습니다. 스토리 모드는 사람이 사라진 성도지방을 따라가는 여덟 장입니다. 대전에서는 타워 디펜스와 오토배틀을 번갈아 하며 최대 8명이 겨루고, 상대를 AI로 채울 수도 있습니다.',
        ],
        how: [
          '맵을 고르고 처음 놓을 포켓몬을 정합니다.',
          '적이 지나는 길 옆 빈칸에 포켓몬을 놓습니다. 나무와 바위와 물이 있는 칸에는 놓을 수 없습니다.',
          '웨이브를 막아 번 돈으로 새 포켓몬을 들이고, 진화시키고, 도구를 들려 줍니다.',
        ],
        genre: '타워 디펜스',
        devices: 'PC와 휴대폰 브라우저. 휴대폰은 가로 화면',
        players: '혼자, 대전 2~8명',
        account: '싱글, 스토리, AI 대전은 필요 없음. 유저 대전과 랭킹은 구글 또는 게스트 로그인',
        captions: ['풀밭 맵에서 길을 막는 포켓몬들', '사막 맵', '8인 대전', '거다이맥스한 팬텀', '맵 고르기', '새 포켓몬 고르기'],
        faq: [
          ['로그인하지 않고 할 수 있나요?', '로그인 화면에서 「오프라인으로 플레이」를 누르면 싱글, 스토리, AI 대전을 바로 할 수 있습니다.'],
          ['하던 판을 이어서 할 수 있나요?', '싱글과 스토리는 웨이브가 끝날 때마다 쓰는 기기에 저장되어 다음에 이어서 할 수 있습니다.'],
        ],
      },
      en: {
        name: 'Pokemon Aegis',
        title: 'Aegis: Pokémon Tower Defense in the Browser (Fan Game)',
        description: 'A free, unofficial Pokémon tower defense game with all 1025 species. Play the story, 50-wave solo maps, or matches for up to 8 players that mix in an auto battler. Runs in the browser, no download.',
        lead: 'Pokemon Aegis is a tower defense game where you place Pokémon along a path to stop waves of enemies.',
        body: [
          'All 1025 species from Generations 1 to 9 are in the game. Your Pokémon level up and evolve during a run, and some can Mega Evolve or Gigantamax. Matching types and generations gives your team synergy bonuses, so it matters which Pokémon you place and where.',
          'In single player you pick one of eight maps and hold out for 50 waves. Story mode has eight chapters set in a Johto where the people have vanished. In versus matches, up to 8 players switch between tower defense and auto battles, and AI opponents can fill the seats.',
        ],
        how: [
          'Pick a map and choose the Pokémon you start with.',
          'Place Pokémon on open tiles beside the path. Tiles with trees, rocks or water are blocked.',
          'Spend the money you earn from each wave on new Pokémon, evolutions and held items.',
        ],
        genre: 'Tower defense',
        devices: 'Computer and phone browsers. Phones in landscape',
        players: 'Solo, or 2 to 8 in versus',
        account: 'Not needed for single player, story or AI matches. Player matches and rankings need a Google or guest sign-in',
        captions: ['Pokémon holding the path on a grass map', 'A desert map', 'An eight-player match', 'Gigantamax Gengar', 'Choosing a map', 'Choosing a new Pokémon'],
        faq: [
          ['Can I play without an account?', 'Yes. Press Play Offline on the login screen for single player, story and matches against AI.'],
          ['Can I continue a run later?', 'Single player and story runs are saved on your device after every wave, so you can pick them up again.'],
        ],
      },
      ja: {
        name: 'Pokemon Aegis',
        title: 'Aegis：ポケモンのタワーディフェンス（非公式ファンゲーム）',
        description: '1025匹のポケモンを道沿いに置いて敵の群れを止める、無料のタワーディフェンスです。ストーリー、ひとり用、オートバトルを組み合わせた最大8人の対戦があります。ブラウザで動く非公式ファンゲームです。',
        lead: 'Pokemon Aegisは、ポケモンを道沿いに置いて敵の群れを止めるタワーディフェンスゲームです。',
        body: [
          '第1世代から第9世代までの1025匹がすべて登場します。戦いの中でポケモンはレベルを上げて進化し、メガシンカやキョダイマックスもします。タイプや世代をそろえるとシナジーが付くので、どのポケモンをどこに置くかが大切です。',
          'ひとり用では8つのマップから選び、50ウェーブを守り切ります。ストーリーモードは、人が消えたジョウト地方をたどる全8章です。対戦では最大8人がタワーディフェンスとオートバトルを交互に行い、相手をAIにすることもできます。',
        ],
        how: [
          'マップを選び、最初に置くポケモンを決めます。',
          '敵が通る道の横の空いたマスにポケモンを置きます。木や岩、水のあるマスには置けません。',
          'ウェーブを守って得たお金で、新しいポケモンを迎え、進化させ、道具を持たせます。',
        ],
        genre: 'タワーディフェンス',
        devices: 'パソコンとスマホのブラウザ。スマホは横向き',
        players: 'ひとり、対戦は2〜8人',
        account: 'ひとり用、ストーリー、AI対戦は不要。プレイヤー同士の対戦とランキングはGoogleまたはゲストのログインが必要',
        captions: ['草原のマップで道を守るポケモン', '砂漠のマップ', '8人対戦', 'キョダイマックスしたゲンガー', 'マップ選び', '新しいポケモン選び'],
        faq: [
          ['ログインせずに遊べますか？', 'ログイン画面でオフラインプレイを選ぶと、ひとり用、ストーリー、AI対戦をすぐに遊べます。'],
          ['途中から続けられますか？', 'ひとり用とストーリーは、ウェーブが終わるたびにお使いの端末に保存され、後で続きから遊べます。'],
        ],
      },
    },
  }),
  intro({
    id: 'pokerhythm',
    fan: true,
    alternateNames: ['PokeRhythm', 'Pokerhythm', '포케리듬', 'ポケリズム'],
    schema: { genre: ['Rhythm game', 'Music'], playMode: ['SinglePlayer'], players: [1, 1], mobile: true },
    shots: [1, 4, 5, 3],
    copy: {
      ko: {
        name: 'PokeRhythm',
        title: 'PokeRhythm: 포켓몬 BGM 966곡 리듬 게임 (비공식 팬게임)',
        description: '포켓몬 게임에 나온 음악 966곡을 치는 무료 리듬 게임입니다. 4키, 6키와 한 버튼 모드가 있고 난이도는 네 단계입니다. PC와 휴대폰 브라우저에서 바로 되는 비공식 팬게임입니다.',
        lead: 'PokeRhythm은 포켓몬 게임에 나온 음악을 치는 웹 리듬 게임입니다.',
        body: [
          '1세대부터 7세대까지 마을과 도로, 체육관, 배틀에서 듣던 음악 966곡이 들어 있습니다. 원곡의 멜로디가 그대로 악보가 되어, 노트를 치면 곡을 연주하는 느낌이 납니다.',
          '치는 방식은 4키, 6키, 한 버튼으로 길을 따라가는 「얼불춤」 세 가지입니다. 곡마다 쉬움, 보통, 어려움, 극한이 있고 레벨은 1부터 20까지입니다. 곡마다 순위표도 있습니다.',
        ],
        how: [
          '치는 방식을 고르고 곡 목록에서 곡과 난이도를 고릅니다. 처음이면 맨 앞의 추천 곡부터 해 보면 됩니다.',
          '4키는 D F J K, 6키는 S D F J K L로 칩니다. 키와 노트 속도는 설정에서 바꿀 수 있습니다.',
          '휴대폰에서는 손가락으로 칩니다. 박자가 어긋나면 설정에서 소리와 화면의 지연을 맞춥니다.',
        ],
        genre: '리듬 게임',
        devices: 'PC와 휴대폰 브라우저',
        players: '혼자. 순위표 있음',
        account: '필요 없음. 순위표에 올릴 닉네임만 정함',
        captions: ['4키로 치는 화면', '한 버튼으로 길을 따라가는 모드', '곡 목록', '난이도 고르기'],
        faq: [
          ['어떤 게임의 음악이 있나요?', '에메랄드, 플래티넘, 하트골드, 블랙 2, X, 울트라썬에 들어 있는 곡입니다. 관동과 성도의 음악은 하트골드 등에 실린 곡으로 들어 있습니다.'],
          ['박자가 안 맞아요.', '설정의 보정에서 소리와 화면의 지연을 따로 맞출 수 있습니다. 블루투스 이어폰은 소리가 늦을 수 있습니다.'],
        ],
      },
      en: {
        name: 'PokeRhythm',
        title: 'PokeRhythm: Pokémon Music Rhythm Game Online (Fan Game)',
        description: 'A free, unofficial rhythm game with 966 pieces of Pokémon music. Play with 4 keys, 6 keys or a single button, at four difficulty levels, in a computer or phone browser. No download.',
        lead: 'PokeRhythm is an online rhythm game where you play along to music from the Pokémon games.',
        body: [
          'It has 966 pieces of music from Generations 1 to 7: towns, routes, Gyms and battles. The notes follow the melody of each piece, so hitting them feels like playing the tune yourself.',
          'There are three ways to play: 4 keys, 6 keys, and a one-button mode where you follow a winding path in time with the music. Every piece has Easy, Normal, Hard and Extreme charts, rated from level 1 to 20, and its own leaderboards.',
        ],
        how: [
          'Choose a mode, then a piece and a difficulty. The recommended pieces at the top of the list are a good place to start.',
          'Use D F J K for 4 keys and S D F J K L for 6 keys. You can change the keys and the note speed in the settings.',
          'On a phone, tap with your fingers. If the timing feels off, adjust the audio and screen delay in the settings.',
        ],
        genre: 'Rhythm game',
        devices: 'Computer and phone browsers',
        players: 'Solo, with leaderboards',
        account: 'Not needed. You only choose a nickname for the leaderboards',
        captions: ['Playing with 4 keys', 'Following the path in one-button mode', 'The song list', 'Choosing a difficulty'],
        faq: [
          ['Which games is the music from?', 'Emerald, Platinum, HeartGold, Black 2, X and Ultra Sun. Kanto and Johto music comes from the versions in games such as HeartGold.'],
          ['The timing feels off. What can I do?', 'The calibration in the settings lets you adjust audio and screen delay separately. Bluetooth earphones can add a delay.'],
        ],
      },
      ja: {
        name: 'PokeRhythm',
        title: 'PokeRhythm：ポケモンの音楽で遊ぶリズムゲーム（非公式ファンゲーム）',
        description: 'ポケモンのゲームに流れる音楽966曲で遊ぶ無料のリズムゲームです。4キー、6キー、1ボタンのモードがあり、難易度は4段階です。パソコンとスマホのブラウザで動く非公式ファンゲームです。',
        lead: 'PokeRhythmは、ポケモンのゲームに流れる音楽に合わせて遊ぶブラウザのリズムゲームです。',
        body: [
          '第1世代から第7世代までの、町や道路、ジム、バトルの音楽が966曲入っています。曲のメロディーがそのまま譜面になっているので、自分で演奏しているような感覚で遊べます。',
          '遊び方は、4キー、6キー、1つのボタンで道をたどるモードの3種類です。どの曲にもやさしい順に4段階の譜面があり、レベルは1から20までです。曲ごとのランキングもあります。',
        ],
        how: [
          '遊び方を選び、曲と難易度を選びます。初めてなら、一覧の先頭にあるおすすめの曲から始めてください。',
          '4キーはD F J K、6キーはS D F J K Lです。キーとノーツの速さは設定で変えられます。',
          'スマホでは指でたたきます。タイミングが合わないときは、設定で音と画面の遅れを調整します。',
        ],
        genre: 'リズムゲーム',
        devices: 'パソコンとスマホのブラウザ',
        players: 'ひとり。ランキングあり',
        account: '不要。ランキング用のニックネームだけ決めます',
        captions: ['4キーで遊ぶ画面', '1ボタンで道をたどるモード', '曲の一覧', '難易度選び'],
        faq: [
          ['どのゲームの音楽がありますか？', 'エメラルド、プラチナ、ハートゴールド、ブラック2、X、ウルトラサンの曲です。カントーとジョウトの音楽は、ハートゴールドなどに収録された曲です。'],
          ['タイミングが合いません。', '設定で音と画面の遅れを別々に調整できます。Bluetoothイヤホンは音が遅れることがあります。'],
        ],
      },
    },
  }),
  intro({
    id: 'pokuiz',
    fan: true,
    alternateNames: ['Pokuiz', '포퀴즈', 'ポクイズ'],
    schema: { genre: ['Quiz', 'Trivia', 'Party game'], playMode: ['SinglePlayer', 'MultiPlayer'], players: [1, 10], mobile: true },
    shots: [1, 3, 2, 4, 5],
    copy: {
      ko: {
        name: 'Pokuiz',
        title: 'Pokuiz: 친구와 함께 하는 포켓몬 퀴즈 (비공식 팬게임)',
        description: '실루엣, 울음소리, 도감 설명으로 포켓몬을 맞히는 무료 퀴즈 사이트입니다. 혼자 풀거나 링크로 친구를 불러 최대 10명이 파티 게임을 합니다. 로그인 없이 되는 비공식 팬게임입니다.',
        lead: 'Pokuiz는 혼자 풀거나 친구와 함께 하는 포켓몬 퀴즈와 파티 게임 사이트입니다.',
        body: [
          '혼자서는 실루엣, 울음소리, 도감 설명, 타입, 종족값, 초성 같은 퀴즈 15종을 풉니다. 문항 수와 제한 시간, 세대를 고를 수 있습니다. 배틀 지식을 묻는 모의고사는 150문항 가운데서 나오고 1등급부터 9등급까지 성적이 매겨집니다.',
          '친구와는 방 하나에 최대 10명까지 모여 속도전, 캐치마인드, 라이어 게임, 포켓몬 끝말잇기, 텔레파시를 합니다. 방 주소를 보내면 바로 들어올 수 있습니다.',
        ],
        how: [
          '혼자 하려면 「싱글 플레이」에서 퀴즈를 고릅니다.',
          '같이 하려면 「멀티 플레이」에서 방을 만들고 링크를 친구에게 보냅니다.',
          '닉네임만 정하면 바로 시작합니다.',
        ],
        genre: '퀴즈, 파티 게임',
        devices: 'PC와 휴대폰 브라우저',
        players: '혼자, 온라인 2~10명 (라이어 게임은 3명부터)',
        account: '필요 없음. 랭킹에 기록을 올릴 때만 구글 로그인',
        captions: ['첫 화면', '실루엣 퀴즈의 정답 화면', '같이 하는 게임 다섯 가지', '캐치마인드', '라이어 게임'],
        faq: [
          ['친구를 어떻게 부르나요?', '방을 만들면 링크가 생깁니다. 그 링크를 보내면 친구는 설치나 가입 없이 닉네임만 정하고 들어옵니다.'],
          ['몇 세대까지 나오나요?', '1세대부터 9세대까지 1025마리가 나옵니다. 퀴즈마다 세대를 골라서 풀 수 있습니다.'],
        ],
      },
      en: {
        name: 'Pokuiz',
        title: 'Pokuiz: Online Pokémon Quiz with Friends (Fan Game)',
        description: "A free, unofficial Pokémon quiz site. Guess the Pokémon from its silhouette, cry or Pokédex entry on your own, or send a link and play party games with up to 10 friends. No download, no sign-up.",
        lead: 'Pokuiz is a Pokémon quiz and party game site you can play alone or online with friends.',
        body: [
          "On your own there are 13 kinds of quiz, including Who's That Pokémon-style silhouettes, cries, Pokédex entries, types and base stats. You choose the number of questions, the time limit and the generations. There is also a mock exam on battle knowledge, drawn from 150 questions and graded from 1 to 9.",
          'With friends, up to 10 people share a room and play Speed Quiz, Draw & Guess, Liar Game, Word Chain or Telepathy in real time. Anyone with the room link can join.',
        ],
        how: [
          'To play alone, open Single Player and pick a quiz.',
          'To play together, open Multiplayer, create a room and send the link to your friends.',
          'Choose a nickname and you are in.',
        ],
        genre: 'Quiz and party games',
        devices: 'Computer and phone browsers',
        players: 'Solo, or 2 to 10 online (Liar Game needs 3)',
        account: 'Not needed. Google sign-in is only for posting scores to the rankings',
        captions: ['The home screen', 'A solved silhouette quiz', 'The five party games', 'Draw & Guess', 'Liar Game'],
        faq: [
          ['How do I invite friends?', 'Creating a room gives you a link. Send it, and your friends join by choosing a nickname. They do not need to install anything or sign up.'],
          ['Which generations are included?', 'All 1025 Pokémon from Generations 1 to 9. You can limit a quiz to the generations you know.'],
        ],
      },
      ja: {
        name: 'Pokuiz',
        title: 'Pokuiz：友達と遊べるポケモンクイズ（非公式ファンゲーム）',
        description: 'シルエット、鳴き声、図鑑の説明からポケモンを当てる無料のクイズサイトです。ひとりでも、リンクを送って最大10人でも遊べます。ダウンロードも登録も不要の非公式ファンゲームです。',
        lead: 'Pokuizは、ひとりでも友達とオンラインでも遊べるポケモンのクイズとパーティーゲームのサイトです。',
        body: [
          'ひとり用には、シルエット、鳴き声、図鑑説明、タイプ、種族値などのクイズが13種目あります。問題数、制限時間、世代を選べます。バトルの知識を問う模試は全150問の中から出題され、1級から9級まで判定します。',
          '友達とは1つの部屋に最大10人まで集まり、スピードクイズ、お絵かきクイズ、ライアーゲーム、ポケモンしりとり、以心伝心をリアルタイムで遊びます。部屋のリンクを送ればすぐに参加できます。',
        ],
        how: [
          'ひとりのときは、「1人で遊ぶ」からクイズを選びます。',
          '友達と遊ぶときは、「みんなで遊ぶ」で部屋を作り、リンクを送ります。',
          'ニックネームを決めれば始められます。',
        ],
        genre: 'クイズ、パーティーゲーム',
        devices: 'パソコンとスマホのブラウザ',
        players: 'ひとり、オンラインで2〜10人（ライアーゲームは3人から）',
        account: '不要。ランキングに記録を載せるときだけGoogleログイン',
        captions: ['最初の画面', 'シルエットクイズの正解画面', 'みんなで遊ぶ5つのゲーム', 'お絵かきクイズ', 'ライアーゲーム'],
        faq: [
          ['友達はどうやって呼びますか？', '部屋を作るとリンクができます。送られた人は、インストールも登録もせず、ニックネームを決めるだけで入れます。'],
          ['どの世代まで出ますか？', '第1世代から第9世代までの1025匹です。クイズごとに世代を選べます。'],
        ],
      },
    },
  }),
  intro({
    id: 'pangea',
    fan: true,
    alternateNames: ['Pangea', 'Pokémon Pangea', '포켓몬 판게아', 'ポケモンパンゲア'],
    schema: { genre: ['Role-playing game'], playMode: ['SinglePlayer'], players: [1, 1], mobile: false },
    shots: [1, 2, 3, 4, 5, 6],
    copy: {
      ko: {
        name: 'Pangea',
        title: 'Pangea: 포켓몬 네 지방을 하나로 이은 3D 비공식 팬게임',
        description: '호연, 성도, 관동, 신오를 하나의 세계로 이은 무료 3D 포켓몬 팬게임입니다. 새로 쓴 이야기로 배지 32개를 모읍니다. 본인이 가진 원작 게임 파일이 필요합니다.',
        lead: 'Pangea는 호연, 성도, 관동, 신오를 하나의 세계로 이어 붙인 3D 포켓몬 팬게임입니다.',
        body: [
          '네 지방이 일본 지도처럼 하나로 이어져 있고, 호연에서 출발해 성도와 관동을 지나 신오까지 걸어서 갑니다. 이야기는 새로 썼습니다. 25년 전 배에서 사라진 소녀와, 갈라진 네 지방을 다시 붙이려는 남자를 따라갑니다.',
          '체육관 배지는 모두 32개이고 레벨은 200까지 오릅니다. 새 지방에 들어갈 때마다 새 파트너를 한 마리 받고, 통신교환이 필요하던 포켓몬도 혼자 진화시킬 수 있습니다. 엔딩과 그 뒤의 이야기까지 할 수 있습니다.',
        ],
        how: [
          '설치 화면에서 본인이 가진 원작 게임 파일을 고릅니다. 필요한 파일은 그 화면에 적혀 있습니다.',
          '브라우저가 그 자리에서 변환해 저장합니다. 빠르면 5분, 느린 PC에서는 30분 넘게 걸리고 저장 공간은 3GB쯤 비어 있어야 합니다.',
          '키보드로 걷고 말을 걸고 싸웁니다.',
        ],
        genre: '3D RPG',
        devices: '키보드가 있는 PC 전용. 크롬이나 엣지',
        players: '혼자',
        account: '필요 없음',
        needs: '본인이 가진 한국판 하트골드와 플래티넘, 일본판 에메랄드 롬, 브릴리언트 다이아몬드·샤이닝 펄 게임 데이터',
        captions: ['라티오스를 타고 나는 항구', '체육관 배틀', '성도의 인주시티', '하나로 이어진 네 지방의 지도', '폭풍을 만난 배', '그란돈과 가이오가'],
        faq: [
          ['끝까지 할 수 있나요?', '네. 엔딩과 그 뒤의 이야기까지 들어 있습니다. 고치거나 더한 내용은 업데이트로 나옵니다.'],
          ['휴대폰에서도 되나요?', '안 됩니다. 키보드가 있는 PC에서만 됩니다.'],
        ],
      },
      en: {
        name: 'Pangea',
        title: 'Pangea: Unofficial 3D Fan Game Joining Four Pokémon Regions',
        description: 'A free, unofficial 3D Pokémon fan game that joins Hoenn, Johto, Kanto and Sinnoh into one world with a new story and 32 Gym Badges. You need your own original game files.',
        lead: 'Pangea is a 3D Pokémon fan game that joins Hoenn, Johto, Kanto and Sinnoh into a single world.',
        body: [
          'The four regions are laid out as one connected map, much like Japan itself. You start in Hoenn and travel on foot through Johto and Kanto to Sinnoh. The story is new: it follows a girl who vanished from a ship 25 years ago and a man who wants to pull the divided regions back together.',
          'There are 32 Gym Badges and the level cap is 200. You receive a new partner in every region, and Pokémon that used to need trading can evolve on their own. You can play through to the ending and the story after it.',
        ],
        how: [
          'On the installation screen, choose the original game files you own. The screen lists which ones it needs.',
          'The browser converts them on your computer. This takes about 5 minutes on a fast machine and over 30 on a slow one, and needs about 3 GB of free space.',
          'Walk, talk and battle with the keyboard.',
        ],
        genre: '3D RPG',
        devices: 'Computer with a keyboard only, with Chrome or Edge',
        players: 'Solo',
        account: 'Not needed',
        needs: 'Your own Korean HeartGold and Platinum ROMs, a Japanese Emerald ROM, and Brilliant Diamond or Shining Pearl game data',
        captions: ['Flying over a harbor on Latios', 'Gym battle', 'Ecruteak City in Johto', 'The four regions on one map', 'A ship caught in a storm', 'Groudon and Kyogre'],
        faq: [
          ['Can I play it to the end?', 'Yes. It includes the ending and the story after it. Fixes and additions come as updates.'],
          ['Does it work on phones?', 'No. It needs a computer with a keyboard.'],
        ],
      },
      ja: {
        name: 'Pangea',
        title: 'Pangea：ポケモンの4つの地方をつないだ3D非公式ファンゲーム',
        description: 'ホウエン、ジョウト、カントー、シンオウを1つの世界につないだ無料の3Dポケモンファンゲームです。新しい物語で32個のバッジを集めます。ご自身でお持ちの原作ゲームデータが必要です。',
        lead: 'Pangeaは、ホウエン、ジョウト、カントー、シンオウを1つの世界につないだ3Dのポケモンファンゲームです。',
        body: [
          '4つの地方が日本地図のようにひと続きになっていて、ホウエンから出発し、ジョウトとカントーを通ってシンオウまで歩いて旅をします。物語は新しく書きました。25年前に船から消えた少女と、分かれた4つの地方を再びつなごうとする男を追います。',
          'ジムバッジは全部で32個、レベルの上限は200です。新しい地方に着くたびに新しいパートナーをもらい、通信交換が必要だったポケモンもひとりで進化させられます。エンディングとその後の物語まで遊べます。',
        ],
        how: [
          'インストール画面で、お持ちの原作ゲームデータを選びます。必要なものはその画面に書かれています。',
          'ブラウザがその場で変換して保存します。早ければ5分、遅いパソコンでは30分以上かかり、約3GBの空き容量が必要です。',
          'キーボードで歩き、話しかけ、戦います。',
        ],
        genre: '3D RPG',
        devices: 'キーボードのあるパソコン専用。ChromeまたはEdge',
        players: 'ひとり',
        account: '不要',
        needs: 'ご自身でお持ちの韓国版ハートゴールドとプラチナ、日本版エメラルドのROM、ブリリアントダイヤモンド・シャイニングパールのゲームデータ',
        captions: ['ラティオスに乗って飛ぶ港', 'ジムバトル', 'ジョウト地方のエンジュシティ', 'ひと続きになった4つの地方の地図', '嵐にあった船', 'グラードンとカイオーガ'],
        faq: [
          ['最後まで遊べますか？', 'はい。エンディングとその後の物語まで入っています。修正や追加はアップデートで届きます。'],
          ['スマホでも遊べますか？', '遊べません。キーボードのあるパソコンが必要です。'],
        ],
      },
    },
  }),
  intro({
    id: 'bgm-tycoon',
    fan: false,
    alternateNames: ['야구 GM 타이쿤', 'Baseball GM Tycoon', 'BGM Tycoon', '野球GMタイクーン'],
    schema: { genre: ['Sports management', 'Simulation', 'Baseball'], playMode: ['SinglePlayer'], players: [1, 1], mobile: true },
    shots: [1, 2, 3, 4, 5, 6],
    copy: {
      ko: {
        name: '야구 GM 타이쿤',
        title: '야구 GM 타이쿤: 단장과 감독을 함께 맡는 무료 야구 경영 게임',
        description: '가상의 열 구단 리그에서 단장과 감독을 함께 맡는 무료 야구 경영 시뮬레이션입니다. FA와 드래프트로 팀을 짜고 승부처의 작전을 직접 정합니다. 설치와 로그인 없이 PC와 휴대폰 브라우저에서 됩니다.',
        lead: '야구 GM 타이쿤은 한 구단의 단장과 감독을 함께 맡는 야구 경영 시뮬레이션 게임입니다.',
        body: [
          '겨울에는 단장으로 FA 계약, 트레이드, 신인 드래프트를 하고 데이터팀이나 2군 같은 시설에 투자합니다. 시즌이 시작되면 감독으로 타순과 수비 위치를 짜고, 도루와 대타와 투수 교체를 승부처에서 직접 정합니다.',
          '열 구단이 팀당 144경기와 가을야구를 치릅니다. 경기는 도트로 그린 구장에서 타석마다 중계되고, 시즌이 끝나면 그해 투자한 돈이 어떤 결과를 냈는지 결산에서 볼 수 있습니다. 구단과 선수는 모두 가상입니다.',
        ],
        how: [
          '맡을 구단을 고르면 바로 시작합니다.',
          '겨울 업무가 많으면 첫 경기까지를 코치에게 맡기고 넘어갈 수 있습니다.',
          '경기는 직접 지휘하거나 코치에게 맡기고 빠르게 넘길 수 있습니다.',
        ],
        genre: '야구 경영 시뮬레이션',
        devices: 'PC와 휴대폰 브라우저. 토스 미니앱과 원스토어 앱도 있음',
        players: '혼자',
        account: '필요 없음',
        captions: ['구단 홈 화면', '승부처에서 도루를 정하는 순간', '끝내기 홈런', '선발 명단 짜기', 'FA 시장', '시즌 결산'],
        faq: [
          ['실제 구단과 선수가 나오나요?', '아니요. 구단과 선수는 모두 지어낸 것입니다.'],
          ['기록은 어디에 저장되나요?', '쓰는 기기의 브라우저에 저장됩니다. 브라우저 데이터를 지우면 함께 사라지니 설정에서 파일로 내보내 두세요. 웹과 앱의 저장은 따로입니다.'],
        ],
      },
      en: {
        name: 'Baseball GM Tycoon',
        title: 'Baseball GM Tycoon: Free Browser Baseball GM Simulator',
        description: 'A free single-player baseball management sim in the browser. Run a fictional club as both general manager and field manager: sign free agents, draft, build facilities and call the plays. No download, no sign-up.',
        lead: 'Baseball GM Tycoon is a baseball management simulator where you are both the general manager and the field manager of a club.',
        body: [
          'In the winter you work as the GM: sign free agents, make trades, draft rookies and invest in facilities such as the data team and the farm club. Once the season starts you set the lineup and make the calls that decide games, such as steals, pinch hitters and pitching changes.',
          'Ten fictional clubs play 144 games each, followed by a postseason. Games are shown at bat by at bat on a pixel-art field. When the season ends, a review shows what your spending that year achieved.',
        ],
        how: [
          'Pick a club and you can start right away.',
          'If the winter work is too much, let the coach handle everything up to the first game.',
          'Manage games yourself, or leave them to the coach and move on quickly.',
        ],
        genre: 'Baseball management simulation',
        devices: 'Computer and phone browsers',
        players: 'Solo',
        account: 'Not needed',
        captions: ['The club home screen', 'Deciding on a steal', 'A walk-off home run', 'Setting the lineup', 'The free agent market', 'The season review'],
        faq: [
          ['Does it have real teams and players?', 'No. All clubs and players are fictional.'],
          ['Where is my progress saved?', 'In the browser on your device. Clearing browser data removes it, so export a save file from the settings now and then.'],
        ],
      },
      ja: {
        name: '野球GMタイクーン',
        title: '野球GMタイクーン：GMと監督を務める無料の野球経営ゲーム',
        description: '架空の10球団のリーグで、GMと監督を兼ねる無料の野球経営シミュレーションです。FAやドラフトでチームを作り、勝負どころの采配も自分で決めます。インストールも登録も不要、ブラウザで遊べます。',
        lead: '野球GMタイクーンは、1つの球団のGMと監督を兼ねる野球経営シミュレーションゲームです。',
        body: [
          '冬はGMとして、FA選手との契約、トレード、新人ドラフトを行い、データチームや2軍などの施設に投資します。シーズンが始まると監督として打順と守備位置を決め、盗塁、代打、継投を勝負どころで指示します。',
          '10球団がそれぞれ144試合とポストシーズンを戦います。試合はドット絵の球場で1打席ずつ中継され、シーズンが終わると、その年の投資がどんな結果になったかを決算で確かめられます。球団と選手はすべて架空です。',
        ],
        how: [
          '球団を選べば、すぐに始められます。',
          '冬の仕事が多いときは、最初の試合までをコーチに任せられます。',
          '試合は自分で指揮するか、コーチに任せて早く進めるかを選べます。',
        ],
        genre: '野球経営シミュレーション',
        devices: 'パソコンとスマホのブラウザ',
        players: 'ひとり',
        account: '不要',
        captions: ['球団のホーム画面', '盗塁を決める場面', 'サヨナラホームラン', '打順を組む画面', 'FA市場', 'シーズンの決算'],
        faq: [
          ['実在の球団や選手は出ますか？', '出ません。球団も選手もすべて架空です。'],
          ['記録はどこに保存されますか？', 'お使いの端末のブラウザに保存されます。ブラウザのデータを消すと一緒に消えるので、設定からファイルに書き出しておいてください。'],
        ],
      },
    },
  }),
  intro({
    id: 'horse',
    fan: false,
    alternateNames: ['섬에서 말이 온다', 'A Horse Comes from the Island', '島から馬が来る'],
    schema: { genre: ['Adventure', 'Narrative', 'Puzzle'], playMode: ['SinglePlayer'], players: [1, 1], mobile: true },
    shots: [1, 2, 4, 5, 6],
    copy: {
      ko: {
        name: '섬에서 말이 온다',
        title: '섬에서 말이 온다: 낱말로 길을 잇는 무료 2D 스토리 게임',
        description: '말이 모두 사라진 나라에서, 말을 하지 않는 나루에게 말 한 마리가 찾아옵니다. 낱말을 이어 길을 만들며 함께 가는 무료 2D 스토리 게임입니다. 설치와 로그인 없이 브라우저에서 됩니다.',
        lead: '「섬에서 말이 온다」는 낱말을 이어 길을 만들며 말과 함께 여행하는 2D 스토리 게임입니다.',
        body: [
          '사전에서 「말」이라는 짐승의 뜻이 지워지자 나라의 말이 모두 사라졌습니다. 여러 해가 지난 겨울, 말을 하지 않는 열다섯 살 나루의 집 앞에 말 한 마리가 찾아옵니다.',
          '「눈」과 「길」을 이으면 눈길이 놓이고, 「눈」을 뒤집으면 보는 눈이 되어 안 보이던 것이 보입니다. 그렇게 길을 만들며 눈밭과 장터, 강과 바다를 건넙니다. 장마다 하는 일이 달라서 노를 젓기도 하고 편지를 고쳐 쓰기도 합니다.',
        ],
        how: [
          '화살표 키로 걷고 스페이스로 뜁니다. 아래 화살표로 낱말을 펼쳐 고르고, F 키로 뒤집습니다.',
          '휴대폰에서는 가로로 돌리면 화면 단추가 나옵니다.',
          '조작이 어려운 장면은 멈춤 화면의 「조작 맡기기」로 그 장면이 끝날 때까지 맡길 수 있습니다.',
        ],
        genre: '스토리 어드벤처',
        devices: 'PC 권장. 휴대폰은 가로 화면',
        players: '혼자',
        account: '필요 없음',
        length: '네 시간쯤',
        captions: ['나루와 말이 처음 만나는 장면', '낱말로 놓은 눈길', '「눈」을 뒤집어 보는 장터', '강을 건너는 배', '바다를 헤엄치는 말'],
        faq: [
          ['나눠서 해도 되나요?', '됩니다. 장마다 나뉘어 있고 진행은 쓰는 기기의 브라우저에 자동으로 저장됩니다. 브라우저 데이터를 지우면 함께 사라집니다.'],
          ['소리가 꼭 필요한가요?', '소리를 켜고 하는 편이 좋습니다. 말이 무엇을 하려는지는 귀와 고개와 숨소리로 짐작합니다.'],
        ],
      },
      en: {
        name: 'A Horse Comes from the Island',
        title: 'A Horse Comes from the Island: 2D Story Game Built on Words',
        description: 'A free 2D story game in the browser. In a country where every horse has vanished, a horse comes to Naru, who does not speak. You join words to make the road ahead. No download, no sign-up.',
        lead: 'A Horse Comes from the Island (섬에서 말이 온다) is a 2D story game where you travel with a horse by joining words into roads.',
        body: [
          'When the meaning "horse" was erased from the dictionary entry for the Korean word mal, every horse in the country disappeared. Years later, in winter, a horse comes to the house of Naru, a fifteen-year-old who does not speak.',
          'The puzzles are made of Korean words. Join nun (snow) and gil (road) and a snowy road appears. Turn nun over and it becomes its other meaning, eye, which shows you things you could not see before. You cross snowfields, a market, a river and the sea this way, and each chapter gives you something different to do.',
        ],
        how: [
          'Walk with the arrow keys and jump with Space. Press the down arrow to open your words, and F to turn a word over.',
          'On a phone, turn it sideways to get on-screen buttons.',
          'If a scene is hard to control, the pause menu can take over the controls until that scene ends.',
        ],
        genre: 'Story adventure',
        devices: 'Computer recommended. Phones work in landscape',
        players: 'Solo',
        account: 'Not needed',
        length: 'About four hours',
        captions: ['Naru meets the horse', 'A snowy road made of words', 'The market seen through the other meaning of a word', 'A boat across the river', 'The horse swimming in the sea'],
        faq: [
          ['Can I play it without knowing Korean?', 'It would be difficult. The story and the puzzles both depend on reading Korean words.'],
          ['Can I play in several sittings?', 'Yes. It is divided into chapters and saves automatically in the browser on your device. Clearing browser data removes the save.'],
        ],
      },
      ja: {
        name: '島から馬が来る',
        title: '島から馬が来る：言葉をつないで進む無料の2Dストーリーゲーム',
        description: '馬がすべて消えた国で、口をきかないナルのもとに一頭の馬がやって来ます。言葉をつないで道を作りながら旅をする無料の2Dストーリーゲームです。インストールも登録も不要、ブラウザで遊べます。',
        lead: '「島から馬が来る」（原題：섬에서 말이 온다）は、言葉をつないで道を作り、馬と旅をする2Dストーリーゲームです。',
        body: [
          '韓国語の「マル」という言葉から「馬」の意味が辞書で消されると、国中の馬がいなくなりました。何年もたった冬、口をきかない15歳のナルの家の前に、一頭の馬がやって来ます。',
          'パズルは韓国語の言葉でできています。「ヌン（雪）」と「キル（道）」をつなぐと雪道が現れ、「ヌン」を裏返すともう1つの意味の「目」になり、見えなかったものが見えてきます。こうして雪原や市場、川と海を越えていきます。章ごとにすることが変わります。',
        ],
        how: [
          '矢印キーで歩き、スペースキーで跳びます。下矢印で言葉を開き、Fキーで裏返します。',
          'スマホでは、横向きにすると画面にボタンが出ます。',
          '操作が難しい場面は、一時停止の画面から、その場面が終わるまで操作を任せられます。',
        ],
        genre: 'ストーリーアドベンチャー',
        devices: 'パソコン推奨。スマホは横向き',
        players: 'ひとり',
        account: '不要',
        length: '約4時間',
        captions: ['ナルと馬の出会い', '言葉で作った雪道', '言葉を裏返して見る市場', '川を渡る舟', '海を泳ぐ馬'],
        faq: [
          ['韓国語がわからなくても遊べますか？', '難しいと思います。物語もパズルも、韓国語の言葉を読むことが前提です。'],
          ['何回かに分けて遊べますか？', '遊べます。章に分かれていて、お使いの端末のブラウザに自動で保存されます。ブラウザのデータを消すと保存も消えます。'],
        ],
      },
    },
  }),
  intro({
    id: 'escape',
    fan: false,
    alternateNames: ['안에서 잠긴 방', 'The Room Locked from Inside', '内側から鍵のかかった部屋'],
    schema: { genre: ['Escape room', 'Puzzle', 'Adventure'], playMode: ['SinglePlayer'], players: [1, 1], mobile: true },
    shots: [1, 2, 3, 4, 6],
    copy: {
      ko: {
        name: '안에서 잠긴 방',
        title: '안에서 잠긴 방: 브라우저에서 하는 무료 1인칭 방탈출 게임',
        description: '밤에만 여는 열쇠점의 뒷방에서 눈을 떠, 사람들이 맡기고 간 물건을 따라 아홉 개의 방을 여는 무료 1인칭 방탈출 게임입니다. 퍼즐은 72개이고 설치와 로그인 없이 브라우저에서 됩니다.',
        lead: '「안에서 잠긴 방」은 브라우저에서 하는 3D 1인칭 방탈출 게임입니다.',
        body: [
          '밤에만 문을 여는 열쇠점이 있고, 사람들이 그곳에 물건을 맡기고 갑니다. 그 가게 뒷방에서 눈을 떠, 맡긴 물건을 들고 사진관, 한밤의 사무실, 방송실, 닫힌 수족관, 밤기차로 이어지는 아홉 개의 방을 차례로 엽니다.',
          '등불을 비추면 그냥 볼 때는 안 보이던 자국이 드러나고, 벽과 문을 두드리면 소리가 돌아옵니다. 퍼즐은 모두 72개이고 시간제한은 없습니다. 은둔과 고립을 다루는 이야기이며, 갑자기 놀라게 하거나 쫓아오는 장면은 없습니다.',
        ],
        how: [
          'WASD로 걷고, 왼쪽 클릭으로 두드리고, 오른쪽 클릭을 누르고 있으면 등불을 비춥니다. E로 물건을 만지고 Tab으로 수첩을 엽니다.',
          '막히면 수첩에서 힌트를 조금씩 묻고, 그래도 모르겠으면 답까지 볼 수 있습니다.',
          '휴대폰과 태블릿에서는 가로로 돌려서 합니다.',
        ],
        genre: '1인칭 방탈출',
        devices: '키보드와 마우스가 있는 PC 권장. 휴대폰과 태블릿은 가로 화면',
        players: '혼자',
        account: '필요 없음',
        length: '여섯 시간쯤 (만든 사람의 어림)',
        captions: ['밤에만 여는 열쇠점', '사진관', '방송실', '닫힌 수족관', '밤기차'],
        faq: [
          ['무서운 게임인가요?', '어두운 방은 나오지만 갑자기 놀라게 하거나 쫓아오는 장면은 없습니다. 은둔과 고립을 다루는 이야기라 마음이 무거울 수는 있습니다.'],
          ['소리 없이도 할 수 있나요?', '할 수 있습니다. 소리로 푸는 문제가 많아 이어폰을 권하지만 말과 소리가 자막으로도 나옵니다.'],
          ['다른 기기에서 이어서 할 수 있나요?', '멈춤 화면의 「이어하기 코드」를 적어 두었다가 첫 화면에 넣으면 됩니다. 끝낸 방까지 이어집니다.'],
        ],
      },
      en: {
        name: 'The Room Locked from Inside',
        title: 'The Room Locked from Inside: First-Person Escape Room Game',
        description: 'A free first-person escape room game in the browser. You wake up in the back of a locksmith shop that opens only at night, and work through nine rooms and 72 puzzles. No download, no sign-up.',
        lead: 'The Room Locked from Inside (안에서 잠긴 방) is a 3D first-person escape room game that runs in the browser.',
        body: [
          'There is a locksmith shop that opens only at night, where people leave their belongings. You wake up in its back room, take those belongings with you, and open nine rooms one after another: a photo studio, an office after dark, a broadcast room, a closed aquarium, a night train and more.',
          'Your lantern brings out marks you cannot see otherwise, and knocking on walls and doors gets a sound back. There are 72 puzzles and no time limit. The story is about isolation and withdrawal. Nothing jumps out at you or chases you.',
        ],
        how: [
          'Walk with WASD, left-click to knock, and hold right-click to raise the lantern. E handles objects and Tab opens the notebook.',
          'If you are stuck, the notebook gives hints little by little, down to the answer if you need it.',
          'On a phone or tablet, play in landscape.',
        ],
        genre: 'First-person escape room',
        devices: 'Computer with keyboard and mouse recommended. Phones and tablets work in landscape',
        players: 'Solo',
        account: 'Not needed',
        length: "About six hours (the developer's estimate)",
        captions: ['The locksmith shop that opens at night', 'Photo studio', 'Broadcast room', 'Closed aquarium', 'Night train'],
        faq: [
          ['Is it a horror game?', 'No. Some rooms are dark, but there are no jump scares or chases. The story deals with isolation, so it can feel heavy.'],
          ['Can I play without sound?', 'Yes. Many puzzles use sound and earphones are recommended, but speech and sounds also appear as captions.'],
          ['Can I continue on another device?', 'Yes. Write down the continue code from the pause screen and enter it on the title screen. It keeps the rooms you have finished.'],
        ],
      },
      ja: {
        name: '内側から鍵のかかった部屋',
        title: '内側から鍵のかかった部屋：ブラウザで遊ぶ一人称の脱出ゲーム',
        description: '夜だけ開く鍵屋の奥の部屋で目を覚まし、人々が預けた品をたどって9つの部屋を開けていく無料の一人称脱出ゲームです。謎は72個。インストールも登録も不要、ブラウザで遊べます。',
        lead: '「内側から鍵のかかった部屋」（原題：안에서 잠긴 방）は、ブラウザで遊ぶ3Dの一人称脱出ゲームです。',
        body: [
          '夜だけ開く鍵屋があり、人々がそこに品物を預けていきます。その店の奥の部屋で目を覚まし、預かった品を持って、写真館、真夜中のオフィス、放送室、閉館した水族館、夜汽車などの9つの部屋を順番に開けていきます。',
          'ランプで照らすと、ふつうは見えない跡が浮かび、壁や扉をたたくと音が返ってきます。謎は全部で72個、時間制限はありません。ひきこもりと孤立を扱う物語で、急に驚かせたり追いかけてきたりする場面はありません。',
        ],
        how: [
          'WASDで歩き、左クリックでたたき、右クリックを押している間はランプで照らします。Eで物に触れ、Tabで手帳を開きます。',
          '行き詰まったら、手帳で少しずつヒントを聞けます。それでもわからなければ答えまで見られます。',
          'スマホとタブレットでは横向きで遊びます。',
        ],
        genre: '一人称の脱出ゲーム',
        devices: 'キーボードとマウスのあるパソコン推奨。スマホとタブレットは横向き',
        players: 'ひとり',
        account: '不要',
        length: '約6時間（作者の見積もり）',
        captions: ['夜だけ開く鍵屋', '写真館', '放送室', '閉館した水族館', '夜汽車'],
        faq: [
          ['ホラーゲームですか？', 'いいえ。暗い部屋はありますが、急に驚かせたり追いかけてきたりする場面はありません。孤立を扱う物語なので、重く感じることはあります。'],
          ['音なしでも遊べますか？', '遊べます。音を使う謎が多いのでイヤホンをおすすめしますが、せりふと音は字幕でも表示されます。'],
          ['別の端末で続きから遊べますか？', '一時停止の画面にあるコードを控えて、最初の画面で入力してください。終えた部屋まで引き継がれます。'],
        ],
      },
    },
  }),
];
