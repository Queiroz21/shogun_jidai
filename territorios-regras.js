// Regras dos territórios de bandidos, sem depender do login. Valores repetidos em firestore.rules (territorios); mude os dois juntos.
import { buildEnemy } from "./expedicoes-modelo.js?v=escala1";
import { seededRandom } from "./mapa-tiles.js?v=paradas1";
import { forca } from "./espionagem-regras.js?v=convites1";

const HORA = 60 * 60 * 1000, DIA = 24 * HORA;
export const TERRITORIO = {
  grupo:6, turnos:5,
  avisoHoras:24,        // tempo que o dono tem para montar a defesa
  protecaoDias:5,       // depois de um ataque a um lugar com dono, ou de ser tomado
  recuoDias:3,          // quem perde não ataca o mesmo lugar
  limpoDias:14,         // depois de limpo, até os bandidos voltarem
  desafioFama:45,
  melhorias:2,
  tomar:{ E:10, D:15, C:25, B:35, A:45 },
  semana:{ E:1, D:3, C:5, B:8, A:12 },
  // O que rende por semana: item (o dono escolhe um dos tipos do lugar) ou ryous. "extra" é o que o Depósito soma.
  item:{ E:[8, 4], D:[6, 3], C:[4, 2], B:[2, 1], A:[1, 1] },
  ryous:{ E:[500, 250], D:[2500, 1250], C:[15000, 7500], B:[40000, 20000], A:[75000, 37500] },
  vigilancia:{ E:0, D:0, C:1, B:2, A:3 }
};
export const LIMITES = [[401, 3], [121, 2], [-Infinity, 1]];
export const limiteDePosse = fama => LIMITES.find(([de]) => fama >= de)[1];


export const PADROES = {
  acampamento:{ nome:"Acampamento na mata", icone:"⛺", rende:"Madeira e ervas", entrada:"Uma paliçada no meio das árvores, com fumaça de fogueira.",
    perigo:"Há armadilhas de corda e estacas na trilha. Quem corre sem olhar cai nelas." },
  mina:{ nome:"Mina tomada", icone:"⛏", rende:"Minério", entrada:"Um túnel escuro na rocha, com trilho e carroça na boca.",
    perigo:"O corredor é estreito: passam no máximo 2 lado a lado, e golpe de área pode derrubar pedra." },
  pedagio:{ nome:"Pedágio da ponte", icone:"🌉", rende:"Ryous", vigilancia:1, entrada:"Uma ponte fechada por muro, com torre e gente cobrando passagem.",
    perigo:"Eles veem quem chega de longe. Lutar na ponte arrisca uma queda no rio." },
  palafitas:{ nome:"Palafitas de contrabando", icone:"🛖", rende:"Ervas venenosas", entrada:"Casas sobre a água, ligadas por passarelas de madeira.",
    perigo:"As lâminas têm veneno, e quem cai na água fica lento até subir de novo." },
  ancoradouro:{ nome:"Ancoradouro pirata", icone:"⚓", rende:"Peixes", entrada:"Um píer com armazéns e velas recolhidas.",
    perigo:"O chefe tenta fugir de barco se a luta passar do 3º turno sem ninguém segurar o píer." },
  caravana:{ nome:"Tendas da caravana", icone:"🐪", rende:"Ingredientes de bento", guardas:1, entrada:"Um círculo de tendas e carroças em campo aberto.",
    perigo:"Não há onde se esconder perto das tendas, e tem mais gente do que parece." },
  fortaleza:{ nome:"Fortaleza em ruínas", icone:"🏯", rende:"Armas", guardas:1, entrada:"Muralha de pedra rachada, com torres ainda de pé.",
    perigo:"Os arqueiros atiram de cima do muro até alguém subir ou derrubar o portão." },
  "casa-de-jogo":{ nome:"Casa de jogo", icone:"🎲", rende:"Ryous", entrada:"Um salão iluminado, com música e clientes na porta.",
    perigo:"Há clientes inocentes no salão. Ferir um deles suja o nome do grupo." }
};
export const ENTRADAS = {
  forca:{ nome:"Força", icone:"⚔", ajuda:"Vence os guardas do portão e depois o chefe." },
  silencio:{ nome:"Silêncio", icone:"🥷", ajuda:"Se ninguém for visto, vai direto ao chefe. Se for, portão e chefe lutam juntos." },
  desafio:{ nome:"Desafio", icone:"🎌", ajuda:`Duelo de um contra o chefe, sem guardas. Pede ${TERRITORIO.desafioFama} de Fama no submundo.` }
};
export const MELHORIAS = {
  cerca:{ nome:"Cerca", ajuda:"+2 guardas no portão" },
  torre:{ nome:"Torre", ajuda:"+1 de Vigilância" },
  deposito:{ nome:"Depósito", ajuda:"rende metade a mais por semana" },
  alojamento:{ nome:"Alojamento", ajuda:"+2 capangas com o chefe" }
};
export const CORES = { vermelho:"#d0342c", laranja:"#e0802a", amarelo:"#e7c234", verde:"#3f9b4b", azul:"#3b78c9", roxo:"#8a4bb5", preto:"#33313a", rosa:"#dd6f9f" };

const ms = data => data?.toMillis?.() ?? (data instanceof Date ? data.getTime() : 0);
// Situação de um lugar: "bandidos", "tomado" ou "limpo". O registro só existe depois do primeiro ataque resolvido.
export function situacao(registro, agora = Date.now()) {
  if (registro?.fichaId) return "tomado";
  return ms(registro?.limpoAte) > agora ? "limpo" : "bandidos";
}
export const protegidoAte = (registro, agora = Date.now()) => ms(registro?.protegidoAte) > agora ? new Date(ms(registro.protegidoAte)) : null;
export const recuoAte = (estado, id, fichaId, agora = Date.now()) => {
  const ate = ms(estado?.recuos?.[id]?.[fichaId]);
  return ate > agora ? new Date(ate) : null;
};
export const inicioDaLuta = ataque => new Date(ms(ataque.criadoEm) + (ataque.donoId ? TERRITORIO.avisoHoras * HORA : 0));
export const daqui = (dias, agora = Date.now()) => new Date(agora + dias * DIA);

const temMelhoria = (registro, id) => Boolean(registro?.fichaId && registro.melhorias?.includes(id));
export const vigilanciaDe = (lugar, registro) => TERRITORIO.vigilancia[lugar.rank] + (PADROES[lugar.padrao].vigilancia ?? 0) + (temMelhoria(registro, "torre") ? 1 : 0);
export const forcaAparente = rank => ({ E:"fraca", D:"fraca", C:"média", B:"forte", A:"muito forte" })[rank];
export const chefeDe = (lugar, registro) => registro?.fichaId ? registro.nick : lugar.chefe.nome;

// O que o lugar rende por semana, para gravar junto da posse. O banco confere a colheita por aqui.
export function rendimento(lugar) {
  const emItem = Object.keys(lugar.itens).length > 0, [quantidade, extra] = TERRITORIO[emItem ? "item" : "ryous"][lugar.rank];
  // Arma é cara: uma por semana, seja qual for o rank.
  return emItem ? { itens:lugar.itens, quantidade:lugar.padrao === "fortaleza" ? 1 : quantidade, extra:lugar.padrao === "fortaleza" ? 1 : extra, ryous:0, ryousExtra:0 }
    : { itens:{}, quantidade:0, extra:0, ryous:quantidade, ryousExtra:extra };
}
export function colheitaDe(registro) {
  const { itens, quantidade, extra, ryous, ryousExtra } = registro.rende, deposito = temMelhoria(registro, "deposito");
  return { fama:TERRITORIO.semana[registro.rank], itens, quantidade:quantidade + (deposito ? extra : 0), ryous:ryous + (deposito ? ryousExtra : 0) };
}

const ORDEM = ["E", "D", "C", "B", "A"];
const abaixo = rank => ORDEM[Math.max(0, ORDEM.indexOf(rank) - 1)];
// Força do grupo no silêncio: conta quem tem a menor, porque basta um ser visto.
export const passaEmSilencio = (fichas, vigilancia) => Math.min(...fichas.map(ficha => forca(ficha, "infiltrado"))) >= vigilancia;
// Guardas da cena. A semente do ataque deixa o resultado igual para o grupo, o dono e a ADM.
export function guardasDaCena(lugar, registro, { semente, grupo, entrada, silencioso }) {
  const random = seededRandom(`${lugar.id}:${semente}`), padrao = PADROES[lugar.padrao], quantos = grupo.length;
  const portao = entrada === "desafio" || (entrada === "silencio" && silencioso) ? 0
    : quantos + (padrao.guardas ?? 0) + (temMelhoria(registro, "cerca") ? 2 : 0);
  const comChefe = entrada === "desafio" ? 0 : Math.floor(quantos / 2) + (temMelhoria(registro, "alojamento") ? 2 : 0);
  const guarda = () => buildEnemy(abaixo(lugar.rank), Math.floor(random() * 4), random);
  const guardas = Array.from({ length:portao + comChefe }, guarda);
  // Chefe de rank A: a mesa monta os golpes; daqui saem nível e atributos.
  // O chefe sai no topo do rank e aguenta mais que qualquer guarda da cena.
  const chefe = { ...buildEnemy(lugar.rank, lugar.rank === "A" ? 1 : lugar.chefe.papel, () => .99), aMontar:lugar.rank === "A" };
  chefe.recursos = { ...chefe.recursos, HP:Math.max(chefe.recursos.HP, ...guardas.map(({ recursos }) => Math.ceil(recursos.HP * 1.2))) };
  return { portao:guardas.slice(0, portao), comChefe:guardas.slice(portao), chefe, juntos:entrada === "silencio" && !silencioso };
}

const linhaDoGuarda = guarda => `${guarda.nome} rank ${guarda.rank}, nível ${guarda.nivel}: ${guarda.recursos.HP} HP, AGI ${guarda.atributos.agi}, golpe ${guarda.physical}`
  + (guarda.jutsu ? `, ${guarda.jutsu.nome} ${guarda.jutsu.dano}` : "") + `, guarda ${guarda.guarda}`;
const lista = guardas => guardas.map((guarda, i) => `${i + 1}. ${linhaDoGuarda(guarda)}`).join("\n");
// Texto de abertura, pronto para colar no Facebook.
export function textoDaCena(lugar, registro, ataque) {
  const padrao = PADROES[lugar.padrao], { portao, comChefe, chefe, juntos } = guardasDaCena(lugar, registro, ataque), dono = registro?.fichaId ? registro : null;
  const nome = dono?.nome || lugar.nome, hora = data => data.toLocaleString("pt-BR", { timeZone:"America/Sao_Paulo", day:"2-digit", month:"2-digit", hour:"2-digit", minute:"2-digit" });
  const etapas = [];
  if (portao.length) etapas.push(`${juntos ? "O ALARME TOCOU: o portão e o chefe lutam juntos" : "ETAPA 1, O PORTÃO"}\n${lista(portao)}`);
  else if (ataque.entrada === "silencio") etapas.push("ETAPA 1, O PORTÃO\nNinguém viu o grupo passar. Vão direto ao chefe.");
  const quem = dono ? `${dono.nick}, dono do lugar, se aparecer. Se não: ` : `${lugar.chefe.nome}. `;
  etapas.push(`${portao.length && !juntos ? "ETAPA 2, O CHEFE" : ataque.entrada === "desafio" ? "O DUELO" : "O CHEFE"}\n${quem}${chefe.aMontar
    ? `Rank A, nível ${chefe.nivel}, ${chefe.recursos.HP} HP. Os golpes dele são da ADM.` : linhaDoGuarda(chefe)}${comChefe.length ? `\nCom ele:\n${lista(comChefe)}` : ""}`);
  return [
    `⚔ ATAQUE A TERRITÓRIO: ${nome}`,
    `📍 ${lugar.regiao}. ${padrao.nome}, rank ${lugar.rank}.`,
    `👥 Grupo: ${ataque.grupo.map(({ nick }) => nick).join(", ")}`,
    `🚪 Entrada: ${ENTRADAS[ataque.entrada].nome}`,
    ...(ataque.donoId ? [`🛡 Defesa: ${dono?.nick ?? "o dono"} pode se preparar até ${hora(inicioDaLuta(ataque))}.`] : []),
    "", padrao.entrada, `⚠ ${padrao.perigo}`, "", etapas.join("\n\n"), "",
    `Regras: até ${TERRITORIO.turnos} turnos por lado em cada etapa. O chefe a 0 de HP tem 1 turno para fugir ou ser salvo. O grupo pode recuar entre as etapas.`,
    `Vencendo: tomar o lugar (+${TERRITORIO.tomar[lugar.rank]} de Fama para cada um) ou limpar (AP na vila de cada um).`
  ].join("\n");
}
