import json, sys
from shapely.geometry import Polygon
from shapely.ops import unary_union
A=json.load(open(sys.argv[1]))
CATMAP={"vento":"ventos"}
CATS=[
 ("fogo","Fogo","#ff6a2b",True,"Florestas quentes, vulcões e ilhas de folhagem rubra."),
 ("agua","Água","#3aa8ff",True,"Pântanos, cachoeiras e todos os mares do mundo."),
 ("ventos","Vento","#f0c64a",True,"Deserto aberto e a tundra varrida por ventos gelados."),
 ("relampago","Relâmpago","#a98bff",True,"Picos e cordilheiras onde as tempestades caem sem aviso."),
 ("pedra","Pedra","#b8b0a2",True,"Planaltos, falésias e ilhas de rocha antiga."),
 ("terra","Terra","#6fcf4f",False,"Campos férteis e bosques entre rios. Categoria nova: o Guia 3 ainda não define recursos dela."),
 ("errante","Errante","#ff4fa3",False,"Divisas entre as categorias onde vivem os ninjas errantes: sem afiliação, vindos de clãs foragidos ou que renegaram o próprio clã."),
]
DESC={
 "floresta-do-fogo":"Floresta interna da árvore gigante. Casa dos locais de coleta do Fogo no Guia 3.",
 "ilhas-vulcanicas":"Arquipélago de vulcões ativos a leste, com rios de lava e cinza no ar.",
 "ilhas-rubras":"Ilhas do sul cobertas de folhagem vermelha e alaranjada.",
 "pantanos-das-mares":"Pântano e mangue do sudeste, onde ficam os locais de coleta da Água.",
 "cascatas-do-oeste":"Ilha das cachoeiras a oeste, cortada por rios que caem no mar.",
 "mar-do-redemoinho":"Águas a oeste, com o grande redemoinho entre as ilhas.",
 "mar-do-norte":"Mar frio ao norte, salpicado de ilhotas de gelo.",
 "mar-do-sul":"Mar aberto do sul e do leste, entre arquipélagos.",
 "deserto-dos-ventos":"Deserto de mesas de pedra com o oásis no meio. Locais de coleta do Vento.",
 "tundra-dos-ventos-gelados":"Planície nevada e plana do nordeste, varrida por ventos.",
 "picos-do-oeste":"Montanhas pontudas do noroeste. Locais de coleta do Relâmpago.",
 "cordilheira-nevada":"Grande cordilheira de picos nevados ao norte.",
 "planalto-central":"Mesa de pedra no centro do continente. Locais de coleta da Pedra.",
 "penhascos-do-oeste":"Ilha de falésias altas na costa oeste.",
 "ilha-rochosa-do-sul":"Ilha de rocha no sudoeste, isolada pelo mar.",
 "campos-dos-rios":"Campos verdes e férteis entre os rios, ao sul do planalto.",
 "ilha-das-cerejeiras":"Ilha das cerejeiras em flor, ao sul.",
 "refugio-do-degelo":"Foragidos que fogem pelo frio, na divisa entre a floresta, a cordilheira e o deserto. Ideia de local: Acampamento do Degelo.",
 "estreito-dos-renegados":"Ex-ninjas do Relâmpago e do Fogo. Ideia de local: Farol Partido, ponto de encontro e contrabando.",
 "vale-dos-foragidos":"Vila fora da lei entre os rios, na divisa de Fogo, Pedra, Terra e Água. Ideia de local: Vau dos Três Rios.",
 "savana-dos-sem-cla":"Clãs foragidos nômades na divisa do deserto com o pântano. Ideia de local: Posto de Trocas Clandestino.",
 "ilhotas-dos-contrabandistas":"Ilhotas de contrabando entre os campos, as ilhas rubras e o pântano. Ideia de local: Doca Escondida.",
}
geo={a["id"]:unary_union([Polygon([(x*1.5,y) for x,y in r]) for r in a["poligonos"]]) for a in A}
areas=[]
for a in A:
    cat=CATMAP.get(a["categoria"],a["categoria"])
    viz=[b["id"] for b in A if b["id"]!=a["id"] and geo[a["id"]].buffer(0.3).intersects(geo[b["id"]])]
    areas.append(dict(id=a["id"],nome=a["nome"],categoria=cat,descricao=DESC[a["id"]],area_pct=a["area_pct"],
                      rotulo={"x":a["rotulo"][0],"y":a["rotulo"][1]},vizinhas=viz,poligonos=a["poligonos"]))
out=dict(versao="zonas1",fonte="Proposta aprovada pelo usuário em 07/12/2026; polígonos gerados por gerar-zonas.py (X-Y em % de assets/ninja-world-map.png).",
 regras_errantes=[
  "Errante nasce sem afiliação (vindo de clã foragido) ou é ninja de região conhecida que criou a ficha já renegado, com história de como e por que renegou o clã.",
  "Ninja global não começa errante: vira errante durante o RPG.",
  "Quem discorda do líder do clã argumenta, desafia formalmente (post + ADM, luta em até 48h) ou debanda e renega o clã."],
 categorias=[dict(id=i,nome=n,cor=c,guia3=g,descricao=d) for i,n,c,g,d in CATS],areas=areas)
json.dump(out,open(sys.argv[2],"w"),ensure_ascii=False,separators=(",",":"))
print(len(areas),sum(a["area_pct"] for a in areas))
for a in areas: print(a["id"],a["vizinhas"])
