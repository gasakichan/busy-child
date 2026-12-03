#!/usr/bin/env python3
"""カルタ の絵: ChatGPT の マゼンタ背景シートを 切り出して 透過 WebP にする。
使い方: python3 tools/make-karuta.py girl シート.png   # 2x2: ふつう・くちあき・せいかい・めをとじる
        python3 tools/make-karuta.py cards シート.png  # よこに 2 まい: ふだの おもて（→ ホームの アイコン）・ふだの うら
 → assets/karuta/girl-{normal,talk,happy,closed}.webp（4 まいとも おなじ わく。くちぱくで ずれない）
 → assets/ico/karuta.webp（192px）・assets/karuta/back.webp
元シートは リポジトリに 置かない。キーイングは make-kao.py と 同じ（関数を コピー。make-kao.py は import すると 走るため）。"""
import os
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
OUT = os.path.join(ROOT, 'assets', 'karuta')
ICO_DIR = os.path.join(ROOT, 'assets', 'ico')
OUTLINE_M = -35.0

def key(a):
    return np.minimum(a[..., 0], a[..., 2]) - a[..., 1]


def to_rgba(path):
    a = np.asarray(Image.open(path).convert('RGB')).astype(np.float32)
    m = key(a)
    bgc = np.median(a[m > 200], axis=0)
    bgm = float(np.median(m[m > 200]))
    bg = m > 150
    bg = ndi.binary_opening(bg, iterations=1) | (m > 215)
    near = ndi.binary_dilation(bg, iterations=3) & ~bg
    alpha = np.where(bg, 0.0, 1.0)
    e = near & (m > OUTLINE_M)
    alpha[e] = np.clip((bgm - m[e]) / (bgm - OUTLINE_M), 0, 1)
    alpha[near & ~e] = 1.0
    alpha = np.clip((alpha - 0.08) / 0.84, 0, 1)
    k = np.maximum(alpha, 1e-3)[..., None]
    fg = np.clip((a - (1 - k) * bgc) / k, 0, 255)
    solid = alpha > 0.98
    idx = ndi.distance_transform_edt(~solid, return_distances=False, return_indices=True)
    nearest = a[idx[0], idx[1]]
    edge = (alpha > 0) & (alpha < 0.98)
    fg = np.where(edge[..., None], 0.55 * nearest + 0.45 * fg, fg)
    ex = np.minimum(fg[..., 0], fg[..., 2]) - fg[..., 1]
    spill = edge & (ex > 0)
    fg[..., 0] = np.where(spill, fg[..., 0] - ex * 0.6, fg[..., 0])
    fg[..., 2] = np.where(spill, fg[..., 2] - ex * 0.6, fg[..., 2])
    return np.dstack([np.clip(fg, 0, 255), alpha * 255]).astype(np.uint8)


def clean(rgba):
    """小さなごみ（元絵の端のかけら）を消す。大きな塊の近く（60px 以内）の小片は残す。"""
    al = rgba[..., 3].astype(np.float32) / 255
    lab, nl = ndi.label(al > 0.16)
    if nl == 0:
        return rgba, None
    ids = np.arange(1, nl + 1)
    sizes = ndi.sum(np.ones_like(al), lab, ids)
    big = sizes.max()
    main = ids[sizes >= 0.1 * big]
    near = ndi.binary_dilation(np.isin(lab, main), iterations=60)
    keep = [j for j in ids if sizes[j - 1] >= max(30, 0.003 * big) and (near[lab == j].any())]
    mask = np.isin(lab, keep)
    out = rgba.copy()
    out[..., 3] = np.where(mask, out[..., 3], 0)
    return out, mask


def crop(rgba, pad=2):
    ys, xs = np.where(rgba[..., 3] > 40)
    y0, y1, x0, x1 = max(0, ys.min() - pad), ys.max() + 1 + pad, max(0, xs.min() - pad), xs.max() + 1 + pad
    return Image.fromarray(rgba[y0:y1, x0:x1], 'RGBA')


def save(img, path):
    img.save(path, 'WEBP', quality=88, method=6)
    print(os.path.relpath(path, ROOT), img.size)


def girl(path):
    rgba = to_rgba(path)
    H, W = rgba.shape[:2]
    cells = []
    for r in range(2):
        for c in range(2):
            cell = rgba[r * H // 2:(r + 1) * H // 2, c * W // 2:(c + 1) * W // 2]
            cell, _ = clean(cell)
            cells.append(cell)
    # 4 まいの bbox を あわせた わくで きる（くちぱくで いちが うごかない）
    hh = min(x.shape[0] for x in cells); ww = min(x.shape[1] for x in cells)
    cells = [x[:hh, :ww] for x in cells]
    m = np.zeros((hh, ww), bool)
    for x in cells:
        m |= x[..., 3] > 40
    ys, xs = np.where(m)
    y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    os.makedirs(OUT, exist_ok=True)
    tw = 360
    for name, x in zip(['normal', 'talk', 'happy', 'closed'], cells):
        im = Image.fromarray(x[y0:y1, x0:x1], 'RGBA')
        im = im.resize((tw, round(tw * (y1 - y0) / (x1 - x0))), Image.LANCZOS)
        save(im, os.path.join(OUT, 'girl-' + name + '.webp'))


def cards(path):
    rgba = to_rgba(path)
    H, W = rgba.shape[:2]
    halves = [rgba[:, :W // 2], rgba[:, W // 2:]]
    front, _ = clean(halves[0]); back, _ = clean(halves[1])
    f = crop(front, 4); b = crop(back, 2)
    s = 192 / max(f.size)
    f = f.resize((round(f.size[0] * s), round(f.size[1] * s)), Image.LANCZOS)
    ico = Image.new('RGBA', (192, 192), (0, 0, 0, 0)); ico.paste(f, ((192 - f.size[0]) // 2, (192 - f.size[1]) // 2), f)
    save(ico, os.path.join(ICO_DIR, 'karuta.webp'))
    os.makedirs(OUT, exist_ok=True)
    b = b.resize((240, round(240 * b.size[1] / b.size[0])), Image.LANCZOS)
    save(b, os.path.join(OUT, 'back.webp'))


if __name__ == '__main__':
    if len(sys.argv) != 3 or sys.argv[1] not in ('girl', 'cards'):
        sys.exit(__doc__)
    (girl if sys.argv[1] == 'girl' else cards)(sys.argv[2])
