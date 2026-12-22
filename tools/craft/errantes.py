"""Fauna de caça dos territórios errantes (pedido do usuário, 21/12): Refúgio do Degelo, Vale dos Foragidos e
Savana dos Sem-Clã. Antes não tinham nenhum animal próprio.

Cada território tem 10 bichos (E, E, D, D, C, C, B, B, A, S). Os animais ficam com regiao "errante" e
"areas": [id do território]; a carne leva o bônus do território (BONUS). Tile: caca-errante-<território>-<id>.
Lido por gerar-oficios.py (mesmo formato de linha da planilha) e por gerar-tiles-oficios.py (cores e chão).
"""

REGIAO = "Errante"
# Regra do usuário (21/12): vale para os 30 bichos, sem exceção.
HOSTIL = "Os animais dos territórios errantes são extremamente hostis: atacam quem entra no território, mesmo sem provocação, e isso vale do rank E ao S."
AREAS = ["refugio-do-degelo", "vale-dos-foragidos", "savana-dos-sem-cla"]
NOMES = {"refugio-do-degelo": "Refúgio do Degelo", "vale-dos-foragidos": "Vale dos Foragidos", "savana-dos-sem-cla": "Savana dos Sem-Clã"}
BONUS = {
    "refugio-do-degelo": "Pés de Degelo: ignora a penalidade de lama, neve derretida e frio leve na viagem.",
    "vale-dos-foragidos": "Passo de Vau: atravessa rio e brejo sem perder tempo e sem molhar a carga.",
    "savana-dos-sem-cla": "Couro de Poeira: −50% de desgaste por sol, sede e poeira em campo aberto.",
}

# território: [(nome, rank, onde, carne (None = não comestível), comportamento, parte alquímica, recursos (";"), descrição)]
ANIMAIS = {
 "refugio-do-degelo": [
  ("Tanuki-do-Degelo", "E", "Mata rala do degelo, perto das barracas", "Carne leve e gordurosa", "Noturno; invade o acampamento em bando e morde quem chega perto da comida",
   "Gordura usada em pomada contra rachadura", "Pelo listrado para forro de luva",
   "Bicho redondo de máscara escura que vive de restos dos errantes. Dizem que engana quem o persegue."),
  ("Lebre-Parda do Degelo", "E", "Clareiras de neve derretida", "Carne leve e magra", "Ataca com coices e mordidas quem pisa na clareira dela; corre em zigue-zague e volta pelas costas",
   "Sangue usado em pomadas simples", "Pele parda para remendos",
   "Lebre que troca o pelo branco pelo pardo quando a neve derrete. No meio do ano fica malhada."),
  ("Marta-do-Pinhal", "D", "Pinheiros da divisa com a Cordilheira", None, "Salta dos galhos no rosto do invasor; morde e não larga",
   "Glândula de cheiro usada em iscas", "Pele macia de marta para golas",
   "Caçadora pequena de pelo castanho e peito amarelo. A pele vale bem na troca entre errantes."),
  ("Galo-Silvestre do Degelo", "D", "Chão do pinhal e brejos de degelo", "Carne nobre e escura", "Territorial; avança com esporas e bico em quem ouve seu canto de perto",
   "Moela usada em digestivos", "Penas em lira de galo-silvestre para flechas",
   "Ave grande e negra de sobrancelha vermelha. O canto ao amanhecer denuncia onde está."),
  ("Cervo-Sika do Degelo", "C", "Bosques de bétula e mata do degelo", "Carne energética", "Assobia para chamar o grupo; todos investem juntos com os chifres",
   "Chifre novo (veludo) usado em fortificantes", "Chifres para cabos de arma; Couro malhado para botas",
   "Cervo de pintas brancas que desce da Cordilheira quando a neve derrete."),
  ("Lince-do-Degelo", "C", "Rochas e pinhal do Refúgio", None, "Segue o rastro do ninja por dias; emboscada furtiva, direto no pescoço",
   "Olhos usados em colírio de visão noturna", "Pele de lince para mantos de camuflagem; Garras de lince para armas",
   "Gato grande de orelhas em pincel e pés largos que não afundam na neve mole."),
  ("Urso-Pardo Saqueador", "B", "Rios de degelo e entorno das barracas", "Carne pesada e gordurosa", "Noturno; destrói barracas atrás de comida e persegue quem foge; investida brutal",
   "Bile usada em remédios fortes", "Pele parda de urso para mantos; Garras de urso-pardo para armas; Banha de urso para conservar bento",
   "Urso enorme que aprendeu que acampamento de errante tem comida. Volta toda noite."),
  ("Javali-de-Lama Gelada", "B", "Brejos de lama e neve derretida", "Carne pesada", "Investida frontal ao primeiro cheiro de gente; ferido, chama o bando",
   "Sangue usado em estimulantes", "Presas para pontas de arma; Couro grosso de javali-de-lama para armaduras",
   "Javali coberto de lama congelada, que vira uma couraça. Lâmina comum escorrega."),
  ("Lobo-Sombra do Degelo", "A", "Todo o Refúgio, à noite", "Carne energética", "Noturno; matilha que cerca os errantes e ataca primeiro o mais fraco",
   "Sangue usado em pílulas de stamina", "Pele de lobo-sombra para mantos; Presas de lobo-sombra para armas",
   "Lobos cinza-escuros que andam na trilha dos foragidos. Quem dorme sem fogueira vira caça."),
  ("Cervo-Espírito do Degelo", "S", "Coração do Refúgio, só no primeiro degelo", None, "Surge da névoa e ataca quem entra no coração do Refúgio; o frio dele prende os pés do invasor",
   "Chifre de gelo usado em alquimia S", "Galhada de gelo eterno para selos e armas; Couro do espírito para mantos",
   "Cervo branco de galhada feita de gelo, que derrete e renasce todo ano. Os errantes deixam oferendas para ele."),
 ],
 "vale-dos-foragidos": [
  ("Lontra-Ladra do Vale", "E", "Margens dos rios do oeste", "Carne leve", "Vira redes e barcos; morde mãos e pés de quem entra na água",
   "Gordura usada em óleo de impermeabilizar", "Pele impermeável para bolsas",
   "Lontra esperta que vive debaixo das palafitas e rouba peixe dos pescadores foragidos."),
  ("Sapo-Cururu do Vale", "E", "Brejos e vaus do vale", None, "Noturno; salta em quem se aproxima e espirra veneno pela pele",
   "Veneno de pele usado em venenos leves", "Pele verrugosa para cola de flecha",
   "Sapo grande e verrugoso que canta a noite toda. Cachorro que morde passa mal."),
  ("Garça-Cinzenta dos Vaus", "D", "Vaus rasos e bancos de areia", "Carne leve", "Fica imóvel na água e ataca com o bico, mirando os olhos",
   "Bico moído usado em pó de cura", "Penas cinzentas para flechas",
   "Garça alta e paciente. Os errantes dizem que quem caça garça aprende a esperar."),
  ("Tartaruga-Mordedora do Vau", "D", "Fundo lamacento dos rios", "Carne pesada", "Espera na lama e morde quem atravessa, com força de quebrar dedo; não solta",
   "Casco moído usado em fortificantes", "Casco duro para escudos pequenos",
   "Tartaruga de casco serrilhado e boca de bico. Não solta o que morde."),
  ("Mamushi do Vale", "C", "Pedras quentes da margem e bambuzal", None, "Não foge nem avisa; bote rápido e venenoso em quem passa pelas pedras",
   "Veneno usado em venenos de paralisia", "Escamas pintadas para cabos",
   "Víbora pequena de manchas em anel. O veneno dela é o preferido dos envenenadores do vale."),
  ("Cão-Selvagem dos Foragidos", "C", "Trilhas e ruínas de acampamento", "Carne energética", "Matilha que caça gente; cerca o grupo e ataca de todos os lados",
   "Sangue usado em estimulantes", "Pele de cão-selvagem para mantos; Dentes para colares e iscas",
   "Descendentes dos cães que clãs foragidos largaram para trás. Ainda reconhecem o assobio de ninja."),
  ("Crocodilo-do-Vau", "B", "Curvas fundas dos rios", "Carne pesada", "Ataca tudo que entra na água e arrasta para o fundo; persegue até a margem",
   "Glândula usada em reagente de força", "Couro de crocodilo-do-vau para armaduras; Dentes de crocodilo-do-vau para armas",
   "Crocodilo de focinho largo que manda nos vaus. Ninguém atravessa o rio sem olhar duas vezes."),
  ("Corvo-Gigante Ladrão", "B", "Copa das árvores do vale", None, "Bando que mergulha sobre os viajantes; arranca kunai e pergaminhos e bica os olhos",
   "Olhos usados em colírio de visão distante", "Penas negras de corvo para flechas silenciosas",
   "Corvo do tamanho de uma águia. Esconde no ninho tudo que rouba dos errantes, até selos."),
  ("Urso-da-Lua Crescente", "A", "Bambuzal fechado das encostas", "Carne nobre", "Ataca de cima das árvores quem entra no bambuzal; combate brutal, não recua",
   "Bile usada em remédios fortes de cura", "Pele negra de urso-da-lua para mantos; Garras de urso-da-lua para armas",
   "Urso negro com uma lua crescente branca no peito. Os foragidos o chamam de guarda do vale."),
  ("Salamandra-Gigante Ancestral", "S", "Poço mais fundo do rio, sob a cachoeira", "Carne mítica", "Desperta com qualquer passo no poço; engole o que alcança e persegue rio abaixo",
   "Muco usado em alquimia S de regeneração", "Pele da salamandra para armaduras; Glândulas para pílulas de chakra",
   "Salamandra do tamanho de um barco, com mil anos. Dizem que ela escolheu o vale para os foragidos viverem."),
 ],
 "savana-dos-sem-cla": [
  ("Galinha-d'Angola Selvagem", "E", "Capim baixo da savana", "Carne leve", "Bando barulhento que parte para cima com bicadas e esporas",
   "Moela usada em digestivos", "Penas pintadas para enfeites e flechas",
   "Ave cinza de bolinhas brancas. O barulho do bando avisa os nômades de que alguém chegou."),
  ("Rato-Saltador da Savana", "E", "Tocas no chão duro", "Carne pouca e simples", "Salta das tocas em bando e morde as pernas de quem pisa no ninho",
   "Gordura usada em pomada simples", "Pele miúda para remendos",
   "Roedor de patas compridas que pula como canguru. Comida de quem não tem nada."),
  ("Gazela-de-Poeira", "D", "Planícies abertas", "Carne leve e magra", "Não foge; ganha velocidade e investe com os chifres",
   "Chifres moídos usados em fortificantes leves", "Couro fino de gazela para bolsas",
   "Gazela pequena de listra escura no flanco, quase da cor da poeira."),
  ("Chacal-da-Poeira", "D", "Bordas da savana, perto da Vila da Poeira", None, "Noturno; segue os nômades em dupla e ataca quem dorme ou fica para trás",
   "Bile usada em digestivos", "Pele de chacal para capuz",
   "Cachorro-do-mato de dorso preto. Uiva junto com as tendas e some quando amanhece."),
  ("Javali-Verrugoso", "C", "Poças e chão de terra solta", "Carne pesada", "Investida frontal em quem chega às poças; derruba e volta a atacar",
   "Sangue usado em estimulantes", "Presas curvas para cabos e pontas; Couro de javali-verrugoso para botas",
   "Javali de cara cheia de verrugas e presas viradas para cima. Ajoelha para comer."),
  ("Mamba-Cinza da Savana", "C", "Cupinzeiros e árvores secas", None, "Persegue o invasor com a cabeça erguida; dá vários botes seguidos",
   "Veneno usado em venenos fortes", "Escamas cinzentas para cabos",
   "Serpente longa e rápida, de boca preta por dentro. Mata em pouco tempo."),
  ("Búfalo-Negro dos Nômades", "B", "Manadas perto da água", "Carne pesada e abundante", "Manada investe junta ao ver gente; investida brutal que só para quando nada se mexe",
   "Medula usada em fortificantes", "Chifres largos para escudos; Couro grosso de búfalo para armaduras",
   "Búfalo de chifres que se juntam na testa como um capacete. Manada ferida volta para vingar."),
  ("Guepardo-da-Poeira", "B", "Campo aberto", None, "Escolhe um alvo, dispara e o derruba em segundos",
   "Tendões usados em reagente de velocidade", "Couro pintado para mantos leves; Garras de guepardo para armas",
   "Felino magro de lágrimas pretas no rosto. Nenhum ninja sem chakra nas pernas o alcança."),
  ("Leão-de-Juba-Negra dos Sem-Clã", "A", "Coração da savana", "Carne nobre", "Bando que caça ninjas; as leoas cercam, o macho termina; combate brutal",
   "Coração usado em estimulantes fortes", "Juba negra para mantos e estandartes; Presas de leão para armas",
   "Leão de juba escura que domina a savana. Os clãs foragidos usam a juba como bandeira."),
  ("Elefante-Ancião da Savana", "S", "Cemitério dos elefantes, no meio da savana", "Carne de banquete", "Manada ataca quem entra no cemitério; investida que derruba árvores e tendas",
   "Medula usada em alquimia S", "Marfim ancião para armas e selos; Couro de elefante para armaduras",
   "Elefante enorme de presas que arrastam no chão. Lembra de cada ninja que feriu a manada."),
 ],
}

AREA_ANIMAL = {nome: area for area, lista in ANIMAIS.items() for nome, *_ in lista}
