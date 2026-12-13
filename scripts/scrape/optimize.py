"""Convert numbered local originals with Pillow. Strip EXIF and cap dimensions."""
from pathlib import Path
import json
import sys
from PIL import Image, ImageOps

src = Path(sys.argv[1])
dest = Path('public/images')
heroes = {1, 13, 5, 137, 14, 161}
for index, _ in enumerate(json.load(open('content/original.json'))['assets']):
    with Image.open(src / str(index)) as image:
        image.draft('RGB', (900, 900))
        photo = ImageOps.exif_transpose(image)
        for width, suffix in [(2000 if index in heroes else 1350, ''), (520, '-sm')]:
            target = dest / f'{index}{suffix}.webp'
            if target.exists():
                continue
            if suffix and photo.width <= width:
                continue
            resized = ImageOps.contain(photo, (width, width)) if max(photo.size) > width else photo
            resized.save(target, quality=84 if not suffix else 78, method=4)

dimensions = {p.stem: Image.open(p).size for p in sorted(dest.glob("*.webp")) if p.stem.split("-")[-1] not in ("portrait","medium")}
Path('content/dimensions.json').write_text(json.dumps(dimensions, indent=2)+'\n')
# Small-screen crops keep the chandelier and island visible without a desktop payload.
for i in (1, 5, 13, 137):
    with Image.open(dest / f'{i}.webp') as im:
        ImageOps.fit(im,(670,990),centering=(.60,.5)).save(dest/f'{i}-portrait.webp',quality=76)
for i in (1, 5, 13, 137, 161, 179):
    with Image.open(dest / f'{i}.webp') as im:
        im.thumbnail((1024,1152))
        im.save(dest/f'{i}-medium.webp',quality=76)
