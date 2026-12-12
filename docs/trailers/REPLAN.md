# 새 다섯 게임 소개 영상 재기획

대상: Pokemon Aegis · Pokerhythm · Pokuiz · Pangea · BGM Tycoon.
지금 /games에 올라간 판은 "아마추어가 대충 만든 짜깁기 같다"는 평을 받았다. 이 문서는 다시 찍기 전에 기획만 새로 세운 것이다.
게임별 큐 시트는 각 리포의 `docs/promo/REELS-PLAN.md`에 있다.

| 게임 | 기획서 | 레퍼런스 | 한 줄 콘셉트 |
|---|---|---|---|
| Aegis | `pokemon-td/docs/promo/REELS-PLAN.md` | Pokémon UNITE 정식 출시 트레일러 | 사람이 사라진 성도, 길목을 지키는 건 포켓몬뿐 |
| Pokerhythm | `pokerhythm/docs/promo/REELS-PLAN.md` | Theatrhythm Final Bar Line 공개 트레일러 | 영상의 음악이 곧 플레이: 세대 순서로 이어 치는 메들리 |
| Pokuiz | `pokuiz/docs/promo/REELS-PLAN.md` | 애니 「이 포켓몬은 누구일까?」 아이캐치(훅, 받지 않음) + Jackbox Party Pack 10 트레일러 | 실루엣 한 장으로 열고, 친구 셋의 화면을 한 프레임에 |
| Pangea | `pangea/docs/promo/REELS-PLAN.md` | 포켓몬스터 스칼렛·바이올렛 첫 공개 트레일러 + Radiant 연대표 | 네 지방의 지도가 대륙처럼 붙어 하나가 된다 |
| BGM Tycoon | `bgm-tycoon/docs/promo/REELS-PLAN.md` | Football Manager 연례 공개 트레일러 + KBO 중계 하이라이트 편집 | 9회말 끝내기로 열고, 한 시즌을 거슬러 그 장면으로 돌아온다 |

레퍼런스 영상(전부 공식 채널, 받은 파일은 각 리포의 git 무시 폴더 `refs/`):

| 게임 | 영상 | 채널 | 길이 · 샷 · 샷 중앙값 · 하드컷 비율 |
|---|---|---|---|
| Aegis | https://youtu.be/tijBa8zfozM UNITE 스위치 출시 | Pokémon UNITE | 89초 · 51 · 1.25초 · 94% |
| Pokerhythm | https://youtu.be/3EktIGradBI Theatrhythm FBL 공개 | FINAL FANTASY | 210초 · 32 · 5.0초 · 90% |
| Pokuiz | https://youtu.be/U89jYtt9xr0 Jackbox Party Pack 10 | Jackbox Games | 60초 · 32 · 1.83초 · 93% |
| Pangea | https://youtu.be/MAmueMsFR1o 스칼렛·바이올렛 공개 | The Official Pokémon YouTube channel | 196초 · 110 · 1.47초 · 76% |
| BGM Tycoon | https://youtu.be/QvyMqBtiJDg FM24 공개 · https://youtu.be/caW04uBhObs FM24 출시 | Football Manager | 69초 · 17 · 2.0초 · 100% / 74초 · 28 · 1.62초 · 100% |

측정 도구는 `refgrammar.py`(이 폴더). Radiant의 손 측정값(BDSP 첫 공개)과 견줘 검증했다: 하드컷 42개(손 측정 38 + 화면 전환 7), 디졸브는 카메라 이동을 거르는 섞임 검사를 넣은 뒤 대부분 맞는다. 컷과 곡의 맞물림은 자동으로 재기 어렵다 — 트레일러는 온셋이 빽빽해 무작위 시각도 잘 맞고, 박 위상 추정이 틀린다. 그래서 맞물림은 숫자 대신 편집할 때 귀로 맞춘다(우리 편집기는 snapCuts로 센 온셋에 붙인다). 각 기획서 끝의 「레퍼런스 측정 결과와 반영」 절에 장 구성과 고칠 점을 적었다.

---

## 1. 예전 세 편에서 사용자가 남긴 말

`~/.claude/projects` 대화 기록에서 영상 관련 사용자 메시지만 뽑아 읽었다. 같은 말이 여러 번 나온 것을 묶었다.

### Radiant Platinum (조회 16만)
- **공식 트레일러 하나를 모티브로**: BDSP 첫 공개 영상의 뼈대·박자·카메라·전환을 그대로 따르고 내용만 우리 게임으로 바꾼다. "원본 영상과 퀄이 거의 차이없게."
- **"단순히 바이브 영상 제작으로 안 보이고 전문적인 편집자가 편집한 느낌"**, "전문적인 영상 편집자들이 하는 기법 및 디테일들이 잘 녹아있나?"
- 시리즈 연대표 타이포그래피로 열고 「그때 그 찬란함을 / 다시 한번」으로 닫는다. **태그라인은 사용자와 함께 다듬었다.**
- 차별점(깨어진 세계)에 시간을 더 준다. 기라티나 앞에 서서 A를 누르는 장면처럼, 손으로 하는 행동이 보이게 한다.
- 브금은 깔끔한 지점에서 바꾸고, 컷 길이를 곡에 맞춘다. 끊김(스터터) 금지.
- 쇼츠: 본편의 3초 지점처럼 연다. 곡은 사람들이 아는 시작점(플루트)부터 틀고 중간에 끊지 않는다. "사람들이 원래 인지하고 있는 브금이 있어서 정말 어색해져."
- 아웃트로: 로고와 플레이 문구를 한 화면에, 다른 게임 안내는 따로.
- 기능 자막의 싼 티 나는 글꼴은 바꾼다. 「그때~다시한번」은 같은 크기로 가운데에서 퍼지듯 나온다.

### Cosmic Gold
- 콘셉트는 HGSS 발매 광고: 원본을 따르되 없는 것은 빼고, 새 이야기와 하트골드와의 차이를 많이 보여 준다. "궁금하게 잘 짤라야."
- 내레이션은 해 보고 뺐다. **"배속을 왜해? 원래 속도 그대로"**, **"텅 빈 것 같은 씬은 보여주지 말고"**.
- "bgm의 박자랑 음역대를 잘 확인해서 bgm 전환이 매우 자연스럽게."
- 프레임 단위로 검토하고, 미완성처럼 보이는 것은 빼라. "영상이 좀 루즈."
- 배틀이 너무 많다 → **배틀은 한 번만**.
- "번잡하다", "그냥 Radiant 처럼 만들어". 글꼴도 Radiant와 같게.
- 반전 자막 카드로 새 이야기 강조: 「그리고 진행되는 새로운 이야기...」 → 「Boss is Back」.
- "정말 전문가가 만든 영상처럼", "공식 영상들 받아도 돼", "새로 수집한 레퍼런스에 따라 완전히 재구성해도 좋아".
- 팬게임 고지는 첫 장면 아래에 작게.
- 세로(쇼츠·릴스) 3D는 "전부 다 세로찍으렴". 배틀 카메라는 BDSP처럼 낮고 가깝게.

### PokeKart
- "cosmic gold 영상을 만들 때 … 대화했던 기록이나 메모리를 참고하면 내가 어떤 스타일을 추구하는지 알 수 있을거야." 세 편이 한 문법을 이어받았다는 뜻이다.
- 게임 화면이 미완성처럼 보이면 안 된다. 카메라는 맵·포켓몬과 겹치지 않게 멀리서 자연스러운 3인칭.
- 고지문은 첫 화면 아래 구석에 작게. 썸네일은 배경 + 로고.
- **세로판: "좀 더 넓게 찍은 뒤에 그걸 릴스 크기에 맞게 잘랐으면 좋겠고, UI도 컴퓨터 기준 UI도 나왔으면 … 세로 스마트폰 UI가 별로이며, 가로판을 억지로 확대해서 전체적인 화면이 다 안 보인다는 느낌."** 그래서 `9:16c`가 생겼다: 넓게 찍은 PC 화면에서 게임 장면은 9:16 창으로 자르고 HUD 조각을 위에 다시 붙이며, UI 화면은 PC 화면 전체를 흐린 배경 위에 폭에 맞춰 얹는다(`pokekart/tooling/reels/assemble.mjs` pictureGraph).
- 게시글 문구는 AI가 쓴 티가 나면 안 된다.

## 2. 당시 참고한 영상

| 편 | 레퍼런스 | 리포 안 자리 |
|---|---|---|
| Radiant | 포켓몬스터 브릴리언트 다이아몬드·샤이닝 펄 첫 공개 영상 https://youtu.be/V5ZzJxEcW0g (102.5초, 60fps) | `radiant-platinum/.audit/reels/ref-bdsp-reveal.mp4`, 측정값 `ref-grammar.json`, 큐 시트 `docs/orders/REELS_20261003.md` |
| Radiant 쇼츠 v1.3.9 | 2027 포켓몬스터 윈드·웨이브 공식 공개 영상(인트로만) | 대화 기록 |
| Cosmic | HGSS 발매 광고 https://youtu.be/ZoxEjUyiunA | `cosmic-gold/.audit/reels/ref-hgss-intro.mp4` |
| Cosmic 재구성 | BDSP 트레일러(영국판, 9R1bL_5Yqs8) · BDSP 오버뷰(TUOlZBxdrTA) · 레전드 아르세우스 오버뷰(I4RynqpahT8) · 레전드 Z-A NS2 에디션 오버뷰(ZL4jOPorLQM) | `cosmic-gold/.audit/reels/refs/` |
| PokeKart | 따로 받은 영상 없음. Radiant·Cosmic 문법을 이어받았다 | `pokekart/docs/promo/REELS-PLAN.md` |

BDSP 첫 공개 영상 측정값(`ref-grammar.json`) 요약:
- 장 C·D·E의 컷 92/92/89%가 하드컷이고, 컷 평균은 약 1초(C 1.08 · D 1.09 · E 0.92초, 최대 2.14초)다.
- 컷의 84%가 곡 온셋 ±100ms 안에 떨어진다.
- 장 경계는 흰 섬광이다(올림 36 · 유지 72 · 내림 78프레임). 검게 내리는 딥은 60프레임, 디졸브는 한 번(14프레임)뿐이다.
- 확대·슬로모션·색 보정·그레인은 없다. 울음소리는 곡 밑에 깔고 덕킹하지 않는다. 로고 스팅어 앞에 0.2초 무음이 있다.

## 3. 지금 다섯 편이 왜 짜깁기처럼 보이나

원인의 상당 부분은 내가 작업자에게 준 지시문에 있었다.

1. **레퍼런스가 없다.** 다섯 편 모두 "카드 + 몽타주"의 같은 일반 틀을 썼다. 예전 세 편은 공식 트레일러 하나의 뼈대를 그대로 옮겼기 때문에 프로가 편집한 리듬이 났다.
2. **세로판을 폰 UI로 다시 찍었다.** 지시문에 "세로는 다시 찍기, crop 금지"를 넣었다. PokeKart에서 사용자가 싫다고 한 "세로 스마트폰 UI"를 Pokuiz·BGM Tycoon이 그대로 썼다. Radiant도 배틀은 가로에서 잘라 썼다.
3. **훅이 없다.** Aegis는 첫 6초가 멈춘 타이틀·맵 선택 메뉴다. 첫 3초 안에 게임의 가장 센 순간이 없다.
4. **UI 화면을 빠르게 넘기기만 한다.** 메뉴·목록·결과 화면이 1초씩 지나가는 것이 짜깁기 느낌의 핵심이다. 손으로 무엇을 하는지, 그래서 무슨 일이 일어나는지가 안 보인다.
5. **보이면 안 되는 장면이 있다.** BGM Tycoon의 0-4 패배와 상대 홈런, 멈춘 프레임, UI를 덮는 자막 띠가 있었다.
6. **음악이 게임 것이 아니거나 곡을 존중하지 않는다.** Pokuiz는 Cosmic 홍보에 쓴 금빛시티 곡을 빌렸다. 장 전환이 프레이즈·음역대와 맞지 않는 곳이 있다.
7. **카드 문구가 상투적이다.** 사용자와 다듬은 태그라인 없이 "키우고, 진화시키고" 같은 설명문을 썼다.
8. **장 안 전환 문법이 섞였다.** 쇼츠의 3프레임 디졸브(사용자 10-26) 대신 하드컷이었고, 장 경계 섬광도 일정하지 않았다.

## 4. 공통 문법 (다섯 편 모두)

1. **레퍼런스 하나를 정하고 측정한다.** 제작 0단계에서 영상을 받아 `ref-grammar.json`과 같은 표를 만든다: 장 구분, 컷 길이 분포, 하드컷 비율, 온셋 일치율, 장 경계 처리, 글자 카드의 길이와 등장 방식. 편집표는 이 숫자를 기준으로 짠다.
2. **음악은 그 게임의 것.** 곡의 마디가 영상 길이를 정한다. 곡을 바꿀 때는 프레이즈 끝에서, 박자와 음역대가 이어지게 한다. 쇼츠도 사람들이 아는 시작점에서 틀고 중간에 끊지 않는다. 게임에 곡이 없으면 2안을 갖고 사용자에게 묻는다(Pokuiz).
3. **첫 3초에 게임의 가장 센 장면.** 고지문은 그 첫 장면 아래 구석에 작게 둔다. 멈춘 메뉴로 열지 않는다.
4. **장면은 "손 → 결과"로 고른다.** 메뉴는 누르는 순간과 그 결과가 한 컷에 들어갈 때만 쓴다. 텅 빈·멈춘·지는·미완성 장면과 배속은 쓰지 않는다. 같은 종류 장면은 한 번만(배틀은 한 판).
5. **차별점에 시간을 준다.** 게임마다 하나를 정해 1.5~2.5초로 가장 길게 잡는다(Radiant의 깨어진 세계, Cosmic의 「Boss is Back」에 해당하는 것).
6. **카드는 Radiant 그대로.** Pretendard, 은빛 타이포, 가운데에서 퍼지듯 나오는 등장. 기능 자막은 `big` 스타일. 자막 띠가 게임 UI를 덮지 않게 자리를 장면마다 정한다.
7. **태그라인은 후보를 내고 사용자와 고른다.** 기획서마다 후보를 2~3개 적었다.
8. **전환**: 장 안은 하드컷, 컷 약 1초(레퍼런스 측정값으로 고친다). 장 경계는 흰 섬광. 쇼츠의 컷 이음은 3프레임 디졸브.
9. **세로판은 `9:16c` 방식.** 넓게 찍은 PC 화면(1920×1080 실해상도)에서 게임 장면은 9:16 창으로 자르고 HUD 조각을 위에 붙인다. UI 화면은 PC 화면 전체를 흐리고 어둡게 깐 배경 위에 폭에 맞춰 얹는다. 3D 필드는 세로 카메라로 따로 찍는다(Cosmic 사용자 지시). 폰 UI는 쓰지 않는다.
10. **촬영은 기존 파이프라인 그대로.** 가상 시계, 장면마다 새 브라우저, `Emulation.setDeviceMetricsOverride`로 실제 픽셀 캡처, −14 LUFS 리미터. 촬영 전 프레임 단위 검토 시트(접촉 시트·컷 경계·멈춘 프레임)를 통과해야 묶는다.
11. **아웃트로**: 로고 + 「브라우저에서 바로 플레이」(주소)를 한 화면에, 썸네일은 배경 + 로고.

## 5. 제작 순서 (승인 뒤)

1. 레퍼런스 받기와 측정 → 게임마다 `ref-grammar.json`.
2. 태그라인·곡 선택 같은 사용자 결정을 받는다(아래 6).
3. 촬영 목록 확정 → 가로 촬영과 세로 3D 촬영. 장면마다 검토 시트를 사용자에게 보여 주고 고른다.
4. 편집표 → 가로 본편 → 세로 쇼츠 → 검토 → 웹 인코딩 → /games 교체(배포 허락 뒤).

## 6. 정한 것 (사용자 「추천대로」 2026-12-06)

- 태그라인: 게임마다 기획서의 1번.
- Pokuiz 음악: (가) HGSS 포켓슬론 곡.
- 레퍼런스: 위 표 그대로.
- 제작 순서: Pangea → Aegis → Pokerhythm → BGM Tycoon → Pokuiz.
- 제작(촬영·편집)은 사용자가 「제작 들어가」라고 할 때 시작한다. 그 전에는 문서 기획과 용량 확보 삭제만 한다. 서버·브라우저·촬영·시뮬레이션은 돌리지 않는다.
- `-nomusic` 예비판은 만들지 않는다(사용자 지시 2026-12-06). 최종본은 가로·세로 두 개만 남긴다.

## 7. 제작 시작 전 상태 (2026-12-07)

### 디스크 규칙
- 촬영은 프레임마다 JPEG(q92)를 `take/`에 쓴다. 1920×1080은 프레임당 약 0.4MB, 1.5배(2880×1620)는 약 0.8MB다. 게임 하나의 가로·세로 촬영이 5~10GB를 차지한다.
- **게임은 한 번에 하나씩** 만든다. 게임마다 최종본을 확인하면 그 게임의 `take/`·`work/`·`prep/`·`review/`를 지우고 다음 게임으로 넘어간다.
- 다섯 게임의 `assemble.mjs`는 아직 `…-nomusic.mp4`를 함께 쓴다. 묶을 때마다 그 파일은 바로 지운다.
- 촬영 전과 게임 사이마다 `df -h /c`로 남은 공간을 확인한다. **20GB 아래로 떨어지면 멈추고 보고한다.**
- 2026-12-07 이 PC(윈도)의 남은 공간은 45GB다.

### 제작 준비물
작업자가 만든 준비물은 리포의 출력 폴더(git 무시)에 있었다. 용량 정리에서 `out/`·`refs/`만 남기고 지웠다. 도구(`tools/reels/`)와 문서(`docs/promo/`)는 남아 있다.
CPU를 적게 쓰는 곡 준비는 사용자 허락(2026-12-07)으로 다시 만들었다. 브라우저가 필요한 것은 제작 첫 단계에서 만든다.

| 게임 | 준비물 | 상태 |
|---|---|---|
| Aegis | `shots/reels/music/aegis-open.wav` + `bars/aegis-open.json` (`music-cands.mjs aegis-open:516:606`) | 완료. 103.98 BPM, A장조 |
| Pokuiz | `shots/reels/music/1137-PT_GAME.wav`·`1209-SEQ_ME_PT_RESULTG.wav` + bars (`bakeMusic.ts 1137 1209` → `music.mjs`) | 완료. 박 0.723초, 첫 강박 1.071초(편집표와 같음) |
| Pangea | `.audit/reels/music/score.wav`·`score-v.wav`·`score*.json` (`tools/reels/bake-music.ts` → `music_measure.py` → `music.py`) | 완료. 본편은 타이틀 곡 40마디 + 창공날기 곡으로 이어 154.9초 |
| BGM Tycoon | `temp/reels/music/takemeout.wav`·`champion.wav` + bars (`music.mjs stretch-take-me-out takemeout`, `music.mjs review-champion-anthem champion`) | 완료 |
| BGM Tycoon | 리그 저장 `state/stove.json` (`setup.mjs stove --seed=reels-1`, 이어지는 `dumpstate` · `gameday` · `inject` 순서는 `bgm-tycoon/tools/reels/README.md`) | 제작 첫 단계. 브라우저로 시즌을 돌린다 |
| Pokerhythm | `assets/logo.png` (`logo.mjs`). 곡 wav는 촬영 때 함께 생기고 마디선은 `assemble.mjs`에 있어, 채보 탐침 · `music.mjs`는 최종 promo 판에 쓰지 않는다(`pokerhythm/tools/reels/README.md`) | 제작 첫 단계. 브라우저 필요 |
| Pangea | 지도 조각 `assets/map/layout.json` | 게임 타운맵 내보내기(`tools/probe/townmap-export.ts` → `.audit/townmap/`)를 `node tools/reels/mapdrift.mjs`가 줄여 둔다 |

- 작업자 메모(Pangea `prep/cut-notes-*` 등)는 사라졌다. 기획은 각 리포의 `docs/promo/REELS-PLAN.md`가 기준이다. Aegis는 `docs/promo/PREP.md`도 남아 있다.
- 작업자가 고친 `tools/reels/` 코드는 git에 올라간 적이 없어서 이전 판과 비교할 수 없다. 제작 첫 단계에서 게임마다 시험 장면 하나로 확인한다.

## 8. 다른 기기에서 이어가기

**지금 상태(2026-12-13)**: 다섯 편 모두 다시 만들어 `/games`에 올렸다(Pangea는 12-13 이야기 예고편 v13으로 교체)(가로 본편 + 세로 쇼츠 + 인스타 표지). 사이트 파일은 로컬 `public/game-video/`와 md5가 같다. 장면 · 편집 결정은 각 리포 `docs/promo/REELS-PLAN.md` 「편집 결정」에, **처음부터 다시 만드는 명령 순서는 각 리포 `tools/reels/README.md`**에 있다.

| 게임 | 리포(브랜치) | 최종본(git 무시, 이 윈도 PC에만) | 길이(가로 / 세로) |
|---|---|---|---|
| Pangea | pangea(main) | `.audit/reels/story/v13/pangea-story-v13.mp4` · `pangea-story-v13-vertical.mp4` (+ `.ko.srt`) | 112.7 / 32.9초 |
| Aegis | pokemon-td(main) | `shots/reels/out/pokemon-aegis-main-16x9.mp4` · `-9x16c.mp4` · `pokemon-aegis-cover-1~3.png` | 53.1 / 32.9초 |
| BGM Tycoon | bgm-tycoon(master) | `temp/reels/out/bgm-tycoon-main-16x9.mp4` · `-9x16c.mp4` · `bgm-tycoon-cover-1~3.png` | 56.5 / 31.3초 |
| Pokerhythm | pokerhythm(main) | `out/reels/out/pokerhythm-promo-16x9.mp4` · `-9x16c.mp4` · `pokerhythm-cover-1~3.png` | 71.7 / 43.8초 |
| Pokuiz | pokuiz(main) | `shots/reels/out/pokuiz-main-16x9.mp4` · `-9x16.mp4` · `pokuiz-cover-1~3.png` | 58.2 / 37.1초 |

같은 폴더의 `pokerhythm-main-*` · `pokemon-aegis-main-9x16.mp4`는 옛 판이다. 인스타에 고른 표지와 캡션은 `docs/trailers/INSTAGRAM.md`.

**사이트에 싣는 법**: 가로 본편을 `public/game-video/<id>.mp4`로(Cloudflare 파일 한도 25 MiB — 24 MiB 아래면 `ffmpeg -i 원본 -c copy -movflags +faststart`, 넘으면 H.264 2-pass로 22 MiB 목표 · AAC 160k · faststart. 2분 가까운 본편(Pangea)은 1080p로는 비트레이트가 모자라 1280×720으로 줄여 싣는다), 포스터는 영상의 좋은 한 장을 1280×720 webp(`-c:v libwebp -quality 82`)로 `<id>.webp`. 갤러리(`src/components/Gallery.tsx`)는 `games.ts`의 `trailer`가 있으면 맨 앞 장에 포스터와 가운데 재생 버튼을 둔다.

### git에 있는 것
- 이 문서 · 레퍼런스 측정 도구 `refgrammar.py` · 인스타 캡션 `INSTAGRAM.md`(이 폴더), 사이트에 올린 웹판(`public/game-video/`).
- 리포마다 큐 시트 `docs/promo/REELS-PLAN.md`, 촬영 · 편집 도구 `tools/reels/`, 처음부터 다시 만드는 순서 `tools/reels/README.md`, 손으로 정한 편집 입력. Aegis는 `docs/promo/PREP.md`도 있다.

### git에 없는 것(새 기기에서 다시 만든다)
1. **롬 · 원작에서 나온 자료**: 곡 wav, 캡처 프레임, Pangea의 구운 자료(`.dev-data`, `pnpm bake`)와 지도 조각. 각 리포 README의 명령으로 다시 만든다. Pokuiz 곡은 형제 폴더 `cosmic-gold`(롬 포함)에서 굽는다.
2. **레퍼런스 영상**: 맨 위 레퍼런스 표의 URL에서 받아 각 리포의 `refs/`에 둔다. 측정 결과는 각 REELS-PLAN 「레퍼런스 측정 결과와 반영」에 적혀 있어 다시 잴 필요는 없다(`python refgrammar.py <영상> <폴더>`, numpy · librosa).
3. **최종본 mp4 · 표지 PNG**: 위 표의 git 무시 폴더에만 있다. README 순서대로 돌리면 다시 나온다. 사이트 웹판은 git에 있다.
4. Cosmic의 옛 참고 영상은 지웠다(§2 표의 영상 번호로 다시 받는다). Radiant의 `ref-bdsp-reveal.mp4`는 이 PC에만 있다.

### 필요한 것
Node · pnpm(리포마다 `pnpm install`) · ffmpeg · Python(numpy · librosa · soundfile) · Playwright Chromium. 리포마다 더 필요한 것은 그 리포 README의 「준비물」.

### 지킬 것
- 배포는 사용자 허락 뒤에만 한다. siwon-atelier `main`과 bgm-tycoon `master`는 push하면 배포된다.
- 롬에서 나온 자료(곡 wav 등)는 git 무시 폴더 밖에 두지 않는다.
- 인스타는 사용자가 직접 올린다.
