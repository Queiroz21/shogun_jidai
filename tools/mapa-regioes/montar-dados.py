# Monta data/zonas-mundo.json (regiões novas + pontos dos clãs) e ajusta coleta-mundo.json e oficios.json.
# Uso: python3 montar_dados.py <regioes.json> <clas-pontos.json> <pasta do repo>
import json, sys, random
from shapely.geometry import Polygon, Point
from shapely.ops import unary_union
reg=json.load(open(sys.argv[1])); pts=json.load(open(sys.argv[2])); repo=sys.argv[3]
J=lambda p: json.load(open(f"{repo}/{p}"))
def W(p,d): open(f"{repo}/{p}","w").write(json.dumps(d,ensure_ascii=False,indent=1)+"\n")
z=J("data/zonas-mundo.json")
DESC={
"floresta-do-fogo":"Floresta interna da árvore gigante, a maior região do Fogo.",
"ilhas-vulcanicas":"Arquipélago de vulcões ativos a leste, com rios de lava e cinza no ar.",
"ilhas-rubras":"Ilhas do sul cobertas de folhagem vermelha e alaranjada.",
"cascatas-do-oeste":"Ilha das cachoeiras a oeste, cortada por rios que caem no mar.",
"pantanos-das-mares":"Pântano e mangue do sudeste, cheio de canais rasos.",
"manguezal-do-leste":"Mangue fechado na costa leste, entre o deserto e os vulcões.",
"deserto-dos-ventos":"Deserto de mesas de pedra com o oásis no meio.",
"tundra-dos-ventos-gelados":"Planície nevada do nordeste, varrida por ventos gelados.",
"ilha-das-cerejeiras":"Ilha das cerejeiras em flor, ao sul; as pétalas voam com o vento.",
"cordilheira-nevada":"Grande cordilheira de picos nevados ao norte, onde as tempestades nascem.",
"picos-do-oeste":"Montanhas pontudas do noroeste, atingidas por raios o ano todo.",
"penhascos-dos-trovoes":"Ilha de falésias altas na costa oeste, onde o trovão ecoa nas pedras.",
"planalto-central":"Mesa de pedra no centro do continente.",
"ilha-rochosa-do-sul":"Ilha de rocha no sudoeste, isolada pelo mar.",
"campos-dos-rios":"Campos entre os rios, ao sul do planalto, sobre rocha antiga.",
"refugio-do-degelo":"Errantes que fogem pelo frio, entre a floresta, a cordilheira, a tundra e o deserto.",
"vale-dos-foragidos":"Vila fora da lei entre os rios do oeste, na divisa de Fogo, Relâmpago, Água, Vento e Pedra.",
"savana-dos-sem-cla":"Clãs foragidos nômades entre o deserto, o planalto, o pântano e as ilhas rubras.",
"mar-grande":"Um só mar em volta de todo o continente. Não tem região dominante: ninguém funda vila no mar.",
}
cats=[c for c in z["categorias"] if c["id"]!="mar"]
cats.append({"id":"mar","nome":"Mar","cor":"#1f5f9e","guia3":False,"descricao":"O Grande Mar, contínuo em volta do continente. Sem região dominante."})
for c in cats:
    if c["id"]=="agua": c["descricao"]="Pântanos, mangues e cachoeiras."
    if c["id"]=="ventos": c["descricao"]="Deserto, tundra gelada e a ilha das cerejeiras."
    if c["id"]=="relampago": c["descricao"]="Picos, cordilheiras e falésias onde as tempestades caem sem aviso."
    if c["id"]=="pedra": c["descricao"]="Planalto, campos sobre rocha antiga e a ilha rochosa."
    if c["id"]=="fogo": c["descricao"]="Floresta da árvore gigante, vulcões e ilhas de folhagem rubra."
areas=[]
for a in reg:
    b={k:a[k] for k in ("id","nome","categoria")}; b["descricao"]=DESC[a["id"]]
    b.update(area_pct=a["area_pct"],rotulo=a["rotulo"],vizinhas=a["vizinhas"])
    if a.get("furos"): b["furos"]=True
    b["poligonos"]=a["poligonos"]; areas.append(b)
# trocas pedidas pelo usuário (20/12) e status
pos={p["cla"]:p for p in pts}
for x,y in (("Sabaku","Rinha"),("Kidomaru","Clã Ē"),("Terumi","Hoshigaki")):
    for k in ("x","y","area","categoria"): pos[x][k],pos[y][k]=pos[y][k],pos[x][k]
BLOQ={"Gelel","Rinha","Ranmaru"}
pts=[p for p in pts if p["cla"] not in ("Amatsukõ","Leilong")]  # fusões de 20/12: Amatsukõ→Hayabusa, Leilong→Kajiwara
clas=[dict(cla=p["cla"],categoria=p["categoria"],area=p["area"],x=p["x"],y=p["y"],bloqueado=p["cla"] in BLOQ) for p in pts if p["categoria"]!="errante"]  # clã errante não tem ponto: ver clas_errantes (escrito à mão, preservado)
# mantém o que foi escrito à mão em cada ponto (nome do lugar, descrição, escala, líder NPC)
old={c["cla"]:c for c in z.get("clas_pontos",[])}
for c in clas:
    for k in ("nome_local","descricao","escala","lider","bloqueado"):
        if k in old.get(c["cla"],{}): c[k]=old[c["cla"]][k]
z.update(versao="zonas2",fonte="Reset aprovado pelo usuário em 20/12/2026: 3 regiões por categoria só em terra + Grande Mar contínuo; gerado por tools/mapa-regioes/.",
         categorias=cats,areas=areas,clas_pontos=clas)
z["regras_clas_pontos"]="Um ponto por clã regional (planilha de clãs), dentro de uma região da categoria dele. Clãs globais não têm ponto."
W("data/zonas-mundo.json",z)
# ---- coleta ----
G={a["id"]:unary_union([Polygon(r) for r in a["poligonos"] if len(r)>2]).buffer(0) for a in areas if a["categoria"]!="mar"}
catOf={a["id"]:a["categoria"] for a in areas}
c=J("data/coleta-mundo.json")
F=[("fogo","floresta-do-fogo",["E","D","C","B"]),("fogo","ilhas-rubras",["B","A"]),("fogo","ilhas-vulcanicas",["A","S"]),
   ("agua","pantanos-das-mares",["E","D","C","B"]),("agua","cascatas-do-oeste",["B","A"]),("agua","manguezal-do-leste",["A","S"]),
   ("ventos","deserto-dos-ventos",["E","D","C","B","A"]),("ventos","ilha-das-cerejeiras",["B","A"]),("ventos","tundra-dos-ventos-gelados",["A","S"]),
   ("relampago","picos-do-oeste",["E","D","C"]),("relampago","penhascos-dos-trovoes",["C","B"]),("relampago","cordilheira-nevada",["B","A","S"]),
   ("pedra","planalto-central",["E","D","C","B"]),("pedra","campos-dos-rios",["D","C","B","A"]),("pedra","ilha-rochosa-do-sul",["S"])]
faixas=[{"categoria":k,"area":a,"ranks":r} for k,a,r in F]
for a in areas:
    if a["categoria"]!="errante": continue
    for k in sorted({catOf[v] for v in a["vizinhas"]}-{"errante","mar"}):
        faixas.append({"categoria":k,"area":a["id"],"ranks":["D","C"],"errante":True})
c["faixas"]=faixas; c["versao"]="coleta2"
rnd=random.Random(20)
def areaAt(x,y):
    p=Point(x,y)
    for i,g in G.items():
        if g.contains(p): return i
def pick(areaIds,taken):
    best=None
    for _ in range(600):
        aid=rnd.choice(areaIds); g=G[aid].buffer(-1.0)
        if g.is_empty: g=G[aid]
        mnx,mny,mxx,mxy=g.bounds; p=Point(rnd.uniform(mnx,mxx),rnd.uniform(mny,mxy))
        if not g.contains(p): continue
        sc=min([p.distance(t) for t in taken]+[20])
        if best is None or sc>best[0]: best=(sc,aid,p)
    return best[1],round(best[2].x,1),round(best[2].y,1)
taken=[Point(p["x"],p["y"]) for p in clas]
moved=[]
def fix(entry,cat,name):
    p=entry.get("posicao"); cur=areaAt(p["x"],p["y"]) if p else None
    if cur and catOf[cur]==cat and (cur==entry.get("area") or entry.get("area") not in G):
        entry["area"]=cur; taken.append(Point(p["x"],p["y"])); return
    want=[entry["area"]] if entry.get("area") in G and catOf[entry["area"]]==cat else [a for a in G if catOf[a]==cat]
    aid,x,y=pick(want,taken); entry["area"]=aid; entry["posicao"]={"x":x,"y":y}; taken.append(Point(x,y)); moved.append(name)
craft=J("data/craft.json"); regOf={l["id"]:l["regiao"] for l in craft["locais"]}
for lid,e in c["locais_guia"].items(): fix(e,regOf.get(lid,catOf.get(e["area"],"fogo")),lid)
for m in c["minas"]: fix(m,m["categoria"],m["id"])
for n in c["locais_novos"]:
    if n["categoria"]=="fogo" and n.get("area")=="ilha-das-cerejeiras": n["categoria"]="ventos"
    fix(n,n["categoria"],n["id"])
W("data/coleta-mundo.json",c)
print("movidos:",moved)
# ---- oficios: mares antigos viram o Grande Mar ----
o=J("data/oficios.json"); OLD={"mar-do-norte","mar-do-sul","mar-do-redemoinho"}
for p in o["peixes"]:
    if p.get("areas"):
        new=[];
        for a in p["areas"]:
            a="mar-grande" if a in OLD else a
            if a not in new: new.append(a)
        p["areas"]=new
W("data/oficios.json",o)
