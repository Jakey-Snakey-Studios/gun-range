"""Cut one Poly Haven sky into what the game needs: a 150 degree band for the picture and a small turned HDR for the light.
python tools/make_sky.py <folder> <name> <view centre 0..1> <out name>   prints the sun's direction for venues.js"""
import sys, math, numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
D, n, c, out = sys.argv[1], sys.argv[2], float(sys.argv[3]), sys.argv[4]
im = Image.open(f'{D}/{n}_tm.jpg').convert('RGB'); a = np.asarray(im); h, w = a.shape[:2]
a = np.roll(a, int(w * (0.5 - c)), axis=1); bw = int(w * 150 / 360)
b = a[int(h * 30 / 180):int(h * 96 / 180), w // 2 - bw // 2:w // 2 + bw // 2][:, ::-1]
Image.fromarray(b).resize((3400, 1496), Image.LANCZOS).save(f'assets/hdri/{out}_band.webp', quality=86, method=6)
raw = open(f'{D}/{n}_1k.hdr', 'rb').read(); i = raw.index(b'\n\n') + 2; j = raw.index(b'\n', i); _, H, _, W = raw[i:j].split(); H, W = int(H), int(W); p = j + 1
E = np.zeros((H, W, 4), np.uint8)
for y in range(H):
    assert raw[p] == 2 and raw[p + 1] == 2; p += 4
    for k in range(4):
        x = 0
        while x < W:
            m = raw[p]; p += 1
            if m > 128: E[y, x:x + m - 128, k] = raw[p]; p += 1; x += m - 128
            else: E[y, x:x + m, k] = np.frombuffer(raw, np.uint8, m, p); p += m; x += m
F = E[..., :3].astype(np.float64) * np.exp2(E[..., 3:].astype(np.float64) - 136)
L = F.sum(2); sy, sx = np.unravel_index(L.argmax(), L.shape); d = ((sx + .5) / W - c) * 2 * math.pi; el = math.pi / 2 - (sy + .5) / H * math.pi
print(n, 'sun', [round(v, 3) for v in (math.sin(d) * math.cos(el), math.sin(el), -math.cos(d) * math.cos(el))], 'elevation', round(math.degrees(el)))
F = np.minimum(F, 60)   # the sun itself is a real light in the game
F = np.roll(F, int(W * (0.25 - c)), axis=1).reshape(H // 2, 2, W // 2, 2, 3).mean((1, 3))
print('mean light', F.mean((0, 1)).round(2)); mx = F.max(2); e = np.ceil(np.log2(np.maximum(mx, 1e-9))); o = np.zeros((*mx.shape, 4), np.uint8); o[..., :3] = np.clip(F * np.exp2(8 - e)[..., None], 0, 255); o[..., 3] = e + 128
open(f'assets/hdri/{out}.hdr', 'wb').write(b'#?RADIANCE\nFORMAT=32-bit_rle_rgbe\n\n-Y %d +X %d\n' % mx.shape + o.tobytes())
