"""uv run --no-project --with pillow python tools-boxes.py: حدود السكوتر جوه كل صورة في photos/h (نسب من العرض والطول)، عشان نقط الشرح تقع على مكانها"""
import json, pathlib
from PIL import Image
S = pathlib.Path('../batal-site/photos/h'); o = {}
for f in sorted(S.glob('*.webp')):
    i = Image.open(f).convert('RGBA'); b = i.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox()
    o[f.stem] = [round(b[0] / i.width, 3), round(b[1] / i.height, 3), round(b[2] / i.width, 3), round(b[3] / i.height, 3)]
pathlib.Path('boxes.json').write_text(json.dumps(o, separators=(',', ':')))
print(len(o))
