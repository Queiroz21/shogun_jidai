"""Ícones de restaurante e casa de chá do mapa mundi e o prédio "restaurante" do mapa local.
Tudo sai dos sprites de assets/predios/restaurante-e-casa-de-cha-*.png, para manter o mesmo traço.
Uso: python tools/paradas/gerar-icones-paradas.py (na raiz do projeto; precisa do Pillow)."""
from PIL import Image, ImageDraw

PREDIO = "assets/predios/restaurante-e-casa-de-cha-{}.png"
S = 4  # desenha 4x maior e reduz, para o contorno ficar liso
PRETO = (28, 18, 14, 255)


def camada(tamanho, desenhar):
    grande = Image.new("RGBA", (tamanho[0] * S, tamanho[1] * S))
    desenhar(ImageDraw.Draw(grande))
    return grande.resize(tamanho, Image.LANCZOS)


def tigela(largura):
    """Tigela de lámen com hashis, vista de frente."""
    u = largura * S / 100
    p = lambda *v: [n * u for n in v]

    def desenhar(d):
        for x in (62, 74):  # hashis
            d.line(p(x, 34, x + 20, 2), fill=PRETO, width=int(9 * u))
            d.line(p(x, 34, x + 20, 2), fill=(214, 158, 92, 255), width=int(4 * u))
        d.pieslice(p(8, -8, 92, 78), 0, 180, fill=(196, 44, 34, 255), outline=PRETO, width=int(5 * u))
        d.rectangle(p(34, 72, 66, 84), fill=(150, 28, 24, 255), outline=PRETO, width=int(4 * u))
        d.arc(p(18, -2, 82, 66), 25, 155, fill=(250, 226, 170, 255), width=int(6 * u))
        d.ellipse(p(5, 24, 95, 46), fill=(250, 226, 170, 255), outline=PRETO, width=int(5 * u))
        d.ellipse(p(20, 28, 44, 41), fill=(255, 250, 240, 255), outline=(240, 120, 130, 255), width=int(4 * u))
        d.ellipse(p(46, 29, 68, 41), fill=(255, 176, 46, 255))
    return camada((largura, int(largura * .88)), desenhar)


def placa(largura):
    """Placa quadrada escura com a tigela, no lugar da placa de chá."""
    img = camada((largura, largura), lambda d: d.rounded_rectangle([0, 0, largura * S - 1, largura * S - 1], largura * S * .1,
                 fill=(43, 26, 18, 255), outline=(232, 184, 78, 255), width=int(largura * S * .09)))
    pote = tigela(int(largura * .74))
    img.alpha_composite(pote, ((largura - pote.width) // 2, (largura - pote.height) // 2))
    return img


def lanterna(altura):
    w = int(altura * .7)
    u = altura * S / 100

    def desenhar(d):
        d.line([35 * u, 0, 35 * u, 16 * u], fill=PRETO, width=int(6 * u))
        d.ellipse([4 * u, 16 * u, 66 * u, 88 * u], fill=(226, 52, 38, 255), outline=PRETO, width=int(7 * u))
        d.ellipse([20 * u, 30 * u, 50 * u, 76 * u], fill=(255, 150, 70, 255))
        d.rectangle([22 * u, 12 * u, 48 * u, 21 * u], fill=PRETO)
        d.rectangle([22 * u, 84 * u, 48 * u, 94 * u], fill=PRETO)
    return camada((w, altura), desenhar)


def colar(base, img, cx, cy):
    base.alpha_composite(img, (int(cx - img.width / 2), int(cy - img.height / 2)))


def salvar_icone(img, nome):
    img = img.crop(img.getbbox())
    img.resize((152, round(img.height * 152 / img.width)), Image.LANCZOS).save(f"assets/map-icons/{nome}.png")


# Prédio do restaurante no mapa local: mesmo prédio, placa e estandartes de tigela no lugar do chá.
predio = Image.open(PREDIO.format("laranja")).convert("RGBA")
colar(predio, placa(40), 247, 132)
for x, y in ((15, 272), (489, 275)):
    colar(predio, camada((16, 34), lambda d: d.rectangle([0, 0, 64, 136], fill=(196, 84, 24, 255))), x, y)
    colar(predio, tigela(17), x, y)
predio.save("assets/predios/restaurante-laranja.png")

# Ícone do restaurante: prédio, tigela grande no telhado e lanternas na frente.
fonte = Image.open(PREDIO.format("laranja")).convert("RGBA")
icone = Image.new("RGBA", (300, 260))
icone.alpha_composite(fonte.crop((118, 54, 376, 240)), (18, 59))
colar(icone, tigela(128), 147, 100)
for x in (38, 256):
    colar(icone, lanterna(72), x, 190)
salvar_icone(icone, "tipo-restaurante")

# Ícone da casa de chá: prédio verde com o guarda-sol vermelho e o banco ao lado.
fonte = Image.open(PREDIO.format("verde")).convert("RGBA")
icone = Image.new("RGBA", (380, 300))
icone.alpha_composite(fonte.crop((118, 54, 376, 240)), (10, 29))
colar(icone, fonte.crop((225, 110, 270, 154)).resize((86, 84), Image.LANCZOS), 139, 85)
sombra = fonte.crop((34, 204, 118, 296)).resize((168, 184), Image.LANCZOS)
icone.alpha_composite(sombra, (196, 92))
salvar_icone(icone, "tipo-casa-de-cha")
