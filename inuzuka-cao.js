import { atributosBase, recursosDaFicha } from "./ficha-base.js";

const DUAS_SEMANAS = 14 * 24 * 60 * 60 * 1000;

// Uma etapa a cada duas semanas reais, contadas do registro do cão. Passar do Rank A exige o check de Alfa (ADM).
const ETAPAS = [
  { rank: "E", fator: 1 / 4 }, { rank: "D", fator: 1 / 4 }, { rank: "C", fator: 1 / 4 },
  { rank: "B", fator: 1 / 2 }, { rank: "A", fator: 1 / 2 },
  { rank: "S", fator: 3 / 4 }, { rank: "S", fator: 1 }
];
const ETAPA_S = 5;

// Aparências que o jogador cadastra; a do momento segue a fração do Rank atual.
export const FASES = [
  { id: "f1", fator: 1 / 4, nome: "¼" },
  { id: "f2", fator: 1 / 2, nome: "2/4" },
  { id: "f3", fator: 3 / 4, nome: "¾" },
  { id: "f4", fator: 1, nome: "100%" }
];

// O segundo cão só existe a partir do nível 30.
const VAGAS = [{ campo: "caoInuzuka", nivel: 1 }, { campo: "caoInuzuka2", nivel: 30 }];

const emMs = data => data?.toMillis?.() ?? (data instanceof Date ? data.getTime() : null);

// { rank, fator, proxima, esperaAlfa }: "proxima" é a data (ms) da etapa seguinte, quando ela já está marcada.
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

export function fichaCaoInuzuka(base, { rank, fator } = ETAPAS[0]) {
  const valores = Object.fromEntries(Object.keys(atributosBase).map(id =>
    [id, Math.floor((Number(base?.[id]) || 0) * fator)]));
  return { rank, fator, atributos: valores, recursos: recursosDaFicha(valores) };
}

const fotoValida = foto => typeof foto === "string" && /^data:image\/(jpeg|png);base64,/.test(foto) ? foto : null;

// "foto" é o campo antigo, de quando havia uma aparência só: vale como a de ¼.
export function fotoDaFase(cao, fase) {
  return fotoValida(cao?.fotos?.[fase]) ?? (fase === "f1" ? fotoValida(cao?.foto) : null);
}

// Sem foto na fase atual, continua a última já alcançada; nunca mostra uma fase futura.
export function fotoAtual(cao, fator) {
  return FASES.filter(fase => fase.fator <= fator).map(fase => fotoDaFase(cao, fase.id)).filter(Boolean).at(-1) ?? null;
}

// bloqueados: true devolve as vagas que o nível ainda não abriu, para a ficha mostrá-las trancadas.
export function caesDaFicha(userData, { bloqueados = false } = {}) {
  const base = userData.atributosBase;
  if (userData.cla !== "Inuzuka" || !base || userData.progressionStatus === "legacy_frozen") return [];
  const aberta = vaga => (Number(userData.nivel) || 1) >= vaga.nivel;
  return VAGAS.filter(vaga => aberta(vaga) !== bloqueados).map(({ campo, nivel }) => {
    const cao = bloqueados ? {} : userData[campo] ?? {};
    const evolucao = evolucaoDoCao(cao);
    const ficha = fichaCaoInuzuka(base, evolucao);
    return { ...ficha, evolucao, campo, nivelMinimo: nivel, cao, nome: cao.nome ?? "", fase: FASES.find(fase => fase.fator === ficha.fator), foto: fotoAtual(cao, ficha.fator) };
  });
}

// Extras da ficha exportada (PNG e texto): um por cão liberado.
export function extrasDosCaes(userData) {
  return caesDaFicha(userData).map(({ nome, rank, fase, foto, atributos, recursos }) => ({
    name: nome || "Filhote sem nome",
    summary: `Rank ${rank} · ${fase.nome} dos atributos do shinobi`,
    foto,
    attributes: Object.keys(atributosBase).map(id => [id.toUpperCase(), atributos[id]]),
    resources: Object.entries(recursos)
  }));
}
