import { atributosBase, recursosDaFicha } from "./ficha-base.js?v=int1";

const DUAS_SEMANAS = 14 * 24 * 60 * 60 * 1000;

// Uma etapa a cada duas semanas reais, contadas do registro do cão. Passar do Rank A exige o check de Alfa (ADM).
const ETAPAS = [
  { rank: "E", ordem: 1 }, { rank: "D", ordem: 1 },
  { rank: "C", ordem: 2 }, { rank: "B", ordem: 2 },
  { rank: "A", ordem: 3 }, { rank: "S", ordem: 4 }
];
const ETAPA_S = 5;

// Pontos do próprio cão, por Rank. Não dependem mais de uma fração da ficha do dono.
export const PONTOS_DO_CAO = { E: 80, D: 150, C: 220, B: 300, A: 400, S: 500 };
// Perfil canino: quanto de cada 100 pontos vai para cada atributo.
const PERFIL = { for: 20, agi: 22, per: 20, con: 16, int: 4, esp: 10, ctr: 5, pot: 3 };

// Aparências que o jogador cadastra; a do momento segue o Rank atual. Os ids f1 a f4 já estão gravados nas fichas.
export const FASES = [
  { id: "f1", ordem: 1, nome: "Ranks E e D" },
  { id: "f2", ordem: 2, nome: "Ranks C e B" },
  { id: "f3", ordem: 3, nome: "Rank A" },
  { id: "f4", ordem: 4, nome: "Rank S, Alfa" }
];

// O segundo cão só existe a partir do nível 30.
const VAGAS = [{ campo: "caoInuzuka", nivel: 1 }, { campo: "caoInuzuka2", nivel: 30 }];

const emMs = data => data?.toMillis?.() ?? (data instanceof Date ? data.getTime() : null);

// { rank, ordem, proxima, esperaAlfa }: "proxima" é a data (ms) da etapa seguinte, quando ela já está marcada.
export function evolucaoDoCao(cao, agora = Date.now()) {
  const desde = emMs(cao?.desde);
  if (desde === null) return { ...ETAPAS[0], proxima: null, esperaAlfa: false };
  const alfaEm = cao.alfa === true ? emMs(cao.alfaEm) ?? desde : null;
  const inicioS = alfaEm === null ? null : Math.max(desde + ETAPA_S * DUAS_SEMANAS, alfaEm);
  const inicios = ETAPAS.map((_, i) => i < ETAPA_S ? desde + i * DUAS_SEMANAS
    : inicioS === null ? null : inicioS + (i - ETAPA_S) * DUAS_SEMANAS);
  const atual = Math.max(0, inicios.findLastIndex(inicio => inicio !== null && inicio <= agora));
  return { ...ETAPAS[atual], proxima: inicios[atual + 1] ?? null, esperaAlfa: atual === ETAPA_S - 1 && inicioS === null };
}

// Reparte os pontos pelo perfil. O que passar do teto vai para os atributos que ainda têm espaço.
function repartir(total, teto) {
  const valores = Object.fromEntries(Object.keys(atributosBase).map(id => [id, 0]));
  let resto = total;
  while (resto > 0) {
    const livres = Object.keys(valores).filter(id => valores[id] < teto).sort((a, b) => PERFIL[b] - PERFIL[a]);
    if (!livres.length) break;
    const soma = livres.reduce((parte, id) => parte + PERFIL[id], 0), rodada = resto;
    for (const id of livres) {
      const ponto = Math.min(teto - valores[id], resto, Math.max(1, Math.floor(rodada * PERFIL[id] / soma)));
      valores[id] += ponto;
      resto -= ponto;
    }
  }
  return valores;
}

// Até o Rank A, nenhum atributo do cão passa do maior atributo do dono. O HP usa o nível do dono.
export function fichaCaoInuzuka(base, { rank, ordem } = ETAPAS[0], nivel = 1, distribuicao) {
  const maior = Math.max(0, ...Object.keys(atributosBase).map(id => Number(base?.[id]) || 0));
  const pontos = PONTOS_DO_CAO[rank];
  const teto = rank === "S" ? pontos : Math.min(pontos, maior);
  const atributos = distribuicao ?? repartir(pontos, teto);
  return { rank, ordem, pontos, teto, atributos, recursos: recursosDaFicha(atributos, { nivel }) };
}

const fotoValida = foto => typeof foto === "string" && /^data:image\/(jpeg|png);base64,/.test(foto) ? foto : null;

// "foto" é o campo antigo, de quando havia uma aparência só: vale como a da primeira fase.
export function fotoDaFase(cao, fase) {
  return fotoValida(cao?.fotos?.[fase]) ?? (fase === "f1" ? fotoValida(cao?.foto) : null);
}

// Sem foto na fase atual, continua a última já alcançada; nunca mostra uma fase futura.
export function fotoAtual(cao, ordem) {
  return FASES.filter(fase => fase.ordem <= ordem).map(fase => fotoDaFase(cao, fase.id)).filter(Boolean).at(-1) ?? null;
}

// bloqueados: true devolve as vagas que o nível ainda não abriu, para a ficha mostrá-las trancadas.
export function caesDaFicha(userData, { bloqueados = false } = {}) {
  const base = userData.atributosBase;
  if (userData.cla !== "Inuzuka" || !base || userData.progressionStatus === "legacy_frozen") return [];
  const aberta = vaga => (Number(userData.nivel) || 1) >= vaga.nivel;
  return VAGAS.filter(vaga => aberta(vaga) !== bloqueados).map(({ campo, nivel }) => {
    const cao = bloqueados ? {} : userData[campo] ?? {};
    const evolucao = evolucaoDoCao(cao);
    const ficha = fichaCaoInuzuka(base, evolucao, userData.nivel, cao.atributos);
    return { ...ficha, evolucao, campo, nivelMinimo: nivel, cao, nome: cao.nome ?? "", fase: FASES.find(fase => fase.ordem === ficha.ordem), foto: fotoAtual(cao, ficha.ordem) };
  });
}

// Extras da ficha exportada (PNG e texto): um por cão liberado.
export function extrasDosCaes(userData) {
  return caesDaFicha(userData).map(({ nome, rank, pontos, foto, atributos, recursos }) => ({
    name: nome || "Filhote sem nome",
    summary: `Rank ${rank} · ${Object.values(atributos).reduce((soma, n) => soma + n, 0)} de ${pontos} pontos próprios`,
    foto,
    attributes: Object.keys(atributosBase).map(id => [id.toUpperCase(), atributos[id]]),
    resources: Object.entries(recursos)
  }));
}
