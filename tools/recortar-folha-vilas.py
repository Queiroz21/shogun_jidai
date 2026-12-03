# Recorta a folha de ícones (7 escalas x 7 cores) e tira o fundo verde.
import sys, os
import numpy as np
from PIL import Image
src, out = sys.argv[1], sys.argv[2]; os.makedirs(out, exist_ok=True)
sheet = np.asarray(Image.open(src).convert("RGB")).astype(float)
BG = np.array([74, 94, 52.]); NAVY = np.array([17, 24, 39.])
SCALES = ["assentamento","povoado","vilarejo","aldeia","aldeia-oculta","pais","reino"]
COLORS = ["vermelho","laranja","amarelo","verde","azul","roxo","preto"]
ROW_Y = [61,301,541,781,1021,1261,1501]; ROW_H = 231
for r, scale in enumerate(SCALES):
    for c, color in enumerate(COLORS):
        x0 = 200 + 240*c; x1 = x0 + 240
        if c == 0: x0 = 196
        if c == 6: x1 = 1886
        cell = sheet[ROW_Y[r]+5:ROW_Y[r]+ROW_H-5, x0+5:x1-5]
        dist = np.minimum(np.sqrt(((cell - BG)**2).sum(axis=2)), np.sqrt(((cell - NAVY)**2).sum(axis=2)))
        # verde do fundo (e brilho amarelado do Reino, que é verde clareado) some; o resto fica
        green_ish = (cell[:,:,1] > cell[:,:,0]) & (cell[:,:,1] > cell[:,:,2]+15) & (np.abs(cell[:,:,0]-cell[:,:,1]) < 45)
        alpha = np.clip((dist - 10) / 22, 0, 1)
        if scale == "reino":
            R, G, B = cell[:,:,0], cell[:,:,1], cell[:,:,2]
            glow = (np.abs(R-G) < 25) & (G-B > 30) & (R < 175) & (B < 110)
            alpha = np.where(glow, 0, alpha)
        a = (alpha*255).astype(np.uint8)
        # remove o "fundo" das linhas/colunas vizinhas: corta pela caixa dos pixels opacos
        ys, xs = np.where(a > 200)
        if len(xs) == 0: continue
        pad = 2
        y0, y1 = max(ys.min()-pad,0), min(ys.max()+pad+1, a.shape[0]); xa, xb = max(xs.min()-pad,0), min(xs.max()+pad+1, a.shape[1])
        rgba = np.dstack([cell, a]).astype(np.uint8)[y0:y1, xa:xb]
        img = Image.fromarray(rgba, "RGBA")
        img.save(os.path.join(out, f"{scale}-{color}.png"), optimize=True)
print("ok")
