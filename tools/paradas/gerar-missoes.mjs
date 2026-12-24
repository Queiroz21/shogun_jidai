// Gera data/missoes-paradas.json: 15 missões para cada restaurante e casa de chá do mapa mundi.
// Uma missão é escrita à mão para cada parada (PARADAS); as outras 14 saem dos modelos, com bichos, plantas e lugares da região.
// O sorteio é fixo por parada: rodar de novo dá o mesmo arquivo. Uso: node tools/paradas/gerar-missoes.mjs (na raiz do projeto).
import { readFileSync, writeFileSync } from "node:fs";

const ler = arquivo => JSON.parse(readFileSync(arquivo, "utf8"));
const paradas = ler("data/paradas.json"), { areas } = ler("data/zonas-mundo.json");
const oficios = ler("data/oficios.json"), craft = ler("data/craft.json");
const VEGETAIS = ["cogumelo", "raiz", "fruto", "baga", "semente"];
const QUANTAS = 15;

// dono = quem atende; lugar e perigo = pontos perto da parada; missao = a missão própria da casa.
const PARADAS = {
  "tigela-do-tronco":{ dono:"Mestre Goro", lugar:"a travessia do rio", perigo:"ladrões de galinha", missao:["D", "O caldo que sumiu", "Mestre Goro perdeu o caderno com a receita do caldo de cogumelos, e um concorrente começou a servir algo muito parecido.", "Descobrir quem está com o caderno e trazê-lo de volta sem quebrar a loja do rival."] },
  "folha-morna":{ dono:"Dona Hatsue", lugar:"a grande árvore", perigo:"galhos podres que despencam", missao:["E", "Folhas do topo", "O melhor chá da casa leva folhas que só nascem no alto da grande árvore, e as pernas de Dona Hatsue não sobem mais.", "Escalar a grande árvore e colher as folhas novas antes do sol forte."] },
  "brasa-do-vulcao":{ dono:"Tio Enji", lugar:"a encosta de lava fria", perigo:"gases quentes", missao:["D", "Pedra que não esfria", "A pedra de assar rachou. Tio Enji só confia nas que saem da encosta do vulcão ainda quentes.", "Trazer uma pedra vulcânica inteira, ainda quente, até a cozinha."] },
  "bordo-rubro":{ dono:"Dona Momiji", lugar:"o bosque de bordos", perigo:"contrabandistas de madeira", missao:["D", "Os bordos marcados", "Apareceram marcas de machado nos bordos mais antigos da ilha.", "Vigiar o bosque por uma noite e impedir o corte das árvores."] },
  "panela-da-cascata":{ dono:"Mestre Taki", lugar:"a queda maior", perigo:"pedras lisas e correnteza", missao:["E", "A panela na cachoeira", "A panela de ferro da família escorregou e caiu no poço da cascata.", "Mergulhar no poço da queda e recuperar a panela."] },
  "lotus-da-neblina":{ dono:"Dona Hasu", lugar:"o canal da neblina", perigo:"criaturas do brejo", missao:["D", "O guia que não voltou", "Um guia do pântano saiu com a maré baixa e a lanterna dele não aparece há duas noites.", "Seguir o canal da neblina, achar o guia e trazê-lo de volta."] },
  "caldeirao-da-mare":{ dono:"Tia Nami", lugar:"o banco de lama", perigo:"a maré que sobe depressa", missao:["E", "Antes da maré", "Os mariscos só aparecem por poucas horas, e a ajudante de Tia Nami torceu o pé.", "Encher dois cestos de mariscos e voltar antes de a maré subir."] },
  "raiz-salgada":{ dono:"Mestre Nezu", lugar:"o labirinto de raízes", perigo:"cobras do mangue", missao:["E", "Gengibre roubado", "Todo dia somem raízes de gengibre da horta, e as pegadas entram no mangue.", "Seguir as pegadas e descobrir quem, ou o que, anda comendo o gengibre."] },
  "sombra-da-duna":{ dono:"Tio Suna", lugar:"a rota das caravanas", perigo:"tempestades de areia", missao:["D", "A caravana atrasada", "O arroz do mês vem numa caravana que já devia ter chegado.", "Encontrar a caravana no deserto e guiá-la até o restaurante."] },
  "gota-do-oasis":{ dono:"Dona Izumi", lugar:"o oásis", perigo:"saqueadores de água", missao:["D", "Água turva", "A água do oásis amanheceu turva, e sem ela não há chá para ninguém.", "Descobrir o que sujou a nascente e resolver o problema."] },
  "vapor-da-tundra":{ dono:"Dona Yuki", lugar:"a trilha congelada", perigo:"nevascas", missao:["E", "Lenha para a noite longa", "A lenha acabou antes da pior noite do mês, e há viajantes dormindo no salão.", "Trazer lenha seca suficiente para manter o fogo aceso até o amanhecer."] },
  "fogareiro-branco":{ dono:"Mestre Shiro", lugar:"a subida dos picos", perigo:"avalanches", missao:["D", "Sopa para quem subiu", "Um grupo subiu os picos sem comida, e o tempo fechou.", "Levar a sopa quente até o grupo e descer com todos."] },
  "petala-na-xicara":{ dono:"Dona Sakurako", lugar:"o pomar de cerejeiras", perigo:"ventos que derrubam as flores", missao:["E", "Pétalas sem tocar o chão", "O chá da casa só aceita pétalas que nunca encostaram no chão.", "Encher um cesto de pétalas apanhadas ainda no ar."] },
  "tigela-da-nevasca":{ dono:"Mestre Raizo", lugar:"o passo da cordilheira", perigo:"lobos famintos", missao:["D", "Sino no passo", "O sino que guia os viajantes na nevasca parou de tocar.", "Subir ao passo da cordilheira e consertar o sino."] },
  "chaleira-do-trovao":{ dono:"Dona Inazuma", lugar:"o mirante dos raios", perigo:"raios", missao:["C", "Chá fervido por um raio", "Conta-se que a chaleira da casa já foi fervida por um raio. Dona Inazuma quer ver isso de novo.", "Ferver a chaleira com um raio, natural ou de jutsu, sem quebrá-la."] },
  "pico-do-tempero":{ dono:"Tio Kaen", lugar:"o ancoradouro", perigo:"piratas de passagem", missao:["E", "Desafio da pimenta", "Tio Kaen procura quem prove o molho novo até o fim, sem cuspir e sem água.", "Provar os cinco molhos na frente dos clientes e dizer qual deve ir para o cardápio."] },
  "xicara-do-penhasco":{ dono:"Mestre Gake", lugar:"a beira da falésia", perigo:"vento forte e pedra solta", missao:["E", "A mesa do abismo", "O vento levou a mesa mais famosa da casa, que ficou presa no meio da falésia.", "Descer a falésia e içar a mesa inteira."] },
  "pedra-quente":{ dono:"Tia Iwa", lugar:"a pedreira velha", perigo:"desabamentos", missao:["D", "Voz na pedreira", "À noite se ouve alguém cantando dentro da pedreira abandonada, e os clientes pararam de vir.", "Entrar na pedreira e descobrir de quem é a voz."] },
  "musgo-sereno":{ dono:"Mestre Koke", lugar:"o jardim de musgo", perigo:"javalis", missao:["E", "Um dia sem palavras", "Mestre Koke só entrega uma carta importante a quem prova que sabe ouvir.", "Trabalhar um dia inteiro na casa sem dizer uma palavra."] },
  "ilhota-do-arroz":{ dono:"Tia Inaho", lugar:"os canais", perigo:"barcos à deriva", missao:["E", "Colheita de barco", "O arroz está maduro, a chuva vem aí e faltam braços.", "Ajudar a colher e levar o arroz de barco antes da chuva."] },
  "junco-dourado":{ dono:"Dona Ashi", lugar:"a estrada dos campos", perigo:"falsos cobradores de pedágio", missao:["D", "Pedágio que não existe", "Homens cobram pedágio na estrada em nome de um senhor que ninguém conhece.", "Desmascarar os cobradores e liberar a estrada."] },
  "ultimo-caldo":{ dono:"Velho Kan", lugar:"o acampamento dos errantes", perigo:"caçadores de recompensa", missao:["D", "Nenhuma pergunta", "Um cliente assustado pede para sair pelos fundos, e há gente armada na porta.", "Levar o cliente até o acampamento dos errantes sem que seja seguido."] },
  "cha-sem-nome":{ dono:"a dona sem nome", lugar:"a margem do vale", perigo:"espiões", missao:["C", "Quem fala demais", "Alguém vende a caçadores as conversas ouvidas nesta casa.", "Descobrir quem é o informante, sem espalhar o pânico entre os foragidos."] },
  "espeto-da-savana":{ dono:"Tio Hiro", lugar:"o capim alto", perigo:"feras à espreita", missao:["D", "Fogo no capim", "Alguém tem deixado brasas acesas no capim alto, e a próxima ventania pode queimar tudo.", "Achar quem deixa as brasas e apagar os focos antes da ventania."] }
};

// Modelos: [tipo de casa, rank, título, situação, objetivo]. "" serve para as duas casas.
// Rank E = na própria parada e em volta; D = outro ponto da mesma área; C = área vizinha. É também o rank do bento pago.
const R = "restaurante", C = "casa-de-cha";
const MODELOS = [
  [R, "E", "Carne para o almoço", "O caldeirão está no fogo e a carne acabou.", "Trazer carne de {cacaE} para {dono} antes do almoço."],
  [R, "E", "Balcão lotado", "Chegou gente demais de uma vez, e {dono} não dá conta do balcão.", "Servir as mesas até o fim do movimento, sem derrubar nenhuma tigela."],
  [R, "E", "Verdura fresca", "A sopa de hoje precisa de {vegE}, e a despensa está vazia.", "Colher {vegE} perto de {lugar} e voltar com o cesto cheio."],
  [R, "E", "Quem não pagou", "Um cliente comeu quatro tigelas e saiu correndo.", "Alcançar o cliente e fazê-lo pagar, com dinheiro ou lavando a louça."],
  [R, "E", "Facas cegas", "As facas da cozinha não cortam mais nem um rabanete.", "Afiar todas as facas da casa e provar o corte com um prato bem fatiado."],
  [R, "D", "Caça do dia", "Há um banquete marcado, e {dono} prometeu carne de {cacaD} no cardápio.", "Conseguir {cacaD} e entregar a carne em bom estado."],
  [R, "D", "Receita à prova", "{dono} aposta que ninguém melhora o prato da casa.", "Criar um prato com {vegD} e convencer três clientes a repetir."],
  [R, "D", "Despensa invadida", "Toda madrugada alguma coisa entra na despensa e rasga os sacos de arroz.", "Ficar de guarda à noite e resolver o problema, seja bicho ou gente."],
  [R, "D", "Concurso de tigelas", "Um viajante enorme desafiou a casa para um concurso de comida.", "Representar {parada} no concurso, ou achar alguém que vença por ela."],
  [R, "C", "Ingrediente de fora", "Um cliente antigo volta amanhã e só come um prato feito com carne de {cacaC}.", "Conseguir a carne de {cacaC} e chegar com ela ainda fresca."],
  [R, "C", "Tempero da vizinhança", "O melhor tempero desta semana está à venda em {vizinha}.", "Ir até {vizinha}, negociar o tempero e voltar com ele seco."],
  [C, "E", "Ervas da manhã", "A mistura de hoje pede {vegE}, ainda com o orvalho da manhã.", "Colher {vegE} perto de {lugar} antes de o sol subir."],
  [C, "E", "Mãos firmes", "Uma visita importante vem para a cerimônia do chá, e falta quem sirva.", "Servir a cerimônia inteira sem derramar uma gota."],
  [C, "E", "Xícara quebrada", "A xícara preferida de {dono} se partiu em três.", "Consertar a xícara, ou fazer outra que {dono} aceite."],
  [C, "E", "Silêncio, por favor", "Dois clientes discutem há uma hora e ninguém mais consegue descansar.", "Acabar com a briga sem levantar a voz nem a mão."],
  [C, "E", "Gato no telhado", "O gato da casa subiu no telhado atrás de um pássaro e não desce.", "Trazer o gato de volta sem quebrar as telhas."],
  [C, "D", "Chá para quem não dorme", "Um viajante não dorme há dias, e o remédio da casa leva {vegD}.", "Encontrar {vegD} e descobrir o que tira o sono do viajante."],
  [C, "D", "Conversa de porta fechada", "Dois líderes rivais vão se encontrar aqui, e {dono} quer paz.", "Garantir a segurança do encontro sem que ninguém perceba."],
  [C, "D", "A música que faltava", "Quem tocava na casa adoeceu, e o salão está cheio.", "Entreter os clientes por uma noite com música, história ou truques."],
  [C, "D", "Leitura das folhas", "As folhas no fundo da xícara mostraram perigo perto de {lugar}.", "Ir até {lugar}, conferir se há mesmo perigo e contar o que viu."],
  [C, "C", "Muda rara", "{dono} quer plantar uma muda que só cresce em {vizinha}.", "Trazer a muda de {vizinha} viva e com a terra dela."],
  [C, "C", "Segredo da infusão", "Uma casa de {vizinha} serve um chá que ninguém consegue copiar.", "Provar o chá em {vizinha} e voltar com a receita, sem roubá-la."],
  ["", "E", "Telhado furado", "Choveu dentro do salão a noite toda.", "Consertar o telhado antes da próxima chuva."],
  ["", "E", "Placa nova", "Ninguém enxerga a casa da estrada, e os clientes passam direto.", "Pintar uma placa nova e colocá-la perto de {lugar}."],
  ["", "E", "Criança perdida", "Uma criança se soltou da família e foi vista perto de {lugar}.", "Achar a criança e trazê-la de volta em segurança."],
  ["", "E", "Água no balde", "O poço secou, e a água boa mais próxima fica além de {lugar}.", "Trazer água limpa para o dia inteiro."],
  ["", "E", "Mensagem esquecida", "Um cliente saiu sem a carta que carregava, e o lacre parece importante.", "Alcançar o cliente e entregar a carta com o lacre inteiro."],
  ["", "D", "Caminho limpo", "Os viajantes reclamam de {perigo} no caminho até {lugar}.", "Deixar o caminho seguro e acompanhar o próximo grupo que passar."],
  ["", "D", "Bicho no quintal", "Um bicho anda rondando os fundos e assusta a clientela. Pelo rastro, parece ser {bicho}.", "Afastar o bicho, vivo ou não, para longe da casa."],
  ["", "D", "Entrega em mãos", "Um pedido grande precisa chegar inteiro a {perto}.", "Levar a encomenda até {perto} sem abrir nem derrubar."],
  ["", "D", "Escolta do fornecedor", "Quem traz os mantimentos tem medo de {perigo} e não quer mais vir.", "Escoltar o fornecedor na ida e na volta."],
  ["", "D", "Sumiço na estrada", "Um hóspede saiu para ver {lugar} e não voltou.", "Refazer os passos do hóspede e descobrir o que aconteceu."],
  ["", "C", "Convite para a festa", "{dono} quer chamar quem cuida da casa {longe} para a festa da casa.", "Levar o convite até a casa {longe} e trazer a resposta."],
  ["", "C", "Amizade antiga", "{dono} não tem notícias da casa {longe} há meses.", "Visitar a casa {longe}, saber se está tudo bem e voltar com notícias."],
  ["", "C", "Troca de mercadorias", "Sobrou mantimento aqui e faltou em {vizinha}.", "Levar os mantimentos até {vizinha} e trazer algo de valor em troca."]
];

function sorteio(texto) {
  let n = 2166136261;
  for (const letra of texto) n = Math.imul(n ^ letra.charCodeAt(0), 16777619);
  return () => { n = Math.imul(n ^ (n >>> 15), 2246822507) + 0x9e3779b9 | 0; return ((n ^ (n >>> 13)) >>> 0) / 4294967296; };
}
// Artigo de cada região, para sair "no Planalto Central" e "da Tundra…".
const ARTIGO = { Floresta:"a", Ilhas:"as", Cascatas:"as", Pântanos:"os", Manguezal:"o", Deserto:"o", Tundra:"a", Ilha:"a", Cordilheira:"a",
  Picos:"os", Penhascos:"os", Planalto:"o", Campos:"os", Refúgio:"o", Vale:"o", Savana:"a" };
const comArtigo = nome => `${ARTIGO[nome.split(" ")[0]]} ${nome}`;
const JUNTO = { de:{ a:"da", o:"do", as:"das", os:"dos" }, em:{ a:"na", o:"no", as:"nas", os:"nos" }, a:{ a:"à", o:"ao", as:"às", os:"aos" } };
const areaDe = new Map(areas.map(area => [area.id, area]));
const distancia = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const bichos = [...oficios.animais, ...oficios.peixes].filter(bicho => bicho.bento?.proteina);

const missoes = {};
for (const parada of paradas) {
  const slug = parada.id.replace("base-parada-", ""), casa = PARADAS[slug], area = areaDe.get(parada.area);
  const acaso = sorteio(slug), um = lista => lista[Math.floor(acaso() * lista.length)];
  const outras = paradas.filter(item => item !== parada).sort((a, b) => distancia(parada, a) - distancia(parada, b));
  const mesma = outras.find(item => item.area === parada.area), fora = outras.find(item => item.area !== parada.area);
  const terras = area.vizinhas.map(id => areaDe.get(id)).filter(item => item.categoria !== "mar");
  const vizinha = areaDe.get(fora.area);
  // Zona errante não tem bento próprio: a casa paga com o bento da região vizinha mais perto.
  const regiao = area.categoria !== "errante" ? area.categoria
    : (outras.map(item => areaDe.get(item.area)).find(item => item.categoria !== "errante") || terras[0]).categoria;
  // Quando a área tem bichos ou plantas só dela (neve, territórios errantes), eles vêm primeiro.
  const daqui = lista => { const so = lista.filter(item => item.areas?.includes(area.id)); return um(so.length ? so : lista.filter(item => !item.areas?.length && item.bioma !== "neve")).nome; };
  const caca = (rank, lista = bichos) => daqui(lista.filter(bicho => bicho.rank === rank && bicho.regiao === area.categoria));
  const planta = rank => daqui(craft.itens.filter(item => item.tipo === "recurso" && VEGETAIS.includes(item.subtipo) && item.rank === rank && item.regioes.includes(regiao)));
  const dados = { dono:casa.dono, lugar:casa.lugar, perigo:casa.perigo, parada:parada.name, longe:fora.name, vizinha:comArtigo(vizinha.nome),
    perto:mesma ? `a casa ${mesma.name}` : casa.lugar, cacaE:caca("E"), cacaD:caca("D"), cacaC:caca("C"),
    bicho:caca("D", bichos.filter(bicho => !bicho.agua)), vegE:planta("E"), vegD:planta("D") };
  // "perto de {lugar}" com lugar "a trilha" vira "perto da trilha"; começo de frase ganha maiúscula.
  const juntar = texto => texto
    .replace(/(?:\b(de|em|a) )?\{(\w+)\}/g, (_, prep, chave) => {
      const valor = dados[chave], [artigo, ...resto] = valor.split(" ");
      return prep && JUNTO[prep][artigo] ? `${JUNTO[prep][artigo]} ${resto.join(" ")}` : (prep ? `${prep} ` : "") + valor;
    })
    .replace(/(^|[.!?] )([a-zà-ú])/g, (_, antes, letra) => antes + letra.toUpperCase());

  const [rank, titulo, texto, objetivo] = casa.missao;
  const escolhidas = [{ rank, titulo, texto, objetivo }];
  // 6 de rank E, 5 de D e 4 de C, contando a missão própria da casa.
  for (const [nivel, total] of [["E", 6], ["D", 5], ["C", 4]]) {
    const opcoes = MODELOS.filter(modelo => (!modelo[0] || modelo[0] === parada.type) && modelo[1] === nivel);
    while (escolhidas.filter(item => item.rank === nivel).length < total) {
      const [modelo] = opcoes.splice(Math.floor(acaso() * opcoes.length), 1);
      escolhidas.push({ rank:nivel, titulo:modelo[2], texto:juntar(modelo[3]), objetivo:juntar(modelo[4]) });
    }
  }
  if (escolhidas.length !== QUANTAS) throw new Error(`${slug}: ${escolhidas.length} missões`);
  missoes[parada.id] = { dono:casa.dono, regiao, missoes:escolhidas.map((missao, i) => ({ id:`${slug}-${i + 1}`, ...missao })) };
}
writeFileSync("data/missoes-paradas.json", JSON.stringify(missoes, null, 1) + "\n");
console.log(Object.values(missoes).reduce((soma, casa) => soma + casa.missoes.length, 0), "missões em", paradas.length, "paradas");
