"""Fauna e flora da neve (pedido do usuário, 20/12): Tundra dos Ventos Gelados (Vento), Cordilheira Nevada
(Relâmpago), borda do Refúgio do Degelo e norte do mar. Regra aprovada: borda E–C, interior B–S.

Os itens continuam na categoria da área (Vento ou Relâmpago; peixes de mar = Água) e ganham "bioma": "neve".
Lido por gerar-oficios.py (caça e pesca) e por aplicar-neve.py (ervas, venenos, madeiras, recursos, locais, faixas).
"""

BIOMA = "neve"
AREAS = {"tundra": "tundra-dos-ventos-gelados", "cordilheira": "cordilheira-nevada", "refugio": "refugio-do-degelo", "mar": "mar-grande"}
BONUS = "Sangue Quente: ignora a penalidade de frio e de nevasca na viagem."
FAIXAS = {  # áreas da neve: rank liberado (borda E–C + interior B–S)
    "tundra-dos-ventos-gelados": ["E", "D", "C", "B", "A", "S"],
    "cordilheira-nevada": ["E", "D", "C", "B", "A", "S"],
}

# ---------------------------------------------------------------- caça
# nome, região, rank, onde (bioma), carne (None = não comestível), comportamento, parte alquímica, recursos (";"), descrição
ANIMAIS = [
 ("Lebre-das-Neves", "Vento", "E", "Borda da Tundra", "Carne leve e magra", "Fica parada na neve e dispara em zigue-zague",
  "Sangue usado em pomadas contra frio", "Pelo branco para forro de capuz e camuflagem na neve",
  "Lebre que fica toda branca no inverno; só se vê quando pula."),
 ("Perdiz-Branca", "Vento", "E", "Borda da Tundra", "Carne leve", "Se enterra na neve e voa de repente quando alguém chega perto",
  "Moela usada em digestivos", "Penas brancas para flechas silenciosas",
  "Ave gordinha que dorme dentro de buracos na neve."),
 ("Lemingue-Cinzento", "Vento", "E", "Túneis sob a neve da Tundra", "Carne pouca e simples", "Vive em túneis; captura com armadilha de toca",
  "Gordura usada em pomada contra rachadura de frio", "Pele miúda para remendos",
  "Roedor pequeno que corre em túneis debaixo da neve, aos montes."),
 ("Arminho-de-Gelo", "Relâmpago", "E", "Sopé da Cordilheira", None, "Ágil e furtivo, foge entre as pedras",
  "Glândula de cheiro usada em iscas", "Pele nobre pequena para golas",
  "Pequeno caçador branco de ponta de cauda preta. A pele é disputada pelos alfaiates."),
 ("Raposa-Polar", "Vento", "D", "Tundra", "Carne leve", "Astuta, segue outros caçadores para roubar a presa",
  "Bile usada em digestivos", "Pele grossa para luvas e botas térmicas",
  "Raposa de pelo branco e espesso que aguenta a nevasca deitada."),
 ("Foca-de-Gelo-Fino", "Vento", "D", "Costa gelada da Tundra", "Carne pesada e gordurosa", "Descansa no gelo e mergulha ao menor barulho",
  "Gordura usada em óleo de lamparina", "Banha para conservar bento; Couro liso para bolsas impermeáveis",
  "Foca pequena que dorme nas placas de gelo fino da costa."),
 ("Coruja-Nival", "Vento", "D", "Tundra e sopé", "Carne leve", "Caça de dia e de noite, voo silencioso",
  "Olhos usados em colírio de visão na neve", "Penas brancas de coruja para pincéis",
  "Coruja grande e branca de olhos amarelos; enxerga um rato a cem passos na neve."),
 ("Cabra-Lanosa-dos-Picos", "Relâmpago", "D", "Encostas da Cordilheira", "Carne pesada", "Escala paredões; foge para onde ninguém alcança",
  "Leite usado em fortificantes", "Lã grossa para fio de costura da neve",
  "Cabra de lã comprida que vive nas encostas mais íngremes."),
 ("Lobo-da-Nevasca", "Vento", "C", "Tundra (matilha)", "Carne energética", "Caça em matilha coordenada durante a nevasca",
  "Sangue usado em estimulantes", "Presas para pontas de arma; Pele de nevasca para mantos",
  "Lobos brancos que aparecem junto com a nevasca e somem com ela."),
 ("Rena-da-Tundra", "Vento", "C", "Tundra", "Carne energética", "Anda em manada; foge em corrida longa",
  "Musgo do estômago usado em digestivos", "Chifres para cabos de arma; Couro de rena para botas",
  "Rena de chifres largos que atravessa a tundra em manadas enormes."),
 ("Boi-Lanudo", "Vento", "C", "Tundra", "Carne pesada e abundante", "Forma círculo de chifres quando atacado",
  "Gordura usada em pomadas duráveis", "Couro grosso de boi-lanudo para armaduras; Lã de boi-lanudo para mantos",
  "Boi baixo e peludo; a manada protege os filhotes no meio do círculo."),
 ("Glutão-das-Geleiras", "Relâmpago", "C", "Sopé e geleiras da Cordilheira", None, "Brutal e teimoso, ataca até urso",
  "Glândula usada em venenos de cheiro", "Garras para garras de escalar; Pele antigelo para forros",
  "Pequeno, feroz e incansável. A pele dele nunca congela."),
 ("Urso-Branco-da-Banquisa", "Vento", "B", "Costa e banquisa da Tundra", "Carne nobre (o fígado é venenoso)", "Caça focas no gelo; investida brutal",
  "Fígado usado em venenos (excesso de vitalidade)", "Gordura de urso-branco para pomadas; Pele branca de urso para mantos; Garras de urso-branco para armas",
  "O maior caçador da costa gelada. O fígado mata quem come."),
 ("Leopardo-das-Neves", "Relâmpago", "B", "Cordilheira", None, "Emboscada furtiva nos penhascos",
  "Bigodes usados em reagente sensorial", "Couro furtivo para camuflagem; Presas de leopardo para armas",
  "Fantasma da montanha: cinza-claro de rosetas escuras, salta dez metros."),
 ("Morsa-Presa-Longa", "Vento", "B", "Costa gelada da Tundra", "Carne pesada e gordurosa", "Em grupo na praia; combate frontal com as presas",
  "Gordura usada em óleo de lamparina", "Marfim para cabos, kunai e senbon; Couro grosso de morsa para armaduras",
  "Morsa enorme de presas compridas como espadas curtas."),
 ("Alce-de-Gelo", "Vento", "B", "Interior da Tundra", "Carne pesada", "Investida frontal com os chifres",
  "Medula usada em fortificantes", "Chifres largos para escudos e tessen; Couro de alce para armaduras",
  "Alce gigante com geada presa nos chifres o ano todo."),
 ("Mamute-da-Geada", "Vento", "A", "Interior da Tundra", "Carne pesada e abundante", "Manada; investida brutal que derruba árvores",
  "Medula usada em fortificantes fortes", "Marfim de mamute para armas; Lã de mamute para mantos; Couro de mamute para armaduras",
  "Gigante peludo de presas curvas. Uma caçada alimenta uma vila por semanas."),
 ("Tigre-da-Nevasca", "Relâmpago", "A", "Cordilheira alta", None, "Emboscada furtiva e combate brutal",
  "Coração usado em estimulantes fortes", "Couro listrado para armaduras; Presas de tigre para armas",
  "Tigre branco de listras cinzentas que caça no meio da nevasca."),
 ("Águia-Rei Glacial", "Relâmpago", "A", "Picos da Cordilheira", None, "Voo alto, difícil de alcançar",
  "Olhos usados em colírio de visão distante", "Penas que não molham para flechas e mantos",
  "Águia de asas azuladas que faz ninho no gelo dos picos."),
 ("Lobo-Branco Ancião", "Vento", "A", "Interior da Tundra", "Carne sagrada", "Líder de matilha, combate coordenado",
  "Sangue usado em pílulas de chakra", "Pelo branco ancestral para mantos; Presas anciãs para armas",
  "Lobo velho do tamanho de um cavalo. As matilhas da tundra obedecem a ele."),
 ("Urso-Titã da Geleira Eterna", "Relâmpago", "S", "Geleira mais alta da Cordilheira", "Carne mítica", "Combate brutal; acorda furioso",
  "Coração usado em alquimia S", "Pele de titã para armaduras; Garras de titã para armas",
  "Dorme dentro da geleira por anos. Quando acorda, a montanha treme."),
 ("Verme-de-Gelo Ancestral", "Relâmpago", "S", "Dentro da geleira", None, "Nada dentro do gelo e ataca por baixo",
  "Veneno de frio usado em venenos S", "Escamas de gelo eterno para armaduras",
  "Verme colossal que abre túneis na geleira. Onde ele passa, o gelo nunca derrete."),
 ("Lobo-Aurora", "Vento", "S", "Tundra, só em noite de aurora", None, "Aparece e some com a luz da aurora",
  "Pelo luminoso usado em selos e pergaminhos S", "Pelo de aurora para mantos",
  "Espírito-lobo de pelo que brilha nas cores da aurora. Só aparece em noite de aurora."),
]
AREA_ANIMAL = {"Vento": ["tundra-dos-ventos-gelados"], "Relâmpago": ["cordilheira-nevada"]}

# ---------------------------------------------------------------- pesca (mesmo formato de P em gerar-oficios.py)
PEIXES = [
 ("Wakasagi-do-Gelo","doce","ventos","E","buraco no gelo dos lagos da Tundra","Carne leve e macia","larva viva","diurno","Óleo (base de pomada fria)","Escamas miúdas","Peixinho prateado pescado aos montes por um buraco no gelo; frito, vai inteiro no bento."),
 ("Capelim-Prateado","oceano","agua","E","costa gelada do norte","Carne leve","rede de mão","diurno","Ovas (fortificante leve)","Escamas finas","Chega à costa gelada em cardumes enormes; serve de isca para peixe grande."),
 ("Truta-Nival","doce","relampago","D","lagos da Cordilheira","Carne nobre","mosca de pena branca","diurno","Escamas (pigmento claro)","Escamas claras","Truta clara de pintas rosadas que vive em lagos de degelo."),
 ("Caranguejo-Real-do-Gelo","oceano","agua","D","fundo gelado da costa","Carne nobre e doce","armadilha de cesto","noturno","Casca (pó de cálcio)","Carapaça real","Caranguejo de pernas longas; a carapaça vira placa de armadura leve."),
 ("Lúcio-Glacial","doce","ventos","C","lagos fundos da Tundra","Carne pesada","isca viva","diurno","Dentes (lâminas finas)","Mandíbula","Predador comprido de boca cheia de dentes; ataca tudo que se mexe sob o gelo."),
 ("Bacalhau-do-Norte","oceano","agua","C","norte do mar","Carne seca e salgada","linha de fundo","diurno","Óleo de fígado (vigor)","Espinha dorsal","Seco e salgado, dura semanas na mochila. A comida dos marinheiros do norte."),
 ("Salmão-de-Geleira","doce","ventos","B","rios de degelo","Carne energética","isca viva","diurno","Ovas laranja (regeneração)","Escamas de degelo","Sobe os rios de degelo na primavera; os ursos esperam por ele."),
 ("Halibute-Gigante","oceano","agua","B","fundo do mar gelado","Carne pesada e abundante","isca grande + linha de fundo","diurno","Fígado (pomada durável)","Pele lisa","Peixe chato do tamanho de uma porta; rende porção para muita gente."),
 ("Taimen-da-Geleira","doce","relampago","A","rio da geleira","Carne nobre","isca de rato","diurno","Escamas rubras (foco)","Escamas grandes","Truta gigante que come patos e ratos. Os pescadores da serra a chamam de lobo do rio."),
 ("Tubarão-Dormente do Gelo","oceano","agua","A","fundo gelado do mar","Carne proibida (crua é venenosa)","isca de carne podre","noturno","Fígado (veneno de frio)","Couro áspero","Lento e velho, vive séculos no fundo gelado. Cru envenena; fermentado vira conserva."),
 ("Esturjão-Branco Glacial","doce","relampago","S","lago sob a geleira","Carne mítica","linha de minério S","noturno","Ovas brancas (regeneração S)","Placas glaciais","Esturjão pálido que nada no lago escondido debaixo da geleira."),
 ("Orca-Rei do Mar Gelado","oceano","agua","S","mar aberto do norte","Carne de banquete","expedição em alto-mar","diurno","Gordura real (vigor S)","Dentes","Rainha do mar do norte. Caça baleias e afunda barcos que chegam perto."),
 ("Narval da Aurora","oceano","agua","SS","norte do mar, só em noite de aurora (evento)","Carne divina","evento da ADM","noturno","Óleo de aurora (essência SS)","Chifre espiral","Baleia de chifre espiral que só sobe à superfície sob a aurora."),
]

# ---------------------------------------------------------------- flora (vai para data/craft.json)
def _i(nome, tipo, rank, regioes, areas, funcao, subtipo=None, antidoto=None, descricao=""):
    return {"nome": nome, "tipo": tipo, "subtipo": subtipo, "rank": rank, "regioes": regioes, "areas": areas,
            "funcao": funcao, "antidoto": antidoto, "descricao": descricao}
T, C = ["tundra-dos-ventos-gelados"], ["cordilheira-nevada"]
FLORA = [
 # medicinais
 _i("Folha-de-Labrador", "erva-medicinal", "E", ["ventos"], T, "chá que aquece: cura leve e tira o frio leve", descricao="Arbusto baixo de folhas peludas por baixo. O chá esquenta o corpo."),
 _i("Raiz-Rosada-da-Tundra", "erva-medicinal", "D", ["ventos"], T, "tira o cansaço e recupera um pouco de chakra", descricao="Raiz que cheira a rosa quando cortada."),
 _i("Flor-de-Edelvais", "erva-medicinal", "C", ["relampago"], C, "pomada para queimadura de frio, cura média", descricao="Estrela branca e felpuda que só nasce nas encostas altas."),
 _i("Lírio-da-Neve Azul", "erva-medicinal", "B", ["relampago"], C, "base de antídoto forte", descricao="Lírio azul que floresce furando a neve."),
 _i("Lótus-de-Gelo", "erva-medicinal", "A", ["relampago"], C, "congela o ferimento e estanca sangramento grave", descricao="Lótus de pétalas transparentes que boia nos lagos da geleira."),
 _i("Flor da Aurora Eterna", "erva-medicinal", "S", ["ventos"], T, "cura grande; só floresce sob a aurora", descricao="Abre uma vez por ano, na noite de aurora, e brilha nas cores do céu."),
 # venenos (antídoto do mesmo rank)
 _i("Agulha-de-Geada", "erva-venenosa", "E", ["ventos"], T, "dormência leve nas mãos", antidoto="folha-de-labrador", descricao="Espinho fino coberto de geada; a picada adormece os dedos."),
 _i("Cicuta-Branca", "erva-venenosa", "D", ["ventos"], T, "paralisia lenta das pernas", antidoto="raiz-rosada-da-tundra", descricao="Flor branca em guarda-chuva, igual a uma erva de chá. Engana muita gente."),
 _i("Acônito-Azul", "erva-venenosa", "C", ["relampago"], C, "coração lento e tontura", antidoto="flor-de-edelvais", descricao="O torikabuto dos ninjas: flor azul em forma de capacete, raiz mortal."),
 _i("Cogumelo-Sono-Branco", "erva-venenosa", "B", ["relampago"], C, "sono gelado: a vítima dorme e perde calor", antidoto="lirio-da-neve-azul", descricao="Cogumelo branco que cresce em cavernas de gelo."),
 _i("Orvalho-Negro da Geleira", "erva-venenosa", "A", ["relampago"], C, "o sangue engrossa e trava o movimento", antidoto="lotus-de-gelo", descricao="Musgo negro que solta gotas escuras no degelo."),
 _i("Suspiro do Inverno Eterno", "erva-venenosa", "S", ["ventos"], T, "congela o chakra", antidoto="flor-da-aurora-eterna", descricao="Flor cristalina; o pólen é tão frio que congela o chakra de quem respira."),
 # madeiras
 _i("Madeira de Pinheiro-Anão", "madeira", "E", ["ventos"], T, "lenha e cabo simples", descricao="Pinheiro baixo e torto da borda da tundra."),
 _i("Madeira de Bétula-Branca", "madeira", "D", ["ventos"], T, "casca impermeável para tocha, telhado e papel de casca", descricao="Tronco branco de manchas pretas; a casca descasca como papel."),
 _i("Madeira de Lariço-Dourado", "madeira", "C", ["relampago"], C, "resina e madeira que não apodrece", descricao="Conífera que fica dourada no outono e perde as agulhas no inverno."),
 _i("Madeira de Abeto-Prateado", "madeira", "B", ["relampago"], C, "leve e rígida, boa para arcos e lanças", descricao="Abeto alto de agulhas prateadas pela geada."),
 _i("Madeira de Cedro-Gelado Ancião", "madeira", "A", ["relampago"], C, "dura como pedra, para prédios da fase 5 em diante", descricao="Cedro de mil anos com gelo dentro dos anéis."),
 _i("Madeira de Pinheiro Eterno da Aurora", "madeira", "S", ["ventos"], T, "nunca congela e quase não queima", descricao="Pinheiro que cresce no gelo da Geleira da Aurora."),
 # recursos
 _i("Líquen-de-Rena", "recurso", "E", ["ventos"], T, "forragem, isca e chá ralo", subtipo="liquen", descricao="Líquen claro que cobre a tundra; as renas vivem dele."),
 _i("Baga-Mirtilo das Neves", "recurso", "E", ["ventos"], T, "alimento rápido, vegetal de bento", subtipo="baga", descricao="Mirtilo azul que amadurece debaixo da neve."),
 _i("Baga-Dourada da Tundra", "recurso", "D", ["ventos"], T, "vegetal de bento que conserva bem no frio", subtipo="baga", descricao="Amora dourada da tundra, doce e azedinha."),
 _i("Raiz-Batata da Neve", "recurso", "D", ["ventos"], T, "vegetal pesado de bento", subtipo="raiz", descricao="Tubérculo pequeno que adoça com o frio."),
 _i("Cogumelo-de-Bétula", "recurso", "C", ["ventos"], T, "chá tônico, vegetal de bento", subtipo="cogumelo", descricao="Calombo preto (chaga) que cresce no tronco da bétula."),
 _i("Líquen-Cristal de Pico", "recurso", "B", ["relampago"], C, "reagente de pílula contra o frio", subtipo="liquen", descricao="Líquen que parece vidro, só nos picos."),
 _i("Fruto-de-Gelo", "recurso", "A", ["relampago"], C, "só amadurece congelado; vegetal de bento", subtipo="fruto", descricao="Fruto azul-claro que racha de doce quando congela."),
 _i("Semente-do-Degelo Eterno", "recurso", "S", ["relampago"], C, "complemento de bento S", subtipo="semente", descricao="Semente que germina no gelo e nunca morre de frio."),
 _i("Gelo Glacial", "insumo", "C", ["relampago", "ventos"], C + T, "conserva: o bento dura +2 dias", descricao="Bloco de gelo antigo da geleira, demora dias para derreter."),
]

# ---------------------------------------------------------------- locais de coleta (vão para coleta-mundo.json, locais_novos)
# Local que já existe (mesmo id) não é trocado: só ganha os recursos da lista (campo recursos_neve).
LOCAIS = [
 {"id": "lago-dos-buracos-de-gelo", "nome": "Lago dos Buracos de Gelo", "tipo": "pesca", "area": "tundra-dos-ventos-gelados", "categoria": "ventos",
  "posicao": {"x": 66.0, "y": 19.0}, "descricao": "Lago congelado da tundra, cheio de buracos de pesca no gelo. Perigo: gelo fino.",
  "recursos": ["folha-de-labrador", "agulha-de-geada", "raiz-rosada-da-tundra", "baga-mirtilo-das-neves", "liquen-de-rena"]},
 {"id": "bosque-das-betulas-brancas", "nome": "Bosque das Bétulas Brancas", "tipo": "ervas", "area": "tundra-dos-ventos-gelados", "categoria": "ventos",
  "posicao": {"x": 61.0, "y": 21.0}, "descricao": "Bosque de troncos brancos no sul da tundra, na divisa com o Refúgio do Degelo.",
  "recursos": ["madeira-de-pinheiro-anao", "madeira-de-betula-branca", "cogumelo-de-betula", "cicuta-branca", "baga-dourada-da-tundra", "raiz-batata-da-neve"]},
 {"id": "banquisa-do-norte", "nome": "Banquisa do Norte", "tipo": "caca", "area": "tundra-dos-ventos-gelados", "categoria": "ventos",
  "posicao": {"x": 74.0, "y": 7.0}, "descricao": "Costa de gelo flutuante: focas, morsas, urso-branco, caranguejo-real e bacalhau. Perigo: placas que se soltam.",
  "recursos": ["gelo-glacial"]},
 {"id": "geleira-da-aurora", "recursos": ["flor-da-aurora-eterna", "suspiro-do-inverno-eterno", "madeira-de-pinheiro-eterno-da-aurora"]},  # já existe (Tundra)
 {"id": "glaciar-dos-picos-eternos", "nome": "Glaciar dos Picos Eternos", "tipo": "ervas", "area": "cordilheira-nevada", "categoria": "relampago",
  "posicao": {"x": 42.0, "y": 8.0}, "descricao": "Glaciar no alto da cordilheira, entre os picos nevados. Perigo: frio extremo e fendas no gelo.",
  "recursos": ["flor-de-edelvais", "aconito-azul", "lirio-da-neve-azul", "cogumelo-sono-branco", "lotus-de-gelo", "orvalho-negro-da-geleira",
               "madeira-de-larico-dourado", "madeira-de-abeto-prateado", "madeira-de-cedro-gelado-anciao", "liquen-cristal-de-pico",
               "fruto-de-gelo", "semente-do-degelo-eterno", "gelo-glacial"]},
]
