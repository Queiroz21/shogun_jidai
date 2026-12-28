// Mapa local dos encontros da rota: um trecho da estrada (ou o convés de um barco, no mar) com os inimigos daquele encontro.
// Usado no mapa mundi e na avaliação da ADM. Sai tudo da rota, com semente fixa: os dois mostram o mesmo lugar, sem ler nem gravar nada.
import { generateRegionMap, zoneById } from "./mapa-tiles.js?v=legendas1";

const TILE_NAMES = { "Lago / mar":"Água (lago ou mar)", "Selva / mangue":"Mangue", "Rio":"Água do rio", "Gelo":"Água congelada" };
export const tileName = meta => TILE_NAMES[meta.n] || meta.n;
const plain = text => String(text ?? "").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const isEdge = spawn => spawn.x <= 2 || spawn.y <= 2 || spawn.x >= 47 || spawn.y >= 47;

export const encounterWho = item => item.papeis.length > 1 ? `${item.papeis.length} bandidos` : "Bandido";
export const encounterPlace = ({ route, item, index }) => ({ id:`encontro-${route.id}-${index}`, type:"fogueira", encontro:item, x:item.x, y:item.y,
  name:`Encontro ${index + 1}: ${encounterWho(item)} rank ${item.rank}`,
  description:`${item.area}, por volta do km ${item.km.toLocaleString("pt-BR")} da rota “${route.name || "Rota"}”. Conte na cena: lutar, fugir ou negociar.` });

// zoneId = terreno da região (AREA_ZONE em mapa-clas.js); null no mar.
export function encounterModel(location, zoneId, manifest) {
  if (zoneId) {
    const model = generateRegionMap(location, manifest, { zone:zoneById(zoneId) }), center = model.spawns.at(-1);
    return { ...model, spawns:model.spawns.map(spawn => spawn === center && !isEdge(spawn) ? { ...spawn, name:"Fogueira da estrada" } : spawn) };
  }
  const deck = (x, y) => y >= 20 && y <= 29 && x >= 12 + Math.max(0, 22 - y, y - 27) && x <= 37 - Math.abs(y - 24.5);
  const objects = {};
  for (let y = 20; y < 30; y++) for (let x = 10; x < 40; x++) if (deck(x, y)) objects[`${x},${y}`] = (x + y) % 5 ? "piso-madeira-1" : "piso-madeira-2";
  return { zone:"costa", terrain:Array(50).fill("w".repeat(50)), objects, buildings:[], conves:deck,
    startPieces:[[15, 22, "barril"], [15, 23, "barril"], [15, 26, "caixa"], [16, 27, "sacos"], [31, 22, "lampiao"], [31, 27, "lampiao"], [24, 24, "bandeira"]].map(([x, y, tile]) => ({ x, y, type:`t:${tile}` })),
    spawns:[{ x:18, y:25, name:"Convés do barco" }] };
}

// Os inimigos ficam juntos: em volta da fogueira, na estrada, ou na frente do convés.
export function encounterSpots(location, model, manifest) {
  const { papeis, rank, origem } = location.encontro, groups = new Map(), spots = [], taken = new Set((model.startPieces || []).map(piece => `${piece.x},${piece.y}`));
  const fire = Object.entries(model.objects).find(([, name]) => name === "fogueira")?.[0].split(",").map(Number);
  const [cx, cy] = model.conves ? [28, 25] : fire || [25, 25];
  const cells = [];
  for (let y = 3; y < 47; y++) for (let x = 3; x < 47; x++) cells.push({ x, y, far:Math.hypot(x - cx, y - cy) });
  const free = ({ x, y, far }) => far >= 1.5 && !taken.has(`${x},${y}`) && (model.conves ? model.conves(x, y) : !model.objects[`${x},${y}`] && "gtsp".includes(model.terrain[y][x]));
  cells.sort((a, b) => a.far - b.far);
  papeis.forEach(papel => {
    const tile = `inimigo-${plain(papel)}-${rank.toLowerCase()}`, spot = manifest.tiles[tile] && cells.find(free);
    if (!spot) return;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) taken.add(`${spot.x + dx},${spot.y + dy}`);
    if (!groups.has(tile)) groups.set(tile, { kind:"perigo", gang:true, elite:rank === "A", tile, tiles:[tile], nome:"Bandido", ranks:rank, items:[], origem, papeis:[papel] });
    spots.push({ x:spot.x, y:spot.y, tile, group:groups.get(tile) });
  });
  return spots;
}
