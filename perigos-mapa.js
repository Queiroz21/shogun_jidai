// Perigos de cada mapa local: bandidos, ninjas inimigos e animais agressivos da região. Só desenho e legenda; o encontro em si é jogado na cena.
import { areaRanks, encounterRanks, locais } from "./expedicoes-modelo.js?v=revisao1";
import { RANK_PRESENCE, RANK_WEIGHT } from "./coleta-regioes.js?v=5";

export const PERIGO = { icon:"⚔", short:"Perigos", cor:"#ff5a4d" };
// Quantos perigos o mapa tem: perto da metade fica sem nenhum, contando os de rank alto que não aparecem.
export const DANGER_LUCK = [.35, .4, .18, .07];
// Espécies que atacam gente. Presa (coelho, cervo, pato…) e bicho de água continuam só na caça.
const FIERCE = ["lobo", "javali", "lagarto", "serpente", "felino", "urso", "escorpiao", "rapina", "verme", "colosso", "ave-grande", "boi", "mamute", "elefante"];
export const fierceAnimals = (animals, prefix) => animals.filter(animal => animal.tile.startsWith(prefix) && !animal.pesca && animal.rank !== "E" && FIERCE.includes(animal.arquetipo)
  && !animal.id.startsWith("enguia"));  // enguia usa o desenho de serpente, mas vive no rio

function weighted(random, list, weight) {
  let at = random() * list.reduce((sum, entry) => sum + weight(entry), 0);
  return list.find(entry => (at -= weight(entry)) < 0) || list.at(-1);
}
// `random` tem semente (o id do local). Quanto maior o rank, menor a chance, igual ao sorteio da coleta.
export function drawDangers(areaId, bands, animals, tiles, random) {
  let roll = random();
  const count = Math.max(0, DANGER_LUCK.findIndex(chance => (roll -= chance) < 0)), groups = [], beasts = [...animals];
  const ranks = areaRanks(areaId, bands).filter(rank => encounterRanks.includes(rank));
  for (let i = 0; i < count; i++) {
    if (random() < .5 && !groups.some(group => group.gang)) {
      // Região só de A e S: o encontro mais forte da Roleta é B.
      const rank = weighted(random, ranks.length ? ranks : ["B"], entry => RANK_WEIGHT[entry]);
      const size = 2 + Math.floor(random() * 3), options = Object.entries(tiles).filter(([, tile]) => tile.c === "inimigo" && tile.rank === rank);
      const crew = Array.from({ length:size }, () => options[Math.floor(random() * options.length)]);
      groups.push({ kind:"perigo", gang:true, tile:crew[0][0], tiles:crew.map(([name]) => name), nome:"Bandidos", ranks:rank, items:[],
        origem:locais[areaId] || "", papeis:[...new Set(crew.map(([, tile]) => tile.papel))] });
    } else if (beasts.length) {
      const animal = weighted(random, beasts, entry => RANK_WEIGHT[entry.rank]);
      beasts.splice(beasts.indexOf(animal), 1);
      groups.push({ kind:"perigo", tile:animal.tile, tiles:Array(["D", "C"].includes(animal.rank) ? 2 : 1).fill(animal.tile), nome:animal.nome, ranks:animal.rank, items:[], animal });
    }
  }
  return groups.filter(group => random() < RANK_PRESENCE[group.ranks]);
}
// Bandido rank A: surpresa sorteada uma vez, quando o local é criado, e gravada no local publicado (campo bandidoRankA).
export const ELITE_CHANCE = .02;
export function eliteGroup(tiles, random) {
  const options = Object.entries(tiles).filter(([, tile]) => tile.c === "inimigo" && tile.rank === "A"), [name, tile] = options[Math.floor(random() * options.length)];
  return { kind:"perigo", gang:true, elite:true, tile:name, tiles:[name], nome:"Bandido", ranks:"A", items:[], origem:"encontro preparado pela mesa", papeis:[tile.papel] };
}
// O espectro ocupa 3x3 quadrados, com o bandido no meio da linha de baixo.
export const spectreTiles = spot => /^inimigo-(.+)-a$/.test(spot.tile) ? Array.from({ length:9 }, (_, index) => ({ x:spot.x - 1 + index % 3, y:spot.y - 2 + Math.floor(index / 3),
  tile:`espectro-${spot.tile.slice(8, -2)}-${Math.floor(index / 3)}-${index % 3}` })).filter(part => part.x >= 0 && part.x < 50 && part.y >= 0) : [];
// Perigo fica nos arredores: longe das construções e fora dos pontos de coleta.
export function placeDangers(model, groups, taken, random) {
  const size = model.terrain.length, spots = [], built = new Set();
  const block = (x, y) => { for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) built.add(`${x + dx},${y + dy}`); };
  model.terrain.forEach((row, y) => [...row].forEach((cell, x) => { if (cell === "B" || cell === "f") block(x, y); }));
  (model.buildings || []).forEach(item => block(item.x + 1, item.y + 1));
  const free = (x, y) => x > 1 && y > 1 && x < size - 2 && y < size - 2 && ["g", "s"].includes(model.terrain[y][x]) && !built.has(`${x},${y}`)
    && ![...taken, ...spots, ...spots.flatMap(spectreTiles)].some(spot => spot.x === x && spot.y === y);
  groups.forEach(group => {
    for (let tries = 0; tries < (group.elite ? 3000 : 300); tries++) {
      const x = Math.floor(random() * size), y = Math.floor(random() * size);
      const cells = [[0, 0], [1, 1], [-1, 1], [0, 2]].map(([dx, dy]) => [x + dx, y + dy]).filter(([cx, cy]) => free(cx, cy));
      if (cells.length < group.tiles.length || cells[0][0] !== x || cells[0][1] !== y) continue;
      // O espectro do rank A não pode cobrir um ponto de coleta.
      if (group.elite && taken.some(spot => Math.abs(spot.x - x) < 2 && spot.y <= y && spot.y > y - 3)) continue;
      group.tiles.forEach((tile, index) => spots.push({ x:cells[index][0], y:cells[index][1], tile, group }));
      break;
    }
  });
  return spots;
}
