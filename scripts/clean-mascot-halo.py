"""Remove background-removal leftovers (white specks / pale haze) from mascot webp files, in place.

Usage: py scripts/clean-mascot-halo.py public/mascots/whale/great.webp [...] [--enclosed-min-area 300]
Back up originals first (ke-hoach/sao-luu-mascot/). Needs Pillow, numpy, scipy.
"""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage

BRIGHT, SAT_MAX, CLEAR_A, ISLAND_MAX = 215, 0.10, 30, 40


def white_edge(a):
    """Controller metric: sampled (step 2) opaque near-white pixels with a 4-neighbour alpha<30."""
    al, rgb = a[..., 3].astype(int), a[..., :3].astype(int)
    h, w = al.shape
    n = 0
    for y in range(1, h - 1, 2):
        for x in range(1, w - 1, 2):
            if al[y, x] > 200 and (rgb[y, x] > 235).all() and min(al[y - 1, x], al[y + 1, x], al[y, x - 1], al[y, x + 1]) < 30:
                n += 1
    return n


def clean(a, enclosed_min_area=0):
    rgb = a[..., :3].astype(float)
    al = a[..., 3]
    mx, mn = rgb.max(-1), rgb.min(-1)
    pale = (rgb.mean(-1) > BRIGHT) & ((mx - mn) / np.maximum(mx, 1) < SAT_MAX)
    clear = al < CLEAR_A
    # Flood from transparency through pale pixels only; the coloured outline stops it, so the belly/pages stay.
    lab, _ = ndimage.label(clear | pale)
    hit = np.unique(lab[clear])
    halo = np.isin(lab, hit[hit > 0]) & pale
    # Tiny islands left floating in transparency that are mostly pale (coloured confetti is kept).
    solid = (al >= CLEAR_A) & ~halo
    ilab, n = ndimage.label(solid, structure=np.ones((3, 3)))
    if n:
        idx = np.arange(1, n + 1)
        size = ndimage.sum(np.ones_like(al), ilab, idx)
        pale_frac = ndimage.mean(pale, ilab, idx)
        drop = idx[(size < ISLAND_MAX) & (pale_frac > 0.5)]
        halo |= np.isin(ilab, drop)
    if enclosed_min_area:
        # Opt-in: large pale pockets fully enclosed by artwork (e.g. rest.webp behind the tassel).
        # Only cool-tinted ones (mean R <= mean G): the old background was mint, book pages are warm cream.
        pale12 = (rgb.mean(-1) > BRIGHT) & ((mx - mn) / np.maximum(mx, 1) < 0.12) & ~clear & ~halo
        plab, pn = ndimage.label(pale12)
        for i in range(1, pn + 1):
            m = plab == i
            if m.sum() > enclosed_min_area and not (ndimage.binary_dilation(m) & clear).any():
                r, g = rgb[m, 0].mean(), rgb[m, 1].mean()
                if r <= g:
                    halo |= m
    out = a.copy()
    out[..., 3][halo] = 0
    # 1px alpha feather on pixels touching what was cleared.
    ring = ndimage.binary_dilation(halo) & ~halo
    soft = ndimage.uniform_filter(out[..., 3].astype(float), 3)
    out[..., 3][ring] = np.minimum(out[..., 3][ring], soft[ring]).astype(np.uint8)
    return out, int(halo.sum())


if __name__ == "__main__":
    import argparse
    ap = argparse.ArgumentParser()
    ap.add_argument("files", nargs="+")
    ap.add_argument("--enclosed-min-area", type=int, default=0, help="also clear enclosed cool-pale pockets larger than this (0 = off)")
    args = ap.parse_args()
    for p in args.files:
        im = Image.open(p).convert("RGBA")
        a = np.array(im)
        out, n = clean(a, args.enclosed_min_area)
        assert out.shape == a.shape
        Image.fromarray(out, "RGBA").save(p, "WEBP", quality=95, method=6, exact=False)
        print(f"{p}: cleared {n} px, white-edge {white_edge(a)} -> {white_edge(np.array(Image.open(p).convert('RGBA')))}")
