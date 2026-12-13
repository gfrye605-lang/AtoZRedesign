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

dimensions = {p.stem: Image.open(p).size for p in sorted(dest.glob('*.webp'))}
Path('content/dimensions.json').write_text(json.dumps(dimensions, indent=2)+'\n')
