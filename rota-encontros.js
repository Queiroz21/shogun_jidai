// Encontros de estrada: quanto mais longa a rota, mais inimigos e mais fortes. Tudo sai da própria rota (ficha, dia e caminho),
// então o mapa e a tela da ADM chegam ao mesmo resultado sem gravar nem ler nada a mais no banco.
import { areaRanks, encounterRanks, locais } from "./expedicoes-modelo.js?v=revisao1";
import { RANK_WEIGHT } from "./coleta-regioes.js?v=5";

const WIDTH_KM = 6000, HEIGHT_KM = 4000;  // mesma escala de WORLD_MAP em mapa.js
export const SAFE_KM = 150;               // até aqui não há encontro
export const CHANCE_KM = 500;             // daqui até SAFE_KM, só uma chance
export const SHORT_CHANCE = .25;
export const ENCOUNTER_KM = 1000;         // depois disso, um garantido a cada 1.000 km iniciados
export const MAX_ROUTE_KM = 7500;         // maior rota permitida; o mapa inteiro, de canto a canto, tem cerca de 7.200 km
export const BOSS_KM = 4000;              // acima disso o último encontro é sempre rank A, sem aviso ao jogador
export const ELITE_FROM = 3;              // do 3º encontro em diante pode vir um rank A
export const ELITE_CHANCE = .05;
const floorOf = index => ["E", "D", "C"][index] || "B";  // rank mínimo de cada encontro, na ordem da viagem
const GROUP = { E:3, D:3, C:2, B:1, A:1 };  // maior grupo de cada rank
const ROLES = ["Batedor", "Guardião", "Conjurador", "Combatente"];

const segmentKm = (a, b) => Math.hypot((a.x - b.x) / 100 * WIDTH_KM, (a.y - b.y) / 100 * HEIGHT_KM);
export const pathKm = points => points.slice(1).reduce((sum, point, i) => sum + segmentKm(points[i], point), 0);
// Dia de Brasília em que a rota foi traçada: refazer a rota no mesmo dia mantém a sorte.
export const drawDay = (now = new Date()) => now.toLocaleDateString("en-CA", { timeZone:"America/Sao_Paulo" });
export const guaranteedEncounters = distance => distance <= CHANCE_KM ? 0 : Math.ceil(distance / ENCOUNTER_KM);

export function encounterForecast(distance) {
  if (distance <= SAFE_KM) return "Sem encontros nesta distância.";
  const count = guaranteedEncounters(distance);
  if (!count) return `${SHORT_CHANCE * 100}% de chance de um encontro no caminho.`;
  const worst = floorOf(count - 1);
  return `${count} encontro${count > 1 ? "s" : ""} garantido${count > 1 ? "s" : ""} no caminho${count > 1 ? `, o último de rank ${worst} ou maior` : ""}${count >= ELITE_FROM ? ", com chance de rank A" : ""}.`;
}

function seeded(text) {
  let state = 2166136261;
  for (const char of text) state = Math.imul(state ^ char.charCodeAt(0), 16777619);
  return () => {
    state = state + 0x6D2B79F5 | 0;
    let t = Math.imul(state ^ state >>> 15, 1 | state);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
// Ponto a tantos km da partida, sobre a mesma curva desenhada no mapa (routePath em mapa.js).
export function pointAtKm(points, km) {
  let i = 0, left = km;
  while (i < points.length - 2 && left > segmentKm(points[i], points[i + 1])) { left -= segmentKm(points[i], points[i + 1]); i++; }
  const p1 = points[i], p2 = points[i + 1], p0 = points[Math.max(0, i - 1)], p3 = points[Math.min(points.length - 1, i + 2)];
  const t = Math.min(1, left / (segmentKm(p1, p2) || 1)), u = 1 - t;
  const at = axis => u ** 3 * p1[axis] + 3 * u * u * t * (p1[axis] + (p2[axis] - p0[axis]) / 6) + 3 * u * t * t * (p2[axis] - (p3[axis] - p1[axis]) / 6) + t ** 3 * p2[axis];
  return { x:at("x"), y:at("y") };
}
const inRing = (x, y, ring) => {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i], [xj, yj] = ring[j];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
};
function weightedRank(random, ranks) {
  let at = random() * ranks.reduce((sum, rank) => sum + RANK_WEIGHT[rank], 0);
  return ranks.find(rank => (at -= RANK_WEIGHT[rank]) < 0) || ranks.at(-1);
}
const strongest = (a, b) => encounterRanks.indexOf(a) >= encounterRanks.indexOf(b) ? a : b;

// Rota sem diaSorteio é anterior à regra e continua sem encontros.
export function routeEncounters(route, areas, bands) {
  const points = (route.points || []).map(point => ({ x:Number(point.x), y:Number(point.y) }));
  if (!route.diaSorteio || points.length < 2) return [];
  const distance = Math.round(pathKm(points)), luck = seeded(`${route.routeFichaId}|${route.diaSorteio}`);
  if (distance <= SAFE_KM) return [];
  const count = guaranteedEncounters(distance) || (luck() < SHORT_CHANCE ? 1 : 0);
  return Array.from({ length:count }, (_, index) => {
    // Cada encontro tem o próprio sorteio, para um trecho a mais não mudar os anteriores.
    const random = seeded(`${route.routeFichaId}|${route.diaSorteio}|${index}`);
    const km = (index + .25 + random() * .6) * distance / count, spot = pointAtKm(points, km);
    const area = areas.find(entry => entry.poligonos.filter(ring => inRing(spot.x, spot.y, ring)).length % 2 === 1);
    const ranks = area ? areaRanks(area.id, bands).filter(rank => encounterRanks.includes(rank)) : [];
    // Região só de A e S: o encontro mais forte da Roleta é B.
    let rank = strongest(weightedRank(random, ranks.length ? ranks : area ? ["B"] : ["E"]), floorOf(index));
    if (index + 1 >= ELITE_FROM && random() < ELITE_CHANCE) rank = "A";
    if (distance > BOSS_KM && index === count - 1) rank = "A";
    const size = 1 + Math.floor(random() * GROUP[rank]);
    return { ...spot, km:Math.round(km), rank, elite:rank === "A", area:area?.nome || "Terra sem dono", origem:locais[area?.id] || "",
      papeis:Array.from({ length:size }, () => ROLES[Math.floor(random() * ROLES.length)]) };
  });
}
export const encounterText = item => `${item.papeis.length > 1 ? `${item.papeis.length} bandidos` : "Bandido"} rank ${item.rank} (${item.papeis.join(", ")}), por volta do km ${item.km.toLocaleString("pt-BR")}, ${item.area}`;
