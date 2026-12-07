# 레퍼런스 트레일러의 편집 문법을 잰다 → <out>/<name>.grammar.json + <name>.sheet.jpg(샷마다 가운데 프레임).
# radiant-platinum/.audit/reels/ref-grammar.json(BDSP 첫 공개 영상)과 같은 항목: 경계 종류(HARD · DISSOLVE · FLASH · BLACK),
# 샷 길이 분포, 하드컷 비율, 컷과 곡 온셋의 거리(±100ms 안 비율), 곡 템포.
#   python -I refgrammar.py <video> <outdir> [--name=x] [--w=160]
# 판정: 160×90 회색으로 줄여 프레임 차이(평균 절대차)를 본다. 하드컷 = 앞뒤보다 크게 튀는 한 프레임.
# 디졸브 = 한 프레임씩은 작지만 n프레임 건너 차이가 큰 구간. 섬광 = 평균 밝기 235 이상, 검정 = 16 이하가 이어지는 구간.
# 자동 판정이라 틀릴 수 있다 — 시트를 눈으로 보고 고친다.
import json, subprocess, sys, os
import numpy as np

args = [a for a in sys.argv[1:] if not a.startswith('--')]
opts = dict(a[2:].split('=', 1) for a in sys.argv[1:] if a.startswith('--') and '=' in a)
SRC, OUT = args[0], args[1]
NAME = opts.get('name', os.path.splitext(os.path.basename(SRC))[0])
W = int(opts.get('w', 160)); H = W * 9 // 16
os.makedirs(OUT, exist_ok=True)

probe = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries',
    'stream=r_frame_rate,width,height:format=duration', '-of', 'json', SRC], capture_output=True, text=True).stdout)
num, den = map(int, probe['streams'][0]['r_frame_rate'].split('/')); FPS = num / den
DUR = float(probe['format']['duration'])

raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', SRC, '-vf', f'scale={W}:{H}:flags=area,format=gray',
    '-f', 'rawvideo', '-'], capture_output=True).stdout
fr = np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.float32)
N = len(fr)
luma = fr.mean(axis=(1, 2))
d1 = np.r_[0, np.abs(np.diff(fr, axis=0)).mean(axis=(1, 2))]

# 같은 프레임이 두 번씩 나오는 30fps 내용은 차이가 0인 프레임이 끼므로, 0이 아닌 차이만으로 바탕을 잡는다
def local_med(x, r):
    out = np.empty_like(x)
    for i in range(len(x)):
        w = x[max(0, i - r):i + r + 1]; w = w[w > 0.05]
        out[i] = np.median(w) if len(w) else 0
    return out
base = local_med(d1, int(FPS))

bounds = []
# 섬광 · 검정 구간
def runs(mask):
    res, i = [], 0
    while i < N:
        if mask[i]:
            j = i
            while j + 1 < N and mask[j + 1]: j += 1
            res.append((i, j)); i = j + 1
        else: i += 1
    return res
for a, b in runs(luma >= 235):
    if b - a >= 1: bounds.append({'type': 'FLASH', 'f0': a, 'f1': b})
for a, b in runs(luma <= 16):
    if b - a >= 1: bounds.append({'type': 'BLACK', 'f0': a, 'f1': b})
inside = np.zeros(N, bool)
for b in bounds: inside[max(0, b['f0'] - 3):b['f1'] + 4] = True

# 하드컷
for i in range(1, N):
    if inside[i]: continue
    nb = max(d1[max(0, i - 3):i].max(initial=0), d1[i + 1:i + 4].max(initial=0))
    if d1[i] > max(12, 4 * base[i]) and d1[i] > 2.5 * nb:
        bounds.append({'type': 'HARD', 'f0': i, 'f1': i})
hard = np.zeros(N, bool)
for b in bounds:
    if b['type'] == 'HARD': hard[max(0, b['f0'] - 2):b['f0'] + 3] = True

# 디졸브: 한 프레임 차이는 고르게 작은데 K프레임 건너 차이가 크고, 가운데 프레임이 양 끝의 섞임(평균)에 가깝다.
# 섞임 검사가 카메라 이동(팬 · 터널)을 걸러 낸다 — 이동은 가운데 프레임이 양 끝 평균과 크게 다르다.
K = max(4, int(round(FPS / 10)))
far = np.zeros(N, np.float32); blend = np.ones(N, np.float32)
for i in range(K, N - K):
    a, b = fr[i - K], fr[i + K]
    f = np.abs(b - a).mean(); far[i] = f
    if f > 18: blend[i] = np.abs(fr[i] - 0.5 * (a + b)).mean() / f
cand = (far > 22) & (blend < 0.3) & ~inside & ~np.convolve(hard, np.ones(2 * K + 1), 'same').astype(bool)
for a, b in runs(cand):
    if b - a + 1 >= 2 and d1[a:b + 1].max() < 0.5 * far[a:b + 1].max():
        bounds.append({'type': 'DISSOLVE', 'f0': max(0, a - K), 'f1': min(N - 1, b + K)})

bounds.sort(key=lambda b: b['f0'])
for b in bounds:
    b['t0'] = round(b['f0'] / FPS, 3); b['t1'] = round(b['f1'] / FPS, 3); b['frames'] = b['f1'] - b['f0'] + 1
    b['luma_before'] = int(luma[max(0, b['f0'] - 2)]); b['luma_after'] = int(luma[min(N - 1, b['f1'] + 2)])

# 샷 = 경계 사이
cuts = [0] + [ (b['f0'] + b['f1']) // 2 for b in bounds ] + [N]
shots = [(a, b) for a, b in zip(cuts, cuts[1:]) if b - a >= 2]
lens = np.array([(b - a) / FPS for a, b in shots])

# 곡: 온셋 · 템포
music = {}
try:
    import librosa
    wav = os.path.join(OUT, NAME + '.wav')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', SRC, '-ac', '1', '-ar', '22050', wav], check=True)
    y, sr = librosa.load(wav, sr=22050)
    onset_env = librosa.onset.onset_strength(y=y, sr=sr, hop_length=256)
    ons = librosa.onset.onset_detect(onset_envelope=onset_env, sr=sr, hop_length=256, units='time', delta=0.02, wait=2)
    tempo, beats = librosa.beat.beat_track(onset_envelope=onset_env, sr=sr, hop_length=256, units='time')
    ct = np.array([b['t0'] for b in bounds if b['type'] == 'HARD'])
    # 센 온셋만(온셋 봉우리 세기 상위 10%) — 트레일러는 온셋이 빽빽해 전부 쓰면 아무 시각이나 맞는다.
    # radiant ref-grammar.json cut_audio_alignment.p90과 같은 방식. 무작위 시각의 비율과 견줘야 뜻이 있다.
    pk = librosa.util.peak_pick(onset_env, pre_max=3, post_max=3, pre_avg=3, post_avg=5, delta=0, wait=1)
    st = pk[onset_env[pk] >= np.percentile(onset_env[pk], 90)] * 256 / sr if len(pk) else np.array([])
    near = lambda ts: np.array([np.min(np.abs(st - t)) for t in ts]) if len(st) else np.array([])
    dc, dr = near(ct), near(np.random.default_rng(0).uniform(0, DUR, 2000))
    music = {'tempo_bpm': round(float(np.atleast_1d(tempo)[0]), 1), 'strong_onsets': int(len(st)),
             'hard_cuts_within_100ms_of_strong_onset': round(float((dc <= 0.1).mean()), 3) if len(dc) else None,
             'random_within_100ms_of_strong_onset': round(float((dr <= 0.1).mean()), 3) if len(dr) else None,
             'hard_cuts_within_50ms_of_strong_onset': round(float((dc <= 0.05).mean()), 3) if len(dc) else None,
             'hard_cut_strong_onset_dist_median_s': round(float(np.median(dc)), 3) if len(dc) else None,
             'strong_onsets_s': [round(float(t), 3) for t in st],
             'beats_s_unreliable_phase': [round(float(t), 3) for t in beats]}
    os.remove(wav)
except Exception as e:
    music = {'error': str(e)}

types = {}
for b in bounds: types[b['type']] = types.get(b['type'], 0) + 1
transitions = [b for b in bounds if b['type'] in ('HARD', 'DISSOLVE')]
summary = {
    'shots': len(shots),
    'shot_s': {'mean': round(float(lens.mean()), 3), 'median': round(float(np.median(lens)), 3),
               'p10': round(float(np.percentile(lens, 10)), 3), 'p90': round(float(np.percentile(lens, 90)), 3),
               'min': round(float(lens.min()), 3), 'max': round(float(lens.max()), 3)},
    'boundary_types': types,
    'hard_ratio_of_transitions': round(types.get('HARD', 0) / max(1, len(transitions)), 3),
    'dissolve_frames_median': int(np.median([b['frames'] for b in bounds if b['type'] == 'DISSOLVE'])) if types.get('DISSOLVE') else None,
    'quarters_mean_shot_s': [round(float(lens[[(a / FPS) // (DUR / 4) == q for a, _ in shots]].mean()), 3)
                             if any((a / FPS) // (DUR / 4) == q for a, _ in shots) else None for q in range(4)],
}
json.dump({'source': {'file': SRC, 'fps': round(FPS, 3), 'frames': N, 'duration_s': round(DUR, 3)},
           'summary': summary, 'music': music, 'boundaries': bounds,
           'shots': [{'t0': round(a / FPS, 3), 't1': round(b / FPS, 3), 'len_s': round((b - a) / FPS, 3)} for a, b in shots]},
          open(os.path.join(OUT, NAME + '.grammar.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

# 시트: 샷마다 가운데 프레임, 8열
from PIL import Image, ImageDraw
TW, TH, COLS = 320, 180, 8
rows = (len(shots) + COLS - 1) // COLS
sheet = Image.new('RGB', (TW * COLS, (TH + 18) * rows), (16, 16, 16))
dr = ImageDraw.Draw(sheet)
for k, (a, b) in enumerate(shots):
    t = (a + b) / 2 / FPS
    png = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{t:.3f}', '-i', SRC, '-frames:v', '1', '-vf', f'scale={TW}:{TH}',
                          '-f', 'image2pipe', '-vcodec', 'png', '-'], capture_output=True).stdout
    if not png: continue
    from io import BytesIO
    im = Image.open(BytesIO(png)).convert('RGB')
    x, y0 = (k % COLS) * TW, (k // COLS) * (TH + 18)
    sheet.paste(im, (x, y0))
    dr.text((x + 4, y0 + TH + 2), f'#{k} {a / FPS:.2f}s  {(b - a) / FPS:.2f}s', fill=(220, 220, 220))
sheet.save(os.path.join(OUT, NAME + '.sheet.jpg'), quality=85)
print(json.dumps({'name': NAME, **summary, 'music': {k: v for k, v in music.items() if k != 'beats_s'}}, ensure_ascii=False))
