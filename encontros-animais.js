// Animais da Roleta de encontros: quem aparece, em que estado está e o que o grupo pode fazer além de matar.
// Valores de piloto, na mesma escala de nível e dano dos ninjas (expedicoes-modelo.js).
import { ranks, encounterRanks, distribute, points, rollEncounter } from "./expedicoes-modelo.js?v=revisao1";
import { recursosDaFicha } from "./ficha-base.js?v=revisao1";
import { hitDamage, roundCombat, mod } from "./combate-calculos.js?v=revisao1";

// Peso de FOR, AGI, PER, CON, INT, ESP, CTR e POT.
const perfis = {
  predador:[20,22,20,18,4,10,0,6],
  bruto:[24,14,16,24,2,12,0,8],
  emboscada:[20,18,18,20,3,10,0,11],
  arisco:[10,30,26,14,4,12,0,4],
  voador:[16,26,26,14,4,8,0,6],
  blindado:[16,8,12,34,2,22,0,6]
};
// porte multiplica HP e Vigor. bando é o máximo de animais para um jogador (1 = anda sozinho). feroz ataca sem estar com problema.
const especies = {
  lobo:{ perfil:"predador", porte:.8, passo:5, bando:3, feroz:true, golpe:"Mordida" },
  felino:{ perfil:"predador", porte:.9, passo:5, bando:1, feroz:true, golpe:"Bote com garras" },
  urso:{ perfil:"bruto", porte:1.1, passo:4, bando:1, feroz:true, golpe:"Patada" },
  javali:{ perfil:"bruto", porte:1, passo:4, bando:2, feroz:true, golpe:"Investida com as presas" },
  boi:{ perfil:"bruto", porte:1.1, passo:4, bando:3, feroz:true, golpe:"Investida com os chifres" },
  serpente:{ perfil:"emboscada", porte:.7, passo:3, bando:1, feroz:true, golpe:"Bote" },
  lagarto:{ perfil:"emboscada", porte:.9, passo:3, bando:1, feroz:true, golpe:"Mordida" },
  escorpiao:{ perfil:"emboscada", porte:.8, passo:3, bando:1, feroz:true, golpe:"Ferroada", simples:true },
  rapina:{ perfil:"voador", porte:.7, passo:6, bando:2, feroz:true, golpe:"Mergulho com as garras" },
  "ave-grande":{ perfil:"voador", porte:1, passo:6, bando:2, feroz:true, golpe:"Coice" },
  coruja:{ perfil:"voador", porte:.5, passo:5, bando:1, golpe:"Garras" },
  ave:{ perfil:"arisco", porte:.4, passo:5, bando:4, golpe:"Bicada" },
  coelho:{ perfil:"arisco", porte:.4, passo:5, bando:2, golpe:"Coice" },
  roedor:{ perfil:"arisco", porte:.4, passo:4, bando:3, golpe:"Mordida" },
  cervo:{ perfil:"arisco", porte:.9, passo:5, bando:3, golpe:"Chifrada" },
  cabra:{ perfil:"arisco", porte:.7, passo:5, bando:3, golpe:"Cabeçada" },
  sapo:{ perfil:"arisco", porte:.5, passo:3, bando:2, golpe:"Cabeçada" },
  tartaruga:{ perfil:"blindado", porte:.9, passo:1, bando:1, golpe:"Mordida" },
  inseto:{ perfil:"blindado", porte:.4, passo:3, bando:4, golpe:"Mordida", simples:true },
  caranguejo:{ perfil:"blindado", porte:.5, passo:2, bando:2, golpe:"Pinça", simples:true },
  foca:{ perfil:"bruto", porte:.9, passo:2, bando:2, golpe:"Mordida" },
  polvo:{ perfil:"emboscada", porte:.7, passo:3, bando:1, golpe:"Tentáculos", simples:true },
  raia:{ perfil:"emboscada", porte:.7, passo:4, bando:1, golpe:"Chicote da cauda" },
  tubarao:{ perfil:"predador", porte:1, passo:5, bando:1, feroz:true, golpe:"Mordida" },
  peixe:{ perfil:"arisco", porte:.4, passo:5, bando:3, golpe:"Investida" }
};
const padrao = { perfil:"predador", porte:.8, passo:4, bando:1, golpe:"Investida" };
const especieDe = animal => especies[animal.arquetipo] || padrao;

// Dano por turno dos venenos do catálogo (data/oficios.json). O do rank D drena Chakra, então o do animal intoxicado usa um valor entre E e C.
const venenoNoAnimal = { E:7, D:12, C:18, B:20 };
const venenoDoGolpe = {
  E:{ id:"veneno-irritante", texto:"7 HP por turno durante 2 turnos" },
  D:{ id:"veneno-redutor-de-chakra", texto:"drena 5 CH por turno durante 3 turnos" },
  C:{ id:"veneno-muscular", texto:"18 HP por turno durante 3 turnos" },
  B:{ id:"veneno-nervoso-dose-forte", texto:"20 HP por turno durante 4 turnos" }
};
const antidotos = { E:["antidoto-leve", "Antídoto Leve"], D:["antidoto-denso", "Antídoto Denso"], C:["antidoto-cintilante", "Antídoto Cintilante"], B:["antidoto-estrutural", "Antídoto Estrutural"] };
// Enguia de rio está no bestiário de terra, mas só aparece na pesca, como no mapa local.
const aquatico = animal => animal.pesca || animal.id.startsWith("enguia");
const venenoso = animal => /^Veneno|toxina de Rank/.test(animal.uso_alquimico || "");

// chance: peso no sorteio. hp e vigor: fração do máximo com que o animal começa. passo e dano: ajuste no valor da ficha.
// todos: o bando inteiro sofre. sozinho: só um animal aparece. complexo: não vale para inseto, escorpião e parecidos. terra: não vale para animal de água.
export const problemas = [
  { id:"saudavel", nome:"Sem problema", chance:25,
    sinal:"Pelo rastro e pelo jeito de andar, está inteiro e no território dele.",
    saida:"Recuar devagar, sem dar as costas, costuma encerrar o encontro.", carne:"boa" },
  { id:"ferido", nome:"Ferido", chance:12, hp:.6, passo:-1, ataca:true,
    sinal:"Há sangue no chão e o rastro falha. O corte é de lâmina: alguém passou por aqui antes.",
    saida:"Dá para conter e tratar com uma pomada do rank do animal, ou seguir o rastro até quem o feriu.", carne:"boa" },
  { id:"doente", nome:"Doente", chance:10, hp:.75, vigor:.5, dano:-5, todos:true, ataca:true, complexo:true,
    sinal:"Baba, olhos opacos e andar torto. Outros animais evitam o lugar.",
    saida:"Isolar o animal, achar a origem da doença (água, carcaça, erva) e avisar a vila mais próxima.", carne:"perdida" },
  { id:"envenenado", nome:"Envenenado", chance:10, vigor:.7, veneno:true, ataca:true, complexo:true,
    sinal:"Treme, espuma pela boca e se joga contra o que se mexe. Há isca ou dardo por perto.",
    saida:"O antídoto do rank interrompe a perda de HP. A isca ou o dardo aponta para quem envenenou.", carne:"perdida" },
  { id:"faminto", nome:"Faminto", chance:12, vigor:.6, dano:5, todos:true, ataca:true,
    sinal:"Costelas à mostra. Segue o cheiro da comida do grupo e não se assusta com fogo.",
    saida:"Largar um bento ou uma peça de carne faz o animal parar de atacar para comer.", carne:"pouca" },
  { id:"cria", nome:"Protegendo a cria", chance:12, dano:5, ataca:true, cria:true,
    sinal:"Ele se põe entre o grupo e uma toca ou ninho, e avisa antes de atacar.",
    saida:"Se o grupo se afastar da cria, ele não persegue.", carne:"boa" },
  { id:"armadilha", nome:"Preso em armadilha", chance:8, hp:.8, passo:-9, sozinho:true, ataca:true, terra:true,
    sinal:"Um laço ou uma armadilha de ferro segura o animal. Quem armou deve voltar para buscar.",
    saida:"Soltar o animal exige chegar ao alcance do golpe dele. Também dá para esperar o dono da armadilha.", carne:"boa" },
  { id:"enfurecido", nome:"Enfurecido", chance:8, dano:10, guarda:0, ataca:true,
    sinal:"Árvores marcadas e chão revirado. Ele avança em qualquer coisa que se mova.",
    saida:"Ele não se defende. Cansar o animal ou tirá-lo do lugar que o irrita encerra a fúria.", carne:"boa" },
  { id:"invasor", nome:"Rondando gente", chance:8, todos:true, ataca:true, terra:true,
    sinal:"Cercas quebradas e criação morta. Os moradores querem o problema resolvido hoje.",
    saida:"Descobrir o que o trouxe até as casas (seca, incêndio, ninho perdido) e levá-lo de volta para a mata.", carne:"boa" },
  { id:"fugitivo", nome:"Fugido do dono", chance:6, sozinho:true, complexo:true, terra:true,
    sinal:"Usa coleira com uma marca que o grupo pode reconhecer e obedece a alguns comandos.",
    saida:"Acalmar e devolver ao dono, ou descobrir por que o animal fugiu dele.", carne:"boa" },
  { id:"acuado", nome:"Fugindo de algo maior", chance:9, vigor:.7, todos:true,
    sinal:"Vem na direção do grupo sem olhar para ele, assustado com o que ficou para trás.",
    saida:"Abrir caminho resolve. O que o assustou ainda está no lugar de onde ele veio.", carne:"boa" }
];
export const carnes = {
  boa:"Carne e partes aproveitáveis como na página do animal.",
  pouca:"Animal magro: rende metade da carne. As outras partes seguem normais.",
  perdida:"A carne não serve para bento. Couro, garras, presas e outras partes seguem normais."
};

const pick = (list, random) => list[Math.floor(random() * list.length)];
function weighted(list, weight, random) {
  let at = random() * list.reduce((sum, entry) => sum + weight(entry), 0);
  return list.find(entry => (at -= weight(entry)) < 0) ?? list.at(-1);
}

// Fauna que pode cruzar o caminho do grupo. Segue o mapa local: terra gelada só tem bicho de neve, e território errante só tem a fauna dele.
export function animalsFor(area, rank, animals, objective) {
  const local = animals.filter(animal => animal.areas?.length ? animal.areas.includes(area.id) : animal.regiao === area.categoria);
  const snow = local.some(animal => animal.neve);
  return local.filter(animal => animal.rank === rank && (!snow || animal.neve) && !["concha", "baleia"].includes(animal.arquetipo)
    && (!aquatico(animal) || objective === "pesca" || ["foca", "caranguejo"].includes(animal.arquetipo)));
}

export function problemsFor(animal) {
  const { simples } = especieDe(animal);
  return problemas.filter(problem => !(problem.complexo && simples) && !(problem.terra && aquatico(animal)));
}

export function buildAnimal(animal, problem, random = Math.random) {
  const kind = especieDe(animal), rule = ranks[animal.rank], [minimum, maximum] = rule.niveis;
  const nivel = minimum + Math.floor(random() * (maximum - minimum + 1));
  const atributos = distribute(points(nivel), perfis[kind.perfil].map(weight => weight * (.8 + random() * .4)));
  const full = recursosDaFicha(atributos, { nivel });
  const maximo = { HP:Math.max(1, Math.round(full.HP * kind.porte)), Vigor:Math.max(1, Math.round(full.Vigor * kind.porte)) };
  const recursos = { HP:Math.max(1, Math.round(maximo.HP * (problem.hp ?? 1))), Vigor:Math.max(1, Math.round(maximo.Vigor * (problem.vigor ?? 1))) };
  // Bicho que normalmente foge bate com o golpe mais fraco do rank.
  const strength = kind.feroz || animal.errante ? Math.floor(random() * 3) : 0;
  const hostil = Boolean(animal.errante);
  return { animal, nome:animal.nome, rank:animal.rank, nivel, atributos, maximo, recursos, problema:problem,
    golpe:kind.golpe, dano:Math.max(5, hitDamage(rule.dano[strength], atributos.for) + (problem.dano || 0)),
    veneno:venenoso(animal) ? venenoDoGolpe[animal.rank] : null,
    passo:Math.max(0, kind.passo + (problem.passo || 0)),
    guarda:problem.guarda ?? Math.max(1, roundCombat(rule.guarda / 2 + mod(atributos.for))),
    perda:problem.veneno ? venenoNoAnimal[animal.rank] : 0,
    antidoto:problem.veneno ? antidotos[animal.rank] : null,
    reacao:hostil ? "Extremamente hostil: ataca assim que vê o grupo." : kind.feroz || problem.ataca ? "Ataca se o grupo se aproximar." : "Tenta fugir e só ataca se for cercado." };
}

export function rollAnimals(pool, party, random = Math.random) {
  if (!pool.length || !Number.isInteger(party) || party < 1 || party > 30) throw new RangeError("Informe a fauna da área e um grupo de 1 a 30 jogadores.");
  const animal = pick(pool, random), kind = especieDe(animal);
  const problem = weighted(problemsFor(animal), entry => entry.chance, random);
  const most = kind.bando > 1 ? Math.min(12, kind.bando + party - 1) : Math.max(1, Math.ceil(party / 4));
  const size = problem.sozinho ? 1 : 1 + Math.floor(random() * most);
  const healthy = problemas[0];
  // Problema de um só: o primeiro animal é quem está mal, e o resto do bando está inteiro.
  return { animal, problema:problem, crias:problem.cria ? 1 + Math.floor(random() * 3) : 0,
    animais:Array.from({ length:size }, (_, index) => buildAnimal(animal, index && !problem.todos ? healthy : problem, random)) };
}

export const ligacoes = [
  "Os ninjas estavam caçando o animal e não querem dividir a presa.",
  "O animal e os ninjas já estavam lutando quando o grupo chegou.",
  "O barulho da luta com os ninjas atrai o animal, que entra na 2ª rodada.",
  "Os ninjas soltaram o animal para atacar quem passa pela trilha."
];
// Chance de cada tipo no modo surpresa: [só ninjas, só animais, os dois].
export const chancesDaSurpresa = { coleta:[45,40,15], pesca:[45,40,15], caca:[15,70,15], reconhecimento:[50,35,15] };

export function rollScene({ mode = "surpresa", objective = "coleta", rank, party, pool = [] }, random = Math.random) {
  if (!encounterRanks.includes(rank)) throw new RangeError("Informe um rank de E a B.");
  const kinds = ["ninjas", "animais", "ambos"];
  let kind = mode === "surpresa" ? kinds[weighted([0, 1, 2], index => chancesDaSurpresa[objective][index], random)] : mode;
  if (!pool.length) kind = "ninjas";
  let foes = kind === "animais" ? [] : rollEncounter(rank, party, random);
  let beasts = kind === "ninjas" ? null : rollAnimals(pool, party, random);
  if (kind === "ambos") {  // Duas ameaças juntas: metade de cada, para não dobrar a luta.
    foes = foes.slice(0, Math.ceil(foes.length / 2));
    beasts = { ...beasts, animais:beasts.animais.slice(0, Math.ceil(beasts.animais.length / 2)) };
  }
  return { tipo:kind, foes, beasts, ligacao:kind === "ambos" ? pick(ligacoes, random) : "" };
}
