// Mapas locais feitos de tiles (34 × 34 px, grade 50 × 50).
// Cada região do mapa-mundi (por coordenadas X-Y) tem a sua paleta: chão, mata, água, caminhos e construções.
// O mapa de cada local é montado a partir de um "terreno" (uma letra por quadrado) e depois desenhado com os tiles do atlas.
export const TILE = 34;
export const GRID = 50;

let tilesetPromise = null;
export function loadTileset() {
  tilesetPromise ||= (async () => {
    const [manifest, image] = await Promise.all([
      fetch("assets/map-tiles/manifest.json?v=9").then(response => response.json()),
      new Promise((resolve, reject) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = () => reject(new Error("Não foi possível carregar os tiles do mapa."));
        image.src = "assets/map-tiles/atlas.png?v=9";
      })
    ]);
    return { manifest, image };
  })();
  return tilesetPromise;
}

// ---------- Regiões do mapa-mundi (X e Y em % do mapa). A primeira que bater vale. ----------
const range = (base, count) => Array.from({ length:count }, (_, index) => `${base}-${index + 1}`);
export const ZONES = [
  { id:"vulcanico", name:"Ilhas vulcânicas", icon:"🌋", test:(x, y) => x >= 82 && y < 72,
    ground:range("rocha", 3), patch:range("terra", 2), canopy:null, water:"lava", pathRow:8, fence:"palicada",
    trees:range("arvore-seca", 2), bushes:[], rocks:["pedra-obj-5", "cristais"], flowers:["ossos"],
    houses:["tenda-bandidos", "armazem"], special:["torre"], tip:"Rocha quente, lava e cinzas." },
  { id:"neve", name:"Terras geladas", icon:"❄", test:(x, y) => y < 26 && x < 82,
    ground:range("neve", 3), patch:range("pedra", 2), canopy:"pinheiral", water:"gelo", pathRow:5, fence:"palicada",
    trees:range("pinheiro-neve", 2), bushes:["arbusto-4"], rocks:["pedra-obj-4"], flowers:[],
    houses:["cabana-neve", "armazem", "casa-1"], special:["torre", "templo"], tip:"Frio intenso, pinheiros e gelo." },
  { id:"montanha", name:"Picos do oeste", icon:"⛰", test:(x, y) => x < 24 && y < 40,
    ground:range("grama", 3), patch:range("pedra", 3), canopy:"mata", water:"agua", pathRow:1, fence:"muro-pedra",
    trees:range("pinheiro", 2), bushes:["arbusto-1"], rocks:["pedra-obj-1", "pedra-obj-2", "pedra-obj-5"], flowers:["flores-3"],
    houses:["casa-1", "casa-2"], special:["templo", "santuario", "torre"], tip:"Montanhas, pinheiros e trilhas de pedra." },
  { id:"deserto", name:"Deserto", icon:"☀", test:(x, y) => x >= 56 && x < 82 && y >= 24 && y < 58,
    ground:range("areia", 3), patch:range("terra", 2), canopy:null, water:"lago", pathRow:3, fence:"palicada",
    trees:["palmeira-1", "palmeira-2", "cacto-1", "cacto-2"], bushes:["arbusto-3"], rocks:["pedra-obj-3"], flowers:["ossos"],
    houses:["tenda", "armazem", "casa-3"], special:["torre", "loja"], tip:"Dunas, cânions e oásis." },
  { id:"cerejeira", name:"Ilhas das cerejeiras", icon:"🌸", test:(x, y) => x >= 26 && x < 47 && y >= 72,
    ground:range("grama", 3), patch:range("terra", 2), canopy:"mata", water:"lago", pathRow:1, fence:"muro-branco",
    trees:["cerejeira-1", "cerejeira-2", "cerejeira-1", "arvore-1"], bushes:["arbusto-2"], rocks:["pedra-obj-1"], flowers:range("flores", 3),
    houses:["casa-cha", "casa-1", "casa-3"], special:["santuario", "templo", "torii"], tip:"Cerejeiras, santuários e lagos calmos." },
  { id:"outono", name:"Ilhas de outono", icon:"🍁", test:(x, y) => x >= 47 && x < 72 && y >= 76,
    ground:range("grama", 3), patch:range("grama-seca", 2), canopy:"mata", water:"lago", pathRow:0, fence:"cerca-grama",
    trees:["bordo-1", "bordo-2", "bordo-1", "arvore-1"], bushes:["arbusto-1"], rocks:["pedra-obj-1"], flowers:["flores-4", "cogumelo-1"],
    houses:["casa-cha", "casa-2", "casa-1"], special:["santuario"], tip:"Bordos vermelhos e casas de chá." },
  { id:"pantano", name:"Pântanos do sul", icon:"🐸", test:(x, y) => x >= 58 && y >= 56,
    ground:range("lama", 3), patch:range("grama-escura", 2), canopy:"selva", water:"pantano", pathRow:6, fence:"palicada",
    trees:range("arvore", 2), bushes:["arbusto-1", "capim-alto"], rocks:["toco", "tronco-caido"], flowers:["cogumelo-1", "cogumelo-2"],
    houses:["casa-palafita", "casa-2"], special:["torre"], tip:"Água parada, mangue e passarelas." },
  { id:"costa", name:"Costa e penhascos do oeste", icon:"🌊", test:(x, y) => x < 24 && y >= 40,
    ground:range("grama", 3), patch:range("areia", 3), canopy:"mata", water:"lago", pathRow:0, fence:"cerca-grama",
    trees:range("arvore", 2), bushes:["arbusto-1"], rocks:["pedra-obj-1", "pedra-obj-2"], flowers:["flores-1"],
    houses:["casa-2", "casa-1", "armazem"], special:["torre", "loja"], tip:"Praias de pedra, penhascos e portos." },
  { id:"planalto", name:"Planalto central", icon:"🏔", test:(x, y) => x >= 42 && x < 58 && y >= 38 && y < 58,
    ground:range("grama-seca", 2), patch:range("pedra", 3), canopy:"mata", water:"agua", pathRow:1, fence:"muro-pedra",
    trees:range("pinheiro", 2), bushes:["arbusto-1"], rocks:["pedra-obj-1", "pedra-obj-2"], flowers:["flores-3"],
    houses:["casa-1", "casa-2"], special:["torre", "santuario"], tip:"Terreno alto, pedras e vigias." },
  { id:"floresta", name:"Floresta temperada", icon:"🌲", test:() => true,
    ground:range("grama", 3), patch:range("terra", 3), canopy:"mata", water:"agua", pathRow:2, fence:"cerca-grama",
    trees:["arvore-1", "arvore-2", "bambu-1"], bushes:["arbusto-1", "arbusto-2"], rocks:["pedra-obj-1", "pedra-obj-2"], flowers:range("flores", 3).concat(["toco", "cogumelo-1"]),
    houses:["casa-1", "casa-2", "casa-3", "armazem"], special:["dojo", "loja", "templo", "santuario"], tip:"Matas, rios e clareiras verdes." }
];
export const zoneFor = location => ZONES.find(zone => zone.test(Number(location.x), Number(location.y)));
export const zoneById = id => ZONES.find(zone => zone.id === id) || ZONES.at(-1);

// O que cada região deixa usar no editor (além das peças universais).
const UNIVERSAL = ["terra", "pedra-", "piso-madeira", "tatame", "arbusto-1", "pedra-obj-1", "flores", "toco", "barril", "caixa", "sacos", "lenha", "lanterna-pedra", "fogueira", "placa", "bau", "poco", "estatua", "carroca", "suporte-armas", "boneco", "alvo", "bandeira", "lampiao", "sino", "altar", "tenda-pequena", "ponte", "pedras-no-rio", "cerca-", "muro-", "palicada", "portao"];
// Coleta: veios, ervas e recursos valem em qualquer região; árvore de corte só na região certa.
const COLETA_REGIAO = { floresta:"fogo", deserto:"ventos", montanha:"relampago", pantano:"agua", costa:"agua", planalto:"pedra" };
export function allowedInZone(zone, name) {
  // Árvore de corte: num local do mapa-mundi valem as categorias da região (zone.madeira), não o tipo de terreno.
  if (name.startsWith("corte-") && zone.madeira) return zone.madeira.some(region => name.startsWith(`corte-${region}-`));
  if (name.startsWith("corte-")) { const region = COLETA_REGIAO[zone.id]; return !region || name.startsWith(`corte-${region}-`); }
  if (name.startsWith("veio-") || name.startsWith("erva-") || name.startsWith("coleta-") || name.startsWith("inimigo-")) return true;
  // Caça: animal só na região dele (zona sem par mostra todos). Pesca: água doce em todo lugar, mar só na costa e nas ilhas.
  // Territórios errantes: cada um mostra só a própria fauna (caca-errante-<território>-<bicho>).
  if (name.startsWith("caca-errante-")) return !!zone.errante && name.startsWith(`caca-errante-${zone.errante}-`);
  if (zone.errante && name.startsWith("caca-")) return false;
  // Local dentro de uma região do mapa-mundi: vale a fauna da região (zone.caca), não a do tipo de terreno.
  if (zone.caca && name.startsWith("caca-")) return name.startsWith(`caca-${zone.caca}-`);
  if (name.startsWith("caca-neve-")) return zone.id === "neve";  // bichos de frio só nas terras geladas
  if (name.startsWith("caca-")) { const region = COLETA_REGIAO[zone.id]; return zone.id !== "neve" && (!region || name.startsWith(`caca-${region}-`)); }
  if (name.startsWith("pesca-doce-") || name.startsWith("pergaminho-perdido-")) return true;
  if (name.startsWith("pesca-mar-")) return ["costa", "pantano", "vulcanico", "cerejeira", "outono", "neve"].includes(zone.id);
  const own = [...zone.ground, ...zone.patch, ...zone.trees, ...zone.bushes, ...zone.rocks, ...zone.flowers, ...zone.houses, ...zone.special, zone.canopy, zone.water, zone.fence].filter(Boolean);
  const base = name.replace(/-\d+-\d+$/, "").replace(/-[01]{4}$/, "");
  return own.some(item => name === item || base === item || name.startsWith(`${item}-`)) || UNIVERSAL.some(prefix => name.startsWith(prefix));
}

// ---------- Números aleatórios com semente (o mesmo local sempre gera o mesmo mapa) ----------
function hashString(text) { let hash = 2166136261; for (const char of String(text)) { hash ^= char.charCodeAt(0); hash = Math.imul(hash, 16777619); } return hash >>> 0; }
export function seededRandom(seedText) {
  let seed = hashString(seedText) || 1;
  return () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const pick = (random, list) => list[Math.floor(random() * list.length)];

// ---------- Gerador de terreno ----------
// Letras: g chão, t terra/pátio, m mata fechada, w água, p caminho, b ponte, f cerca/muro, s mancha de chão (pedra/areia)
const inside = (x, y) => x >= 0 && y >= 0 && x < GRID && y < GRID;
function rasterize(points, cells) {
  for (let index = 1; index < points.length; index++) {
    const [x0, y0] = points[index - 1], [x1, y1] = points[index];
    const steps = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 4) + 1;
    for (let step = 0; step <= steps; step++) {
      const x = Math.min(GRID - 1, Math.floor(x0 + (x1 - x0) * step / steps)), y = Math.min(GRID - 1, Math.floor(y0 + (y1 - y0) * step / steps));
      const last = cells.at(-1);
      if (last && last[0] !== x && last[1] !== y) cells.push([last[0], y]);
      if (!last || last[0] !== x || last[1] !== y) cells.push([x, y]);
    }
  }
  return cells;
}
function valueNoise(random, size = 7) {
  const grid = Array.from({ length:size + 1 }, () => Array.from({ length:size + 1 }, random));
  return (x, y) => {
    const gx = x / GRID * size, gy = y / GRID * size, ix = Math.floor(gx), iy = Math.floor(gy), fx = gx - ix, fy = gy - iy;
    const smooth = t => t * t * (3 - 2 * t), sx = smooth(fx), sy = smooth(fy);
    const top = grid[iy][ix] * (1 - sx) + grid[iy][ix + 1] * sx, bottom = grid[iy + 1][ix] * (1 - sx) + grid[iy + 1][ix + 1] * sx;
    return top * (1 - sy) + bottom * sy;
  };
}

const SIDE_NAMES = { N:"norte", S:"sul", E:"leste", W:"oeste" };
// Que construções cada tipo de local recebe (a região decide o estilo das casas).
function settlementPlan(type, zone, random, isBase) {
  const house = () => pick(random, zone.houses);
  switch (type) {
    case "bairro-global": return { buildings:[house(), house(), house(), house(), house(), zone.special.includes("loja") ? "loja" : "armazem"], props:["poco", "placa", "lanterna-pedra", "lanterna-pedra", "barril", "caixa"], connect:true };
    case "abrigo-errante": return { buildings:["tenda", "tenda", "casa-2", "casa-2"], props:["fogueira", "poco", "lenha", "sacos"] };
    case "vila": return { buildings:[...Array.from({ length:4 + Math.floor(random() * 3) }, house), zone.special.includes("loja") ? "loja" : "armazem"], props:["poco", "lanterna-pedra", "lanterna-pedra", "barril", "placa"], yard:false };
    case "dojo": return { buildings:["dojo", house()], props:["boneco", "alvo", "boneco", "suporte-armas", "lanterna-pedra", "lanterna-pedra"], yard:true };
    case "fogueira": return { buildings:[], props:["fogueira", "lenha", "toco", "toco"], yard:false };
    case "bandidos": case "covil": return { buildings:["tenda-bandidos", "tenda-bandidos", "tenda-bandidos"], props:["fogueira", "caixa", "barril", "sacos", "suporte-armas", "bandeira"], ring:"palicada" };
    case "esconderijo": return { buildings:[house()], props:["caixa", "suporte-armas", "lenha", "bau"] };
    case "ruinas": return { buildings:[], props:["estatua", "altar", "cristais", "pedra-obj-5", "ossos", "estatua"], ruins:true };
    case "santuario": return { buildings:["santuario", "torii"], props:["lanterna-pedra", "lanterna-pedra", "sino", "lampiao"] };
    case "territorio": return { buildings:isBase ? [house(), house(), zone.special[0] || "torre"] : ["torre", house()], props:["bandeira", "barril", "fogueira"] };
    case "restaurante": return { buildings:["restaurante"], props:["placa", "barril", "sacos", "lanterna-pedra", "lenha"], connect:true };
    case "casa-de-cha": return { buildings:["casa-de-cha"], props:["placa", "lanterna-pedra", "lanterna-pedra", "poco"], connect:true };
    case "evento": return { buildings:["tenda", "tenda"], props:["bandeira", "lampiao", "lampiao", "barril", "fogueira"] };
    case "adm": case "bijuu": return { buildings:[], props:["altar", "estatua", "lanterna-pedra"] };
    default: return { buildings:[house()], props:["placa", "poco", "lanterna-pedra"] };
  }
}

function connectSettlementPaths(terrain, hub, spawns) {
  const key = (x, y) => y * GRID + x;
  const queue = [hub];
  const parents = new Map([[key(hub.x, hub.y), null]]);
  for (let i = 0; i < queue.length; i++) {
    const cell = queue[i];
    for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) {
      const x = cell.x + dx, y = cell.y + dy, id = key(x, y);
      if (!inside(x, y) || parents.has(id) || ["B", "w", "f"].includes(terrain[y][x])) continue;
      parents.set(id, cell);
      queue.push({ x, y });
    }
  }
  for (const spawn of spawns) {
    if (!parents.has(key(spawn.x, spawn.y))) continue;
    for (let cell = spawn; cell; cell = parents.get(key(cell.x, cell.y))) {
      if (terrain[cell.y][cell.x] !== "b") terrain[cell.y][cell.x] = "p";
    }
  }
}

// Caminho mais curto da porta até a estrada que já existe, contornando construção, água e cerca.
// Só vale estrada ligada ao centro: o traçado às vezes deixa um quadrado de caminho solto.
function connectDoor(terrain, hub, door) {
  const isRoad = (x, y) => inside(x, y) && ["p", "b"].includes(terrain[y][x]);
  const road = new Set([`${hub.x},${hub.y}`]);
  for (const id of road) {
    const [x, y] = id.split(",").map(Number);
    [[0, 1], [1, 0], [-1, 0], [0, -1]].forEach(([dx, dy]) => { if (isRoad(x + dx, y + dy)) road.add(`${x + dx},${y + dy}`); });
  }
  const queue = [{ ...door, from:null }], seen = new Set([`${door.x},${door.y}`]);
  for (const cell of queue) {
    if (road.has(`${cell.x},${cell.y}`)) {
      for (let step = cell.from; step; step = step.from) if (terrain[step.y][step.x] !== "b") terrain[step.y][step.x] = "p";
      return;
    }
    for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) {
      const x = cell.x + dx, y = cell.y + dy;
      if (!inside(x, y) || seen.has(`${x},${y}`) || ["B", "w", "f"].includes(terrain[y][x])) continue;
      seen.add(`${x},${y}`);
      queue.push({ x, y, from:cell });
    }
  }
}

export function generateRegionMap(location, manifest, options = {}) {
  const zone = options.zone || zoneFor(location);
  const random = seededRandom(`${location.id}:${zone.id}`);
  const terrain = Array.from({ length:GRID }, () => Array(GRID).fill("g"));
  const set = (x, y, value) => { if (inside(x, y)) terrain[y][x] = value; };
  const at = (x, y) => inside(x, y) ? terrain[y][x] : null;
  const objects = {}, buildings = [], spawns = [];
  const hub = { x:20 + Math.floor(random() * 10), y:20 + Math.floor(random() * 10) };

  // manchas de chão diferente e mata fechada (ruído suave, mais aberta no centro)
  const patchNoise = valueNoise(random, 6), forestNoise = valueNoise(random, 7);
  for (let y = 0; y < GRID; y++) for (let x = 0; x < GRID; x++) {
    const center = Math.hypot(x - hub.x, y - hub.y) / 25;
    if (patchNoise(x, y) > .68) terrain[y][x] = "s";
    if (zone.canopy && forestNoise(x, y) + center * .35 > .82) terrain[y][x] = "m";
  }
  // água: rio atravessando o mapa ou lagos (lava, gelo, pântano)
  if (["agua"].includes(zone.water) ? random() < .75 : random() < .85) {
    if (zone.water === "agua") {
      const vertical = random() < .5, start = 6 + random() * 38, points = [];
      for (let t = 0; t <= GRID; t += 5) points.push(vertical ? [start + Math.sin(t / 7 + random()) * 6, t] : [t, start + Math.sin(t / 7 + random()) * 6]);
      rasterize(points, []).forEach(([x, y]) => { set(x, y, "w"); set(x + 1, y, "w"); set(x, y + 1, "w"); });
    } else {
      const lakes = 1 + Math.floor(random() * 3);
      for (let lake = 0; lake < lakes; lake++) {
        const cx = 6 + random() * 38, cy = 6 + random() * 38, r = 3 + random() * 4;
        if (Math.hypot(cx - hub.x, cy - hub.y) < r + 7) continue;
        for (let y = Math.floor(cy - r - 2); y <= cy + r + 2; y++) for (let x = Math.floor(cx - r - 2); x <= cx + r + 2; x++)
          if (Math.hypot(x - cx, (y - cy) * 1.2) < r + Math.sin(x * 1.7 + y) * .9) set(x, y, "w");
      }
    }
  }
  // caminhos: os da foto (locais-base) ou entradas sorteadas ligadas ao centro
  const pathCells = [];
  if (options.paths) options.paths.forEach(path => rasterize(path, pathCells));
  else {
    const sides = ["N", "S", "E", "W"].filter(() => random() < .8);
    if (sides.length < 2) sides.splice(0, sides.length, "N", "S");
    sides.forEach(side => {
      const along = 8 + Math.floor(random() * 34);
      const start = side === "N" ? [along, 0] : side === "S" ? [along, GRID - 1] : side === "E" ? [GRID - 1, along] : [0, along];
      const mid = [(start[0] + hub.x) / 2 + (random() - .5) * 10, (start[1] + hub.y) / 2 + (random() - .5) * 10];
      rasterize([start, mid, [hub.x, hub.y]], pathCells);
      spawns.push({ x:start[0], y:start[1], name:`Entrada ${SIDE_NAMES[side]}` });
    });
  }
  pathCells.forEach(([x, y]) => set(x, y, at(x, y) === "w" ? "b" : "p"));
  // pontes: ficam retas (só caminho reto atravessa a água)
  for (let y = 0; y < GRID; y++) for (let x = 0; x < GRID; x++) if (terrain[y][x] === "b") {
    const vertical = ["p", "b"].includes(at(x, y - 1)) || ["p", "b"].includes(at(x, y + 1));
    const horizontal = ["p", "b"].includes(at(x - 1, y)) || ["p", "b"].includes(at(x + 1, y));
    if (vertical && horizontal) { set(x, y, "p"); }
  }

  // construções em volta do centro
  const plan = settlementPlan(location.globalDistrict ? "bairro-global" : location.fixedSettlement ? "abrigo-errante" : location.type, zone, random, String(location.id).startsWith("base-"));
  const free = (x, y, w, h) => {
    for (let yy = y - 1; yy <= y + h; yy++) for (let xx = x - 1; xx <= x + w; xx++) {
      if (!inside(xx, yy) || xx < 2 || yy < 2 || xx > GRID - 3 || yy > GRID - 3) return false;
      if (["p", "b", "w", "f", "B"].includes(terrain[yy][xx])) return false;
    }
    return true;
  };
  const occupied = new Set();
  for (const name of plan.buildings) {
    const info = manifest.buildings[name]; if (!info) continue;
    let placed = null;
    for (let tries = 0; tries < 160 && !placed; tries++) {
      const radius = 3 + tries / 12;
      const x = Math.round(hub.x + (random() - .5) * 2 * radius - info.w / 2), y = Math.round(hub.y + (random() - .5) * 2 * radius - info.h);
      if (free(x, y, info.w, info.h)) placed = { name, x, y };
    }
    if (!placed) continue;
    buildings.push(placed);
    for (let yy = placed.y; yy < placed.y + info.h; yy++) for (let xx = placed.x; xx < placed.x + info.w; xx++) { terrain[yy][xx] = "B"; occupied.add(`${xx},${yy}`); }
    // chão de terra em volta e caminho da porta até a estrada mais próxima
    for (let yy = placed.y - 1; yy <= placed.y + info.h; yy++) for (let xx = placed.x - 1; xx <= placed.x + info.w; xx++) if (["g", "s", "m"].includes(at(xx, yy))) set(xx, yy, "t");
    const door = { x:placed.x + Math.floor(info.w / 2), y:placed.y + info.h };
    let cx = door.x, cy = door.y;
    if (plan.connect) connectDoor(terrain, hub, door);
    else for (let guard = 0; guard < 60 && !["p", "b"].includes(at(cx, cy)); guard++) {
      if (!["B", "w"].includes(at(cx, cy))) set(cx, cy, "p");
      if (cy !== hub.y && Math.abs(cy - hub.y) >= Math.abs(cx - hub.x)) cy += Math.sign(hub.y - cy); else cx += Math.sign(hub.x - cx);
      if (at(cx, cy) === "B") { cx += 1; }
    }
    const label = manifest.buildings[name].nome;
    spawns.push({ x:door.x, y:Math.min(GRID - 1, door.y), name:`Porta: ${label}` });
  }
  if (location.fixedSettlement) connectSettlementPaths(terrain, hub, spawns);
  if (plan.ring) {  // cerca em volta do acampamento, com abertura nos caminhos
    for (let y = hub.y - 9; y <= hub.y + 9; y++) for (let x = hub.x - 11; x <= hub.x + 11; x++) {
      const edge = y === hub.y - 9 || y === hub.y + 9 || x === hub.x - 11 || x === hub.x + 11;
      if (edge && ["g", "s", "t", "m"].includes(at(x, y))) set(x, y, "f");
    }
  }
  // objetos do local perto do centro
  plan.props.forEach(name => {
    for (let tries = 0; tries < 80; tries++) {
      const x = hub.x + Math.round((random() - .5) * 14), y = hub.y + Math.round((random() - .5) * 12);
      if (["g", "t", "s"].includes(at(x, y)) && !objects[`${x},${y}`]) { objects[`${x},${y}`] = name; if (plan.yard || plan.ring) set(x, y, "t"); break; }
    }
  });
  if (plan.ruins) for (let i = 0; i < 14; i++) { const x = hub.x + Math.round((random() - .5) * 16), y = hub.y + Math.round((random() - .5) * 14); if (["g", "s", "m"].includes(at(x, y))) set(x, y, random() < .6 ? "f" : "s"); }
  // natureza espalhada
  for (let y = 0; y < GRID; y++) for (let x = 0; x < GRID; x++) {
    if (!["g", "s"].includes(terrain[y][x]) || objects[`${x},${y}`]) continue;
    const roll = random();
    if (roll < .05 && zone.trees.length) objects[`${x},${y}`] = pick(random, zone.trees);
    else if (roll < .09 && zone.bushes.length) objects[`${x},${y}`] = pick(random, zone.bushes);
    else if (roll < .11 && zone.rocks.length) objects[`${x},${y}`] = pick(random, zone.rocks);
    else if (roll < .15 && zone.flowers.length) objects[`${x},${y}`] = pick(random, zone.flowers);
  }
  spawns.unshift(...(options.spawns || []));
  const hubCell = at(hub.x, hub.y);
  if (!options.spawns && ["p", "t", "g"].includes(hubCell)) spawns.push({ x:hub.x, y:hub.y, name:`Centro de ${location.name}` });
  return { zone:zone.id, terrain:terrain.map(row => row.join("")), objects, buildings, pathRow:zone.pathRow, spawns:spawns.filter((spawn, index, list) => list.findIndex(other => other.x === spawn.x && other.y === spawn.y) === index) };
}

// ---------- Desenho ----------
export function tileOf(manifest, name) { return manifest.pos[name] || null; }
export function drawTile(context, tileset, name, x, y, size = TILE) {
  const pos = tileset.manifest.pos[name]; if (!pos) return false;
  context.drawImage(tileset.image, pos[0] * TILE, pos[1] * TILE, TILE, TILE, x * size, y * size, size, size);
  return true;
}
function pathTile(manifest, row, mask, random) {
  const table = manifest.pathMasks[String(row)] || manifest.pathMasks["2"];
  if (table[mask]) return pick(random, table[mask]);
  // sem o encaixe exato: usa o que mais parece (mais lados iguais)
  let best = null, bestScore = -1;
  Object.keys(table).forEach(key => { let score = 0; for (let i = 0; i < 4; i++) score += key[i] === mask[i] ? (mask[i] === "1" ? 2 : 1) : (mask[i] === "1" ? -3 : 0); if (score > bestScore) { bestScore = score; best = key; } });
  return best ? table[best][0] : null;
}
export function renderRegionMap(canvas, model, tileset) {
  const { manifest } = tileset;
  const zone = zoneById(model.zone);
  const random = seededRandom(`${model.zone}:${model.terrain.join("").length}:${model.terrain[0]}`);
  canvas.width = GRID * TILE; canvas.height = GRID * TILE;
  const context = canvas.getContext("2d"); context.imageSmoothingEnabled = false;
  const at = (x, y) => inside(x, y) ? model.terrain[y][x] : null;
  const isPath = value => value === "p" || value === "b";
  const ground = () => pick(random, zone.ground);
  for (let y = 0; y < GRID; y++) for (let x = 0; x < GRID; x++) {
    const cell = at(x, y);
    const near = [[x, y - 1], [x + 1, y], [x, y + 1], [x - 1, y]];
    switch (cell) {
      case "m": {
        const code = near.map(([nx, ny]) => !inside(nx, ny) || at(nx, ny) === "m" ? "0" : "1").join("");
        if (!drawTile(context, tileset, `${zone.canopy || "mata"}-${1 + Math.floor(random() * 2)}-${code}`, x, y)) drawTile(context, tileset, ground(), x, y);
        break;
      }
      case "w": {
        const code = near.map(([nx, ny]) => !inside(nx, ny) || ["w", "b"].includes(at(nx, ny)) ? "0" : "1").join("");
        drawTile(context, tileset, `${zone.water}-${code}`, x, y);
        break;
      }
      case "b": {
        const vertical = isPath(at(x, y - 1)) || isPath(at(x, y + 1));
        drawTile(context, tileset, vertical ? "ponte-v" : "ponte-h", x, y);
        break;
      }
      case "p": {
        drawTile(context, tileset, ground(), x, y);
        const mask = near.map(([nx, ny]) => isPath(at(nx, ny)) ? "1" : "0").join("");
        const name = pathTile(manifest, model.pathRow ?? zone.pathRow, mask === "0000" ? "1010" : mask, random);
        if (name) drawTile(context, tileset, name, x, y);
        break;
      }
      case "f": {
        const h = at(x - 1, y) === "f" || at(x + 1, y) === "f", v = at(x, y - 1) === "f" || at(x, y + 1) === "f";
        drawTile(context, tileset, `${zone.fence}-${h && v ? "canto" : v && !h ? "v" : "h"}`, x, y);
        break;
      }
      case "t": drawTile(context, tileset, pick(random, ["terra-1", "terra-2", "terra-3"]), x, y); break;
      case "s": drawTile(context, tileset, pick(random, zone.patch), x, y); break;
      case "a": drawTile(context, tileset, ground(), x, y); drawTile(context, tileset, pick(random, zone.bushes.length ? zone.bushes : ["arbusto-1"]), x, y); break;
      case "r": drawTile(context, tileset, ground(), x, y); drawTile(context, tileset, pick(random, zone.rocks.length ? zone.rocks : ["pedra-obj-1"]), x, y); break;
      default: drawTile(context, tileset, ground(), x, y);
    }
  }
  Object.entries(model.objects || {}).forEach(([key, name]) => { const [x, y] = key.split(",").map(Number); drawTile(context, tileset, name, x, y); });
  (model.buildings || []).forEach(({ name, x, y }) => {
    const info = manifest.buildings[name]; if (!info) return;
    for (let r = 0; r < info.h; r++) for (let c = 0; c < info.w; c++) drawTile(context, tileset, `${name}-${r}-${c}`, x + c, y + r);
  });
  return canvas;
}
// Quadrados ocupados por construções (para a legenda pegar a construção inteira)
export function buildingAt(model, manifest, x, y) {
  return (model.buildings || []).find(item => { const info = manifest.buildings[item.name]; return info && x >= item.x && y >= item.y && x < item.x + info.w && y < item.y + info.h; }) || null;
}

// ---------- Lotes da vila: cada lote é um mapa 50x50 que encaixa nas bordas dos vizinhos ----------
// neighbors: { N, S, E, W } com o terreno (50 linhas) do lote vizinho daquele lado, ou null.
// A borda que encosta no vizinho copia a borda dele, e caminhos/rios que chegam nela continuam aqui.
export const MINE_CHANCE = 0.08;
const MINE_KINDS = [["ferro", "Mina de ferro", 40], ["cobre", "Mina de cobre", 28], ["prata", "Mina de prata", 16], ["ouro", "Mina de ouro", 10], ["cristal", "Veio de cristal de chakra", 6]];
const EDGE_KEEP = { g:"g", s:"s", m:"m", w:"w", p:"p", b:"p", t:"g", B:"g", f:"g", a:"g", r:"g" };
function facingEdge(side, neighbor) {  // a borda do vizinho que encosta neste lote
  if (side === "N") return [...neighbor[GRID - 1]];
  if (side === "S") return [...neighbor[0]];
  if (side === "W") return neighbor.map(row => row[GRID - 1]);
  return neighbor.map(row => row[0]);  // E
}
const edgeCell = (side, i) => side === "N" ? [i, 0] : side === "S" ? [i, GRID - 1] : side === "W" ? [0, i] : [GRID - 1, i];
const inward = (side, i, depth) => side === "N" ? [i, depth] : side === "S" ? [i, GRID - 1 - depth] : side === "W" ? [depth, i] : [GRID - 1 - depth, i];
function runsOf(edge, letters) {  // trechos seguidos de certas letras na borda → posição do meio de cada um
  const runs = []; let start = -1;
  edge.forEach((value, i) => {
    const hit = letters.includes(value);
    if (hit && start < 0) start = i;
    if ((!hit || i === edge.length - 1) && start >= 0) { const end = hit ? i : i - 1; runs.push(Math.round((start + end) / 2)); start = -1; }
  });
  return runs;
}

export function generateLotMap(home, manifest, { dx, dy, neighbors = {}, zone:forcedZone } = {}) {
  const zone = forcedZone || zoneFor(home);
  const random = seededRandom(`${home.id}:lote:${dx},${dy}`);
  const terrain = Array.from({ length:GRID }, () => Array(GRID).fill("g"));
  const set = (x, y, value) => { if (inside(x, y)) terrain[y][x] = value; };
  const at = (x, y) => inside(x, y) ? terrain[y][x] : null;
  const objects = {};
  const hub = { x:20 + Math.floor(random() * 10), y:20 + Math.floor(random() * 10) };
  const patchNoise = valueNoise(random, 6), forestNoise = valueNoise(random, 7);
  for (let y = 0; y < GRID; y++) for (let x = 0; x < GRID; x++) {
    if (patchNoise(x, y) > .7) terrain[y][x] = "s";
    if (zone.canopy && forestNoise(x, y) > .8) terrain[y][x] = "m";
  }
  const pathStarts = [], waterStarts = [];
  ["N", "S", "E", "W"].forEach(side => {
    const neighbor = neighbors[side];
    if (!neighbor) return;
    const edge = facingEdge(side, neighbor).map(value => EDGE_KEEP[value] || "g");
    edge.forEach((value, i) => { const [x, y] = edgeCell(side, i); set(x, y, value === "p" ? "g" : value); });
    runsOf(edge, ["p"]).forEach(i => pathStarts.push({ side, i }));
    runsOf(edge, ["w"]).forEach(i => waterStarts.push({ side, i }));
  });
  // rios/lagos que chegam pela borda continuam para dentro
  waterStarts.forEach(({ side, i }) => {
    if (zone.water === "agua") {
      const points = [];
      for (let depth = 0; depth <= GRID; depth += 5) {
        const wobble = Math.sin(depth / 7 + random() * 2) * 5;
        const along = Math.max(1, Math.min(GRID - 2, i + wobble * (depth / GRID)));
        points.push(inward(side, along, depth));
      }
      rasterize(points, []).forEach(([x, y]) => { set(x, y, "w"); set(x + 1, y, "w"); set(x, y + 1, "w"); });
    } else {
      const [cx, cy] = inward(side, i, 3), r = 3 + random() * 3;
      for (let y = Math.floor(cy - r - 2); y <= cy + r + 2; y++) for (let x = Math.floor(cx - r - 2); x <= cx + r + 2; x++)
        if (Math.hypot(x - cx, (y - cy) * 1.2) < r) set(x, y, "w");
    }
  });
  // caminhos: os que chegam dos vizinhos + saídas novas nos lados livres (para a vila continuar crescendo)
  const pathCells = [];
  const freeSides = ["N", "S", "E", "W"].filter(side => !neighbors[side]);
  freeSides.forEach(side => { if (random() < .55) pathStarts.push({ side, i:8 + Math.floor(random() * 34) }); });
  if (!pathStarts.length) pathStarts.push({ side:freeSides[0] || "N", i:25 });
  pathStarts.forEach(({ side, i }) => {
    const start = edgeCell(side, i), first = inward(side, i, 3);
    const mid = [(first[0] + hub.x) / 2 + (random() - .5) * 8, (first[1] + hub.y) / 2 + (random() - .5) * 8];
    rasterize([start, first, mid, [hub.x, hub.y]], pathCells);
  });
  pathCells.forEach(([x, y]) => set(x, y, at(x, y) === "w" ? "b" : "p"));
  for (let y = 0; y < GRID; y++) for (let x = 0; x < GRID; x++) if (terrain[y][x] === "b") {
    const vertical = ["p", "b"].includes(at(x, y - 1)) || ["p", "b"].includes(at(x, y + 1));
    const horizontal = ["p", "b"].includes(at(x - 1, y)) || ["p", "b"].includes(at(x + 1, y));
    if (vertical && horizontal) set(x, y, "p");
  }
  // mina de recurso (chance baixa)
  let mine = null;
  if (random() < MINE_CHANCE) {
    const total = MINE_KINDS.reduce((sum, kind) => sum + kind[2], 0);
    let roll = random() * total, kind = MINE_KINDS[0];
    for (const item of MINE_KINDS) { roll -= item[2]; if (roll <= 0) { kind = item; break; } }
    for (let tries = 0; tries < 200 && !mine; tries++) {
      const x = 6 + Math.floor(random() * 38), y = 6 + Math.floor(random() * 38);
      let ok = true;
      for (let yy = y - 2; yy <= y + 2 && ok; yy++) for (let xx = x - 2; xx <= x + 2; xx++) if (["p", "b", "w"].includes(at(xx, yy))) { ok = false; break; }
      if (!ok) continue;
      for (let yy = y - 2; yy <= y + 2; yy++) for (let xx = x - 2; xx <= x + 2; xx++) set(xx, yy, Math.abs(xx - x) + Math.abs(yy - y) <= 3 ? "t" : at(xx, yy));
      objects[`${x},${y}`] = "cristais";
      [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, -2]].forEach(([ox, oy], n) => { objects[`${x + ox},${y + oy}`] = `pedra-obj-${1 + (n % 5)}`; });
      if (manifest.pos?.carroca) objects[`${x + 2},${y + 1}`] = "carroca";
      mine = { x, y, kind:kind[0], name:kind[1] };
    }
  }
  // natureza (mais rala que no centro, para sobrar espaço para construir)
  for (let y = 1; y < GRID - 1; y++) for (let x = 1; x < GRID - 1; x++) {
    if (!["g", "s"].includes(terrain[y][x]) || objects[`${x},${y}`]) continue;
    const roll = random();
    if (roll < .035 && zone.trees.length) objects[`${x},${y}`] = pick(random, zone.trees);
    else if (roll < .06 && zone.bushes.length) objects[`${x},${y}`] = pick(random, zone.bushes);
    else if (roll < .075 && zone.rocks.length) objects[`${x},${y}`] = pick(random, zone.rocks);
    else if (roll < .1 && zone.flowers.length) objects[`${x},${y}`] = pick(random, zone.flowers);
  }
  const spawns = pathStarts.map(({ side, i }) => { const [x, y] = edgeCell(side, i); return { x, y, name:`Entrada ${SIDE_NAMES[side]}` }; });
  if (["p", "t", "g"].includes(at(hub.x, hub.y))) spawns.push({ x:hub.x, y:hub.y, name:"Centro do lote" });
  if (mine) spawns.push({ x:mine.x, y:Math.min(GRID - 1, mine.y + 3), name:mine.name });
  return { zone:zone.id, terrain:terrain.map(row => row.join("")), objects, buildings:[], pathRow:zone.pathRow, spawns:spawns.filter((spawn, index, list) => list.findIndex(other => other.x === spawn.x && other.y === spawn.y) === index), mine };
}
