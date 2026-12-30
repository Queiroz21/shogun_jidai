# Gera os pedaços nítidos do mapa mundi a partir de assets/ninja-world-map.png.
# Uso: python3 gerar.py mapa4.png   (mapa4.png = a pintura ampliada 4x, 6144x4096, com o Real-ESRGAN x4plus, licença BSD-3)
# amostra.png (320x213, mar ou terra) sai do canvas do navegador sobre a pintura original: refaça só se a pintura mudar.
import sys,pathlib,numpy as np,os
from PIL import Image,ImageFilter
from concurrent.futures import ThreadPoolExecutor
R=str(pathlib.Path(__file__).resolve().parents[2]/'assets')+'/'
o=Image.open(R+'ninja-world-map.png').convert('RGB'); up=o.resize((6144,4096),Image.LANCZOS); a=Image.open(sys.argv[1])
m=np.asarray(Image.blend(a,up,.22),np.float32)
# mantém a cor original de cada área
lo=lambda im:np.asarray(im.resize((384,256),Image.BOX).resize((6144,4096),Image.BICUBIC),np.float32)
m+=lo(up)-lo(Image.fromarray(m.astype('uint8')))
im=Image.fromarray(np.clip(m,0,255).astype('uint8'))
im=im.filter(ImageFilter.UnsharpMask(28,16,0)).filter(ImageFilter.UnsharpMask(1.6,60,1))
D=R+'mapa-mundi/'; os.makedirs(D,exist_ok=True)
o.save(D+'base.webp',quality=90,method=6)
def t(j): p,c=j; c.save(p,quality=82,method=5)
J=[]
for z,w in((2,3072),(4,6144)):
    I=im.resize((w,w*2//3),Image.LANCZOS) if w<6144 else im
    for y in range(0,w*2//3,512):
        for x in range(0,w,512): J.append((f'{D}{z}-{x//512}-{y//512}.webp',I.crop((x,y,x+512,y+512))))
list(ThreadPoolExecutor(4).map(t,J)); print(len(J))
