# Procedural, tileable fabric / skin-detail textures for build_person_v2.py (numpy only; baked into the GLB as small images).
# Every generator returns (colour HxWx3 in sRGB 0..1, height HxW 0..1). normal_from_height() makes a tangent-space normal map.
import numpy as np


def _grid(n):
    y, x = np.mgrid[0:n, 0:n] / n
    return x, y


def blur(a, k=1):
    for _ in range(k):
        a = (a + np.roll(a, 1, 0) + np.roll(a, -1, 0) + np.roll(a, 1, 1) + np.roll(a, -1, 1)) / 5.0
    return a


def noise(n, cells, seed=0, octaves=3):
    rng = np.random.RandomState(seed)
    out = np.zeros((n, n)); amp = 1.0; tot = 0
    for o in range(octaves):
        c = cells * (2 ** o)
        g = rng.rand(c, c)
        idx = (np.arange(n) * c / n)
        i0 = idx.astype(int); f = idx - i0; f = f * f * (3 - 2 * f)
        i1 = (i0 + 1) % c
        a = g[np.ix_(i0, i0)] * (1 - f)[None, :] * (1 - f)[:, None] + g[np.ix_(i0, i1)] * f[None, :] * (1 - f)[:, None]
        b = g[np.ix_(i1, i0)] * (1 - f)[None, :] * f[:, None] + g[np.ix_(i1, i1)] * f[None, :] * f[:, None]
        out += (a + b) * amp; tot += amp; amp *= 0.5
    return out / tot


def normal_from_height(h, strength=2.0):
    dx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * 0.5
    dy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * 0.5
    n = h.shape[0]
    nx, ny, nz = -dx * strength * n / 64, dy * strength * n / 64, np.ones_like(h)   # image y runs down; glTF +Y up
    l = np.sqrt(nx * nx + ny * ny + nz * nz)
    return np.stack([nx / l * 0.5 + 0.5, ny / l * 0.5 + 0.5, nz / l * 0.5 + 0.5], -1)


def _seg_dist(px, py, a, b):
    ax, ay = a; bx, by = b; dx, dy = bx - ax, by - ay
    t = np.clip(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy), 0, 1)
    return np.hypot(px - (ax + t * dx), py - (ay + t * dy))


def tint(base, shade):
    """base: (r,g,b) 0..1, shade: HxW multiplier"""
    return np.clip(np.array(base)[None, None, :] * shade[..., None], 0, 1)


def hex2rgb(h):
    h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))


def knit(base, n=256, cols=5, rows=6, chunky=1.0, seed=1):
    """Stockinette V stitches: bright yarn tops, dark valleys, fibre fuzz."""
    x, y = _grid(n)
    h = np.zeros((n, n))
    u = (x * cols) % 1.0; v = (y * rows) % 1.0
    for du in (-1, 0, 1):
        for dv in (-1, 0, 1):
            uu = u - du; vv = v - dv
            for a, b in (((0.10, 0.98), (0.50, 0.04)), ((0.90, 0.98), (0.50, 0.04))):
                d = _seg_dist(uu, vv * 1.0, a, b)
                h = np.maximum(h, np.exp(-(d / (0.15 * chunky)) ** 2))
    fuzz = noise(n, 64, seed, 2)
    h = np.clip(h * 0.92 + fuzz * 0.10, 0, 1)
    shade = 0.74 + 0.30 * h + (fuzz - 0.5) * 0.08
    col = tint(base, shade)
    # yarn colour wobble so it is not flat
    wob = (noise(n, 8, seed + 3, 2) - 0.5) * 0.08
    col = np.clip(col * (1 + wob[..., None]), 0, 1)
    return col, h


def rib(base, n=256, ribs=8, seed=2):
    x, y = _grid(n)
    h = 0.5 + 0.5 * np.cos(x * ribs * 2 * np.pi)
    h = h ** 0.8
    fuzz = noise(n, 64, seed, 2)
    h = np.clip(h * 0.9 + fuzz * 0.1, 0, 1)
    return tint(base, 0.72 + 0.32 * h + (fuzz - 0.5) * 0.06), h


def denim(base, n=256, seed=3):
    x, y = _grid(n)
    k = 40
    warp = 0.5 + 0.5 * np.sin((x + y) * k * 2 * np.pi * 0.5)       # diagonal twill
    weft = 0.5 + 0.5 * np.sin((x - y * 0.5) * k * 2 * np.pi * 0.25)
    thr = noise(n, 128, seed, 1)
    h = np.clip(0.55 * warp + 0.25 * weft + 0.25 * thr, 0, 1)
    shade = 0.86 + 0.22 * h + (noise(n, 6, seed + 1, 3) - 0.5) * 0.10
    return tint(base, shade), h


def cord(base, n=256, ridges=6, seed=4):
    x, y = _grid(n)
    h = np.abs(np.sin(x * ridges * np.pi)) ** 0.5
    fuzz = noise(n, 96, seed, 1)
    h = np.clip(h * 0.9 + fuzz * 0.1, 0, 1)
    return tint(base, 0.68 + 0.42 * h + (fuzz - 0.5) * 0.06), h


def twill(base, n=256, seed=5):
    x, y = _grid(n)
    d = 0.5 + 0.5 * np.sin((x + y) * 48 * np.pi)
    fuzz = noise(n, 128, seed, 1)
    h = np.clip(d * 0.6 + fuzz * 0.4, 0, 1)
    return tint(base, 0.84 + 0.22 * h + (noise(n, 8, seed, 2) - 0.5) * 0.08), h


def pile(base, n=256, seed=6):
    """felt / fleece / faux fur trim: soft clumpy noise."""
    f1 = noise(n, 48, seed, 3); f2 = noise(n, 128, seed + 1, 1)
    h = np.clip(0.6 * f1 + 0.4 * f2, 0, 1)
    return tint(base, 0.95 + 0.13 * h), h


def hairstreak(base, n=256, seed=7, lighten=0.18):
    """strands run along image v (the hair falls with it); several tones."""
    rng = np.random.RandomState(seed)
    cols = rng.rand(n // 2); cols = np.interp(np.arange(n), np.linspace(0, n, n // 2 + 1)[:-1], cols) if False else cols
    x, y = _grid(n)
    s = noise(n, 1, seed, 1)   # unused anchor
    # anisotropic: noise stretched along v
    lines = np.zeros((n, n))
    for c, w in ((40, 0.5), (90, 0.3), (180, 0.2)):
        g = rng.rand(1, c); idx = (np.arange(n) * c / n).astype(int)
        lines += np.repeat(g[:, idx], n, 0) * w
    wave = noise(n, 4, seed + 2, 2)
    h = blur(np.clip(lines, 0, 1), 3)
    shade = 0.80 + lighten * 2.0 * h + (wave - 0.5) * 0.10
    return tint(base, shade), h


def stripes_colour(cols, n=64, repeat=1):
    out = np.zeros((n, 4, 3))
    for i in range(n):
        out[i, :, :] = cols[int(i / n * len(cols)) % len(cols)]
    return out


def iris_tex(iris_hex, n=256):
    """Iris seen from the front: dark limbal ring, colour streaks, lighter collar ring near the pupil, soft bottom glow."""
    x, y = _grid(n)
    cx, cy = (x - 0.5) * 2, (0.5 - y) * 2       # y up
    r = np.hypot(cx, cy); a = np.arctan2(cy, cx)
    base = np.array(hex2rgb(iris_hex))
    light = np.clip(base * 1.55 + 0.10, 0, 1); dark = base * 0.38
    rng = np.random.RandomState(11)
    streak = 0.5 + 0.5 * np.sin(a * 23 + rng.rand() * 6) * np.sin(a * 7 + 2) + (rng.rand(n, n) - 0.5) * 0.1
    streak = np.clip(streak, 0, 1)
    t = np.clip((r - 0.35) / 0.65, 0, 1)                 # 0 at pupil edge .. 1 at rim
    col = light[None, None, :] * (1 - t[..., None]) + base[None, None, :] * (t[..., None]) 
    col = col * (0.82 + 0.28 * streak[..., None])
    rim = np.clip((r - 0.80) / 0.20, 0, 1) ** 1.4
    col = col * (1 - rim[..., None]) + dark[None, None, :] * rim[..., None]
    glow = np.clip((-cy) * 0.5 + 0.2, 0, 1) * np.clip(1 - r, 0, 1) * 0.55   # warm light bouncing in the lower half
    col = np.clip(col + (light * 0.5)[None, None, :] * glow[..., None], 0, 1)
    top = np.clip(cy * 0.9 - 0.1, 0, 1) * 0.28                # shadow from the upper lid
    col = col * (1 - top[..., None])
    pupil = np.clip((0.40 - r) / 0.05, 0, 1)
    col = col * (1 - pupil[..., None]) + np.array([0.02, 0.012, 0.01])[None, None, :] * pupil[..., None]
    alpha = np.clip((1 - r) / 0.03, 0, 1)
    return np.dstack([col, alpha])


def eyewhite_tex(n=128):
    x, y = _grid(n)
    cx, cy = (x - 0.5) * 2, (0.5 - y) * 2
    r = np.hypot(cx, cy)
    col = np.ones((n, n, 3))
    edge = np.clip((r - 0.55) / 0.45, 0, 1) ** 1.6
    col = col * (1 - 0.14 * edge[..., None]) * np.array([0.99, 0.98, 1.0])[None, None, :]
    top = np.clip(cy * 0.9 - 0.05, 0, 1) ** 1.5 * 0.30                    # lid shadow
    col = col * (1 - top[..., None] * np.array([1.0, 1.0, 0.8])[None, None, :])
    corner = np.clip(np.abs(cx) - 0.7, 0, 1) * 1.8
    col = col + np.array([0.0, -0.05, -0.05])[None, None, :] * corner[..., None] * 0.6
    return np.dstack([np.clip(col, 0, 1), np.ones((n, n))])


def soft_disc(rgb, n=128, strength=0.85, power=2.0):
    x, y = _grid(n)
    r = np.hypot((x - 0.5) * 2, (y - 0.5) * 2)
    a = np.clip(1 - r, 0, 1) ** power * strength
    return np.dstack([np.broadcast_to(np.array(rgb), (n, n, 3)), a])
