// Mapa de dentro dos territórios de bandidos: um desenho por padrão, no chão da região. O id do lugar é a semente.
import { AREA_ZONE } from "./mapa-clas.js?v=paradas1";
import { GRID, seededRandom, zoneById } from "./mapa-tiles.js?v=paradas1";

const PAPEIS = ["batedor", "guardiao", "conjurador", "combatente"], ORDEM = ["e", "d", "c", "b", "a"];
const C = 24;  // centro do mapa

export function mapaDoTerritorio(lugar, manifest, registro) {
  const zone = zoneById(AREA_ZONE[lugar.area] || "floresta"), random = seededRandom(`${lugar.id}:mapa`);
  const pick = lista => lista[Math.floor(random() * lista.length)], ok = (x, y) => x >= 0 && y >= 0 && x < GRID && y < GRID;
  const T = Array.from({ length:GRID }, () => Array(GRID).fill("g")), objects = {}, buildings = [], spots = [], spawns = [];
  const at = (x, y) => ok(x, y) ? T[y][x] : null, livre = new Set();
  const set = (x, y, letra) => { if (ok(x, y)) T[y][x] = letra; };
  const put = (x, y, nome) => { if (ok(x, y) && nome) objects[`${x},${y}`] = nome; };
  const area = (x0, y0, x1, y1, letra) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) set(x, y, letra); };
  const oval = (cx, cy, rx, ry, letra) => { for (let y = 0; y < GRID; y++) for (let x = 0; x < GRID; x++)
    if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 + Math.sin(x * 1.3 + y * .8) * .06) set(x, y, letra); };
  // Rua de 2 quadrados. Sobre a água vira ponte.
  const rua = (...pontos) => { for (let i = 1; i < pontos.length; i++) { let [x, y] = pontos[i - 1]; const [fx, fy] = pontos[i];
    for (;;) { set(x, y, at(x, y) === "w" || at(x, y) === "b" ? "b" : "p"); delete objects[`${x},${y}`]; if (x === fx && y === fy) break;
      if (x !== fx) x += Math.sign(fx - x); else y += Math.sign(fy - y); } } };
  // Muro em volta de um retângulo; a rua que passa vira portão. "falhas" abre buracos de ruína.
  const muro = (x0, y0, x1, y1, tipo, falhas = 0) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const h = y === y0 || y === y1, v = x === x0 || x === x1;
    if (!h && !v) continue;
    livre.add(`${x},${y}`);
    if (["p", "b"].includes(at(x, y))) put(x, y, "portao-madeira");
    else if (h && v || random() >= falhas) put(x, y, `${tipo}-${h && v ? "canto" : v ? "v" : "h"}`);
    else put(x, y, "pedra-obj-1");
  } };
  const casa = (nome, x, y) => { const info = manifest.buildings[nome];
    for (let j = y; j < y + info.h; j++) for (let i = x; i < x + info.w; i++) { set(i, j, "B"); delete objects[`${i},${j}`]; }
    buildings.push({ name:nome, x, y }); };
  // Piso de madeira sobre a água ou no chão: passarela e plataforma.
  const tabua = (x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { set(x, y, "t"); put(x, y, `piso-madeira-${1 + (x + y) % 2}`); livre.add(`${x},${y}`); } };
  const tem = id => Boolean(registro?.fichaId && registro.melhorias?.includes(id));

  // Cada padrão devolve: portão, chefe, ronda (onde ficam os guardas) e vagas (torre, depósito, alojamento e cerca).
  const DESENHOS = {
    acampamento() {
      if (zone.canopy) { area(0, 0, 49, 49, "m"); oval(C, 23, 17, 15, "g"); }
      oval(C, 22, 11, 9, "t"); rua([20, 49], [20, 42], [C, 42], [C, 25]);
      muro(9, 9, 39, 36, "palicada");
      casa("tenda-bandidos", 23, 12); casa("tenda-bandidos", 14, 16); casa("tenda-bandidos", 32, 16); casa("tenda-bandidos", 14, 25); casa("tenda-bandidos", 32, 25);
      put(C, 22, "fogueira"); put(21, 20, "lenha"); put(28, 21, "caixa"); put(29, 21, "sacos"); put(20, 23, "suporte-armas"); put(28, 13, "bau");
      for (const [x, y] of [[21, 40], [23, 38], [26, 40], [18, 45], [22, 46]]) put(x, y, "lenha");
      return { portao:[24, 38], chefe:[24, 16], ronda:[[19, 21], [29, 24], [21, 28]], torre:[27, 32], deposito:[13, 11], alojamento:[32, 11], cerca:[19, 30, 40] };
    },
    mina() {
      area(0, 0, 49, 32, "r");
      oval(C, 10, 9, 5, "t"); oval(12, 19, 6, 4, "t"); oval(37, 19, 6, 4, "t");
      area(23, 12, 25, 34, "t"); area(12, 18, 37, 20, "t"); area(10, 34, 39, 41, "t");
      rua([C, 49], [C, 12]);
      for (const y of [16, 22, 27, 32]) { put(22, y, "cerca-madeira-v"); put(26, y, "cerca-madeira-v"); }
      const veio = `veio-${Object.keys(lugar.itens)[0]}`;
      for (const [x, y] of [[8, 18], [10, 21], [14, 16], [36, 16], [40, 18], [38, 21], [18, 8], [30, 8]]) put(x, y, manifest.pos[veio] ? veio : "cristais");
      put(16, 19, "carroca"); put(33, 20, "carroca"); put(27, 36, "carroca"); put(28, 12, "bau"); put(20, 12, "lampiao"); put(22, 36, "lampiao"); put(26, 34, "barril");
      casa("armazem", 12, 35); casa("tenda-bandidos", 32, 36);
      return { portao:[24, 36], chefe:[24, 9], ronda:[[13, 19], [36, 19], [25, 25]], torre:[18, 35], deposito:[28, 38], alojamento:[36, 36], cerca:[20, 28, 43] };
    },
    pedagio() {
      oval(C, 45, 30, 12, "g"); for (let x = 0; x < GRID; x++) { const y = Math.round(23 + Math.sin(x / 8) * 2); area(x, y, x, y + 6, "w"); }
      rua([C, 49], [C, 0]); rua([25, 49], [25, 0]);
      area(16, 32, 33, 40, "t"); area(16, 8, 33, 19, "t"); rua([C, 49], [C, 0]); rua([25, 49], [25, 0]);
      for (const y of [33, 18]) for (let x = 6; x <= 43; x++) { livre.add(`${x},${y}`); if (at(x, y) === "p") put(x, y, "portao-madeira"); else if (at(x, y) !== "w") put(x, y, "palicada-h"); }
      casa("torre", 20, 34); casa("armazem", 28, 35); casa("casa-2", 18, 11); casa("tenda-bandidos", 29, 13); casa("tenda-bandidos", 29, 9);
      put(23, 32, "placa"); put(27, 34, "caixa"); put(22, 12, "bau"); put(27, 11, "fogueira"); put(26, 20, "lampiao"); put(23, 20, "lampiao"); put(22, 37, "carroca");
      return { portao:[24, 35], chefe:[22, 14], ronda:[[24, 26], [27, 17], [22, 16]], torre:[13, 34], deposito:[34, 13], alojamento:[34, 9], cerca:[18, 31, 42] };
    },
    palafitas() {
      area(0, 0, 49, 49, "w"); oval(C, 49, 22, 8, "g"); oval(5, 8, 7, 6, "g"); oval(45, 12, 6, 7, "g");
      tabua(23, 12, 25, 44); tabua(10, 24, 39, 26); tabua(17, 7, 32, 14); tabua(7, 20, 14, 29); tabua(35, 20, 42, 29); tabua(19, 34, 30, 38);
      casa("casa-palafita", 23, 7); casa("casa-palafita", 8, 20); casa("casa-palafita", 38, 20); casa("casa-palafita", 19, 34); casa("armazem", 28, 8);
      put(18, 9, "caixa"); put(19, 9, "barril"); put(18, 11, "sacos"); put(13, 28, "barril"); put(36, 28, "caixa"); put(37, 28, "caixa"); put(29, 37, "lampiao"); put(23, 30, "lampiao"); put(25, 18, "lampiao"); put(21, 12, "bau");
      put(24, 45, "placa"); spawns.push({ x:24, y:47, name:"Entrada sul" });
      return { portao:[24, 40], chefe:[24, 12], ronda:[[12, 25], [36, 25], [26, 36]], torre:[27, 34], deposito:[8, 26], alojamento:[38, 26], cerca:[20, 28, 43] };
    },
    ancoradouro() {
      for (let x = 0; x < GRID; x++) area(x, 30 + Math.round(Math.sin(x / 5) * 1.5), x, 49, "w");
      area(10, 14, 39, 28, "t"); rua([C, 0], [C, 27]);
      muro(8, 11, 41, 29, "palicada"); for (let x = 9; x <= 40; x++) delete objects[`${x},29`];
      tabua(23, 28, 25, 44); tabua(12, 40, 36, 41); tabua(14, 28, 15, 36); tabua(33, 28, 34, 36);
      casa("armazem", 11, 15); casa("armazem", 34, 15); casa("casa-2", 28, 21); casa("tenda-bandidos", 13, 21); casa("tenda-bandidos", 18, 21);
      for (const [x, y] of [[12, 26], [13, 26], [15, 26], [35, 26], [36, 26], [36, 25]]) put(x, y, pick(["barril", "caixa", "sacos"]));
      put(13, 40, "bandeira"); put(35, 40, "bandeira"); put(24, 43, "lampiao"); put(27, 26, "bau"); put(20, 25, "fogueira"); put(29, 40, "barril");
      return { portao:[24, 13], chefe:[24, 39], ronda:[[16, 26], [33, 23], [24, 31]], torre:[19, 14], deposito:[27, 14], alojamento:[35, 21], cerca:[18, 30, 9] };
    },
    caravana() {
      oval(C, 23, 18, 15, "s"); oval(C, 23, 9, 7, "t"); rua([0, 31], [14, 31], [14, 27], [C, 27], [C, 24]); rua([49, 18], [36, 18], [36, 23], [27, 23]);
      const tenda = zone.id === "deserto" ? "tenda" : "tenda-bandidos";
      for (const [x, y] of [[23, 9], [14, 12], [32, 11], [9, 19], [38, 26], [17, 33], [26, 34], [34, 32]]) casa(tenda, x, y);
      for (const [x, y] of [[20, 11], [29, 11], [11, 24], [39, 22], [23, 36], [32, 35]]) put(x, y, "carroca");
      put(C, 21, "fogueira"); put(20, 19, "sacos"); put(21, 19, "sacos"); put(28, 19, "barril"); put(18, 24, "poco"); put(27, 12, "bau"); put(30, 26, "caixa"); put(29, 20, "suporte-armas");
      return { portao:[16, 28], chefe:[24, 13], ronda:[[19, 21], [31, 22], [24, 30], [29, 30]], torre:[7, 26], deposito:[20, 14], alojamento:[38, 14], cerca:[4, 10, 34] };
    },
    fortaleza() {
      area(9, 8, 39, 38, "s"); area(17, 12, 31, 24, "t"); rua([C, 49], [C, 17]); rua([C, 30], [14, 30]); rua([C, 30], [34, 30]);
      muro(7, 6, 41, 40, "muro-pedra", .16); muro(15, 10, 33, 26, "muro-pedra", .1);
      casa("templo", 22, 12); casa("torre", 8, 7); casa("torre", 38, 7); casa("torre", 8, 37); casa("torre", 38, 37); casa("armazem", 10, 28); casa("tenda-bandidos", 35, 28);
      for (const [x, y] of [[18, 21], [30, 21], [19, 33], [30, 35]]) put(x, y, "suporte-armas");
      put(20, 14, "estatua"); put(29, 14, "estatua"); put(28, 22, "bau"); put(27, 33, "boneco"); put(28, 33, "alvo"); put(20, 28, "fogueira");
      return { portao:[24, 42], chefe:[24, 18], ronda:[[19, 31], [30, 29], [22, 27], [28, 38]], torre:[20, 36], deposito:[10, 20], alojamento:[35, 20], cerca:[19, 29, 44] };
    },
    "casa-de-jogo"() {
      area(12, 9, 36, 34, "t"); rua([0, 41], [C, 41], [49, 41]); rua([C, 41], [C, 16]); rua([25, 41], [25, 16]);
      muro(10, 7, 38, 36, "muro-branco");
      casa("casa-cha", 20, 12); casa("casa-cha", 26, 12); casa("loja", 13, 19); casa("casa-3", 32, 19); casa("armazem", 13, 28); casa("casa-3", 32, 27); casa("torii", 23, 38);
      for (const y of [18, 22, 26, 30, 34]) { put(22, y, "lanterna-pedra"); put(27, y, "lanterna-pedra"); }
      put(18, 16, "bau"); put(18, 24, "tatame-1"); put(19, 24, "tatame-2"); put(30, 24, "tatame-1"); put(31, 24, "tatame-2"); put(12, 26, "barril"); put(13, 26, "barril"); put(28, 9, "sino");
      for (const [x, y] of [[14, 10], [34, 10], [18, 31], [30, 32], [8, 38], [40, 38]]) put(x, y, zone.trees[0]);
      return { portao:[26, 37], chefe:[24, 17], ronda:[[20, 21], [30, 22], [20, 32]], torre:[33, 9], deposito:[13, 13], alojamento:[29, 30], cerca:[15, 21, 42] };
    }
  };
  const plano = DESENHOS[lugar.padrao]();

  if (tem("torre")) casa("torre", ...plano.torre);
  if (tem("deposito")) casa("armazem", ...plano.deposito);
  if (tem("alojamento")) casa(zone.houses[0], ...plano.alojamento);
  if (tem("cerca")) { const [x0, x1, y] = plano.cerca; for (let x = x0; x <= x1; x++) if (!["p", "b", "w", "B"].includes(at(x, y)) && !livre.has(`${x},${y}`)) put(x, y, "palicada-h"); }

  // Natureza no que sobrou do lado de fora; no pátio de terra não nasce nada.
  for (let y = 0; y < GRID; y++) for (let x = 0; x < GRID; x++) {
    if (!["g", "s"].includes(T[y][x]) || objects[`${x},${y}`] || livre.has(`${x},${y}`)) continue;
    const sorte = random();
    if (sorte < .1) put(x, y, pick(zone.trees)); else if (sorte < .14 && zone.bushes.length) put(x, y, pick(zone.bushes));
    else if (sorte < .17) put(x, y, pick(zone.rocks)); else if (sorte < .2 && zone.flowers.length) put(x, y, pick(zone.flowers));
  }

  // Quem está lá dentro. Com dono, os mesmos lugares ficam com os capangas dele.
  const rank = lugar.rank.toLowerCase(), menor = ORDEM[Math.max(0, ORDEM.indexOf(rank) - 1)];
  const capanga = (x, y, papel) => spots.push({ x, y, tile:`inimigo-${papel}-${menor}`, chefe:false });
  const [px, py] = plano.portao, [cx, cy] = plano.chefe;
  capanga(px - 1, py, "guardiao"); capanga(px + 1, py, "batedor");
  if (tem("cerca")) { capanga(px - 1, py + 2, "combatente"); capanga(px + 1, py + 2, "combatente"); }
  plano.ronda.forEach(([x, y], i) => capanga(x, y, PAPEIS[(i + lugar.chefe.papel) % 4]));
  if (tem("alojamento")) { capanga(cx - 2, cy + 1, "combatente"); capanga(cx + 2, cy + 1, "guardiao"); }
  if (!registro?.fichaId) spots.push({ x:cx, y:cy, tile:`inimigo-${PAPEIS[lugar.chefe.papel]}-${rank}`, chefe:true });
  for (const { x, y } of spots) delete objects[`${x},${y}`];
  for (const { x, y } of spots) if (livre.has(`${x},${y}`)) put(x, y, "piso-madeira-1");
  if (registro?.fichaId) put(cx, cy, "bandeira");

  for (let i = 0; i < GRID; i++) for (const [x, y, lado] of [[i, 49, "sul"], [i, 0, "norte"], [0, i, "oeste"], [49, i, "leste"]])
    if (T[y][x] === "p" && !spawns.some(({ name }) => name.endsWith(lado))) spawns.push({ x, y, name:`Entrada ${lado}` });
  spawns.push({ x:px, y:Math.min(GRID - 1, py + 1), name:"Portão" }, { x:cx, y:cy + 1, name:registro?.fichaId ? "Bandeira do dono" : "Chefe" });
  return { zone:zone.id, terrain:T.map(linha => linha.join("")), objects, buildings, pathRow:zone.pathRow, spawns, guardas:spots };
}
