# Caça, pesca, bentos e ofícios (proposta de 11/12)

Dados em `data/oficios.json`, gerados por `tools/craft/gerar-oficios.py` a partir da planilha
"Bestiário de caça - Shōgun Jidai" (abas Animais, Regiões e Armaduras) + Guia 3 (`data/craft.json`, `data/coleta-mundo.json`).
Página da wiki: `oficios.html` ("Caça, bentos e ofícios"). Cada item diz de onde veio: **planilha**, **Guia 3** ou **proposta**.

Busca feita: não existe regra de bento escrita no repositório nem nos documentos do projeto (só o tipo "Bento" no cadastro de itens da ADM).
O texto do Facebook não está aqui, então a classificação abaixo é **proposta**. Se o texto antigo aparecer, ajusto em cima dele.

Regra do projeto mantida: não existe categoria Terra. Os 30 animais "Terra" da planilha ficaram em **Pedra**.

## 1. Categorias (as 7 do cadastro de itens da ADM + Pesca)

| Categoria | O que é | Ofício | Onde se faz |
|---|---|---|---|
| Caça | 158 animais da planilha: carne, partes alquímicas e materiais | Caça e pesca | expedição |
| Pesca | 52 peixes novos (doce e oceano, E–SS) + 13 aquáticos da planilha | Caça e pesca | expedição |
| Recursos | Ervas medicinais, venenosas e minérios (Guia 3), vegetais e madeiras | Coleta | lugares de coleta |
| Bento | Marmita de viagem (30: 6 ranks × 5 regiões) | Culinária | prédio do rank |
| Poção | 26 itens criados do Guia 3 | Alquimia | pendente no Guia 3 |
| Armas | 60 armas (2 por região e rank) + 6 barras de metal | Ferraria | Oficina de Ferreiro |
| Armaduras | 90 peças da planilha | Curtume e costura | Oficina de Ferreiro (peças com barra) |
| Pergaminhos | 39 pergaminhos em 11 famílias + papel, tinta e pincel | Caligrafia e selos | Sala de Fuinjutsu e outros |

Ofícios **Artesanato** e **Confecção** já existem na estrutura, vazios, esperando as próximas listas.
Para entrar um item novo basta uma linha com `id`, `nome`, `rank`, `oficio`, `receita`/`ingredientes` e `status`.

## 2. Propriedades de cada animal e peixe

Rank, região, bioma/habitat, grupo, comestível, descrição, comportamento, **como caçar/pescar** (método ou isca e equipamento,
período, perigo, grupo mínimo, custo em expedições), **carne no bento** (rank máximo do bento, perfil da carne e bônus,
bônus da região, porções, dias de conserva), uso alquímico, materiais (com uso), armaduras e armas feitas com ele, tile do mapa.

Perfis de carne (lidos do texto "Carne (culinária)" da planilha):
leve (Leveza), pesada (Sustância +10% Stamina), energética (+5% Stamina/dia), nobre (+1 foco), conserva (+1 dia de validade),
concentrada (1 carne rende 2 bentos), ritual (+5% Chakra/dia), proibida (+10% Chakra/dia, náusea na 1ª noite).

Custo de caça: 1 expedição (E–C) ou 2 (B–S), mesma regra da coleta: o jogador escolhe o alvo e o site sorteia quanto rende.
Grupo mínimo: E–D 1, C–B 2, A 3, S 4. SS de peixe só em evento da ADM.

## 3. Bentos (rank E a S)

Bento = **proteína** (carne ou peixe de rank igual ou maior) + **vegetal** (cogumelo, raiz, fruto, baga ou semente do rank)
+ **complemento** (insumos do Guia 3) + **requisito extra** (pílula, tecnologia ou selo). Cada viajante leva o seu.

| Rank | Nome | Libera | O mapa exige quando | Dias | Requisito extra | Onde se faz |
|---|---|---|---|---|---|---|
| E | de Patrulha | exploração local | mesma área terrestre, inclusive entre ilhas, até 150 km | 1 | Caixa de Bento Simples | qualquer fogueira |
| D | de Trilha | ir até a fronteira da sua região | mesma área terrestre, inclusive entre ilhas | 2 | Caixa de Bento Laqueada | Loja de Suprimentos / Pousada |
| C | de Fronteira | sair da fronteira | entra em uma área terrestre além da de partida, inclusive por mar | 3 | Caixa Laqueada + Pílula Menor de Chakra | Restaurante e Casa de Chá |
| B | de Travessia | atravessar | passa por duas áreas terrestres além da de partida, inclusive por mar | 5 | Pergaminho de Conservação + Pílula Pequena de Stamina | Mercado Central + Sala de Fuinjutsu |
| A | de Expedição | expedição longa | três ou mais áreas adicionais, partida ou destino em mar aberto, ou travessia marítima acima de 3.000 km | 7 | Caixa Térmica de Chakra + Pílulas Duplas | Laboratório Científico Ninja |
| S | de Excursão | excursão internacional | sai do país, passa por duas ou mais áreas adicionais e volta à partida, ou percorre mais de 4.000 km | 15 | Pergaminho de Armazenamento S + Pílula Média Total | Sala do Chakra Central |

O Grande Mar não conta como área adicional nas travessias costeiras. A dispensa de provisões para caçadas e expedições simples de menos de um dia também vale entre ilhas da região onde o grupo vive.

Propriedade do rank: E nenhuma · D acampar recupera +5% Stamina · C ignora 1 penalidade de terreno · B +10% resistência a clima ·
A +10% Chakra por dia · S imune a Fadiga de Viagem e 1 descanso completo fora de casa.

### Avanço dos bentos por região
Cada região cozinha com o que caça, pesca e colhe, e a proteína leva o bônus da região de onde veio:
Fogo "Calor da Floresta" (frio leve e noite na mata) · Água "Maresia" (sede e enjoo no mar) · Vento "Sombra do Oásis" (−50% calor e sede)
· Relâmpago "Ar das Alturas" (altitude e tempestade) · Pedra "Pés de Pedra" (terreno pedregoso).
Subir de rank pede o prédio da vila (tabela acima), então o bento acompanha o crescimento da vila.
Territórios errantes têm caça própria (30 animais), mas não têm bento regional. Os animais dos territórios errantes são extremamente hostis: atacam quem entra no território, mesmo sem provocação, e isso vale do rank E ao S.
A wiki mostra quantas carnes, peixes e vegetais cada região tem por rank.

### Regras da rota
- **Sem bento:** ao concluir a rota, o mapa confere o inventário da ficha. Sem bento do rank exigido (ou maior), a rota não é salva e aparece o aviso. ADM passa direto.
- **Viagem por fora:** se a cena ligada à rota já estava aprovada antes de a rota existir, o mapa avisa e marca `rotaDepoisDaCena` na rota. A ADM aplica **Fadiga de Viagem**: −25% do XP da cena e −15% de Stamina e Chakra na próxima cena; reincidência dobra.
- **Consumo:** quando a ADM aprova a cena, o bento é dado como comido (1 por viajante). A ADM dá baixa em "Gastou Item?".
- **Caixa:** ao gastar o bento, a caixa vazia volta para a bolsa (simples 3 usos, laqueada 5, térmica 10), também no bento comprado. B e S usam pergaminho, que é gasto. Código em `caixas-bento.js`.
- **Rank do material:** cada bento só pede material do rank dele ou menor.
- O mapa reconhece bento no inventário pelo tipo "Bento" do cadastro da ADM (a loja agora grava o tipo na compra) ou pelo nome começando com "Bento".

## 4. Pergaminhos (proposta, não havia criação definida)
Papel (madeira + água/resina, E–S) + Tinta (carvão-metal, tinta de lula, minério elemental ou tinta abissal) + Pincel
(cauda do Esquilo de Galho, penas da Coruja Marrom, penas reais do Abutre-Rei) + o ingrediente do selo.
Famílias: Em Branco, Etiqueta Explosiva, Mensagem, Conservação, Armazenamento, Mapa (o "compartilhar mapa" da nuvem),
Selo Médico, Barreira, Técnica, Contrato de Invocação e Proibido. Do rank B para cima pede Fuinjutsu.
No mapa local há "pergaminho perdido" E–S para colocar em ruínas e santuários.

## 5. Armas (proposta)
Barra = 2 minérios do rank fundidos na forja (a planilha de armaduras já pede "Barra E/D"). Arma = parte do animal + barra + cabo
de madeira da região. ATK base E 50 … S 300 (mesma escala da DEF das armaduras). O elemento do minério passa para a arma.

## 6. Tiles e sprites
- Mapa local, categoria nova **"Caça e pesca"** no editor: 158 `caca-<regiao>-<id>` (só na região do animal), 52 `pesca-doce-*`/`pesca-mar-*`
  (água doce em todo lugar, mar só na costa e nas ilhas) e 6 `pergaminho-perdido-*`. Anexados no fim do atlas (`?v=3`).
- Sprites 80px em `assets/itens/`: 30 bentos, 39 pergaminhos, 12 armas, 90 armaduras, papel/tinta/pincel/caixas e 6 barras.
- Geradores: `tools/craft/gerar-tiles-oficios.py` e `tools/craft/anexar-atlas-oficios.py`.

## Bentos por km e encontros (27/12)

O rank vem das áreas; a quantidade vem da distância (mapa-provisoes.js): E 150, D 1.000, C 1.500, B 2.500, A 3.500 e S 7.500 km por bento. A dispensa de caçada ou expedição simples vale até 500 km.

Encontros (rota-encontros.js): nenhum até 150 km; 25% de chance de 151 a 500; depois 1 a cada 1.000 km iniciados, até o limite de 7.500 km por rota (8 encontros). Pisos: região, D, C e, do 4º em diante, B; do 3º em diante, 5% de rank A. O sorteio sai da ficha e do dia gravados na rota (diaSorteio); rota sem esse campo é anterior à regra.
