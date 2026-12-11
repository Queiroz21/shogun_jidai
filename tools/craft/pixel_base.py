# Base de pixel art compartilhada pelos geradores de bentos e peixes.
from PIL import Image, ImageDraw
import math, random
RANKC = {"E": (150,150,150), "D": (70,170,80), "C": (60,130,220), "B": (150,80,210), "A": (240,150,40), "S": (220,50,50), "SS": (240,110,190)}
RI = {r: i for i, r in enumerate(["E","D","C","B","A","S","SS"])}
def mul(c, k): return tuple(max(0, min(255, int(v * k))) for v in c[:3])
def mix(a, b, t): return tuple(int(a[i] * (1 - t) + b[i] * t) for i in range(3))

class Px:
    """Tela de pixel art: desenha partes com cor, depois aplica luz de cima/esquerda e contorno."""
    def __init__(self, n):
        self.n = n; self.img = Image.new("RGBA", (n, n), (0, 0, 0, 0)); self.d = ImageDraw.Draw(self.img)
    def ell(self, x0, y0, x1, y1, c): self.d.ellipse([x0, y0, x1, y1], fill=c + (255,))
    def rect(self, x0, y0, x1, y1, c): self.d.rectangle([x0, y0, x1, y1], fill=c + (255,))
    def poly(self, pts, c): self.d.polygon(pts, fill=c + (255,))
    def line(self, pts, c, w=1): self.d.line(pts, fill=c + (255,), width=w)
    def px(self, x, y, c):
        if 0 <= x < self.n and 0 <= y < self.n: self.img.putpixel((int(x), int(y)), c + (255,))
    def shade(self):
        p = self.img.load(); n = self.n
        for y in range(n):
            for x in range(n):
                r, g, b, a = p[x, y]
                if a < 200: continue
                up = y > 0 and p[x, y - 1][3] < 200
                down = y < n - 1 and p[x, y + 1][3] < 200
                if up: p[x, y] = mul((r, g, b), 1.28) + (a,)
                elif down: p[x, y] = mul((r, g, b), .72) + (a,)
    def outline(self, col=(24, 20, 26)):
        src = self.img.copy(); s = src.load(); p = self.img.load(); n = self.n
        for y in range(n):
            for x in range(n):
                if s[x, y][3] > 0: continue
                if any(0 <= x + dx < n and 0 <= y + dy < n and s[x + dx, y + dy][3] >= 200 for dx, dy in ((1,0),(-1,0),(0,1),(0,-1))):
                    p[x, y] = col + (255,)
    def under(self, layer):  # coloca uma camada (sombra/aura) por baixo
        base = layer.copy(); base.alpha_composite(self.img); self.img = base; self.d = ImageDraw.Draw(self.img)
    def badge(self, rank):
        n = self.n; c = RANKC[rank]; x0, y0 = n - 7, n - 7
        self.rect(x0, y0, x0 + 5, y0 + 5, (20, 18, 24)); self.rect(x0 + 1, y0 + 1, x0 + 4, y0 + 4, c)
        for x in range(x0 + 1, x0 + 5): self.px(x, y0 + 1, mul(c, 1.35))
        if rank == 'SS': self.rect(x0 + 2, y0 + 2, x0 + 3, y0 + 3, (255, 240, 250))
    def sparkle(self, x, y, c=(255, 255, 240), big=False):
        for dx, dy in ((0,0),(1,0),(-1,0),(0,1),(0,-1)) + (((2,0),(-2,0),(0,2),(0,-2)) if big else ()):
            self.px(x + dx, y + dy, c if (dx, dy) == (0, 0) else mul(c, .85))
    def save(self, path, scale=1):
        im = self.img if scale == 1 else self.img.resize((self.n * scale, self.n * scale), Image.NEAREST)
        im.save(path)

def ground_shadow(n, cx, cy, rx, ry, alpha=95):
    l = Image.new("RGBA", (n, n), (0, 0, 0, 0)); ImageDraw.Draw(l).ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=(0, 0, 0, alpha)); return l
def aura_layer(n, cx, cy, r, col, alpha):
    l = Image.new("RGBA", (n, n), (0, 0, 0, 0)); p = l.load()
    for y in range(n):
        for x in range(n):
            d = math.hypot(x - cx, y - cy)
            if d < r: p[x, y] = col + (int(alpha * (1 - d / r)),)
    return l
