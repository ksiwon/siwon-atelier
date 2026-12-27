"""Make public/game-og/<id>.jpg (1200x630) for link previews from each game's published screenshot.

Run after replacing pictures in public/game-art:  python tools/share-images.py
Needs Pillow. The picture is the first number in `shots` of that game in src/data/intros.ts.
"""
import re
from pathlib import Path

from PIL import Image, ImageOps

root = Path(__file__).resolve().parent.parent
out = root / 'public' / 'game-og'
out.mkdir(exist_ok=True)
text = (root / 'src' / 'data' / 'intros.ts').read_text(encoding='utf8')
for game, first in re.findall(r"^    id: '([\w-]+)',.*?^    shots: \[(\d+)", text, re.M | re.S):
    art = root / 'public' / 'game-art' / game
    for lang, picture in {'': art, '-en': art / 'en', '-ja': art / 'ja'}.items():
        if not (picture / f'{first}.webp').exists():
            continue
        target = out / f'{game}{lang}.jpg'
        source = Image.open(picture / f'{first}.webp').convert('RGB')
        ImageOps.fit(source, (1200, 630), Image.LANCZOS, centering=(0.5, 0.4)).save(
            target, quality=82, optimize=True, progressive=True)
        print(target.name, target.stat().st_size // 1024, 'KB')
