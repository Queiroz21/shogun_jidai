# Um ponto por clã regional, dentro das regiões da categoria dele.
import json, sys, random
from shapely.geometry import Polygon, Point
from shapely.ops import unary_union
from PIL import Image, ImageDraw, ImageFont
areas=json.load(open(sys.argv[1])); clas=json.load(open(sys.argv[2]))
REG={"Fogo":"fogo","Água":"agua","Ventos":"ventos","Relâmpago":"relampago","Pedra":"pedra","Zonas Errantes":"errante"}
def geom(a):
    return unary_union([Polygon(r) for r in a["poligonos"] if len(r)>2]).buffer(0)
G={a["id"]:geom(a) for a in areas if a["categoria"]!="mar"}
out=[]
for cat in REG.values():
    cl=[c for c in clas if REG.get(c["regiao"])==cat]
    regs=sorted([a for a in areas if a["categoria"]==cat],key=lambda a:-a["area_pct"])
    rnd=random.Random(cat)
    tot=sum(a["area_pct"] for a in regs); n=len(cl)
    q=[max(1,int(n*a["area_pct"]/tot)) for a in regs]
    while sum(q)<n:
        i=max(range(len(regs)),key=lambda i:n*regs[i]["area_pct"]/tot-q[i]); q[i]+=1
    seq=[]
    while len(seq)<n:
        for i in range(len(regs)):
            if seq.count(i)<q[i]: seq.append(i)
    for k,c in enumerate(cl):
        a=regs[seq[k]]; g=G[a["id"]].buffer(-1.2) or G[a["id"]]
        if g.is_empty: g=G[a["id"]]
        lab=Point(a["rotulo"]["x"],a["rotulo"]["y"])
        taken=[Point(o["x"],o["y"]) for o in out]
        minx,miny,maxx,maxy=g.bounds; best=None
        for _ in range(1500):
            p=Point(rnd.uniform(minx,maxx),rnd.uniform(miny,maxy))
            if not g.contains(p): continue
            sc=min([p.distance(t) for t in taken]+[9])*1.6+min(p.distance(lab)*1.2,6)-(0 if abs(p.y-lab.y)>3 or abs(p.x-lab.x)>len(a["nome"])*0.42+1 else 12)
            if best is None or sc>best[0]: best=(sc,p)
        p=best[1]
        out.append(dict(cla=c["id"],categoria=cat,area=a["id"],x=round(p.x,1),y=round(p.y,1),status=c["status"]))
json.dump(out,open(sys.argv[3],"w"),ensure_ascii=False,indent=1)
im=Image.open(sys.argv[4]); dr=ImageDraw.Draw(im); sx,sy=im.size[0]/100,im.size[1]/100
f=ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",13)
for o in out:
    x,y=o["x"]*sx,o["y"]*sy; blk=o["status"]!="Disponível"
    dr.ellipse((x-5,y-5,x+5,y+5),fill=(120,120,120) if blk else (255,255,255),outline=(0,0,0),width=2)
    t=o["cla"]+(" (bloq.)" if blk else "")
    dr.text((x+8,y),t,font=f,fill="white",anchor="lm",stroke_width=3,stroke_fill="black")
im.save(sys.argv[5],quality=88)
print(len(out))
