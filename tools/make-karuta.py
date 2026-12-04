#!/usr/bin/env python3
"""カルタ の絵: ChatGPT の マゼンタ背景シートを 切り出して 透過 WebP にする。
使い方: python3 tools/make-karuta.py girl シート.png   # 2x2: ふつう・くちあき・せいかい・めをとじる
        python3 tools/make-karuta.py cards シート.png  # よこに 2 まい: ふだの おもて（→ ホームの アイコン）・ふだの うら
        python3 tools/make-karuta.py kana シート1.png シート2.png  # ふだの え 46 こ（よむ じゅん: 1 まいめ あ〜ね 24、2 まいめ の〜ん 22）
        python3 tools/make-karuta.py felt しつかん.png  # テーブルの フェルト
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


KANA_ROMA = ('a i u e o ka ki ku ke ko sa shi su se so ta chi tsu te to na ni nu ne '
             'no ha hi fu he ho ma mi mu me mo ya yu yo ra ri ru re ro wa wo n').split()
AI_DIR = os.path.join(ROOT, 'assets', 'aiueo')


def blobs(rgba):
    """え の かたまりを よむ じゅん（うえの ぎょうから、ひだり → みぎ）で かえす。
    ちいさい ぶひん（あわ・けむり など）は いちばん ちかい おおきい かたまりに まとめる。"""
    al = rgba[..., 3] > 40
    lab, n = ndi.label(ndi.binary_dilation(al, iterations=3))
    ids = np.arange(1, n + 1)
    sizes = ndi.sum(al, lab, ids)
    big = sizes.max()
    main = [j for j in ids if sizes[j - 1] >= 0.15 * big]
    small = [j for j in ids if 0.0005 * big <= sizes[j - 1] < 0.15 * big]
    cm = {j: ndi.center_of_mass(lab == j) for j in main}
    owner = {j: j for j in main}
    _, (iy, ix) = ndi.distance_transform_edt(~np.isin(lab, main), return_indices=True)
    for j in small:
        ys, xs = np.where(lab == j)
        owner[j] = lab[iy[ys[0], xs[0]], ix[ys[0], xs[0]]]
    items = []
    for j in main:
        m = al & np.isin(lab, [k for k, o in owner.items() if o == j])
        ys, xs = np.where(m)
        y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
        cut = rgba[y0:y1, x0:x1].copy(); cut[..., 3] = np.where(m[y0:y1, x0:x1], cut[..., 3], 0)
        items.append(((y0 + y1) / 2, (x0 + x1) / 2, y1 - y0, cut))
    items.sort(key=lambda t: t[0])
    h = np.median([c[2] for c in items])
    rows, cur = [], []
    for it in items:
        if cur and it[0] - np.mean([c[0] for c in cur]) > 0.45 * h:
            rows.append(cur); cur = []
        cur.append(it)
    rows.append(cur)
    return [c[3] for r in rows for c in sorted(r, key=lambda t: t[1])]


def kana(p1, p2):
    out = []
    for p, n in ((p1, 24), (p2, 22)):
        b = blobs(to_rgba(p))
        if len(b) != n:
            sys.exit('%s: え が %d こ（%d こ の はず）' % (p, len(b), n))
        out += b
    os.makedirs(AI_DIR, exist_ok=True)
    for name, cut in zip(KANA_ROMA, out):
        im = crop(cut, 2)
        s = 184 / max(im.size)
        im = im.resize((max(1, round(im.size[0] * s)), max(1, round(im.size[1] * s))), Image.LANCZOS)
        c = Image.new('RGBA', (192, 192), (0, 0, 0, 0)); c.paste(im, ((192 - im.size[0]) // 2, (192 - im.size[1]) // 2), im)
        save(c, os.path.join(AI_DIR, name + '.webp'))


def felt(path):
    im = Image.open(path).convert('RGB')
    im = im.resize((768, round(768 * im.size[1] / im.size[0])), Image.LANCZOS)
    os.makedirs(OUT, exist_ok=True)
    im.save(os.path.join(OUT, 'felt.webp'), 'WEBP', quality=78, method=6)
    print('assets/karuta/felt.webp', im.size)


if __name__ == '__main__':
    a = sys.argv[1:]
    if a[:1] == ['kana'] and len(a) == 3:
        kana(a[1], a[2])
    elif a[:1] in (['girl'], ['cards'], ['felt']) and len(a) == 2:
        {'girl': girl, 'cards': cards, 'felt': felt}[a[0]](a[1])
    else:
        sys.exit(__doc__)
