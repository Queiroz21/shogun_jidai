import sys, os
from PIL import Image, ImageDraw
T = 34
SRC = sys.argv[1]; OUT = sys.argv[2]; os.makedirs(OUT, exist_ok=True)
def img(n): return Image.open(os.path.join(SRC, n + ".png")).convert("RGBA")
def b(n): return img("_" + n + "-inteiro")

def scene(n, ground, items, wall=None):
    """n: tamanho em tiles; items: (nome, col, row) com col/row em tiles (podem ser .5)"""
    c = Image.new("RGBA", (n*T, n*T))
    for y in range(n):
        for x in range(n):
            c.alpha_composite(img(f"{ground}-{(x*7+y*3)%3+1 if ground!='grama-escura' else (x+y)%2+1}"), (x*T, y*T))
    if wall:
        kind = wall
        for i in range(n):
            for (x, y, t) in [(i,0,"h"),(i,n-1,"h"),(0,i,"v"),(n-1,i,"v")]:
                tt = "canto" if (x in (0,n-1) and y in (0,n-1)) else t
                c.alpha_composite(img(f"{kind}-{tt}"), (x*T, y*T))
    for name, x, y in items:
        im = b(name[1:]) if name.startswith("@") else img(name)
        c.alpha_composite(im, (int(x*T), int(y*T)))
    return c

def finish(c, name, size=128, border=(234,214,160,255)):
    c = c.resize((size-8, size-8), Image.LANCZOS)
    out = Image.new("RGBA", (size, size))
    mask = Image.new("L", (size, size)); ImageDraw.Draw(mask).rounded_rectangle((0,0,size-1,size-1), 18, fill=255)
    bg = Image.new("RGBA", (size, size), border)
    out.paste(bg, (0,0), mask)
    inner = Image.new("L", (size-8, size-8)); ImageDraw.Draw(inner).rounded_rectangle((0,0,size-9,size-9), 14, fill=255)
    out.paste(c, (4,4), inner)
    out.save(os.path.join(OUT, name + ".png"), optimize=True)

G="grama"
# ----- Escalas da vila -----
finish(scene(3, G, [("@tenda",0,0.4),("fogueira",1.2,1.9),("lenha",2,2),("arvore-1",2,0)]), "escala-assentamento")
finish(scene(4, G, [("@casa-3",0.2,0.3),("@tenda",2,1),("fogueira",1.5,3),("arvore-2",3,3),("poco",0.3,3)]), "escala-povoado")
finish(scene(5, G, [("@casa-3",0,0.2),("@casa-1",2,0.2),("@casa-2",1,2.6),("poco",3.8,2.2),("arvore-1",4,0.2),("carroca",0.1,4)], ), "escala-vilarejo")
finish(scene(6, G, [("@casa-1",0.4,0.3),("@loja",2.8,0.3),("@casa-2",0.4,3),("@casa-3",3.4,3),("lanterna-pedra",2.6,3.6),("poco",2.6,4.6)], wall="palicada"), "escala-aldeia")
finish(scene(7, "grama-escura", [("@dojo",1,0.6),("@casa-1",0.6,4.2),("@casa-2",3.9,4.2),("bandeira",3.2,5.6),("lanterna-pedra",3.2,4.5)], wall="muro-pedra"), "escala-aldeia-oculta")
finish(scene(8, G, [("@templo",1.6,0.6),("@torre",0.4,4.6),("@torre",4.6,4.6),("@casa-cha",2.4,4.8),("bandeira",1.2,0.6),("bandeira",6.4,0.6)], wall="muro-branco"), "escala-pais")
finish(scene(9, "grama-escura", [("@templo",2,0.6),("@torre",0.4,0.6),("@torre",6,0.6),("@dojo",0.7,4.2),("@torii",6,5.2),("bandeira",4.2,4.6),("bandeira",5.2,4.6),("lanterna-pedra",6.2,4.4)], wall="muro-pedra"), "escala-reino")
# ----- Outros tipos -----
finish(scene(5, G, [("@dojo",-0.5,0.8),("suporte-armas",3.8,0.4) if os.path.exists(os.path.join(SRC,"suporte-armas.png")) else ("barril",4,0.4)]), "tipo-dojo")
finish(scene(3, G, [("bandeira",1,0.5),("palicada-h",0,2),("palicada-h",1,2),("palicada-h",2,2),("arbusto-2",0,0),("arvore-1",2,0.2)]), "tipo-territorio")
finish(scene(3, G, [("placa",1,1),("lanterna-pedra",0.1,0.6),("flores-1",2,2),("arbusto-1",2,0)]), "tipo-ponto")
finish(scene(3, "terra", [("fogueira",1,1.1),("lampiao",0.2,0.2),("lampiao",2,0.2),("bandeira",0.2,2),("sino",2,2)]), "tipo-evento")
finish(scene(3, "terra", [("@tenda-bandidos",0,0.3),("fogueira",1.1,2),("ossos",2.1,2.1),("caixa",0.1,2)]), "tipo-bandidos")
finish(scene(3, "terra", [("rocha-1",0,0),("rocha-2",1,0),("rocha-3",2,0),("pedra-obj-4",0,0.6),("pedra-obj-5",2,0.6),("ossos",1,1.3),("pedra-obj-1",0,2),("cogumelo-1",2,2),("arvore-seca-1",1,2)]), "tipo-covil")
finish(scene(3, "grama-escura", [("bambu-1",0,0),("bambu-2",1,0),("bambu-1",2,0),("bau",1,1.2),("arbusto-3",0,2),("arbusto-4",2,2),("bambu-2",0,1)]), "tipo-esconderijo")
finish(scene(3, "terra", [("muro-pedra-canto",0,0),("muro-pedra-h",1,0),("pedra-obj-2",2,0),("muro-pedra-v",0,1),("estatua",1.2,1.2),("pedra-obj-3",2,2),("toco",0,2)]), "tipo-ruinas")
finish(scene(3, G, [("@torii",0,0.2),("lanterna-pedra",0.1,2),("lanterna-pedra",2,2),("cerejeira-1",1,2)]), "tipo-santuario")
finish(scene(3, G, [("@torre",0,0),("bandeira",2.2,2)]), "tipo-adm", border=(255,179,71,255))
