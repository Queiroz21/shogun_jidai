import json, sys
from scipy.spatial import Voronoi
from shapely.geometry import Polygon, box, MultiPolygon
from shapely.ops import unary_union
from PIL import Image, ImageDraw, ImageFont
AX = 1.5  # x em % vezes 1.5 = espaço com proporção real (3:2)
CAT={"fogo":"#ff6a2b","agua":"#3aa8ff","vento":"#f0c64a","relampago":"#a98bff","pedra":"#b8b0a2","terra":"#6fcf4f","errante":"#ff4fa3"}
Z0 = [
 ("fogo","floresta-do-fogo","Floresta do Fogo",[(28,32),(37,36),(30,44),(25,50),(38,50),(22,46)]),
 ("fogo","ilhas-vulcanicas","Ilhas Vulcânicas",[(86,14),(89,26),(88,36),(89,50),(93,58),(89,66)]),
 ("fogo","ilhas-rubras","Ilhas Rubras",[(56,86),(61,88),(53,83),(64,84)]),
 ("agua","pantanos-das-mares","Pântanos das Marés",[(68,65),(76,68),(80,74),(73,73),(64,73),(84,80)]),
 ("agua","cascatas-do-oeste","Cascatas do Oeste",[(10,64),(16,68),(8,76)]),
 ("agua","mar-do-redemoinho","Mar do Redemoinho",[(24,76),(26,71),(23,82),(4,40),(3,28)]),
 ("agua","mar-do-norte","Mar do Norte",[(8,6),(22,3),(45,1),(65,2),(85,3),(4,15),(96,5)]),
 ("agua","mar-do-sul","Mar do Sul",[(48,97),(30,97),(78,96),(93,88),(97,97),(4,97),(97,72),(97,40)]),
 ("vento","deserto-dos-ventos","Deserto dos Ventos",[(63,32),(70,40),(66,48),(76,36),(72,50)]),
 ("vento","tundra-dos-ventos-gelados","Tundra dos Ventos Gelados",[(60,16),(70,16),(76,7),(66,22)]),
 ("relampago","picos-do-oeste","Picos do Oeste",[(13,22),(15,30),(10,34),(18,26),(8,28)]),
 ("relampago","cordilheira-nevada","Cordilheira Nevada",[(30,14),(40,10),(34,22),(48,10),(52,6)]),
 ("pedra","planalto-central","Planalto Central",[(50,46),(47,52),(53,40)]),
 ("pedra","penhascos-do-oeste","Penhascos do Oeste",[(8,50),(12,53),(6,45)]),
 ("pedra","ilha-rochosa-do-sul","Ilha Rochosa do Sul",[(18,88),(15,91)]),
 ("terra","campos-dos-rios","Campos dos Rios",[(46,61),(54,60),(42,66)]),
 ("terra","ilha-das-cerejeiras","Ilha das Cerejeiras",[(36,80),(41,86),(32,85)]),
 ("errante","refugio-do-degelo","Refúgio do Degelo",[(52,26),(58,27),(46,25)]),
 ("errante","estreito-dos-renegados","Estreito dos Renegados",[(20,38),(17,41)]),
 ("errante","vale-dos-foragidos","Vale dos Foragidos",[(33,62),(37,57),(30,58)]),
 ("errante","savana-dos-sem-cla","Savana dos Sem-Clã",[(61,55),(69,58),(78,57),(80,50)]),
 ("errante","ilhotas-dos-contrabandistas","Ilhotas dos Contrabandistas",[(48,72),(53,76),(45,76)]),
]
Z=[(rid,nome,cat,CAT[cat],sd) for cat,rid,nome,sd in Z0]
pts, owner = [], []
for i,(_,_,_,_,s) in enumerate(Z):
    for x,y in s: pts.append((x*AX,y)); owner.append(i)
# pontos distantes para fechar as células
far = [(-1000,-1000),(1000,-1000),(-1000,1000),(1000,1000)]
vor = Voronoi(pts+far)
frame = box(0,0,100*AX,100)
cells = {i:[] for i in range(len(Z))}
for k,o in enumerate(owner):
    reg = vor.regions[vor.point_region[k]]
    assert -1 not in reg
    cells[o].append(Polygon([vor.vertices[v] for v in reg]).intersection(frame))
out=[]
for i,z in enumerate(Z):
    g = unary_union(cells[i])
    polys = list(g.geoms) if isinstance(g,MultiPolygon) else [g]
    rings=[[[round(x/AX,1),round(y,1)] for x,y in p.exterior.coords[:-1]] for p in polys]
    c = g.representative_point() if z[2]=="errante" else g.centroid
    LB={"estreito-dos-renegados":(14,40),"penhascos-do-oeste":(10,52),"cascatas-do-oeste":(11,70),"ilha-rochosa-do-sul":(16,90),"mar-do-norte":(13,4),"mar-do-sul":(88,95),"mar-do-redemoinho":(24,79)}
    if z[0] in LB: c=type("P",(),{"x":LB[z[0]][0]*AX,"y":LB[z[0]][1]})
    out.append(dict(id=z[0],nome=z[1],categoria=z[2],cor=z[3],area_pct=round(g.area/(100*AX)*1,1),
                    rotulo=[round(c.x/AX,1),round(c.y,1)],poligonos=rings))
tot=sum(o["area_pct"] for o in out); print("cobertura %:",round(tot,2))
json.dump(out,open(sys.argv[1],"w"),ensure_ascii=False,indent=1)
# prévia
im=Image.open(sys.argv[2]).convert("RGBA"); W,H=im.size
ov=Image.new("RGBA",im.size,(0,0,0,0)); d=ImageDraw.Draw(ov)
alpha={k:85 for k in CAT}; alpha["errante"]=110
for o in out:
    col=tuple(int(o["cor"][j:j+2],16) for j in (1,3,5))
    for r in o["poligonos"]:
        xy=[(x*W/100,y*H/100) for x,y in r]
        d.polygon(xy,fill=col+(alpha[o["categoria"]],))
        d.line(xy+[xy[0]],fill=col+(255,),width=3)
im=Image.alpha_composite(im,ov); d=ImageDraw.Draw(im)
try: f=ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",20)
except: f=None
tag={k:"" for k in CAT}; tag["errante"]="◇ "
for o in out:
    x,y=o["rotulo"][0]*W/100,o["rotulo"][1]*H/100
    t=tag[o["categoria"]]+o["nome"].replace("Região d","R. d")
    b=d.textbbox((x,y),t,font=f,anchor="mm")
    d.rectangle((b[0]-6,b[1]-4,b[2]+6,b[3]+4),fill=(0,0,0,200),outline=o["cor"])
    d.text((x,y),t,font=f,fill="white",anchor="mm")
im.convert("RGB").save(sys.argv[3])
for o in out: print(o["id"],o["categoria"],o["area_pct"])
