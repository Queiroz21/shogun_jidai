"""Desenha assets/itens/fio-de-aco.png: um carretel de fio de aço com a ponta solta.
Uso: python tools/craft/gerar-sprite-fio.py assets/itens
"""
import sys
from PIL import Image
from pixel_base import Px, ground_shadow

ACO, CLARO, ESCURO, MADEIRA = (150, 162, 178), (222, 232, 242), (92, 102, 120), (146, 92, 50)
p = Px(40)
p.rect(10, 6, 29, 10, MADEIRA)
p.rect(10, 28, 29, 32, MADEIRA)
p.rect(12, 11, 27, 27, ACO)
p.shade()
for y in range(12, 28, 3):
    p.line([(12, y + 1), (27, y)], ESCURO)
    p.line([(13, y - 1), (22, y - 1)], CLARO)
p.outline()
ponta = [(28, 25), (33, 24), (35, 20), (33, 16), (35, 12), (37, 11)]
p.line(ponta, ESCURO, 2)
p.line(ponta, CLARO)
p.under(ground_shadow(40, 20, 34, 13, 3))
final = p.img.resize((80, 80), Image.NEAREST)
# O selo do rank E é o mesmo dos outros itens: copiado do Carvão.
selo = (62, 60, 78, 78)
final.paste(Image.open(f"{sys.argv[1]}/carvao.png").convert("RGBA").crop(selo), selo)
final.save(f"{sys.argv[1]}/fio-de-aco.png")
