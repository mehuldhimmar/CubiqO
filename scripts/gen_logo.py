#!/usr/bin/env python3
"""Generate the CubiqO block logo as a high-res PNG."""
from PIL import Image, ImageDraw, ImageFont
import os

# CubiqO branded palette (matches src/ui/theme.ts blockPalette)
PALETTE = ['#4F8CFF', '#FF6B6B', '#57D9A3', '#B388FF', '#FFC94D', '#4DD0E1']
WORD = 'CubiqO'
TEXT_COLOR = '#0F1220'   # dark text on colored blocks
BG_COLOR = '#0F1220'     # app background (transparent outside blocks? keep solid dark)

# Canvas geometry
BLOCK_SIZE = 380
GAP = 48
RADIUS = 96
PAD = 80  # outer padding around the whole word

total_w = PAD * 2 + len(WORD) * BLOCK_SIZE + (len(WORD) - 1) * GAP
total_h = PAD * 2 + BLOCK_SIZE

canvas = Image.new('RGBA', (total_w, total_h), (0, 0, 0, 0))
draw = ImageDraw.Draw(canvas)

# Try to load a bold font for letters
def load_font(size):
    for path in [
        '/System/Library/Fonts/Supplemental/Arial Bold.ttf',
        '/System/Library/Fonts/Supplemental/Arial.ttf',
        '/System/Library/Fonts/Helvetica.ttc',
        '/Library/Fonts/Arial Bold.ttf',
    ]:
        if os.path.exists(path):
            try:
                return ImageFont.truetype(path, size)
            except Exception:
                continue
    return ImageFont.load_default()

font = load_font(int(BLOCK_SIZE * 0.62))

for i, ch in enumerate(WORD):
    x = PAD + i * (BLOCK_SIZE + GAP)
    y = PAD
    color = PALETTE[i % len(PALETTE)]

    # Rounded rectangle block with subtle inner highlight (top) + shadow (bottom)
    # Outer rounded rect (block)
    draw.rounded_rectangle(
        [x, y, x + BLOCK_SIZE, y + BLOCK_SIZE],
        radius=RADIUS, fill=color,
    )
    # Inner top highlight for a glassy/3d look
    hl = Image.new('RGBA', (BLOCK_SIZE, BLOCK_SIZE), (0, 0, 0, 0))
    hd = ImageDraw.Draw(hl)
    hd.rounded_rectangle(
        [0, 0, BLOCK_SIZE, int(BLOCK_SIZE * 0.42)],
        radius=RADIUS, fill=(255, 255, 255, 40),
    )
    canvas.paste(hl, (x, y), hl)
    # Inner bottom shade for depth
    sh = Image.new('RGBA', (BLOCK_SIZE, BLOCK_SIZE), (0, 0, 0, 0))
    sd = ImageDraw.Draw(sh)
    sd.rounded_rectangle(
        [0, int(BLOCK_SIZE * 0.62), BLOCK_SIZE, BLOCK_SIZE],
        radius=RADIUS, fill=(0, 0, 0, 36),
    )
    canvas.paste(sh, (x, y), sh)

    # Letter
    bbox = draw.textbbox((0, 0), ch, font=font)
    tw = bbox[2] - bbox[0]
    th = bbox[3] - bbox[1]
    tx = x + (BLOCK_SIZE - tw) / 2 - bbox[0]
    ty = y + (BLOCK_SIZE - th) / 2 - bbox[1]
    draw.text((tx, ty), ch, font=font, fill=TEXT_COLOR)

out = 'src/assets/logo.png'
os.makedirs('src/assets', exist_ok=True)
canvas.save(out)
print('Wrote', out, canvas.size, 'aspect', round(canvas.size[0] / canvas.size[1], 3))
