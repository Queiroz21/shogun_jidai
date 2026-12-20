# Gera as regiões novas (só em terra, dentro da área) + Grande Mar contínuo.
import json, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as nd
from shapely.geometry import box, Polygon, MultiPolygon
from shapely.ops import unary_union
W,H=384,256
land=np.load(sys.argv[1])
yy,xx=np.mgrid[0:H,0:W]; X=(xx+.5)/W*100; Y=(yy+.5)/H*100
# área: tira nuvens dos cantos
area=(X>2)&(X<98)&(Y>2)&(Y<96)&~((X<9)&(Y<16))&~((X>80)&(Y>88))&~((X<8)&(Y>88))
land&=area
land|=(X>22)&(X<74)&(Y>7)&(Y<22)  # sombra das montanhas nevadas conta como terra
land&=~((X<14)&(Y<21))  # nuvem do canto noroeste
# casco: fecha vãos estreitos entre ilhas próximas e sombras da neve
hull=nd.binary_closing(land,iterations=4)
hull=nd.binary_fill_holes(hull)
lab,n=nd.label(hull); s=nd.sum(hull,lab,range(1,n+1))
hull=np.isin(lab,[i+1 for i,v in enumerate(s) if v>=25])
CAT={"fogo":"#ff6a2b","agua":"#3aa8ff","ventos":"#f0c64a","relampago":"#a98bff","pedra":"#b8b0a2","errante":"#ff4fa3","mar":"#1f5f9e"}
R=[
("fogo","floresta-do-fogo","Floresta do Fogo",[(28,35),(35,38),(25,45),(33,46),(40,42)]),
("fogo","ilhas-vulcanicas","Ilhas Vulcânicas",[(86,18),(88,30),(90,45),(91,58)]),
("fogo","ilhas-rubras","Ilhas Rubras",[(55,86),(62,88),(66,83)]),
("agua","cascatas-do-oeste","Cascatas do Oeste",[(10,70),(14,64),(9,78),(17,77)]),
("agua","pantanos-das-mares","Pântanos das Marés",[(70,68),(77,72),(70,78),(78,80)]),
("agua","manguezal-do-leste","Manguezal do Leste",[(81,59),(78,54),(84,66)]),
("ventos","deserto-dos-ventos","Deserto dos Ventos",[(61,33),(69,38),(74,45),(66,44)]),
("ventos","tundra-dos-ventos-gelados","Tundra dos Ventos Gelados",[(56,12),(66,13),(73,19),(62,7)]),
("ventos","ilha-das-cerejeiras","Ilha das Cerejeiras",[(36,82),(42,86),(32,86)]),
("relampago","cordilheira-nevada","Cordilheira Nevada",[(24,12),(32,8),(40,13),(30,19)]),
("relampago","picos-do-oeste","Picos do Oeste",[(10,22),(14,29),(7,30)]),
("relampago","penhascos-dos-trovoes","Penhascos dos Trovões",[(9,48),(13,55),(8,56)]),
("pedra","planalto-central","Planalto Central",[(48,47),(51,42),(46,52)]),
("pedra","ilha-rochosa-do-sul","Ilha Rochosa do Sul",[(16,90)]),
("pedra","campos-dos-rios","Campos dos Rios",[(40,60),(47,62),(51,69),(44,70)]),
("errante","refugio-do-degelo","Refúgio do Degelo",[(48,25),(53,29),(43,27)]),
("errante","vale-dos-foragidos","Vale dos Foragidos",[(27,58),(33,62),(21,54)]),
("errante","savana-dos-sem-cla","Savana dos Sem-Clã",[(59,55),(66,58),(59,62)]),
]
seeds=[];own=[]
for i,(_,_,_,sd) in enumerate(R):
    for x,y in sd: seeds.append((x*1.5,y)); own.append(i)
seeds=np.array(seeds); own=np.array(own)
P=np.stack([X.ravel()*1.5,Y.ravel()],1)
d=((P[:,None,:]-seeds[None])**2).sum(-1)
labr=own[d.argmin(1)].reshape(H,W)
labr=np.where(hull,labr,-1)
def vec(mask):
    boxes=[]
    for y in range(H):
        row=mask[y]; 
        if not row.any(): continue
        idx=np.flatnonzero(np.diff(np.r_[0,row.astype(int),0]))
        for a,b in zip(idx[::2],idx[1::2]):
            boxes.append(box(a/W*100,y/H*100,b/W*100,(y+1)/H*100))
    g=unary_union(boxes)
    g=g.buffer(0.35,join_style=1).buffer(-0.35,join_style=1).simplify(0.35)
    return g
def rings(g):
    ps=list(g.geoms) if isinstance(g,MultiPolygon) else [g]
    ps=[p for p in ps if p.area>0.15]
    out=[]
    for p in ps:
        out.append([[round(x,1),round(y,1)] for x,y in p.exterior.coords[:-1]])
        for i in p.interiors: out.append([[round(x,1),round(y,1)] for x,y in i.coords[:-1]])
    return out,ps
areas=[];geoms=[]
for i,(cat,rid,nome,sd) in enumerate(R):
    g=vec(labr==i); rr,ps=rings(g); geoms.append(unary_union(ps))
    c=unary_union(ps); pt=c.representative_point() if not c.contains(c.centroid) else c.centroid
    areas.append(dict(id=rid,nome=nome,categoria=cat,area_pct=round(c.area/100,1),rotulo={"x":round(pt.x,1),"y":round(pt.y,1)},poligonos=rr))
landall=unary_union(geoms)
sea=box(0,0,100,100).difference(landall)
sea=sea.buffer(0)
rr,ps=rings(sea)
areas.append(dict(id="mar-grande",nome="Grande Mar",categoria="mar",area_pct=round(sea.area/100,1),rotulo={"x":22.0,"y":79.0},poligonos=rr,furos=True))
# vizinhas
for i,a in enumerate(areas):
    gi=geoms[i] if i<len(geoms) else sea
    a["vizinhas"]=[b["id"] for j,b in enumerate(areas) if j!=i and gi.buffer(0.6).intersects(geoms[j] if j<len(geoms) else sea)]
json.dump(areas,open(sys.argv[2],"w"),ensure_ascii=False)
for a in areas: print(a["id"],a["categoria"],a["area_pct"],len(a["poligonos"]))
# prévia
im=Image.open(sys.argv[3]).convert("RGBA"); IW,IH=im.size
ov=Image.new("RGBA",im.size,(0,0,0,0)); dr=ImageDraw.Draw(ov)
sx,sy=IW/100,IH/100
# mar: tinta leve
seaimg=Image.new("L",im.size,0); ds=ImageDraw.Draw(seaimg)
for p in ps:
    ds.polygon([(x*sx,y*sy) for x,y in p.exterior.coords],fill=255)
    for it in p.interiors: ds.polygon([(x*sx,y*sy) for x,y in it.coords],fill=0)
ov.paste((40,110,190,70),mask=seaimg)
for a,g in zip(areas,geoms):
    col=tuple(int(CAT[a["categoria"]][j:j+2],16) for j in (1,3,5))
    for p in (g.geoms if isinstance(g,MultiPolygon) else [g]):
        xy=[(x*sx,y*sy) for x,y in p.exterior.coords]
        dr.polygon(xy,fill=col+(95 if a["categoria"]!="errante" else 115,))
        dr.line(xy,fill=col+(255,),width=3)
im=Image.alpha_composite(im,ov); dr=ImageDraw.Draw(im)
f=ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",19)
ICON={"fogo":"Fogo","agua":"Água","ventos":"Vento","relampago":"Relâmp.","pedra":"Pedra","errante":"Errante","mar":"Mar"}
for a in areas:
    x,y=a["rotulo"]["x"]*sx,a["rotulo"]["y"]*sy
    t=("◇ " if a["categoria"]=="errante" else "")+a["nome"]
    bb=dr.textbbox((x,y),t,font=f,anchor="mm")
    dr.rectangle((bb[0]-6,bb[1]-4,bb[2]+6,bb[3]+4),fill=(0,0,0,210),outline=CAT[a["categoria"]],width=2)
    dr.text((x,y),t,font=f,fill="white",anchor="mm")
im.convert("RGB").save(sys.argv[4],quality=88)
