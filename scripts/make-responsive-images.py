"""Generate responsive WebP variants and the Open Graph card from the source art.

Inputs live in src/assets; outputs are written next to them with a width suffix.
Requires Pillow with WebP support. Run with: python scripts/make-responsive-images.py
"""
import os
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ASSETS = os.path.join(ROOT, 'src', 'assets')

# Hellebore never renders wider than ~180 CSS px, so 400w already covers 2x:
# only the home objects and the interior ornaments need two steps.
JOBS = [
    ('dossier.webp', [400, 800]),
    ('notebook.webp', [400, 800]),
    ('envelope.webp', [400, 800]),
    ('hellebore.webp', [400]),
    ('art-nouveau-hellebore.webp', [400, 620]),
    ('desk.webp', [900]),
]


def resize_job(name, widths):
    src_path = os.path.join(ASSETS, name)
    with Image.open(src_path) as img:
        img.load()
        original = img.size
        for width in widths:
            if width >= original[0]:
                continue
            height = round(original[1] * width / original[0])
            out_name = '%s-%d.webp' % (name.rsplit('.', 1)[0], width)
            out_path = os.path.join(ASSETS, out_name)
            resized = img.resize((width, height), Image.LANCZOS)
            resized.save(out_path, 'WEBP', quality=80, method=6)
            print('%-42s %5dx%-5d %6.1f KB' % (
                out_name, width, height, os.path.getsize(out_path) / 1024))


def og_card():
    preview = os.path.join(ROOT, 'previews', 'home-desktop.png')
    if not os.path.exists(preview):
        print('skip og.png (no previews/home-desktop.png)')
        return
    target = (1200, 630)
    with Image.open(preview) as img:
        img = img.convert('RGB')
        ratio = target[0] / target[1]
        width, height = img.size
        crop_h = round(width / ratio)
        top = max(0, (height - crop_h) // 2)
        img = img.crop((0, top, width, min(height, top + crop_h)))
        img = img.resize(target, Image.LANCZOS)
        # JPEG keeps the card small enough for crawlers to fetch reliably.
        out_path = os.path.join(ROOT, 'public', 'og.jpg')
        img.save(out_path, 'JPEG', quality=84, optimize=True, progressive=True)
        print('%-42s %5dx%-5d %6.1f KB' % (
            'og.jpg', target[0], target[1], os.path.getsize(out_path) / 1024))


def main():
    for name, widths in JOBS:
        resize_job(name, widths)
    og_card()
    print('done')


if __name__ == '__main__':
    main()
