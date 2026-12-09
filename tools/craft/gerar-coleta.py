import json, re, unicodedata, sys
from shapely.geometry import Polygon, Point
from shapely.ops import unary_union
Z=json.load(open('/tmp/zonas/out/data/zonas-mundo.json')); C=json.load(open('/mnt/user-data/uploads/shogun_jidai/data/craft.json'))
A={a['id']:a for a in Z['areas']}
G={k:unary_union([Polygon([(x*1.5,y) for x,y in r]) for r in a['poligonos']]) for k,a in A.items()}
def slug(s): return re.sub(r'[^a-z0-9]+','-',unicodedata.normalize('NFD',s).encode('ascii','ignore').decode().lower()).strip('-')
def place(area,x,y):
    p=Point(x*1.5,y); g=G[area]
    if not g.contains(p):
        q=g.buffer(-1.2) if not g.buffer(-1.2).is_empty else g
        from shapely.ops import nearest_points
        p=nearest_points(q,p)[0]; print('ajustado',area,x,y,'->',round(p.x/1.5,1),round(p.y,1),file=sys.stderr)
    return {"x":round(p.x/1.5,1),"y":round(p.y,1)}
# 1) faixas de rank por área (recursos e madeiras)
FAIXAS=[("fogo","floresta-do-fogo","E D C B"),("fogo","ilhas-rubras","B A"),("fogo","ilhas-vulcanicas","A S"),
 ("agua","pantanos-das-mares","E D C B"),("agua","cascatas-do-oeste","B A"),("agua","mar-do-redemoinho","S"),
 ("ventos","deserto-dos-ventos","E D C B A"),("ventos","tundra-dos-ventos-gelados","A S"),
 ("relampago","picos-do-oeste","E D C"),("relampago","cordilheira-nevada","B A S"),
 ("pedra","planalto-central","E D C B"),("pedra","penhascos-do-oeste","B A"),("pedra","ilha-rochosa-do-sul","S"),("pedra","campos-dos-rios","E D C"),("fogo","ilha-das-cerejeiras","B A")]
faixas=[dict(categoria=c,area=a,ranks=r.split()) for c,a,r in FAIXAS]
# errantes: D–B das categorias vizinhas
for a in Z['areas']:
    if a['categoria']!='errante': continue
    viz=sorted({A[v]['categoria'] for v in a['vizinhas']}-{'errante'})
    for c in viz: faixas.append(dict(categoria=c,area=a['id'],ranks=["D","C"],errante=True))
# 2) locais de ervas existentes: área + posição
HERB={"bosque-velho":("floresta-do-fogo",35,39),"colinas-do-fogo":("floresta-do-fogo",27,47),"lago-igneo":("floresta-do-fogo",41,46),
 "garganta-quente":("ilhas-rubras",58,85),"fenda-das-brasas":("ilhas-vulcanicas",88,31),
 "pantano-nebuloso":("pantanos-das-mares",73,68),"ilha-dos-juncos":("pantanos-das-mares",83,77),"floresta-brumosa":("pantanos-das-mares",65,65),
 "caverna-salina":("cascatas-do-oeste",7,72),"poco-submerso":("cascatas-do-oeste",15,66),
 "vale-das-pedras-frias":("planalto-central",53,43),"tunel-da-rocha-umida":("planalto-central",47,54),"pilar-abissal":("penhascos-do-oeste",9,50),
 "dunas-cortantes":("deserto-dos-ventos",71,44),"oasis-sombrio":("deserto-dos-ventos",64.5,48),
 "terraco-dos-trovoes":("picos-do-oeste",15,28),"pico-raio-purpura":("cordilheira-nevada",36,18)}
locais_pos={k:dict(area=v[0],posicao=place(*v)) for k,v in HERB.items()}
# 3) minérios (guia) e minas
ORES=[("E","Bronze Comum","Marrom-âmbar","Genérico, barato",None),("E","Ferro Verde-Moído","Verde-musgo","Resistente ao desgaste, comum em florestas",None),
("E","Pedra-Lama Vulcânica","Cinza-terra","Pesada e ruim para arremesso, mas barata",None),("E","Carvão-Metal","Preto fosco","Fácil de moldar, mas frágil; bom para emboscadas",None),
("D","Aço Médio","Cinza polido","Resistente, base das regiões",None),("D","Aço Esmeralda","Verde-claro","Mais leve, ótimo para shuriken",None),
("D","Bronze Temperado","Cobre queimado","Fio melhor, bom para kunai",None),("D","Ferro Azulado Refletivo","Azul-aço","Ideal para armas grandes, bem resistente",None),
("C","Aço de Fogo Vermelho","Vermelho-ferrugem","Mantém calor e propaga ignição","Katon"),("C","Aço do Vento Lúcido","Cinza-prateado","Afiado e leve","Fuuton"),
("C","Aço da Cachoeira","Azul-aço","Dissipa calor e desliza na água","Suiton"),("C","Bronze de Rocha Densa","Marrom-escuro","Muito resistente","Doton"),
("C","Aço de Raio Estático","Azul-claro elétrico","Vibração ao toque","Raiton"),
("B","Dâmasco Ninja","Cinza estampado","Durabilidade alta, sem igual na categoria","Neutro"),("B","Aço Flamejante Vivo","Vermelho incandescente","Mantém calor por mais turnos","Katon"),
("B","Cobalto dos Ventos","Azul-turquesa","Fio quase impossível de bloquear","Fuuton"),("B","Jaspe da Maré Arcana","Azul-mar profundo","Repele chakra Katon","Suiton"),
("B","Ónix Terroso Rúnico","Preto-terra","Eleva o peso no impacto","Doton"),("B","Cristal Tempestuoso","Lavanda elétrico","Estalos de chakra ao toque","Raiton"),
("A","Adamantino","Prateado luminoso","Arma indestrutível para usuários comuns","Neutro"),("A","Lâmina Rubra Dracônica","Vermelho-rubi","Absorve chakra e emite ondas de calor","Katon"),
("A","Vento da Aurora Dividida","Branco-azulado","Corta chakra moldado","Fuuton"),("A","Água-Profunda Ressonante","Azul-escuro com brilho","Liquefaz chakra inimigo (só jutsus inferiores)","Suiton"),
("A","Rochaluz Obsidiana","Cinza-roxo","Aumenta a massa sob comando","Doton"),("A","Raio da Fenda Sangue","Amarelo-claro","Surta eletricidade no contato","Raiton"),
("A","Quartzo Confundente","Multicolor","Suporta infusão de afinidades (lava, gelo, magma, vapor)","Kekkei Genkai"),
("S","Cristal de Chakra Puro","Transparente brilhante","Canaliza chakra durante um duelo inteiro","Neutro"),("S","Aço Onírico dos Seis Caminhos","Branco-dourado","Suporta chakra senjutsu","Senjutsu"),
("S","Nagare-Negro de Bijuu","Preto com fumaça","Retém chakra bijuu sem explodir","Bijuu"),("S","Luar Frio Estelar","Azul-prateado","Não quebra sem jutsu S","Neutro")]
O={n:slug(n) for _,n,_,_,_ in ORES}
existing={i['id'] for i in C['itens']}
minerios=[dict(id=O[n],nome=n,tipo="minerio",rank=r,cor=c,funcao=f,afinidade=af,ja_existe=O[n] in existing) for r,n,c,f,af in ORES]
B="Bronze Comum";F="Ferro Verde-Moído";PL="Pedra-Lama Vulcânica";CM="Carvão-Metal";AM="Aço Médio";AE="Aço Esmeralda";BT="Bronze Temperado";FA="Ferro Azulado Refletivo"
AF="Aço de Fogo Vermelho";AV="Aço do Vento Lúcido";AC="Aço da Cachoeira";BR="Bronze de Rocha Densa";AR="Aço de Raio Estático"
DN="Dâmasco Ninja";FV="Aço Flamejante Vivo";CV="Cobalto dos Ventos";JM="Jaspe da Maré Arcana";OT="Ónix Terroso Rúnico";CT="Cristal Tempestuoso"
AD="Adamantino";LR="Lâmina Rubra Dracônica";VA="Vento da Aurora Dividida";AP="Água-Profunda Ressonante";RO="Rochaluz Obsidiana";RF="Raio da Fenda Sangue";QC="Quartzo Confundente"
CP="Cristal de Chakra Puro";AO="Aço Onírico dos Seis Caminhos";NB="Nagare-Negro de Bijuu";LF="Luar Frio Estelar"
MINAS=[("Mina Duna Cantante","deserto-dos-ventos",62,51,"Mina sob dunas que vibram com o vento; os veios ressoam e ajudam a navegar no escuro.",[B,F,AE,BT,AV,AF,LF,CP]),
("Abismo da Cobra de Vidro","deserto-dos-ventos",75,36,"Precipício com miragens nos veios. Profundo, perigoso e muito rico; exige cordas.",[PL,CM,AM,FA,JM,OT,AO,CP]),
("Mina da Névoa Silenciosa","pantanos-das-mares",84,72,"Poço costeiro parcialmente inundado, com rumor de fantasmas. Lâminas D- enferrujam aqui.",[AE,FA,AC,AV,JM,CV]),
("Raízes da Terra Antiga","floresta-do-fogo",37,36,"Subsolo profundo sob a floresta densa, nas raízes da árvore gigante.",[B,F,AM,FA,BR,AC]),
("Pico Rubro de Karyū","floresta-do-fogo",30,29,"Cordilheira rochosa ao norte, acima das copas das árvores.",[AF,AV,FV,DN,LR,AD]),
("Caminho das Rochas Foscas","campos-dos-rios",49,62,"Caverna aberta por caravanas; entrada ideal para aprendizes.",[PL,CM,BT,AM]),
("Labirinto de Kitaishi","planalto-central",49,48,"Rede de túneis naturais; com um mapa mal feito, você nunca mais volta.",[BT,AE,BR,AV,OT,DN]),
("Sala dos Gigantes Adormecidos","penhascos-do-oeste",6,47,"Salões com colunas naturais; dizem que a rocha respira quando ninguém olha.",[BR,AC,JM,OT,RO,AP]),
("Núcleo de Terra Negra","ilha-rochosa-do-sul",17,89,"Perto do manto rochoso; calor extremo, os minérios pulsam como coração.",[OT,DN,RO,AD,LF,CP]),
("Mina do Pico Quebrado","picos-do-oeste",9,21,"Meio da montanha, vento cortante; o metal canta ao toque. Vantagem para Raiton.",[AE,FA,AR,AV,CT,CV]),
("Fenda Tonante","picos-do-oeste",17,33,"Fenda cheia de eco elétrico; relâmpagos internos derretem pedra.",[AR,AC,CT,CV,RF,VA]),
("Covil da Tempestade Antiga","cordilheira-nevada",30,16,"Galeria gigantesca com estruturas cristalizadas. Dizem que um bijuu já dormiu ali.",[CT,CV,RF,QC,CP,NB]),
("Poço de Dragão dos Trovões","cordilheira-nevada",46,9,"Abismo quase vertical; zona proibida para civis.",[RF,AD,NB,AO])]
R={n:r for r,n,_,_,_ in ORES}
minas=[dict(id=slug(n),nome=n,tipo="mina",area=a,categoria=A[a]['categoria'],posicao=place(a,x,y),descricao=d,
            recursos=[dict(item=O[m],rank=R[m]) for m in ms]) for n,a,x,y,d,ms in MINAS]
# 4) ervas sem local -> locais novos (proposta)
I={i['nome']:i['id'] for i in C['itens']}
NOVOS=[("Estufa dos Renegados","estreito-dos-renegados",19,39,"Canteiros escondidos dos ex-ninjas do Relâmpago e do Fogo.","Picada-Cega Língua-Ácida Nervos-Torcidos"),
("Charco dos Foragidos","vale-dos-foragidos",34,60,"Brejo entre os rios onde os foragidos cultivam venenos baratos.","Pó-Tosseiro Espinho~Louco Fio-Amargo"),
("Mercado de Ervas Proibidas","savana-dos-sem-cla",71,58,"Feira nômade dos clãs foragidos; venenos raros trocam de mão aqui.","Murcha-Chakra Neblina-Torta Veneno~da~Harpa"),
("Covas Geladas do Degelo","refugio-do-degelo",52,24,"Grutas de gelo onde os foragidos guardam ervas que só crescem no frio.","Fibra-Travada Pó-Ferrão Coração-Ardente Miragem~Profunda"),
("Doca dos Venenos","ilhotas-dos-contrabandistas",50,73,"Doca escondida de contrabando entre as ilhotas.","Corte-Vermelho Névoa~Morta Sangue-Sombrio"),
("Santuário das Pétalas Eternas","ilha-das-cerejeiras",37,82,"Santuário no coração da ilha das cerejeiras; ervas que curam tudo.","Alma-Renascida Névoa-Divina"),
("Geleira da Aurora","tundra-dos-ventos-gelados",70,12,"Geleira onde a aurora toca o chão; frio extremo e fendas no gelo.","Luz-Imortal"),
("Cratera Fumegante","ilhas-vulcanicas",87,20,"Cratera ativa; gases e rocha quente.","Beijo-Final Grito-Nada"),
("Olho do Redemoinho","mar-do-redemoinho",24,77,"Centro do grande redemoinho; só se chega na calmaria.","Mar-Seco~Interno Ossos-que-Choram")]
novos=[]
for n,a,x,y,d,ervas in NOVOS:
    rec=[]
    for e in ervas.split():
        e=e.replace('~',' '); iid=I[e]; it=[i for i in C['itens'] if i['id']==iid][0]
        rec.append(dict(item=iid,rank=it['rank']))
    novos.append(dict(id=slug(n),nome=n,tipo="ervas",area=a,categoria=A[a]['categoria'],posicao=place(a,x,y),descricao=d,recursos=rec,proposta=True))
semlocal=[i['nome'] for i in C['itens'] if i['tipo'].startswith('erva') and not i['locais'] and i['id'] not in {r['item'] for n in novos for r in n['recursos']}]
print("ervas ainda sem local:",semlocal,file=sys.stderr)
out=dict(versao="coleta1",fonte="Proposta 07/12: faixas de rank por área, 13 minas do Guia 3 (Localização de Minerais) e locais novos para ervas sem local.",
 regra_errante="Territórios errantes têm itens D–C das categorias vizinhas, com mais perigo.",faixas=faixas,locais_guia=locais_pos,minas=minas,locais_novos=novos,minerios=minerios)
json.dump(out,open(sys.argv[1],'w'),ensure_ascii=False,indent=1)
# contagem
cnt={}
for i in C['itens']:
    if i['tipo'] in('recurso','madeira'):
        ar=[f['area'] for f in faixas if f['categoria'] in i['regioes'] and i['rank'] in f['ranks']]
        cnt[i['id']]=ar
print("itens sem área:",[k for k,v in cnt.items() if not v],file=sys.stderr)
from collections import Counter
c=Counter(a for v in cnt.values() for a in v); print(sorted(c.items(),key=lambda x:-x[1]),file=sys.stderr)
print(len(minerios),sum(m['ja_existe'] for m in minerios),file=sys.stderr)
