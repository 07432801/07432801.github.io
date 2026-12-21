"""Generate original night-sky artwork. Requires numpy, scipy and Pillow."""
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy.ndimage import map_coordinates

OUTPUT = Path(__file__).resolve().parents[1] / "images"
WIDTH, HEIGHT = 1920, 1187
Y, X = np.mgrid[0:HEIGHT, 0:WIDTH].astype(np.float32)
x, y = X / WIDTH, Y / HEIGHT
rng = np.random.default_rng(318)


def smooth(a, b, value):
    t = np.clip((value - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def fractal(u, v, octaves=5):
    result = np.zeros((HEIGHT, WIDTH), dtype=np.float32)
    weight, total = 1.0, 0.0
    for octave in range(octaves):
        size = 12 * 2 ** octave
        grid = rng.random((size, size), dtype=np.float32)
        result += weight * map_coordinates(
            grid, [v * size, u * size], order=1, mode="grid-wrap"
        )
        total += weight
        weight *= 0.52
    return result / total


stops = np.array([
    [0, 3, 8, 24], [0.28, 9, 21, 51], [0.57, 23, 43, 81],
    [0.76, 53, 67, 108], [0.88, 104, 91, 126], [1, 31, 43, 72],
], dtype=np.float32)
sky = np.stack([np.interp(y, stops[:, 0], stops[:, c]) for c in (1, 2, 3)], axis=-1)
sky = sky.astype(np.float32)

# A faint, irregular band of distant starlight.
nebula = fractal(x * 2.1 + 0.3, y * 1.8 + 0.1, 6)
band = np.exp(-((y - (0.55 - 0.40 * x)) / 0.16) ** 2)
mist = (band * smooth(0.33, 0.72, nebula) * 0.32)[..., None]
sky = sky * (1 - mist) + np.array([103, 119, 180]) * mist

# Cloud banks illuminated along their upper edges.
for index, (low, high) in enumerate([(0.40, 0.83), (0.66, 0.98)]):
    field = fractal(x * (1.4 + index) + 0.4, y ** 1.5 * (2.2 + index))
    envelope = smooth(low, low + 0.12, y) * (1 - smooth(high - 0.09, high, y))
    density = smooth(0.47, 0.69, field) * envelope * (0.50 + index * 0.17)
    rim = np.clip(0.5 + (field - np.roll(field, 5, axis=0)) * 18, 0, 1)
    color = np.array([23, 34, 67]) + rim[..., None] * np.array([51, 58, 91])
    warm = np.exp(-((x - 0.72) / 0.32) ** 2 - ((y - 0.84) / 0.14) ** 2)
    color += warm[..., None] * np.array([32, 15, 12])
    alpha = density[..., None]
    sky = sky * (1 - alpha) + color * alpha

image = Image.fromarray(np.uint8(np.clip(sky, 0, 255))).convert("RGBA")
stars = Image.new("RGBA", image.size)
draw = ImageDraw.Draw(stars)
for _ in range(2700):
    px, py = rng.uniform(0, WIDTH), rng.uniform(0, HEIGHT * 0.79)
    radius = rng.choice([0.55, 0.85, 1.25, 1.9], p=[0.49, 0.35, 0.14, 0.02])
    opacity = int(rng.uniform(80, 235) * (1 - 0.42 * py / HEIGHT))
    color = (205, 221, 255, opacity) if rng.random() < 0.8 else (255, 219, 185, opacity)
    draw.ellipse((px - radius, py - radius, px + radius, py + radius), fill=color)
    if radius > 1.6:
        draw.line((px - 4, py, px + 4, py), fill=color, width=1)
        draw.line((px, py - 4, px, py + 4), fill=color, width=1)
image = Image.alpha_composite(image, stars)

# Layered distant ridges and a fine foreground treeline.
terrain = Image.new("RGBA", image.size)
draw = ImageDraw.Draw(terrain)
columns = np.arange(WIDTH)
for layer, color in enumerate([(30, 42, 74), (21, 33, 61), (12, 23, 45)]):
    knots = rng.uniform(-1, 1, 27)
    ridge = np.interp(columns, np.linspace(0, WIDTH, 27), knots)
    ridge += 0.20 * np.sin(columns / (29 + layer * 8))
    ridge += 0.08 * np.sin(columns / 9)
    height = HEIGHT * (0.89 + 0.041 * layer) + ridge * (34 - layer * 5)
    draw.polygon([(0, HEIGHT), *zip(columns, height), (WIDTH, HEIGHT)], fill=(*color, 255))
    if layer == 2:
        for px in range(0, WIDTH, 4):
            base = height[px] + 3
            tip = rng.uniform(5, 20)
            draw.polygon([(px - 3, base), (px, base - tip), (px + 3, base)], fill=(*color, 255))
image = Image.alpha_composite(image, terrain)
OUTPUT.mkdir(exist_ok=True)
image.convert("RGB").save(OUTPUT / "night-atmosphere.jpg", quality=91, optimize=True)

# Blue-hour and dusk variants retain the same landscape for the existing time cycle.
for filename, tint, amount in [
    ("blue-hour-sky.jpg", [39, 75, 123], 0.24),
    ("dusk-sky.jpg", [111, 70, 98], 0.18),
]:
    base = np.asarray(image.convert("RGB")).astype(np.float32)
    blend = (amount * (0.35 + 0.65 * y))[..., None]
    graded = base * (1 - blend) + np.array(tint) * blend
    Image.fromarray(np.uint8(np.clip(graded, 0, 255))).save(
        OUTPUT / filename, quality=90, optimize=True
    )

# A single meteor, with a tapered trail and a warm white head near the upper right.
head_x, head_y = 0.70, 0.19
tail_y = 0.42
t = np.clip((x - 0.13) / (head_x - 0.13), 0, 1)
center = tail_y + (head_y - tail_y) * t + 0.018 * np.sin(np.pi * t)
distance = np.abs(y - center)
window = ((x >= 0.13) & (x <= head_x)).astype(np.float32)
trail = np.exp(-(distance / (0.0018 + 0.012 * (1 - t))) ** 2) * window
trail *= np.maximum(0, np.sin(np.pi * t)) ** 0.55
halo = np.exp(-((x - head_x) / 0.045) ** 2 - ((y - head_y) / 0.065) ** 2)
core = np.exp(-((x - head_x) / 0.006) ** 2 - ((y - head_y) / 0.010) ** 2)
glow = np.exp(-(distance / 0.035) ** 2) * window * np.sin(np.pi * t) * 0.22
strength = np.clip(trail * 0.85 + halo * 0.64 + core + glow, 0, 1)[..., None]
rgb = np.asarray(image.convert("RGB")).astype(np.float32)
light = np.array([255, 222, 183]) + core[..., None] * np.array([0, 33, 72])
rgb = rgb * (1 - strength) + light * strength
hero = Image.fromarray(np.uint8(np.clip(rgb, 0, 255))).convert("RGBA")
sparks = Image.new("RGBA", hero.size)
draw = ImageDraw.Draw(sparks)
for _ in range(100):
    progress = rng.uniform(0.12, 0.96)
    px = (0.13 + (head_x - 0.13) * progress) * WIDTH
    py = (tail_y + (head_y - tail_y) * progress + 0.018 * np.sin(np.pi * progress)) * HEIGHT
    py += rng.normal(0, 12 * (1 - progress) + 2)
    length = rng.uniform(1, 8) * progress
    draw.line((px - length, py + length * 0.4, px, py), fill=(255, 218, 178, int(rng.uniform(45, 170))))
hero = Image.alpha_composite(hero, sparks)
hero.convert("RGB").save(OUTPUT / "night-hero.jpg", quality=92, optimize=True)
