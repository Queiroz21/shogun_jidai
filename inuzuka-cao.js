import { atributosBase, recursosDaFicha } from "./ficha-base.js";

const FATOR = { E: 1 / 4, D: 1 / 4, C: 1 / 4, B: 1 / 2, A: 1 / 2, S: 3 / 4 };

// Aparências que o jogador cadastra; a do momento segue a fração do Rank registrado.
export const FASES = [
  { id: "f1", fator: 1 / 4, nome: "¼" },
  { id: "f2", fator: 1 / 2, nome: "2/4" },
  { id: "f3", fator: 3 / 4, nome: "¾" },
  { id: "f4", fator: 1, nome: "100%" }
];

// O segundo cão só existe a partir do nível 30.
const VAGAS = [{ campo: "caoInuzuka", nivel: 1 }, { campo: "caoInuzuka2", nivel: 30 }];

export function fichaCaoInuzuka(base, rank = "E") {
  const faixa = Object.hasOwn(FATOR, rank) ? rank : "E";
  const valores = Object.fromEntries(Object.keys(atributosBase).map(id =>
    [id, Math.floor((Number(base?.[id]) || 0) * FATOR[faixa])]));
  return { rank: faixa, fator: FATOR[faixa], atributos: valores, recursos: recursosDaFicha(valores) };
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

export function caesDaFicha(userData) {
  const base = userData.atributosBase;
  if (userData.cla !== "Inuzuka" || !base || userData.progressionStatus === "legacy_frozen") return [];
  return VAGAS.filter(vaga => (Number(userData.nivel) || 1) >= vaga.nivel).map(({ campo }) => {
    const cao = userData[campo] ?? {};
    const ficha = fichaCaoInuzuka(base, cao.rank ?? "E");
    return { ...ficha, campo, cao, nome: cao.nome ?? "", fase: FASES.find(fase => fase.fator === ficha.fator), foto: fotoAtual(cao, ficha.fator) };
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
