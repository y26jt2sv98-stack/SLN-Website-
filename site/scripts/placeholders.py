"""Make a tiny blurred preview (about 1 KB) of every photo, so header photos show instantly while the full image loads.
Run after adding photos: python3 scripts/placeholders.py   (writes src/data/placeholders.json, keyed by file stem)."""
import base64, io, json, pathlib
from PIL import Image, ImageFilter
root = pathlib.Path(__file__).resolve().parent.parent
out, seen = {}, {}
for f in sorted((root / 'src/assets/photos').rglob('*')):
    if f.suffix.lower() not in ('.webp', '.jpg', '.jpeg', '.png'):
        continue
    stem = f.name.split('.')[0]
    if stem in seen:
        print('duplicate name, skipped:', f.relative_to(root), '(kept', seen[stem], ')'); continue
    seen[stem] = str(f.relative_to(root))
    im = Image.open(f).convert('RGB')
    im.thumbnail((48, 48))
    im = im.filter(ImageFilter.GaussianBlur(1.2))
    b = io.BytesIO(); im.save(b, 'WEBP', quality=45)
    out[stem] = 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
(root / 'src/data/placeholders.json').write_text(json.dumps(out, separators=(',', ':')))
print(len(out), 'previews,', round(sum(map(len, out.values())) / len(out)), 'bytes each on average')
