// Regras da espionagem de vilas, sem depender do login. Valores repetidos em firestore.rules (espionagens); mude os dois juntos.
import { mod } from "./combate-calculos.js?v=revisao1";

export const VILA_ABERTA = "pais-exemplo-hinode"; // região de teste: todos veem
export const ALCANCE_KM = 50;                     // a rota aprovada precisa terminar a até esta distância da vila
export const BONUS_ESPIAO = 30;                   // somado ao atributo: com 50 o espião já vale 0 na escala oficial, que começa em 80
export const PRAZO = 24 * 60 * 60 * 1000;         // a visão dura 24h, e uma nova tentativa na mesma vila também espera 24h

const OLHOS = { id:"mm_3906613667", nome:"Olhos de Águia" }, PASSOS = { id:"passos_de_cacador", nome:"Passos de Caçador" };
const CAMUFLAGEM = { id:"camuflagem_de_caca", nome:"Camuflagem de Caça" };
export const CONTRARRASTREAMENTO = "contrarrastreamento";
export const NIVEL_PERK = 3;
// Famílias que voam ou se infiltram (ids de data/invocacoes.json).
export const ANIMAIS_ESPIOES = ["corvos", "morcego", "pegasus", "shenlong", "garuda-fogo", "rukh", "tengu", "abeille-royale", "lagartos", "tsuchigumo", "cobra", "fuinha"];

export const METODOS = {
  longe:{ nome:"De longe", icone:"👁", atributo:"PER", perks:[OLHOS] },
  infiltrado:{ nome:"Infiltrado", icone:"🥷", atributo:"AGI", perks:[PASSOS, CAMUFLAGEM] },
  animal:{ nome:"Com invocação", icone:"🐦‍⬛", atributo:"PER", perks:[] }
};

export const nivelSkill = (ficha, id) => { const tem = ficha?.skills?.[id]; return Number(tem?.level ?? tem) || 0; };
// Primeiro contrato da ficha que serve para espionar, com o lugar dele na ficha (é assim que o banco confere).
export function contratoEspiao(ficha) {
  for (const [familia, lista] of Object.entries(ficha?.Familia_Invocação ?? {})) {
    if (!Array.isArray(lista)) continue;
    const indice = lista.findIndex(item => ANIMAIS_ESPIOES.includes(item?.id));
    if (indice >= 0) return { familia, indice, animal:lista[indice].id, nome:lista[indice].name || lista[indice].id };
  }
  return null;
}
export function forca(ficha, metodo) {
  const { per = 0, agi = 0 } = ficha?.atributosBase ?? {};
  return mod((METODOS[metodo].atributo === "AGI" ? agi : per) + BONUS_ESPIAO);
}
// 1 empate (só as defesas externas), 2 mapa de dentro, 3 também estoque e moradores. Sem nenhuma Vigilância, o empate já é do espião.
export function nivelVisto(valor, vigilancia) {
  const margem = valor - vigilancia;
  return margem >= 3 ? 3 : margem >= 1 || (margem === 0 && vigilancia === 0) ? 2 : 1;
}
// O que falta para usar o método; vazio quando pode.
export function falta(ficha, metodo) {
  if (metodo === "animal") return contratoEspiao(ficha) ? "" : "Falta um contrato com uma invocação que voa ou se infiltra.";
  const faltam = METODOS[metodo].perks.filter(({ id }) => nivelSkill(ficha, id) < NIVEL_PERK);
  return faltam.length ? `Falta ${faltam.map(({ nome }) => `${nome} ${NIVEL_PERK}`).join(" e ")}.` : "";
}

const VIGIAS = [["posto-de-sentinelas"], ["muros-e-torres-de-vigia"],
  ["departamento-de-inteligencia", "departamento-de-inteligencia-nivel-2", "departamento-de-inteligencia-nivel-3"],
  ["quartel-anbu", "base-anbu", "base-anbu-avancada"]];
const EXTERNAS = ["portoes-fortificados", "muros-e-torres-de-vigia", "posto-de-sentinelas", "barreiras-sensoriais"];
// Resumo das defesas a partir dos prédios de todos os lotes.
export function resumoDefesas(predios) {
  const tem = id => predios.includes(id);
  return { vigilancia:VIGIAS.filter(ids => ids.some(tem)).length, barreira:tem("sala-de-fuinjutsu"),
    sensor:tem("barreiras-sensoriais"), externas:EXTERNAS.filter(tem) };
}
