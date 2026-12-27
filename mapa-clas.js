// Povoado fortificado de clã: uma forma de defesa por região; dentro da região variam lado, detalhes, bioma e prédios.
import { GRID, zoneById, seededRandom } from "./mapa-tiles.js?v=paradas1";
export const AREA_ZONE = { "floresta-do-fogo":"floresta","ilhas-vulcanicas":"vulcanico","ilhas-rubras":"outono","cascatas-do-oeste":"costa","manguezal-do-leste":"pantano","pantanos-das-mares":"pantano","deserto-dos-ventos":"deserto","tundra-dos-ventos-gelados":"neve","ilha-das-cerejeiras":"cerejeira","cordilheira-nevada":"neve","penhascos-dos-trovoes":"costa","picos-do-oeste":"montanha","campos-dos-rios":"floresta","planalto-central":"planalto","ilha-rochosa-do-sul":"costa","savana-dos-sem-cla":"deserto","refugio-do-degelo":"neve","vale-dos-foragidos":"floresta" };
// ordem = posição do clã na região (define espelho e rodízio dos prédios). Mudar aqui desloca o chão dos povoados já gravados.
export const CLAS = {
  "Aburame":{ ordem:0, predios:["floresta-de-treinamento", "barreiras-sensoriais", "armazem-pequeno"] },
  "Sarutobi":{ ordem:1, predios:["campo-de-ninjutsu", "posto-de-sentinelas", "armazem-pequeno"] },
  "Inuzuka":{ ordem:2, predios:["estabulos-ninja", "base-de-rastreamento", "area-de-treinamento-basica"] },
  "Nara":{ ordem:3, predios:["arquivo-da-vila", "floresta-de-treinamento", "armazem-pequeno"] },
  "Senju":{ ordem:4, predios:["floresta-de-treinamento", "centro-de-regeneracao-de-chakra", "armazem-pequeno"] },
  "Uchiha":{ ordem:5, predios:["campo-de-ninjutsu", "arquivo-da-vila", "posto-de-sentinelas"] },
  "Hyuuga":{ ordem:6, predios:["area-de-treinamento-basica", "barreiras-sensoriais", "sala-do-conselho"] },
  "Hoshigaki":{ ordem:0, predios:["centro-de-transporte", "arena-de-combate", "armazem-pequeno"] },
  "Hōzuki":{ ordem:1, predios:["campo-de-ninjutsu", "centro-de-transporte", "armazem-pequeno"] },
  "Yuki":{ ordem:2, predios:["campo-de-ninjutsu", "posto-de-sentinelas", "armazem-pequeno"] },
  "Terumi":{ ordem:3, predios:["campo-de-ninjutsu", "centro-medico-experimental", "armazem-pequeno"] },
  "Kurosuki":{ ordem:4, predios:["oficina-de-ferreiro", "area-de-treinamento-basica", "armazem-pequeno"] },
  "Chikamatsu":{ ordem:0, predios:["oficina-de-ferreiro", "departamento-de-armas-ninja", "armazem-pequeno"] },
  "Ryuudoin":{ ordem:1, predios:["portoes-fortificados", "oficina-de-ferreiro", "armazem-pequeno"] },
  "Sabaku":{ ordem:2, predios:["portoes-fortificados", "campo-de-ninjutsu", "posto-de-sentinelas"] },
  "Shirogane":{ ordem:3, predios:["sala-dos-pergaminhos-proibidos", "oficina-de-ferreiro", "armazem-pequeno"] },
  "Yamanaka":{ ordem:4, predios:["banca-de-informacoes", "area-de-genjutsu", "loja-de-suprimentos"] },
  "Hayabusa":{ ordem:5, predios:["posto-de-sentinelas", "area-de-treinamento-basica", "armazem-pequeno"] },
  "Chinoike":{ ordem:0, predios:["area-de-genjutsu", "arquivo-da-vila", "armazem-pequeno"] },
  "Kidomaru":{ ordem:1, predios:["posto-de-sentinelas", "area-de-treinamento-basica", "armazem-pequeno"] },
  "Clã Ē":{ ordem:2, predios:["arena-de-combate", "area-de-treinamento-basica", "armazem-pequeno"] },
  "Hatake":{ ordem:3, predios:["zona-de-invocacao", "area-de-treinamento-basica", "armazem-pequeno"] },
  "Sakon":{ ordem:4, predios:["area-de-treinamento-basica", "biblioteca-ninja", "armazem-pequeno"] },
  "Yuino":{ ordem:5, predios:["portoes-fortificados", "campo-de-ninjutsu", "armazem-pequeno"] },
  "Otenki":{ ordem:6, predios:["biblioteca-ninja", "posto-de-sentinelas", "armazem-pequeno"] },
  "Guren":{ ordem:0, predios:["portoes-fortificados", "campo-de-ninjutsu", "armazem-pequeno"] },
  "Kamikaze Roxo":{ ordem:1, predios:["centro-medico-experimental", "zona-de-testes-proibidos", "armazem-pequeno"] },
  "Tsuchigumo":{ ordem:2, predios:["sala-de-fuinjutsu", "arquivo-da-vila", "armazem-pequeno"] },
  "Kamizuru":{ ordem:3, predios:["zona-de-invocacao", "loja-de-suprimentos", "armazem-pequeno"] },
  "Akimichi":{ ordem:4, predios:["restaurante-e-casa-de-cha", "area-de-treinamento-basica", "armazem-pequeno"] },
  "Amagiri":{ ordem:5, predios:["barreiras-sensoriais", "floresta-de-treinamento", "armazem-pequeno"] },
  "Shimura":{ ordem:0, predios:["area-de-treinamento-basica", "campo-de-ninjutsu", "armazem-pequeno"] },
  "Hoshi":{ ordem:1, predios:["zona-de-testes-proibidos", "posto-de-sentinelas", "armazem-pequeno"] },
  "Uzumaki":{ ordem:2, predios:["sala-de-fuinjutsu", "pousada", "armazem-pequeno"] },
  "Morino":{ ordem:3, predios:["sala-de-interrogatorio", "banca-de-informacoes", "armazem-pequeno"] },
  "Juugo":{ ordem:4, predios:["floresta-de-treinamento", "casa-de-reabilitacao", "armazem-pequeno"] },
  "Kaguya":{ ordem:5, predios:["arena-de-combate", "portoes-fortificados", "armazem-pequeno"] },
  "Hattori":{ ordem:6, predios:["zona-de-invocacao", "centro-medico-experimental", "armazem-pequeno"] }
};
export const COR = { fogo:"vermelho", agua:"azul", ventos:"amarelo", relampago:"roxo", pedra:"laranja", errante:"preto" };
const HOUSE = { vulcanico:["casa-1","casa-3"], neve:["cabana-neve"], deserto:["casa-3","casa-1"], pantano:["casa-palafita"], montanha:["casa-1","casa-2"], planalto:["casa-1","casa-2"] };

const super_ = (cx, cy, rx, ry, n) => (x, y) => Math.abs((x - cx) / rx) ** n + Math.abs((y - cy) / ry) ** n <= 1;
const box = (x0, y0, x1, y1) => (x, y) => x >= x0 && x <= x1 && y >= y0 && y <= y1;
// Cada forma: areas (muralhas), roads (polilinhas), lider, predios/plots/casas = pontos preferidos (centro), fora = o que cerca a vila.
export const FORMAS = {
  fogo:{ nome:"Castelo com fosso", muro:"palicada", fora:"fosso", areas:[box(5,5,44,43), box(17,7,31,15)],
    roads:[[[24,49],[24,37],[14,37],[14,18],[35,18],[35,37],[24,37]],[[24,18],[24,12]]], lider:[24,10],
    predios:[[9,11],[39,11],[9,24]], plots:[[39,24],[10,31],[39,32],[24,31]], casas:[[19,22],[24,22],[29,22],[19,26],[30,26],[12,41],[18,41],[31,41],[36,41],[41,41]], praca:[24,26], torres:[[5,5],[42,5],[5,41],[42,41],[20,41],[27,41]] },
  agua:{ nome:"Ilha com ponte", muro:"muro-branco", fora:"agua", areas:[super_(24,9,10.6,6.6,3), super_(24,32,21.5,14.5,3.4)],
    roads:[[[24,49],[24,10]],[[7,31],[41,31]]], lider:[24,7],
    predios:[[10,25],[38,25],[10,38]], plots:[[38,38],[17,38],[31,38],[17,24]], casas:[[29,22],[33,22],[29,27],[33,27],[19,29],[15,29],[27,43],[31,43],[17,43],[21,43]], praca:[21,33], torres:[[20,43],[26,43],[20,18],[26,18]] },
  ventos:{ nome:"Anel com cidadela no centro", muro:"muro-pedra", fora:"aberto", areas:[super_(24.5,24.5,22,22,2.5), box(18,18,31,28)],
    roads:[[[0,31],[15,31],[15,15],[34,15],[34,31],[15,31]],[[34,15],[49,15]],[[24,31],[24,24]]], lider:[24,22],
    predios:[[24,9],[40,24],[24,42]], plots:[[9,21],[14,40],[35,40],[38,9]], casas:[[9,13],[13,10],[17,10],[33,10],[40,31],[37,34],[9,35],[20,36],[28,36],[42,19]], praca:[9,27], torres:[[17,17],[30,17],[4,27],[4,33],[43,11],[43,17]] },
  relampago:{ nome:"Encosta em três níveis", muro:"muro-pedra", fora:"mata", areas:[(x,y)=>y>=2&&y<=46&&Math.abs(x-24.5)<=(y<14?11:y<29?17:21.5)],
    corta:[[14],[29]],
    roads:[[[24,49],[24,38],[37,38],[37,22],[15,22],[15,11],[24,11],[24,8]],[[24,38],[8,38]]], lider:[24,6],
    predios:[[25,18],[30,26],[10,34]], plots:[[21,26],[12,43],[33,43],[29,34]], casas:[[31,6],[18,6],[32,11],[34,18],[12,18],[12,26],[18,34],[41,33],[41,38],[41,43]], praca:[21,34], torres:[[12,29],[34,29],[17,14],[19,43],[27,43]] },
  pedra:{ nome:"Fortaleza alongada", muro:"muro-pedra", fora:"rochas", duplo:true, areas:[(x,y)=>x>=3&&x<=46&&Math.abs(y-24.5)<=Math.min(20,9+Math.min(x-3,46-x)*1.1), box(34,18,46,29)],
    roads:[[[0,25],[10,25],[10,16],[30,16],[30,33],[10,33],[10,25]],[[30,24],[40,24]]], lider:[39,22],
    predios:[[14,11],[26,11],[14,39]], plots:[[26,39],[20,22],[20,29],[36,37]], casas:[[34,11],[38,14],[34,15],[13,20],[13,29],[27,20],[27,29],[6,21],[6,30],[34,32]], praca:[25,25], torres:[[4,20],[4,28],[14,5],[32,5],[14,42],[32,42]] },
  errante:{ nome:"Esconderijo na mata", muro:"palicada", fora:"mata", areas:[null],
    roads:[[[8,49],[10,43],[20,41],[23,34],[24,26],[24,13]],[[24,26],[36,23]],[[24,27],[12,24]]], lider:[24,11],
    predios:[[13,15],[36,15],[12,30]], plots:[[37,29],[16,37],[33,37],[15,21]], casas:[[19,22],[29,22],[19,29],[29,29],[40,22],[8,23],[29,17],[19,17],[26,42],[31,42]], praca:[27,26], torres:[[4,24],[42,24],[22,3]] }
};
// Casa de clã errante destruída no Eclipse Esmeralda: a mesma planta do clã, só com destroços.
// limpeza = cenas de limpeza aprovadas: 1 libera a entrada, 2 as casas, 3 a sala fechada (o fundo).
export const LIMPEZAS = ["a entrada", "as casas", "a sala fechada"];
export function clanRuins(clan, sizes, limpeza = 0) {
  const vila = clanVillage(clan, sizes), zone = zoneById(vila.zone), random = seededRandom("ruina:" + clan.cla);
  const parte = y => y >= 32 ? 0 : y >= 17 ? 1 : 2;   // de baixo (entrada) para cima (sala fechada)
  const entulho = [...zone.rocks, ...zone.rocks, "tronco-caido", "toco", "caixa", "barril", "ossos"];
  const terrain = vila.terrain.map(row => [...row]), objects = {};
  const muro = /^(muro|palicada|portao)/;
  Object.entries(vila.objects).forEach(([key, name]) => {
    const [, y] = key.split(",").map(Number);
    if (name === "placa" || name === "fogueira") return;
    if (!muro.test(name)) { objects[key] = name; return; }
    const queda = random(), resto = entulho[Math.floor(random() * entulho.length)];
    if (queda < .45) objects[key] = name;                                  // trecho de muro ainda de pé
    else if (queda < .8 && parte(y) >= limpeza) objects[key] = resto;
  });
  const derrubar = (x, y, w, h, chance = .7) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) {
    const cai = random(), resto = entulho[Math.floor(random() * entulho.length)];
    if (terrain[j]?.[i] === undefined || parte(j) < limpeza) continue;
    if (cai < chance) objects[`${i},${j}`] = resto;
  } };
  vila.buildings.forEach(({ name, x, y }) => derrubar(x, y, sizes.t[name].w, sizes.t[name].h));
  vila.pieces.forEach(({ type, x, y }) => { const s = sizes[type.slice(2)]; derrubar(x, y, s.cols, s.rows); });
  vila.plots.forEach(({ x, y, w, h }) => derrubar(x, y, w, h, .35));
  // Pedaços soltos pelas ruas, poucos para não fechar a passagem.
  terrain.forEach((row, y) => row.forEach((tile, x) => {
    const solto = random();
    if (tile === "p" && solto < .06 && parte(y) >= limpeza) objects[`${x},${y}`] ||= zone.rocks[0];
  }));
  const nomes = { "Praça":"Praça em ruínas", "Casa do líder":"Sala fechada" };
  return { ...vila, terrain:terrain.map(row => row.join("")), objects, buildings:[], pieces:[], plots:[],
    spawns:vila.spawns.filter(spawn => !spawn.name.startsWith("Terreno livre")).map(spawn => ({ ...spawn, name:nomes[spawn.name] || spawn.name })) };
}
export function clanVillage(clan, sizes) {
  const { ordem, predios } = CLAS[clan.cla];
  const zone = zoneById(AREA_ZONE[clan.area] || "floresta"), F = FORMAS[clan.categoria];
  const random = seededRandom("vila-cla:" + clan.cla), pick = l => l[Math.floor(random() * l.length)];
  const irmaos = ordem, mirror = irmaos % 2 === 1, giro = irmaos % 3;
  const X = x => mirror ? 48 - x : x;   // espelha para os clãs vizinhos não ficarem iguais
  const T = Array.from({ length:GRID }, () => Array(GRID).fill("g")), objects = {}, buildings = [], v = [], faltou = [];
  const ok = (x, y) => x >= 0 && y >= 0 && x < GRID && y < GRID, set = (x, y, c) => { if (ok(x, y)) T[y][x] = c; };
  const put = (x, y, n) => { if (ok(x, y)) objects[`${x},${y}`] = n; };
  const fase = irmaos * 1.7 + random();
  const blob = (x, y) => { const a = Math.atan2(y - 25, x - 24), r = Math.hypot(x - 24, y - 25); return r <= 19.5 + 1.6 * Math.sin(3 * a + fase) + 1.3 * Math.sin(5 * a + fase * 2); };
  const areas = F.areas.map(f => f || blob).map(f => (x, y) => f(X(x), y));
  const main = (x, y) => clan.categoria === "agua" ? areas.some(f => f(x, y)) : areas[0](x, y);
  const muro = ["neve", "deserto"].includes(zone.id) && F.muro === "muro-pedra" ? "muro-branco" : F.muro;
  const wall = new Set(), key = (x, y) => `${x},${y}`;
  areas.forEach(f => { for (let y = 0; y < GRID; y++) for (let x = 0; x < GRID; x++) if (f(x, y)) {
    let edge = false; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) if (!f(x + i, y + j)) edge = true;
    if (edge) wall.add(key(x, y)); } });
  (F.corta || []).forEach(([cy]) => { for (let x = 0; x < GRID; x++) if (main(x, cy)) wall.add(key(x, cy)); });
  // fora da muralha
  const near = (x, y, d) => { for (let j = -d; j <= d; j++) for (let i = -d; i <= d; i++) if (main(x + i, y + j)) return true; return false; };
  const natural = [...zone.trees, ...zone.rocks];
  for (let y = 0; y < GRID; y++) for (let x = 0; x < GRID; x++) if (!main(x, y)) {
    const n1 = near(x, y, 1);
    if (F.fora === "agua") { if (!n1) set(x, y, "w"); }
    else if (F.fora === "fosso" && !n1 && near(x, y, 3)) set(x, y, "w");
    else if (n1) continue;
    else if (F.fora === "aberto") { if (random() < .14) put(x, y, pick(natural)); }
    else if (F.fora === "rochas") { if (random() < .45) put(x, y, pick(random() < .7 ? zone.rocks : zone.trees)); else set(x, y, "s"); }
    else if (zone.canopy) set(x, y, "m"); else if (random() < .6) put(x, y, pick(natural)); else set(x, y, "s");
  }
  // ruas (sempre em ângulo reto ou degraus) e portões
  const road = new Set();
  const step = (x, y) => { if (!ok(x, y)) return; road.add(key(x, y)); set(x, y, T[y][x] === "w" ? "b" : "p"); delete objects[key(x, y)]; };
  F.roads.forEach(line => { for (let n = 1; n < line.length; n++) { let [x, y] = [X(line[n - 1][0]), line[n - 1][1]]; const tx = X(line[n][0]), ty = line[n][1]; step(x, y);
    while (x !== tx || y !== ty) { if (Math.abs(tx - x) > Math.abs(ty - y)) x += Math.sign(tx - x); else y += Math.sign(ty - y); step(x, y); } } });
  wall.forEach(k => { const [x, y] = k.split(",").map(Number); if (road.has(k)) { wall.delete(k); put(x, y, "portao-madeira"); return; }
  });
  wall.forEach(k => { const [x, y] = k.split(",").map(Number), W = (i, j) => wall.has(key(x + i, y + j)) || road.has(key(x + i, y + j));
    const h = W(-1, 0) || W(1, 0), vv = W(0, -1) || W(0, 1); put(x, y, `${muro}-${h && vv ? "canto" : vv ? "v" : "h"}`); });
  // encaixe: procura o lugar livre mais perto do ponto preferido
  const used = new Set();
  const fits = (x, y, w, h, m) => { for (let j = y - m; j < y + h + m; j++) for (let i = x - m; i < x + w + m; i++) {
    const inner = i >= x && i < x + w && j >= y && j < y + h;
    if (!main(i, j) || used.has(key(i, j)) || (j === y + h && wall.has(key(i, j))) || (inner && (wall.has(key(i, j)) || road.has(key(i, j))))) return false; } return true; };
  const take = (x, y, w, h) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) { used.add(key(i, j)); set(i, j, "t"); } };
  const seek = (cx, cy, w, h, max = 26, m = 1) => { const c = []; for (let y = 1; y < GRID - h; y++) for (let x = 1; x < GRID - w; x++) { const d = Math.hypot(x + (w - 1) / 2 - cx, y + (h - 1) / 2 - cy); if (d <= max) c.push([d, x, y]); }
    c.sort((a, b) => a[0] - b[0]); const f = c.find(([, x, y]) => fits(x, y, w, h, m)); return f && [f[1], f[2]]; };
  const door = (x, y) => { // caminho da porta até a rua, desviando de muro e construção
    const q = [[x, y]], from = new Map([[key(x, y), null]]);
    for (let n = 0; n < q.length; n++) { const [a, b] = q[n];
      if (road.has(key(a, b))) { for (let k = from.get(key(a, b)); k; k = from.get(key(...k))) { set(k[0], k[1], "p"); delete objects[key(...k)]; } return true; }
      for (const [i, j] of [[0, 1], [-1, 0], [1, 0], [0, -1]]) { const k = key(a + i, b + j); if (from.has(k) || !main(a + i, b + j) || wall.has(k) || used.has(k)) continue; from.set(k, [a, b]); q.push([a + i, b + j]); } }
    return false; };
  const doors = [];
  const L = sizes["residencia-do-lider"], lp = seek(X(F.lider[0]), F.lider[1], L.cols, L.rows, 8, 0);
  if (lp) { take(...lp, L.cols, L.rows); v.push({ x:lp[0], y:lp[1], type:"residencia-do-lider" }); doors.push([lp[0] + 2, lp[1] + L.rows]); [[-1, 2], [L.cols, 2]].forEach(([i, j]) => { const k = key(lp[0] + i, lp[1] + j); if (!road.has(k) && !wall.has(k)) put(lp[0] + i, lp[1] + j, "bandeira"); }); } else faltou.push("lider");
  const torres = []; F.torres.forEach(([tx, ty]) => { const x = mirror ? 48 - tx - 2 : tx; let livre = true; for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) if (road.has(key(x + i, ty + j)) || used.has(key(x + i, ty + j)) || !ok(x + i, ty + j) || ["w", "b"].includes(T[ty + j][x + i])) livre = false;
    if (!livre) return; torres.push([x, ty]); for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { used.add(key(x + i, ty + j)); delete objects[key(x + i, ty + j)]; if (T[ty + j][x + i] === "m") set(x + i, ty + j, "g"); } buildings.push({ name:"torre", x, y:ty }); });
  const order = l => l.map((_, i) => l[(i + giro) % l.length]);
  predios.forEach((id, n) => { const s = sizes[id], p = order(F.predios)[n], at = seek(X(p[0]), p[1], s.cols, s.rows); if (!at) { faltou.push(id); return; } take(...at, s.cols, s.rows); v.push({ x:at[0], y:at[1], type:id }); doors.push([at[0] + (s.cols >> 1), at[1] + s.rows]); });
  const plots = []; F.plots.forEach(p => { let at, d; for (d of [[9,6],[8,5],[7,5],[6,4]]) if (at = seek(X(p[0]), p[1], ...d)) break; if (!at) { faltou.push("terreno"); return; } take(...at, ...d); plots.push({ x:at[0], y:at[1], w:d[0], h:d[1] }); put(at[0], at[1], "placa"); doors.push([at[0] + (d[0] >> 1), at[1] + d[1]]); });
  const pc = seek(X(F.praca[0]), F.praca[1], 5, 3); if (pc) { take(...pc, 5, 3); put(pc[0] + 1, pc[1] + 1, "poco"); put(pc[0] + 3, pc[1] + 1, "fogueira"); }
  const kinds = HOUSE[zone.id] || zone.houses.filter(h => sizes.t[h]?.w === 3);
  let casas = 0; F.casas.forEach(([cx, cy], n) => { const at = seek(X(cx), cy, 3, 3); if (!at) return; casas++; take(...at, 3, 3); buildings.push({ name:kinds[(n + irmaos) % kinds.length], x:at[0], y:at[1] }); doors.push([at[0] + 1, at[1] + 3]); });
  const presos = doors.filter(([x, y]) => !door(x, y)).length;
  // detalhes de guerra junto aos portões e verde ralo nos espaços que sobraram
  const guerra = ["suporte-armas", "boneco", "caixa", "barril", "alvo"]; let g = 0;
  for (let y = 1; y < 49; y++) for (let x = 1; x < 49; x++) { if (!main(x, y) || T[y][x] !== "g" || objects[key(x, y)] || used.has(key(x, y))) continue;
    const juntoMuro = wall.has(key(x - 1, y)) || wall.has(key(x + 1, y)) || wall.has(key(x, y - 1)), r = random();
    if (juntoMuro && r < .07) put(x, y, guerra[g++ % 5]); else if (r < .05) put(x, y, pick(zone.trees)); else if (r < .09 && zone.bushes.length) put(x, y, pick(zone.bushes)); else if (r < .12 && zone.flowers.length) put(x, y, pick(zone.flowers)); }
  // pontos para andar: entradas (rua na borda do mapa), praça, casa do líder e terrenos livres
  const LADO = (x, y) => y === 49 ? "sul" : y === 0 ? "norte" : x === 0 ? "oeste" : "leste";
  const spawns = [...road].map(k => k.split(",").map(Number)).filter(([x, y]) => x === 0 || y === 0 || x === 49 || y === 49).map(([x, y]) => ({ x, y, name:`Entrada ${LADO(x, y)}` }));
  if (pc) spawns.push({ x:pc[0] + 2, y:pc[1] + 1, name:"Praça" });
  if (lp) spawns.push({ x:lp[0] + 2, y:lp[1] + L.rows, name:"Casa do líder" });
  plots.forEach((p, n) => spawns.push({ x:p.x + (p.w >> 1), y:p.y + (p.h >> 1), name:`Terreno livre ${n + 1}` }));
  return { zone:zone.id, terrain:T.map(r => r.join("")), objects, buildings, pathRow:zone.pathRow, spawns, mine:null,
    pieces:v.map(p => ({ ...p, type:`v:${p.type}` })), plots, cor:COR[clan.categoria], forma:F.nome, casas, torres:torres.length, presos, faltou };
}
