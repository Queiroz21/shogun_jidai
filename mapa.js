import { auth, db, requireAuth } from "./oauth.js";
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { addDoc, collection, deleteDoc, doc, getDoc, getDocs, limit, query, serverTimestamp, setDoc, updateDoc, where, writeBatch } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { allowedInZone, buildingAt, drawTile, generateRegionMap, loadTileset, renderRegionMap, zoneById, zoneFor } from "./mapa-tiles.js?v=tiles1";

requireAuth();
const viewport = document.getElementById("map-viewport");
const stage = document.getElementById("map-stage");
const markers = document.getElementById("map-markers");
const dialog = document.getElementById("creation-dialog");
let currentUser;
let currentFicha;
let isAdmin = false;
let zoom = 1;
let placing = false;
let chosenPosition = null;
let locations = [];
let myPending = [];
let secretLocations = [];
let activeBijuuState = null;
let worldRoutes = [];
let routeMode = false;
let routeDraft = [];
let routeDraftName = "";
let routeDraftType = "commercial";
let locationListScope = "global";
let routeListScope = "global";
let currentRegion = null;
let regionPieces = new Map();
let selectedPiece = "pan";
// Mapa local em tiles: modelo do terreno, atlas carregado e legendas (só dono, grupo e liberados veem).
let regionModel = null;
let regionTileset = null;
let regionLabels = null;
let regionLabelsDirty = false;
let regionCanEdit = false;
let tileCategory = null;
let paintingRegion = false;

// Uma única configuração controla a escala física do mundo. Os marcadores usam
// porcentagens, então continuam no lugar mesmo quando o mapa for ampliado.
const WORLD_MAP = { width: 3200, height: 2133, widthKm: 6000, heightKm: 4000, minZoom: .45, maxZoom: 3.2 };
const BIJUU_ACTIVATION_RADIUS_KM = 70;
const BIJUU_CATALOG = [
  { id:"shukaku", name:"Shukaku", tails:1, aliases:["ichibi"] },
  { id:"matatabi", name:"Matatabi", tails:2, aliases:["nibi"] },
  { id:"isobu", name:"Isobu", tails:3, aliases:["sanbi"] },
  { id:"son-goku", name:"Son Gokū", tails:4, aliases:["yonbi", "son goku"] },
  { id:"kokuo", name:"Kokuō", tails:5, aliases:["gobi", "kokuo"] },
  { id:"saiken", name:"Saiken", tails:6, aliases:["rokubi"] },
  { id:"chomei", name:"Chōmei", tails:7, aliases:["nanabi", "chomei"] },
  { id:"gyuki", name:"Gyūki", tails:8, aliases:["hachibi", "gyuki"] },
  { id:"kurama", name:"Kurama", tails:9, aliases:["kyuubi", "kyubi"] }
];
const PATH_ATLAS = {
  width:1108, height:641, tile:44, contentSize:42, contentInset:1,
  x:[205,260,315,371,426,482,537,593,648,704,759,815,870,926,981,1037],
  y:[7,70,133,197,260,323,386,449,512,576],
  materials:["Estrada de terra","Estrada de pedra","Trilho de grama","Caminho de areia","Caminho de lama","Caminho de neve","Passarela de madeira","Pavimento de tijolos","Rocha escura","Pavimento dourado"]
};

const BASE_LOCATIONS = [
  { id:"base-coroa", name:"Coroa Boreal", type:"territorio", description:"Cordilheira gelada do extremo norte.", x:47, y:18 },
  { id:"base-bosque", name:"Bosque Ancestral", type:"territorio", description:"Floresta antiga atravessada por rios ocultos.", x:34, y:44 },
  { id:"base-deserto", name:"Ermos Dourados", type:"territorio", description:"Deserto de cânions e fortalezas esquecidas.", x:68, y:42 },
  { id:"base-planalto", name:"Planalto Central", type:"ponto", description:"Formação elevada no coração do continente.", x:50, y:57 },
  { id:"base-vulcoes", name:"Arquipélago das Cinzas", type:"territorio", description:"Ilhas vulcânicas cercadas por águas profundas.", x:89, y:35 },
  { id:"base-pantano", name:"Pântanos do Sul", type:"territorio", description:"Terras alagadas cobertas por mata densa.", x:72, y:73 },
  { id:"base-cerejeira", name:"Ilha da Cerejeira", type:"ponto", description:"Ilha sagrada ao sul do continente.", x:38, y:83 },
  { id:"base-abismo", name:"Olho do Abismo", type:"ponto", description:"Redemoinho permanente nas rotas ocidentais.", x:20, y:78 }
];

const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, char => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#039;" })[char]);
const normalizeName = value => String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
const formatCoordinate = value => Number(value || 0).toLocaleString("pt-BR", { minimumFractionDigits:2, maximumFractionDigits:2 });
const formatPoint = point => `X ${formatCoordinate(point?.x)} · Y ${formatCoordinate(point?.y)}`;
const pointDistanceKm = (first, second) => Math.round(Math.hypot(
  ((Number(first?.x) - Number(second?.x)) / 100) * WORLD_MAP.widthKm,
  ((Number(first?.y) - Number(second?.y)) / 100) * WORLD_MAP.heightKm
));

function bijuuDistancesFrom(point) {
  if (!isAdmin || !point) return [];
  return secretLocations
    .filter(item => item.type === "bijuu")
    .map(item => ({
      id:item.id,
      name:item.bijuuName || item.name || "Bijuu",
      distance:pointDistanceKm(point, item),
      active:activeBijuuState?.sourceId === item.id
    }))
    .sort((first, second) => first.distance - second.distance);
}

function bijuuDistanceDetails(point) {
  const distances = bijuuDistancesFrom(point);
  if (!distances.length) return "";
  return `<details class="route-bijuu-distances"><summary>Distâncias até pontos Bijuu (${distances.length})</summary>${distances.map(item => `<span class="${item.active ? "active" : ""}">${item.active ? "⚡ " : ""}${escapeHtml(item.name)}: ≈ ${item.distance.toLocaleString("pt-BR")} km${item.distance <= BIJUU_ACTIVATION_RADIUS_KM ? " · DENTRO DO RAIO" : ""}</span>`).join("")}</details>`;
}

function pointMatchesBijuu(point, bijuu) {
  if (point.bijuuId === bijuu.id) return true;
  const pointName = normalizeName(point.bijuuName || point.name);
  return [bijuu.name, ...bijuu.aliases].map(normalizeName).some(name => pointName.includes(name));
}

const ICON_PATHS = {
  vila:'<path d="M3 18h18M5 18v-7h14v7M3 11l9-7 9 7M9 18v-4h6v4"/>',
  dojo:'<path d="M4 20V9m16 11V9M2 9h20M5 6h14M8 3h8M7 12h10M12 12v8"/>',
  territorio:'<path d="M6 21V4m1 1h11l-3 4 3 4H7M3 21h7"/>',
  ponto:'<circle cx="12" cy="12" r="8"/><path d="m15 9-2 4-4 2 2-4 4-2Z"/>',
  evento:'<path d="M12 3 9 9l-4 2 4 3-1 7 4-4 4 4-1-7 4-3-4-2-3-6Z"/>',
  adm:'<path d="M12 3 4 7v5c0 4.8 3.2 8 8 9 4.8-1 8-4.2 8-9V7l-8-4Z"/><path d="M9 12h6M12 9v6"/>',
  bandidos:'<path d="M4 4l10 10M14 14l-2 2 2 2 2-2M20 4 10 14M10 14l2 2-2 2-2-2M5 19l3-3M19 19l-3-3"/>',
  covil:'<path d="M3 20h18M5 20c0-6 3-11 7-11s7 5 7 11"/><path d="M9.5 20c0-3 1.1-5 2.5-5s2.5 2 2.5 5"/>',
  esconderijo:'<path d="M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6Z"/><circle cx="12" cy="12" r="2.5"/><path d="M4 4l16 16"/>',
  ruinas:'<path d="M4 20h16M6 20V9m4 11V7m4 13v-8m4 8V10M5 9h2m2-2h2"/>',
  santuario:'<path d="M3 6c4 1 14 1 18 0M5 9h14M7 6v14M17 6v14M10 9v3h4V9"/>',
  bijuu:'<path d="M12 3c1.2 3.2 4.8 3.1 6.2 5.7 1.7 3.2-.2 8-6.2 12.3-6-4.3-7.9-9.1-6.2-12.3C7.2 6.1 10.8 6.2 12 3Z"/><circle cx="12" cy="12" r="2.7"/><path d="M12 9.3V5m2.3 5.7 3.6-2.1m-3.6 4.7 3.6 2.1m-5.9-.7V19m-2.3-5.7-3.6 2.1m3.6-4.7L6.1 8.6"/>'
};

const TYPE_LABELS = { vila:"Vila", dojo:"Dojo", territorio:"Território", ponto:"Ponto de interesse", evento:"Evento", bandidos:"Território de bandidos", covil:"Covil", esconderijo:"Esconderijo", ruinas:"Ruínas", santuario:"Santuário", adm:"Local da ADM", bijuu:"Ponto Bijuu" };
const OCCUPANT_LABELS = { pessoas:"👥 Pessoas", inimigos:"⚔ Inimigos", monstros:"👹 Monstros", recursos:"🌿 Recursos" };
const occupantList = item => (Array.isArray(item?.occupants) ? item.occupants : []).filter(key => OCCUPANT_LABELS[key]);
const occupantTags = item => occupantList(item).map(key => `<span class="occupant-tag ${key}">${OCCUPANT_LABELS[key]}</span>`).join("");
const typeLabel = type => TYPE_LABELS[type] || type || "Local";
function iconType(type) { return ICON_PATHS[type] ? type : "ponto"; }
function locationIcon(type) {
  const safeType = iconType(type);
  return `<span class="map-location-icon" data-type="${safeType}"><svg viewBox="0 0 24 24" aria-hidden="true">${ICON_PATHS[safeType]}</svg></span>`;
}
function rpgMiniIcon(type) {
  const safeType = iconType(type);
  return `<span class="rpg-mini-icon" data-type="${safeType}"><svg viewBox="0 0 24 24" aria-hidden="true">${ICON_PATHS[safeType]}</svg></span>`;
}

// Zoom mínimo dinâmico: permite afastar até o mundo inteiro caber na tela (útil no celular).
const fitZoom = () => Math.min(viewport.clientWidth / WORLD_MAP.width, viewport.clientHeight / WORLD_MAP.height);
const coverZoom = () => Math.max(viewport.clientWidth / WORLD_MAP.width, viewport.clientHeight / WORLD_MAP.height);
const minZoom = () => Math.min(WORLD_MAP.minZoom, fitZoom());
const isCompactScreen = () => window.matchMedia("(max-width: 760px)").matches;
const initialZoom = () => isCompactScreen() ? Math.max(minZoom(), Math.min(1, coverZoom() * 1.15)) : 1;

// Fração (0–1) do mapa que está sob um ponto da tela.
function stageFractionAt(clientX, clientY) {
  const rect = stage.getBoundingClientRect();
  return { fx:(clientX - rect.left) / rect.width, fy:(clientY - rect.top) / rect.height };
}
// Rola o mapa para que a fração (fx, fy) fique exatamente sob o ponto da tela.
function keepFractionUnder(fx, fy, clientX, clientY) {
  const rect = stage.getBoundingClientRect();
  viewport.scrollLeft += rect.left + fx * rect.width - clientX;
  viewport.scrollTop += rect.top + fy * rect.height - clientY;
}
function viewportCenter() {
  const rect = viewport.getBoundingClientRect();
  return { x:rect.left + rect.width / 2, y:rect.top + rect.height / 2 };
}

// Aplica o zoom mantendo fixo o ponto "anchor" (dedos, cursor ou centro da tela).
function setZoom(next, anchor = viewportCenter()) {
  const { fx, fy } = stageFractionAt(anchor.x, anchor.y);
  zoom = Math.max(minZoom(), Math.min(WORLD_MAP.maxZoom, next));
  stage.style.width = `${WORLD_MAP.width * zoom}px`;
  stage.style.height = `${WORLD_MAP.height * zoom}px`;
  stage.style.backgroundSize = `${WORLD_MAP.width * zoom}px ${WORLD_MAP.height * zoom}px`;
  document.getElementById("map-routes").style.transform = `scale(${zoom})`;
  document.getElementById("map-routes").style.setProperty("--route-font", `${(.95 / Math.max(zoom, .6)).toFixed(3)}px`);
  document.getElementById("map-routes").style.setProperty("--route-point", `${(.45 / Math.max(zoom, .6)).toFixed(3)}px`);
  document.getElementById("zoom-label").textContent = `${Math.round(zoom * 100)}%`;
  stage.classList.toggle("zoom-far", zoom < .55);
  if (Number.isFinite(fx) && Number.isFinite(fy)) keepFractionUnder(fx, fy, anchor.x, anchor.y);
  scheduleHereUpdate();
}

function centerMap() {
  viewport.scrollTo({ left:(viewport.scrollWidth - viewport.clientWidth) / 2, top:(viewport.scrollHeight - viewport.clientHeight) / 2, behavior:"smooth" });
}

function focusLocation(location, smooth = true) {
  viewport.scrollTo({
    left:(location.x / 100) * WORLD_MAP.width * zoom - viewport.clientWidth / 2,
    top:(location.y / 100) * WORLD_MAP.height * zoom - viewport.clientHeight / 2,
    behavior:smooth ? "smooth" : "auto"
  });
}

// ---------- "Onde estou": local atual do jogador e leitura do terreno ----------
const BIOMES = {
  snow:{ name:"Região gelada", icon:"❄", tip:"Frio intenso e montanhas de gelo." },
  desert:{ name:"Deserto", icon:"☀", tip:"Calor forte, dunas e cânions." },
  volcanic:{ name:"Terras vulcânicas", icon:"🌋", tip:"Rocha quente, cinzas e lava." },
  forest:{ name:"Floresta temperada", icon:"🌲", tip:"Matas, rios e planícies verdes." },
  sea:{ name:"Mar aberto", icon:"🌊", tip:"Águas profundas entre as terras." }
};
// Rotas e pontos de spawn de cada foto de mapa local, tirados da análise das próprias imagens
// (assets/battlemap-*.png, grade 50 × 50), revisadas trecho por trecho com a foto ampliada.
// Todo ponto fica em cima de um caminho que aparece na foto.
// O primeiro ponto da lista é a entrada principal, onde o jogador chega na primeira visita.
const REGION_ROUTES = {
  forest:{
    // Caminhos reais da foto (estradas, trilhas e pontes), em unidades da grade 0–50 (aceita decimais).
    paths:[
      [[13.6,0],[13.8,2.5],[12.5,4.5],[10.5,6],[9,8],[8,10.5],[7.6,13],[7.7,16],[8.7,18.8],[10.3,21.3],[12.3,23.2],[13.3,24.2]],
      [[13.3,24.2],[16,24.6],[19.5,24.4],[21.5,23.8],[23.5,24.6],[25,25.8],[28,26.5],[31,27],[33.5,28.2],[35.4,29.4]],
      [[35.4,29.4],[36.5,30.5],[37.8,32.5],[39,34.4],[40.2,35.3],[42.5,36],[45,37],[47.5,38.3],[50,39.7]],
      [[46.2,0],[46,4],[45.9,7.5],[45.2,10],[43.5,11.5],[41,12.6],[39.2,13.8],[38.2,15.5],[38.4,17.5],[39.8,19.3],[41.8,20.8],[42.7,22.8],[42.5,25],[41,26.5],[38.5,28],[36.6,29.1],[35.4,29.4]],
      [[13.3,24.2],[13.4,27],[12.8,29.5],[11.6,32],[11.2,34.5],[11.5,36.5]],
      [[11.5,36.5],[9.2,38],[7,39.5],[5.2,41.8],[4,44],[2.8,46.5],[1.3,48.5],[0,50]],
      [[11.5,36.5],[13.8,37.8],[16,39.5],[17.6,41.3],[19,43],[21.2,44.8],[22.3,46.8],[23.2,50]],
      [[13.3,24.2],[10,23.9],[6,23.6],[3,24.2],[0,25.2]],
      [[7.6,13],[5,12.6],[2.5,12.3],[0,12.2]],
      [[21.3,23.9],[21.6,22],[21.3,20.3]],
      [[13.8,2.5],[16,3.5],[18.5,3.7],[21.5,4.6],[24,4.8],[25.8,5.5],[27.4,7],[28.4,9.5],[28.8,12.5],[28.6,15],[28,17]]
    ],
    // Entradas (onde o caminho chega na borda da foto) e pontos sobre os caminhos, em quadrantes 0–49.
    spawns:[
      { x:13, y:0, name:"Entrada da trilha norte" },
      { x:46, y:0, name:"Entrada da trilha nordeste" },
      { x:49, y:39, name:"Entrada leste (depois da ponte)" },
      { x:22, y:49, name:"Entrada da trilha sul" },
      { x:0, y:49, name:"Entrada da trilha sudoeste" },
      { x:0, y:24, name:"Entrada da trilha oeste" },
      { x:0, y:12, name:"Entrada oeste da mata" },
      { x:21, y:20, name:"Portão do dojo" },
      { x:13, y:24, name:"Encruzilhada do dojo" },
      { x:37, y:31, name:"Ponte do riacho" },
      { x:11, y:36, name:"Bifurcação sul" },
      { x:28, y:11, name:"Trilha atrás do dojo" }
    ]
  },
  snow:{
    // Caminhos reais da foto (estradas, trilhas e pontes), em unidades da grade 0–50 (aceita decimais).
    paths:[
      [[19.8,0],[19.4,3],[19.2,6],[19.6,9],[20.6,11.5],[22,13.6],[23.6,15.6],[25.3,17.4],[27,19.2],[28.4,21.2],[29.1,23.5],[29.3,25.8]],
      [[28.6,21.8],[30.5,20],[32.5,18.6],[35.5,17.4],[38,16.5],[39.4,15.2],[39.6,13.8]],
      [[0,18.5],[3,19],[6,20],[10.5,21.6],[13,23.4],[15,24.8],[16,25.2]],
      [[16,25.2],[19,25.4],[22,25.6],[25.5,26.2],[29.3,25.8],[32,26.8],[35,26.6],[38,26],[41,25.5],[45,25.7],[50,26.3]],
      [[16,25.2],[15.9,27],[16.7,30],[16.3,33],[15.3,36.5],[14.6,40],[13.9,42.5],[13.5,43.3]],
      [[0,26.6],[2,27.3],[5,29.2],[9,32],[12,35.4],[13.8,38.4],[14.6,40]],
      [[13.5,43.3],[11,43],[8,44],[5,44.6],[2,45.6],[0,46.3]],
      [[13.5,43.3],[15.2,44.3],[17.2,46.6],[19.2,48.3],[21,50]]
    ],
    // Entradas (onde o caminho chega na borda da foto) e pontos sobre os caminhos, em quadrantes 0–49.
    spawns:[
      { x:0, y:18, name:"Entrada oeste" },
      { x:19, y:0, name:"Entrada da trilha norte" },
      { x:49, y:26, name:"Entrada leste" },
      { x:0, y:26, name:"Entrada da trilha do bosque" },
      { x:0, y:46, name:"Entrada sudoeste" },
      { x:20, y:49, name:"Entrada sul" },
      { x:39, y:13, name:"Portão da torre de vigia" },
      { x:16, y:25, name:"Encruzilhada da floresta" },
      { x:29, y:25, name:"Cruzamento central" },
      { x:13, y:43, name:"Bifurcação sul" },
      { x:21, y:12, name:"Desfiladeiro" }
    ]
  },
  desert:{
    // Caminhos reais da foto (estradas, trilhas e pontes), em unidades da grade 0–50 (aceita decimais).
    paths:[
      [[1.5,0],[2,1],[5,3],[8.5,5.5],[10.5,8.5],[12.5,11],[13.3,12.6],[17,14.5],[21.5,16.5],[23.2,17.6],[25.5,18.9],[27.3,20.6]],
      [[27.3,20.6],[30,21],[34,21],[38,20.9],[41,20.8],[44,19],[47,16.5],[50,14.8]],
      [[31.5,21],[33.2,20.2],[34.4,19.2]],
      [[27.3,20.6],[29.5,22.5],[31.5,24],[33,25.5],[33.4,28],[33.1,30.5],[33,32.5]],
      [[33,32.5],[31,32],[28,32.8],[25.5,34.3],[24,36.5],[22,39],[20,41.5],[18,44],[16,46.5],[14.6,50]],
      [[33,32.5],[36,34.5],[38.5,36.5],[41,38.8]],
      [[41,38.8],[43,38.2],[46,37.5],[50,36.3]],
      [[41,38.8],[41.5,41],[41,43.5],[39.5,46],[37.8,48.5],[37.3,50]],
      [[27.3,20.6],[26,18.5],[25.3,15.5],[25.2,12],[25.6,8.5],[26.8,6.2],[28.8,5],[31.5,4.4],[35,4.3],[38.5,4.6],[41.5,5.4],[44,6.8],[45.6,9],[46.4,12],[46.8,15.2],[47,16.5]]
    ],
    // Entradas (onde o caminho chega na borda da foto) e pontos sobre os caminhos, em quadrantes 0–49.
    spawns:[
      { x:1, y:0, name:"Entrada noroeste" },
      { x:49, y:14, name:"Entrada leste" },
      { x:49, y:36, name:"Entrada sudeste" },
      { x:14, y:49, name:"Entrada sudoeste" },
      { x:37, y:49, name:"Entrada sul" },
      { x:17, y:14, name:"Ponte de madeira" },
      { x:34, y:19, name:"Escada do forte" },
      { x:27, y:20, name:"Encruzilhada do cânion" },
      { x:33, y:32, name:"Bifurcação da mesa" },
      { x:41, y:38, name:"Cruzamento sul" },
      { x:35, y:4, name:"Trilha atrás do forte" }
    ]
  }
};
const REGION_SPAWNS = Object.fromEntries(Object.entries(REGION_ROUTES).map(([biome, data]) => [biome, data.spawns]));
const routePathsFor = location => regionModel && location === currentRegion ? (regionModel.routePaths || []) : [];
const isEntrance = spawn => spawn.x <= 2 || spawn.y <= 2 || spawn.x >= 47 || spawn.y >= 47;
const spawnsFor = location => regionModel && location === currentRegion && regionModel.spawns?.length ? regionModel.spawns : (REGION_SPAWNS[regionBiome(location) === "volcanic" ? "desert" : regionBiome(location)] || REGION_SPAWNS.forest);
const spawnKey = location => `shogun-jidai:mapa:spawn:${currentUser?.uid || "anon"}:${location.id}`;
let currentSpawn = null;
function pickSpawn(location) {
  const spawns = spawnsFor(location);
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(spawnKey(location)) || "null"); } catch {}
  const known = saved && spawns.find(spawn => spawn.x === saved.x && spawn.y === saved.y);
  if (known) return known;
  const spawn = spawns.find(isEntrance) || spawns[0];
  try { localStorage.setItem(spawnKey(location), JSON.stringify({ x:spawn.x, y:spawn.y })); } catch {}
  return spawn;
}
function renderSpawns() {
  if (!currentRegion) return;
  const grid = document.getElementById("region-grid");
  grid.querySelectorAll(".region-spawn,.region-here-marker,.region-routes").forEach(item => item.remove());
  const routePoints = path => path.map(([x, y]) => `${x},${y}`).join(" ");
  grid.insertAdjacentHTML("afterbegin", `<svg class="region-routes" viewBox="0 0 50 50" preserveAspectRatio="none" aria-hidden="true">${routePathsFor(currentRegion).map(path => `<polyline points="${routePoints(path)}"/>`).join("")}</svg>`);
  grid.querySelectorAll(".region-tile.is-spawn,.region-tile.is-here").forEach(item => item.classList.remove("is-spawn", "is-here"));
  spawnsFor(currentRegion).forEach(spawn => {
    const tile = grid.querySelector(`[data-x="${spawn.x}"][data-y="${spawn.y}"]`);
    if (!tile) return;
    const here = spawn === currentSpawn;
    tile.classList.add(here ? "is-here" : "is-spawn");
    tile.title = `${spawn.name} · ${here ? "você está aqui" : `${isEntrance(spawn) ? "entrada" : "ponto da rota"} (toque para ir)`}`;
    tile.insertAdjacentHTML("beforeend", here
      ? `<span class="region-here-marker">${rpgMiniIcon(currentRegion.type)}<em class="region-here-badge">Você está aqui</em></span>`
      : `<span class="region-spawn${isEntrance(spawn) ? " entrance" : ""}" aria-hidden="true"></span>`);
  });
  const chip = spawn => `<button type="button" class="spawn-chip${spawn === currentSpawn ? " active" : ""}" data-spawn-x="${spawn.x}" data-spawn-y="${spawn.y}">${spawn === currentSpawn ? "◎ " : isEntrance(spawn) ? "⇥ " : "• "}${escapeHtml(spawn.name)}</button>`;
  const spawns = spawnsFor(currentRegion);
  document.getElementById("region-spawn-list").innerHTML = `<strong>Entradas:</strong>${spawns.filter(isEntrance).map(chip).join("")}<strong>Na rota:</strong>${spawns.filter(spawn => !isEntrance(spawn)).map(chip).join("")}`;
  const zone = regionZone(currentRegion);
  document.getElementById("region-biome").innerHTML = `${zone.icon} ${zone.name} · Você está em: ${escapeHtml(currentSpawn.name)}`;
}
function scrollToSpawn(spawn, smooth = true) {
  const regionViewport = document.getElementById("region-viewport");
  regionViewport.scrollTo({
    left:regionTileSize * (spawn.x + .5) - regionViewport.clientWidth / 2,
    top:regionTileSize * (spawn.y + .5) - regionViewport.clientHeight / 2,
    behavior:smooth ? "smooth" : "auto"
  });
}
function moveToSpawn(spawn) {
  currentSpawn = spawn;
  try { localStorage.setItem(spawnKey(currentRegion), JSON.stringify({ x:spawn.x, y:spawn.y })); } catch {}
  renderSpawns();
  document.getElementById("region-tile-info").innerHTML = `Você foi para <strong>${escapeHtml(spawn.name)}</strong>.`;
  scrollToSpawn(spawn);
}

const TERRAINS = {
  grass:{ name:"Planície", tip:"Campo aberto, fácil de atravessar." },
  forest:{ name:"Floresta", tip:"Mata fechada, boa para se esconder." },
  water:{ name:"Água", tip:"Rio ou lago: atravesse andando com chakra." },
  rock:{ name:"Elevação", tip:"Rochas e morros com visão ampla." },
  sand:{ name:"Areia", tip:"Dunas quentes que cansam quem passa." },
  snow:{ name:"Neve", tip:"Chão gelado onde pegadas ficam marcadas." },
  lava:{ name:"Lava", tip:"Rocha derretida: perigo mortal." }
};
const hereKey = () => `shogun-jidai:mapa:aqui:${currentUser?.uid || "anon"}`;
let hereLocationId = null;
function readHere() { try { hereLocationId = localStorage.getItem(hereKey()); } catch { hereLocationId = null; } }
function saveHere(location) {
  if (!location || String(location.id).startsWith("pending-")) return;
  hereLocationId = location.id;
  try { localStorage.setItem(hereKey(), location.id); } catch {}
  document.querySelectorAll(".map-marker.is-here").forEach(item => item.classList.remove("is-here"));
  markers.querySelector(`.map-marker[data-id="${CSS.escape(location.id)}"]`)?.classList.add("is-here");
  document.getElementById("go-here").hidden = false;
  scheduleHereUpdate();
}
const hereLocation = () => locations.find(item => item.id === hereLocationId);

// Amostra pequena da imagem do mapa para saber se um ponto é mar ou terra.
let mapSample = null;
loadCanvasImage("assets/ninja-world-map.png").then(image => {
  const canvas = document.createElement("canvas");
  canvas.width = 320; canvas.height = 213;
  const context = canvas.getContext("2d", { willReadFrequently:true });
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  mapSample = { width:canvas.width, height:canvas.height, data:context.getImageData(0, 0, canvas.width, canvas.height).data };
  scheduleHereUpdate();
}).catch(() => {});
function isSeaAt(point) {
  if (!mapSample) return false;
  let water = 0, total = 0;
  for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
    const px = Math.round(point.x / 100 * (mapSample.width - 1)) + dx;
    const py = Math.round(point.y / 100 * (mapSample.height - 1)) + dy;
    if (px < 0 || py < 0 || px >= mapSample.width || py >= mapSample.height) continue;
    const index = (py * mapSample.width + px) * 4;
    const [r, g, b] = [mapSample.data[index], mapSample.data[index + 1], mapSample.data[index + 2]];
    total++;
    if (b > r + 18 && b >= g - 6) water++;
  }
  return total > 0 && water / total > .6;
}
function biomeAt(point) { return isSeaAt(point) ? "sea" : regionBiome(point); }

let herePending = false;
function scheduleHereUpdate() {
  if (herePending) return;
  herePending = true;
  requestAnimationFrame(() => { herePending = false; updateHereChip(); });
}
function updateHereChip() {
  const chip = document.getElementById("map-here");
  if (!chip || !stage.offsetWidth) return;
  const center = viewportCenter();
  const { fx, fy } = stageFractionAt(center.x, center.y);
  const point = { x:Math.max(0, Math.min(100, fx * 100)), y:Math.max(0, Math.min(100, fy * 100)) };
  const nearest = locations
    .filter(item => !item.privateSecret)
    .map(item => ({ item, distance:pointDistanceKm(point, item) }))
    .sort((first, second) => first.distance - second.distance)[0];
  const biome = BIOMES[biomeAt(point)];
  const here = hereLocation();
  const viewing = nearest && nearest.distance <= 220
    ? `Vendo: <strong>${escapeHtml(nearest.item.name)}</strong> · ${biome.name}`
    : `Vendo: <strong>${biome.name}</strong> · ${escapeHtml(biome.tip)}`;
  const hereLine = here
    ? `<span class="map-here-you">◎ Você está em <strong>${escapeHtml(here.name)}</strong> · ${BIOMES[regionBiome(here)].name}${pointDistanceKm(point, here) > 60 ? ` · a ≈ ${pointDistanceKm(point, here).toLocaleString("pt-BR")} km daqui` : ""}</span>`
    : `<span class="map-here-you">Toque num local para entrar nele.</span>`;
  chip.innerHTML = `<span class="map-here-biome" title="${escapeHtml(biome.tip)}">${biome.icon}</span><span><span class="map-here-view">${viewing}</span>${hereLine}</span>`;
}

function renderLocations(filter = "") {
  const visible = locations.filter(item => `${item.name} ${item.type} ${item.description}`.toLowerCase().includes(filter.toLowerCase()));
  const listed = visible.filter(item => locationListScope === "mine"
    ? item.creatorId === currentUser?.uid || item.createdBy === currentUser?.uid
    : !item.privateSecret && !String(item.id).startsWith("pending-"));
  const radiusWidth = (BIJUU_ACTIVATION_RADIUS_KM * 2 / WORLD_MAP.widthKm) * WORLD_MAP.width;
  const radiusHeight = (BIJUU_ACTIVATION_RADIUS_KM * 2 / WORLD_MAP.heightKm) * WORLD_MAP.height;
  const activeRadius = isAdmin && activeBijuuState ? `<span class="bijuu-active-radius" style="left:${Number(activeBijuuState.x)}%;top:${Number(activeBijuuState.y)}%;width:${radiusWidth / WORLD_MAP.width * 100}%;height:${radiusHeight / WORLD_MAP.height * 100}%" title="Raio ativo: ${BIJUU_ACTIVATION_RADIUS_KM} km"></span>` : "";
  markers.innerHTML = activeRadius + visible.map(item => `<button class="map-marker${item.id === hereLocationId ? " is-here" : ""}" data-id="${escapeHtml(item.id)}" data-type="${escapeHtml(item.type)}" style="left:${Number(item.x)}%;top:${Number(item.y)}%" title="${escapeHtml(item.name)} · ${formatPoint(item)}">${locationIcon(item.type)}<span>${escapeHtml(item.name)}</span><em class="map-here-badge">Você está aqui</em></button>`).join("");
  document.getElementById("location-list").innerHTML = listed.length ? listed.map(item => `<button class="location-card" data-id="${escapeHtml(item.id)}">${locationIcon(item.type)}<span><strong>${escapeHtml(item.name)}</strong><small>${escapeHtml(typeLabel(item.type))} · ${escapeHtml(item.creatorNick || "Mundo Ninja")}</small>${occupantList(item).length ? `<small>${occupantList(item).map(key => OCCUPANT_LABELS[key]).join(" · ")}</small>` : ""}<small class="location-coordinates">${formatPoint(item)}${isAdmin && activeBijuuState ? `<br>Distância até a Bijuu ativa: ≈ ${pointDistanceKm(item, activeBijuuState).toLocaleString("pt-BR")} km` : ""}</small></span></button>`).join("") : `<p>Nenhum ${locationListScope === "mine" ? "local seu" : "local global"} encontrado.</p>`;
  document.querySelectorAll("[data-id]").forEach(button => button.addEventListener("click", event => {
    if (placing) return;
    if (routeMode) {
      event.stopPropagation();
      const item = locations.find(location => location.id === button.dataset.id);
      if (item) addRoutePoint({ x:Number(item.x), y:Number(item.y) });
      return;
    }
    event.stopPropagation();
    const item = locations.find(location => location.id === button.dataset.id);
    if (item) { closeSheet(); focusLocation(item); saveHere(item); openRegion(item); }
  }));
  document.getElementById("go-here").hidden = !hereLocation();
  scheduleHereUpdate();
}

function legacyRouteCurve(start, end) {
  const bend = Math.max(2, Math.min(8, Math.abs(end.x-start.x) * .12));
  const cx = (start.x + end.x) / 2;
  const cy = (start.y + end.y) / 2 - bend;
  return `M ${start.x} ${start.y} Q ${cx} ${cy} ${end.x} ${end.y}`;
}

function routePath(points) {
  if (!points.length) return "";
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let path = `M ${points[0].x} ${points[0].y}`;
  for (let index=0; index<points.length-1; index++) {
    const p0 = points[Math.max(0,index-1)], p1 = points[index];
    const p2 = points[index+1], p3 = points[Math.min(points.length-1,index+2)];
    const cp1 = { x:p1.x+(p2.x-p0.x)/6, y:p1.y+(p2.y-p0.y)/6 };
    const cp2 = { x:p2.x-(p3.x-p1.x)/6, y:p2.y-(p3.y-p1.y)/6 };
    path += ` C ${cp1.x} ${cp1.y}, ${cp2.x} ${cp2.y}, ${p2.x} ${p2.y}`;
  }
  return path;
}

function routeDistance(points) {
  return Math.round(points.slice(1).reduce((total, point, index) => {
    const previous = points[index];
    const dx = ((point.x-previous.x)/100) * WORLD_MAP.widthKm;
    const dy = ((point.y-previous.y)/100) * WORLD_MAP.heightKm;
    return total + Math.hypot(dx, dy);
  }, 0));
}

function routeLabelPoint(points) {
  const middle = Math.floor((points.length-1)/2);
  const next = Math.min(middle+1, points.length-1);
  return { x:(points[middle].x+points[next].x)/2, y:(points[middle].y+points[next].y)/2 };
}

const routesInCurrentScope = () => worldRoutes.filter(route => routeListScope === "mine" ? route.createdBy === currentUser?.uid : route.type === "commercial");

function renderRoutes() {
  const svg = document.getElementById("map-routes");
  const scopedRoutes = routesInCurrentScope();
  svg.innerHTML = scopedRoutes.map(route => {
    const points = route.points?.length >= 2 ? route.points : [route.start, route.end].filter(Boolean);
    if (points.length < 2) return "";
    const path = route.points?.length >= 2 ? routePath(points) : legacyRouteCurve(route.start, route.end);
    const distance = Number(route.distanceKm || routeDistance(points));
    const label = routeLabelPoint(points);
    return `<path class="world-route ${escapeHtml(route.type || "trail")}" data-route-id="${escapeHtml(route.id)}" d="${path}"></path><text class="route-distance" x="${label.x}" y="${label.y-1}">≈ ${distance.toLocaleString("pt-BR")} km</text>`;
  }).join("");
  const tooltip = document.getElementById("route-tooltip");
  const typeNames = { commercial:"Comercial", trail:"Trilha", sea:"Marítima", danger:"Perigosa" };
  svg.querySelectorAll("[data-route-id]").forEach(path => {
    const showTooltip = event => {
      const route = scopedRoutes.find(item => item.id === path.dataset.routeId);
      if (!route) return;
      const points = route.points?.length >= 2 ? route.points : [route.start,route.end].filter(Boolean);
      const distance = Number(route.distanceKm || routeDistance(points));
      const bijuuDistances = bijuuDistancesFrom(points.at(-1));
      tooltip.innerHTML = `<strong>${escapeHtml(route.name || "Rota")}</strong><span>Tipo: ${typeNames[route.type] || "Trilha"}</span><span>Visibilidade: ${route.type === "commercial" ? "Pública" : "Pessoal"}</span><span>Início: ${formatPoint(points[0])}</span><span>Destino: ${formatPoint(points.at(-1))}</span><span>Distância total: aproximadamente ${distance.toLocaleString("pt-BR")} km</span>${bijuuDistances.map(item => `<span>${item.active ? "⚡ " : ""}${escapeHtml(item.name)}: ≈ ${item.distance.toLocaleString("pt-BR")} km</span>`).join("")}`;
      tooltip.hidden = false;
      const tooltipRect = tooltip.getBoundingClientRect();
      tooltip.style.left = `${Math.max(8,Math.min(event.clientX+14,window.innerWidth-tooltipRect.width-8))}px`;
      tooltip.style.top = `${Math.max(8,Math.min(event.clientY+14,window.innerHeight-tooltipRect.height-8))}px`;
    };
    path.addEventListener("pointerenter", showTooltip);
    path.addEventListener("pointermove", showTooltip);
    path.addEventListener("pointerleave", () => { tooltip.hidden=true; });
  });
  if (routeDraft.length) svg.insertAdjacentHTML("beforeend", `<path class="world-route-draft" d="${routePath(routeDraft)}"/>${routeDraft.map(point => `<circle class="route-draft-point" cx="${point.x}" cy="${point.y}" r=".55" fill="#fff"/>`).join("")}`);
  const routeList = document.getElementById("route-list");
  routeList.innerHTML = scopedRoutes.length ? scopedRoutes.map(route => {
    const points = route.points?.length >= 2 ? route.points : [route.start,route.end].filter(Boolean);
    const canDelete = isAdmin || route.createdBy === currentUser?.uid;
    const visibility = route.type === "commercial" ? "Pública" : "Pessoal";
    return `<article class="route-card"><strong>${escapeHtml(route.name || "Rota")}</strong><small>${typeNames[route.type] || "Trilha"} · ${visibility}</small><small class="route-coordinates">Início: ${formatPoint(points[0])}<br>Destino: ${formatPoint(points.at(-1))}</small><small>Distância total: ≈ ${Number(route.distanceKm || routeDistance(points)).toLocaleString("pt-BR")} km</small>${bijuuDistanceDetails(points.at(-1))}${canDelete ? `<button data-delete-route="${escapeHtml(route.id)}">Apagar rota</button>` : ""}</article>`;
  }).join("") : `<p>Nenhuma ${routeListScope === "mine" ? "rota sua" : "rota global"}.</p>`;
  routeList.querySelectorAll("[data-delete-route]").forEach(button => button.addEventListener("click", async () => {
    if (!confirm("Apagar esta rota permanentemente?")) return;
    button.disabled = true;
    try {
      await deleteDoc(doc(db,"map_routes",button.dataset.deleteRoute));
      worldRoutes = worldRoutes.filter(route => route.id !== button.dataset.deleteRoute);
      renderRoutes();
    } catch (error) { button.disabled=false; alert(`Não foi possível apagar: ${error.message}`); }
  }));
}

async function loadRoutes() {
  if (isAdmin) {
    const snapshot = await getDocs(query(collection(db, "map_routes"), limit(150)));
    worldRoutes = snapshot.docs.map(item => ({ id:item.id, ...item.data() }));
  } else {
    const [commercialSnapshot, personalSnapshot] = await Promise.all([
      getDocs(query(collection(db, "map_routes"), where("type", "==", "commercial"), limit(150))),
      getDocs(query(collection(db, "map_routes"), where("createdBy", "==", currentUser.uid), limit(150)))
    ]);
    const merged = new Map();
    [...commercialSnapshot.docs, ...personalSnapshot.docs].forEach(item => merged.set(item.id, { id:item.id, ...item.data() }));
    worldRoutes = [...merged.values()];
  }
  renderRoutes();
}

function loadCanvasImage(source) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Não foi possível carregar ${source}.`));
    image.src = source;
  });
}

function downloadCanvas(canvas, fileName) {
  canvas.toBlob(blob => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, "image/png");
}

function safeMapFileName(value) {
  return String(value || "mapa").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "").toLowerCase();
}

function traceCanvasRoute(context, points, scaleX, scaleY) {
  if (points.length < 2) return;
  context.beginPath();
  context.moveTo(points[0].x * scaleX, points[0].y * scaleY);
  for (let index = 0; index < points.length - 1; index++) {
    const p0 = points[Math.max(0, index - 1)], p1 = points[index];
    const p2 = points[index + 1], p3 = points[Math.min(points.length - 1, index + 2)];
    context.bezierCurveTo(
      (p1.x + (p2.x - p0.x) / 6) * scaleX, (p1.y + (p2.y - p0.y) / 6) * scaleY,
      (p2.x - (p3.x - p1.x) / 6) * scaleX, (p2.y - (p3.y - p1.y) / 6) * scaleY,
      p2.x * scaleX, p2.y * scaleY
    );
  }
}

async function exportWorldMap() {
  const button = document.getElementById("export-world-map");
  const originalText = button.textContent;
  button.disabled = true;
  button.textContent = "Gerando foto…";
  try {
    const canvas = document.createElement("canvas");
    canvas.width = WORLD_MAP.width; canvas.height = WORLD_MAP.height;
    const context = canvas.getContext("2d");
    const background = await loadCanvasImage("assets/ninja-world-map.png");
    context.drawImage(background, 0, 0, canvas.width, canvas.height);
    const routeColors = { commercial:"#74e59a", sea:"#72d8ff", danger:"#ff6d63", trail:"#ffd16a" };
    routesInCurrentScope().forEach(route => {
      const points = route.points?.length >= 2 ? route.points : [route.start, route.end].filter(Boolean);
      if (points.length < 2) return;
      context.save();
      context.strokeStyle = routeColors[route.type] || routeColors.trail;
      context.lineWidth = route.type === "commercial" ? 9 : 7;
      context.setLineDash(route.type === "commercial" ? [24, 12] : [18, 14]);
      context.shadowColor = "#020611"; context.shadowBlur = 5;
      traceCanvasRoute(context, points, canvas.width / 100, canvas.height / 100);
      context.stroke(); context.restore();
    });
    locations.forEach(item => {
      const x = Number(item.x) / 100 * canvas.width, y = Number(item.y) / 100 * canvas.height;
      context.save(); context.translate(x, y); context.rotate(Math.PI / 4);
      context.fillStyle = item.type === "bijuu" ? "#9b2f62" : item.type === "territorio" ? "#438d49" : item.type === "dojo" ? "#b94242" : item.type === "vila" ? "#c87922" : "#287fb4";
      context.strokeStyle = "#f4fbff"; context.lineWidth = 3;
      context.fillRect(-15, -15, 30, 30); context.strokeRect(-15, -15, 30, 30); context.restore();
      context.font = "bold 22px Arial"; context.textAlign = "center"; context.lineWidth = 6; context.strokeStyle = "rgba(2,6,17,.9)"; context.strokeText(item.name, x, y + 38); context.fillStyle = "#fff"; context.fillText(item.name, x, y + 38);
    });
    downloadCanvas(canvas, `mapa-mundo-ninja-${routeListScope}.png`);
  } catch (error) { alert(`Não foi possível gerar a foto do mapa: ${error.message}`); }
  finally { button.disabled = false; button.textContent = originalText; }
}

async function exportRegionMap() {
  if (!currentRegion) return;
  const button = document.getElementById("export-region-map");
  const originalText = button.textContent;
  button.disabled = true; button.textContent = "Gerando foto…";
  try {
    const cell = 40, size = cell * 50;
    const canvas = document.createElement("canvas"); canvas.width = size; canvas.height = size;
    const context = canvas.getContext("2d");
    context.imageSmoothingEnabled = false;
    const tileCanvas = document.querySelector("#region-grid canvas.region-base");
    if (tileCanvas) context.drawImage(tileCanvas, 0, 0, size, size);
    else {
      const biome = regionBiome(currentRegion);
      const backgroundSource = biome === "snow" ? "assets/battlemap-snow.png" : ["desert", "volcanic"].includes(biome) ? "assets/battlemap-desert.png" : "assets/battlemap-forest.png";
      context.drawImage(await loadCanvasImage(backgroundSource), 0, 0, size, size);
    }
    context.strokeStyle = tileCanvas ? "rgba(0,0,0,.12)" : "rgba(235,245,230,.22)"; context.lineWidth = 1;
    for (let line = 0; line <= 50; line++) {
      context.beginPath(); context.moveTo(line * cell, 0); context.lineTo(line * cell, size); context.stroke();
      context.beginPath(); context.moveTo(0, line * cell); context.lineTo(size, line * cell); context.stroke();
    }
    const pathEntries = [...regionPieces.entries()].filter(([, type]) => type.startsWith("path-"));
    const uniquePaths = [...new Set(pathEntries.map(([, type]) => type))];
    const pathImages = new Map(await Promise.all(uniquePaths.map(async type => [type, await loadCanvasImage(`assets/path-tiles/${type}.png`)])));
    regionPieces.forEach((type, key) => {
      const [x, y] = key.split(":").map(Number), px = x * cell, py = y * cell;
      if (pathImages.has(type)) { context.drawImage(pathImages.get(type), px, py, cell, cell); return; }
      if (type.startsWith("t:") && regionTileset) { drawTile(context, regionTileset, type.slice(2), x, y, cell); return; }
      context.save(); context.textAlign = "center"; context.textBaseline = "middle"; context.font = "bold 32px Georgia";
      if (type === "house") { context.fillStyle = "#783f27"; context.fillRect(px + 5, py + 8, 30, 25); context.fillStyle = "#ffe0a3"; context.fillText("⌂", px + 20, py + 21); }
      else if (type === "tree") { context.fillStyle = "#b7ef93"; context.fillText("♠", px + 20, py + 20); }
      else if (type === "wall") { context.fillStyle = "#8d8171"; context.fillRect(px + 2, py + 14, 36, 12); }
      else if (type === "water") { context.fillStyle = "#8ee7ff"; context.fillText("≋", px + 20, py + 20); }
      else if (type === "hall") { context.fillStyle = "#ffd27b"; context.fillText("♜", px + 20, py + 20); }
      else if (type === "road") { context.fillStyle = "rgba(99,67,37,.85)"; context.fillRect(px, py, cell, cell); }
      context.restore();
    });
    downloadCanvas(canvas, `${safeMapFileName(currentRegion.name)}-mapa-local.png`);
  } catch (error) { alert(`Não foi possível gerar a foto do mapa local: ${error.message}`); }
  finally { button.disabled = false; button.textContent = originalText; }
}

function stopRouteMode() {
  routeMode = false; routeDraft = [];
  document.getElementById("route-help").hidden = true;
  document.getElementById("open-route").textContent = "Traçar rota";
  document.getElementById("undo-route").hidden = true;
  document.getElementById("finish-route").hidden = true;
  renderRoutes();
}

function addRoutePoint(point) {
  const help = document.getElementById("route-help");
  if (routeDraft.length >= 30) return;
  routeDraft.push(point);
  const distance = routeDistance(routeDraft);
  help.textContent = routeDraft.length === 1 ? "Marque os desvios e o destino." : `${routeDraft.length} pontos · aproximadamente ${distance.toLocaleString("pt-BR")} km. Continue marcando ou conclua.`;
  document.getElementById("undo-route").hidden = false;
  document.getElementById("finish-route").hidden = routeDraft.length < 2;
  renderRoutes();
}

async function finishRoute() {
  if (routeDraft.length < 2) return;
  const points = [...routeDraft];
  const distanceKm = routeDistance(points);
  document.getElementById("route-help").textContent = "Salvando rota…";
  try {
    const routeDoc = await addDoc(collection(db, "map_routes"), {
      name:routeDraftName || `Rota de ${currentFicha.nick || "viajante"}`, type:routeDraftType, points,
      start:points[0], end:points.at(-1), distanceKm,
      createdBy:currentUser.uid, createdAt:serverTimestamp()
    });
    worldRoutes.push({ id:routeDoc.id, name:routeDraftName || `Rota de ${currentFicha.nick || "viajante"}`, type:routeDraftType, points, start:points[0], end:points.at(-1), distanceKm, createdBy:currentUser.uid });
    stopRouteMode();
    await tryBijuuEncounter(routeDoc.id, points.at(-1));
  } catch (error) { document.getElementById("route-help").textContent = `Erro: ${error.message}`; }
}

async function tryBijuuEncounter(routeId, end) {
  let encounterDetected = false;
  try {
    const encounterRef = doc(db, "map_bijuu_encounters", routeId);
    await setDoc(encounterRef, {
      routeId, createdBy:currentUser.uid, endX:Number(end.x), endY:Number(end.y),
      status:"discovered", discoveredAt:serverTimestamp()
    });
    encounterDetected = true;
    document.getElementById("bijuu-surprise-title").textContent = "Uma presença colossal respondeu à rota!";
    document.getElementById("bijuu-surprise-message").textContent = `O destino entrou no raio secreto de ${BIJUU_ACTIVATION_RADIUS_KM} km. Revelando a Bijuu…`;
    document.getElementById("bijuu-surprise-dialog").showModal();
    let awardedBijuu = null;
    for (const bijuu of BIJUU_CATALOG) {
      try {
        await updateDoc(encounterRef, {
          bijuuId:bijuu.id, bijuuName:bijuu.name, tails:bijuu.tails, revealedAt:serverTimestamp()
        });
        awardedBijuu = bijuu;
        break;
      } catch (error) {
        if (error.code !== "permission-denied") throw error;
      }
    }
    if (!awardedBijuu) throw new Error("O encontro foi encontrado, mas a Bijuu não pôde ser revelada.");
    await updateDoc(doc(db, "fichas", currentUser.uid), {
      biju:awardedBijuu.name, bijuuEncounterId:routeId
    });
    document.getElementById("bijuu-surprise-title").textContent = `Você encontrou ${awardedBijuu.name}!`;
    document.getElementById("bijuu-surprise-message").textContent = `${awardedBijuu.name}, a Bijuu de ${awardedBijuu.tails} cauda(s), foi vinculada à sua ficha.`;
  } catch (error) {
    if (encounterDetected) {
      document.getElementById("bijuu-surprise-title").textContent = "Encontro Bijuu detectado";
      document.getElementById("bijuu-surprise-message").textContent = `O raio de ${BIJUU_ACTIVATION_RADIUS_KM} km foi alcançado, mas o vínculo com a ficha ficou pendente: ${error.message}`;
      if (!document.getElementById("bijuu-surprise-dialog").open) document.getElementById("bijuu-surprise-dialog").showModal();
    }
    // Se o primeiro registro for negado, o destino está fora do raio ativo.
  }
}

function stringSeed(value) {
  return [...String(value)].reduce((seed, char) => ((seed * 31) + char.charCodeAt(0)) >>> 0, 2166136261);
}

function terrainFor(location, x, y) {
  const seed = stringSeed(location.id || location.name);
  const wave = Math.sin((x + (seed % 17)) * .31) + Math.cos((y + (seed % 23)) * .27) + Math.sin((x + y) * .13);
  const edgeWater = x < 2 || y < 2 || x > 47 || y > 47;
  if (edgeWater && ((x + y + seed) % 4 !== 0)) return "water";
  if (Number(location.y) < 27) return wave > .9 ? "rock" : wave < -.75 ? "water" : "snow";
  if (Number(location.x) > 58 && Number(location.y) < 60) return wave > .8 ? "rock" : wave < -.9 ? "water" : "sand";
  if (Number(location.x) > 82) return wave > .75 ? "lava" : wave < -.8 ? "water" : "rock";
  if (wave > 1.15) return "rock";
  if (wave < -.95) return "water";
  if (wave > .35 || ((x * 7 + y * 11 + seed) % 19 < 5)) return "forest";
  return "grass";
}

function regionBiome(location) {
  if (Number(location.y) < 27) return "snow";
  if (Number(location.x) > 82) return "volcanic";
  if (Number(location.x) > 58 && Number(location.y) < 60) return "desert";
  return "forest";
}

function renderRegionPiece(tile, type) {
  tile.querySelector(".region-piece")?.remove();
  if (!type) return;
  const piece = document.createElement("span");
  const pathMatch = /^path-(\d+)-(\d+)$/.exec(type);
  const atlasPos = type.startsWith("t:") && regionTileset?.manifest.pos[type.slice(2)];
  if (atlasPos) {
    piece.className = "region-piece tile-sprite";
    piece.style.setProperty("--c", atlasPos[0]);
    piece.style.setProperty("--r", atlasPos[1]);
  } else if (pathMatch) {
    const row = Number(pathMatch[1]), column = Number(pathMatch[2]);
    piece.className = "region-piece path-sprite";
    piece.style.backgroundImage = `url("assets/path-tiles/path-${row}-${column}.png")`;
  } else {
    piece.className = `region-piece ${type}`;
  }
  tile.appendChild(piece);
}

// ---------- Mapa local em tiles ----------
function regionZone(location) {
  if (regionModel && location === currentRegion) return zoneById(regionModel.zone);
  return zoneFor(location) || zoneById("floresta");
}
// Os 3 locais-base com foto usam os caminhos e spawns já aprovados; o resto é gerado pela região (X-Y).
const BASE_TILE_MAPS = { "base-coroa":{ zone:"neve", routes:"snow" }, "base-deserto":{ zone:"deserto", routes:"desert" } };
let forestPreset = null;
async function buildRegionModel(location, tileset) {
  if (location.id === "base-bosque") {
    forestPreset ||= await fetch("assets/map-tiles/forest-preset.json?v=1").then(response => response.json());
    return { ...forestPreset, zone:"floresta", spawns:REGION_ROUTES.forest.spawns, routePaths:REGION_ROUTES.forest.paths };
  }
  const base = BASE_TILE_MAPS[location.id];
  if (base) {
    const data = REGION_ROUTES[base.routes];
    return { ...generateRegionMap(location, tileset.manifest, { zone:zoneById(base.zone), paths:data.paths, spawns:data.spawns }), routePaths:data.paths };
  }
  return generateRegionMap(location, tileset.manifest);
}
const buildingNames = () => Object.keys(regionTileset?.manifest.buildings || {});
// Peça `t:casa-1-2-0` → construção casa-1, linha 2, coluna 0
function buildingPieceInfo(type) {
  if (!type?.startsWith("t:")) return null;
  const match = /^t:(.+)-(\d+)-(\d+)$/.exec(type);
  if (!match || !regionTileset?.manifest.buildings[match[1]]) return null;
  return { name:match[1], row:Number(match[2]), col:Number(match[3]), ...regionTileset.manifest.buildings[match[1]] };
}
function pieceLabel(type) {
  if (!type) return "";
  const building = buildingPieceInfo(type);
  if (building) return building.nome;
  if (type.startsWith("t:")) return regionTileset?.manifest.tiles[type.slice(2)]?.n || "peça";
  return { house:"casa", tree:"árvore", wall:"muro", water:"água construída", hall:"prédio principal", road:"caminho" }[type] || (type.startsWith("path-") ? "caminho" : "");
}
// Área que a legenda cobre: a construção inteira (do mapa ou colocada no editor) ou só o quadrado.
function labelAreaAt(x, y) {
  const building = buildingPieceInfo(regionPieces.get(`${x}:${y}`));
  if (building) return { x:x - building.col, y:y - building.row, w:building.w, h:building.h };
  const base = regionModel && regionTileset && !regionPieces.has(`${x}:${y}`) ? buildingAt(regionModel, regionTileset.manifest, x, y) : null;
  if (base) { const info = regionTileset.manifest.buildings[base.name]; return { x:base.x, y:base.y, w:info.w, h:info.h }; }
  return { x, y, w:1, h:1 };
}

// ---------- Legendas dos lugares ----------
// Só o dono do lugar, o clã dele (se ele ligar) e as pessoas que ele liberar conseguem ler (regra no Firestore).
async function loadRegionLabels(location) {
  regionLabels = null; regionLabelsDirty = false;
  try {
    const snapshot = await getDoc(doc(db, "map_place_labels", location.id));
    if (snapshot.exists()) regionLabels = snapshot.data();
  } catch (error) { /* sem permissão: a pessoa não vê as legendas */ }
  hideLabelTip();
}
const labelList = () => regionLabels?.labels || [];
function labelAt(x, y) { return labelList().find(label => x >= label.x && y >= label.y && x < label.x + (label.w || 1) && y < label.y + (label.h || 1)) || null; }
function ensureLabelDraft() {
  regionLabels ||= { labels:[], shareClan:false, sharedWith:[], sharedNicks:[] };
  regionLabels.labels ||= []; regionLabels.sharedWith ||= []; regionLabels.sharedNicks ||= [];
  return regionLabels;
}
function showLabelTip(x, y) {
  const tip = document.getElementById("region-label-tip");
  const label = labelAt(x, y);
  if (!tip) return;
  if (!label) { tip.hidden = true; return; }
  tip.style.setProperty("--lx", label.x); tip.style.setProperty("--ly", label.y);
  tip.style.setProperty("--lw", label.w || 1); tip.style.setProperty("--lh", label.h || 1);
  tip.dataset.name = label.name;
  tip.hidden = false;
}
function hideLabelTip() { const tip = document.getElementById("region-label-tip"); if (tip) tip.hidden = true; }
// Texto da área como o jogador vê (quadrantes começam em 1): "25,26" ou "25,26 até 27,28"
const labelRangeText = label => (label.w || 1) === 1 && (label.h || 1) === 1
  ? `${label.x + 1},${label.y + 1}`
  : `${label.x + 1},${label.y + 1} até ${label.x + (label.w || 1)},${label.y + (label.h || 1)}`;
function addLabelArea(area) {
  const input = document.getElementById("label-name");
  const name = input.value.trim().slice(0, 40);
  const message = document.getElementById("label-message");
  if (!name) { message.textContent = "Escreva o nome do lugar antes de marcar no mapa."; input.focus(); return false; }
  const draft = ensureLabelDraft();
  if (draft.labels.length >= 60) { message.textContent = "Limite de 60 legendas por mapa."; return false; }
  draft.labels = draft.labels.filter(label => !(label.x === area.x && label.y === area.y && (label.w || 1) === area.w && (label.h || 1) === area.h));
  const label = { ...area, name };
  draft.labels.push(label);
  regionLabelsDirty = true;
  input.value = "";
  message.textContent = `“${name}” marcado em ${labelRangeText(label)}. Clique em Salvar vila para gravar.`;
  renderLabelPanel();
  showLabelTip(area.x, area.y);
  return true;
}
function addLabelAt(x, y) { return addLabelArea(labelAreaAt(x, y)); }
// Área entre dois cantos (em qualquer ordem). Um quadrado só numa construção pega a construção inteira.
function labelAreaBetween(a, b) {
  if (a.x === b.x && a.y === b.y) return labelAreaAt(a.x, a.y);
  const x = Math.max(0, Math.min(a.x, b.x)), y = Math.max(0, Math.min(a.y, b.y));
  return { x, y, w:Math.min(49, Math.max(a.x, b.x)) - x + 1, h:Math.min(49, Math.max(a.y, b.y)) - y + 1 };
}
// Seleção arrastando no mapa (mouse ou dedo)
let labelDrag = null;
function showLabelSelection(area) {
  const box = document.getElementById("region-label-select");
  if (!box) return;
  if (!area) { box.hidden = true; return; }
  box.style.setProperty("--lx", area.x); box.style.setProperty("--ly", area.y);
  box.style.setProperty("--lw", area.w); box.style.setProperty("--lh", area.h);
  box.dataset.name = labelRangeText(area);
  box.hidden = false;
}
function renderLabelPanel() {
  const panel = document.getElementById("label-panel");
  if (!panel) return;
  const draft = regionLabels || { labels:[], shareClan:false, sharedNicks:[] };
  document.getElementById("label-list").innerHTML = draft.labels.length
    ? draft.labels.map((label, index) => `<span class="label-chip">${escapeHtml(label.name)} <small>(${labelRangeText(label)})</small><button type="button" data-remove-label="${index}" aria-label="Tirar legenda">×</button></span>`).join("")
    : `<small>Nenhuma legenda ainda.</small>`;
  document.getElementById("label-clan").checked = !!draft.shareClan;
  document.getElementById("label-clan-name").textContent = currentFicha?.cla ? ` (${currentFicha.cla})` : "";
  document.getElementById("label-shared").innerHTML = (draft.sharedNicks || []).map((nick, index) => `<span class="label-chip">${escapeHtml(nick)}<button type="button" data-remove-share="${index}" aria-label="Tirar acesso">×</button></span>`).join("");
}

// ---------- Paleta de tiles do editor (filtrada pela região do mapa-mundi) ----------
const buildingPreviews = new Map();
function buildingPreview(name) {
  if (buildingPreviews.has(name)) return buildingPreviews.get(name);
  const info = regionTileset.manifest.buildings[name];
  const canvas = document.createElement("canvas");
  canvas.width = info.w * 34; canvas.height = info.h * 34;
  const context = canvas.getContext("2d");
  for (let r = 0; r < info.h; r++) for (let c = 0; c < info.w; c++) drawTile(context, regionTileset, `${name}-${r}-${c}`, c, r);
  const url = canvas.toDataURL();
  buildingPreviews.set(name, url);
  return url;
}
function renderTileVariants() {
  const container = document.getElementById("tile-variants");
  if (!container || !regionTileset || !tileCategory) return;
  const zone = regionZone(currentRegion || {});
  const showAll = isAdmin && document.getElementById("tile-show-all").checked;
  document.getElementById("tile-show-all-label").hidden = !isAdmin;
  const { manifest } = regionTileset;
  let items;
  if (tileCategory === "construcao") {
    items = buildingNames().filter(name => showAll || allowedInZone(zone, name)).map(name => {
      const info = manifest.buildings[name];
      return `<button type="button" class="tile-variant building-variant${selectedPiece === `b:${name}` ? " active" : ""}" data-tile-piece="b:${name}" title="${escapeHtml(info.nome)} (${info.w}×${info.h})" style="background-image:url('${buildingPreview(name)}')"><span>${escapeHtml(info.nome)}</span></button>`;
    });
  } else {
    items = Object.entries(manifest.tiles)
      .filter(([name, meta]) => meta.c === tileCategory && (showAll || allowedInZone(zone, name)))
      .map(([name, meta]) => { const pos = manifest.pos[name]; return `<button type="button" class="tile-variant${selectedPiece === `t:${name}` ? " active" : ""}" data-tile-piece="t:${name}" title="${escapeHtml(meta.n)}" style="--c:${pos[0]};--r:${pos[1]}"></button>`; });
  }
  document.getElementById("tile-zone-note").textContent = showAll ? "Mostrando peças de todas as regiões." : `Peças de ${zone.name}${tileCategory === "construcao" ? ". Toque no mapa onde fica o canto de cima, à esquerda." : "."}`;
  container.innerHTML = items.join("") || `<small>Essa região não tem peças desse tipo.</small>`;
}

async function openRegion(location) {
  currentRegion = location;
  document.getElementById("region-title").textContent = location.name;
  document.getElementById("region-description").textContent = location.description || "Região do Mundo Ninja";
  document.getElementById("region-occupants").innerHTML = occupantTags(location);
  document.getElementById("region-coordinates").textContent = `Posição no mundo: ${formatPoint(location)}`;
  document.getElementById("region-icon").innerHTML = locationIcon(location.type);
  const deleteButton = document.getElementById("delete-location");
  const canDeleteLocation = isAdmin
    && !String(location.id).startsWith("base-")
    && !String(location.id).startsWith("pending-")
    && !location.privateSecret;
  deleteButton.hidden = !canDeleteLocation;
  deleteButton.dataset.locationId = canDeleteLocation ? location.id : "";
  deleteButton.dataset.sourceSecretId = canDeleteLocation ? (location.sourceSecretId || "") : "";
  const tiles = [];
  for (let y = 0; y < 50; y++) {
    for (let x = 0; x < 50; x++) {
      tiles.push(`<button class="region-tile" data-x="${x}" data-y="${y}" title="Quadrante ${x + 1}, ${y + 1}"></button>`);
    }
  }
  const grid = document.getElementById("region-grid");
  grid.className = selectedPiece !== "pan" ? "building" : "";
  grid.innerHTML = tiles.join("") + `<div id="region-label-tip" class="region-label-tip" hidden></div><div id="region-label-select" class="region-label-tip selecting" hidden></div>`;
  regionModel = null;
  try {
    regionTileset = await loadTileset();
    regionModel = await buildRegionModel(location, regionTileset);
    const canvas = document.createElement("canvas");
    canvas.className = "region-base";
    renderRegionMap(canvas, regionModel, regionTileset);
    grid.prepend(canvas);
    grid.classList.add("tiled");
  } catch (error) {
    regionModel = null;
    grid.classList.add(`biome-${regionBiome(location)}`);
  }
  const showRoutes = document.getElementById("toggle-routes").getAttribute("aria-pressed") === "true";
  grid.classList.toggle("hide-routes", !showRoutes);
  document.getElementById("toggle-routes").hidden = !routePathsFor(location).length;
  const zone = regionZone(location);
  document.getElementById("region-tile-info").textContent = `${zone.tip} Os círculos são as entradas e os pontos do caminho: toque num deles para ir até lá. Passe o mouse (ou toque) num lugar para ver o nome dele, se o dono liberou para você.`;
  regionPieces = new Map();
  try {
    const designSnapshot = await getDoc(doc(db, "map_region_designs", location.id));
    if (designSnapshot.exists()) {
      (designSnapshot.data().pieces || []).forEach(piece => regionPieces.set(`${piece.x}:${piece.y}`, piece.type));
    }
  } catch (error) {

  }
  regionPieces.forEach((type, key) => {
    const [x, y] = key.split(":");
    const tile = grid.querySelector(`[data-x="${x}"][data-y="${y}"]`);
    if (tile) renderRegionPiece(tile, type);
  });
  const canEdit = isAdmin || (!String(location.id).startsWith("pending-") && location.creatorId === currentUser.uid);
  regionCanEdit = canEdit;
  document.getElementById("region-editor").hidden = !canEdit;
  await loadRegionLabels(location);
  renderLabelPanel();
  if (tileCategory) renderTileVariants();
  currentSpawn = pickSpawn(location);
  renderSpawns();
  document.getElementById("region-dialog").showModal();
  requestAnimationFrame(() => scrollToSpawn(currentSpawn, false));
}

function centerRegion() {
  const regionViewport = document.getElementById("region-viewport");
  regionViewport.scrollTo({ left:(regionViewport.scrollWidth-regionViewport.clientWidth)/2, top:(regionViewport.scrollHeight-regionViewport.clientHeight)/2 });
}

// Zoom do mapa local: muda o tamanho dos quadrados mantendo o centro da visão.
let regionTileSize = 34;
function setRegionTileSize(next) {
  const regionViewport = document.getElementById("region-viewport");
  const grid = document.getElementById("region-grid");
  const centerX = (regionViewport.scrollLeft + regionViewport.clientWidth / 2) / (regionTileSize * 50);
  const centerY = (regionViewport.scrollTop + regionViewport.clientHeight / 2) / (regionTileSize * 50);
  regionTileSize = Math.max(20, Math.min(60, Math.round(next)));
  grid.style.setProperty("--tile", `${regionTileSize}px`);
  regionViewport.scrollLeft = centerX * regionTileSize * 50 - regionViewport.clientWidth / 2;
  regionViewport.scrollTop = centerY * regionTileSize * 50 - regionViewport.clientHeight / 2;
}

function showTileInfo(tile) {
  const x = Number(tile.dataset.x), y = Number(tile.dataset.y);
  const spawn = currentRegion && spawnsFor(currentRegion).find(item => item.x === x && item.y === y);
  const piece = regionPieces.get(`${x}:${y}`);
  const pieceName = pieceLabel(piece);
  const label = labelAt(x, y);
  const distance = currentSpawn ? Math.round(Math.hypot(x - currentSpawn.x, y - currentSpawn.y)) : 0;
  document.getElementById("region-tile-info").innerHTML = `Quadrante ${x + 1}, ${y + 1}${spawn ? ` · ponto de spawn <strong>${escapeHtml(spawn.name)}</strong>` : ""}${currentSpawn && distance ? ` · ${distance} quadrado(s) de onde você está` : " · você está aqui"}${pieceName ? ` · peça: ${pieceName}` : ""}${label ? ` · <strong>🏷 ${escapeHtml(label.name)}</strong>` : ""}`;
  document.querySelectorAll(".region-tile.is-inspected").forEach(item => item.classList.remove("is-inspected"));
  tile.classList.add("is-inspected");
}

function renderPathVariants(row = 0) {
  const container = document.getElementById("path-variants");
  container.innerHTML = PATH_ATLAS.x.map((x,column) => `<button type="button" class="path-variant${selectedPiece===`path-${row}-${column}` ? " active" : ""}" data-path-piece="path-${row}-${column}" title="${PATH_ATLAS.materials[row]} · variação ${column+1}" style="background-image:url('assets/path-tiles/path-${row}-${column}.png')"></button>`).join("");
  container.querySelectorAll("[data-path-piece]").forEach(button => button.addEventListener("click", () => {
    selectedPiece = button.dataset.pathPiece;
    container.querySelectorAll(".path-variant").forEach(item => item.classList.toggle("active", item===button));
  }));
}

const materialSelect = document.getElementById("path-material");
materialSelect.innerHTML = PATH_ATLAS.materials.map((name,row) => `<option value="${row}">${name}</option>`).join("");
materialSelect.addEventListener("change", event => { selectedPiece=`path-${event.target.value}-0`; renderPathVariants(Number(event.target.value)); });
renderPathVariants(0);

document.querySelectorAll("#piece-palette [data-piece],#piece-palette [data-cat]").forEach(button => button.addEventListener("click", () => {
  const requestedPiece = button.dataset.piece;
  const category = button.dataset.cat;
  const choosingPath = requestedPiece === "road";
  document.getElementById("path-picker").hidden = !choosingPath;
  document.getElementById("tile-picker").hidden = !category;
  document.getElementById("label-panel").hidden = requestedPiece !== "label";
  if (category) {
    const sameCategory = tileCategory === category;
    tileCategory = category;
    if (!sameCategory || !/^[tb]:/.test(selectedPiece)) selectedPiece = "pan";
    renderTileVariants();
  } else {
    selectedPiece = choosingPath ? (selectedPiece.startsWith("path-") ? selectedPiece : `path-${materialSelect.value}-0`) : requestedPiece;
    if (choosingPath) renderPathVariants(Number(materialSelect.value));
  }
  document.querySelectorAll("#piece-palette [data-piece],#piece-palette [data-cat]").forEach(item => item.classList.toggle("active", item === button));
  document.getElementById("region-grid").classList.toggle("building", selectedPiece !== "pan");
}));
document.getElementById("tile-variants").addEventListener("click", event => {
  const button = event.target.closest("[data-tile-piece]");
  if (!button) return;
  selectedPiece = button.dataset.tilePiece;
  document.querySelectorAll("#tile-variants .tile-variant").forEach(item => item.classList.toggle("active", item === button));
  document.getElementById("region-grid").classList.add("building");
});
document.getElementById("tile-show-all").addEventListener("change", renderTileVariants);
document.getElementById("label-list").addEventListener("click", event => {
  const button = event.target.closest("[data-remove-label]");
  if (!button || !regionLabels) return;
  regionLabels.labels.splice(Number(button.dataset.removeLabel), 1);
  regionLabelsDirty = true; hideLabelTip(); renderLabelPanel();
});
document.getElementById("label-shared").addEventListener("click", event => {
  const button = event.target.closest("[data-remove-share]");
  if (!button || !regionLabels) return;
  const index = Number(button.dataset.removeShare);
  regionLabels.sharedNicks.splice(index, 1); regionLabels.sharedWith.splice(index, 1);
  regionLabelsDirty = true; renderLabelPanel();
});
document.getElementById("label-clan").addEventListener("change", event => {
  ensureLabelDraft().shareClan = event.target.checked;
  regionLabelsDirty = true;
});
document.getElementById("label-share-add").addEventListener("click", async () => {
  const input = document.getElementById("label-share-nick");
  const message = document.getElementById("label-message");
  const nick = input.value.trim();
  if (!nick) return;
  message.textContent = "Procurando…";
  try {
    const snapshot = await getDocs(query(collection(db, "fichas"), where("nick", "==", nick), limit(1)));
    if (!snapshot.docs.length) { message.textContent = `Não achei ninguém com o nick “${nick}”.`; return; }
    const draft = ensureLabelDraft();
    const uid = snapshot.docs[0].id;
    if (!draft.sharedWith.includes(uid)) { draft.sharedWith.push(uid); draft.sharedNicks.push(snapshot.docs[0].data().nick || nick); }
    regionLabelsDirty = true; input.value = "";
    message.textContent = `${nick} vai poder ver as legendas depois que você salvar.`;
    renderLabelPanel();
  } catch (error) { message.textContent = `Erro: ${error.message}`; }
});
document.querySelector('#piece-palette [data-piece="pan"]').classList.add("active");

function setRegionPiece(x, y, type) {
  if (x < 0 || y < 0 || x > 49 || y > 49) return;
  const tile = document.querySelector(`#region-grid [data-x="${x}"][data-y="${y}"]`);
  if (type) regionPieces.set(`${x}:${y}`, type); else regionPieces.delete(`${x}:${y}`);
  if (tile) renderRegionPiece(tile, type);
}
function paintRegionTile(tile, erase = false) {
  if (document.getElementById("region-editor").hidden) return;
  const x = Number(tile.dataset.x), y = Number(tile.dataset.y);
  const key = `${x}:${y}`;
  if (selectedPiece === "label") return;
  if (erase || selectedPiece === "erase") {
    const building = buildingPieceInfo(regionPieces.get(key));
    if (building) {  // apaga a construção inteira
      for (let r = 0; r < building.h; r++) for (let c = 0; c < building.w; c++) {
        const bx = x - building.col + c, by = y - building.row + r;
        if (regionPieces.get(`${bx}:${by}`) === `t:${building.name}-${r}-${c}`) setRegionPiece(bx, by, null);
      }
    } else setRegionPiece(x, y, null);
    return;
  }
  if (selectedPiece.startsWith("b:")) {  // construção inteira a partir do canto de cima, à esquerda
    const name = selectedPiece.slice(2), info = regionTileset?.manifest.buildings[name];
    if (!info) return;
    for (let r = 0; r < info.h; r++) for (let c = 0; c < info.w; c++) setRegionPiece(x + c, y + r, `t:${name}-${r}-${c}`);
    return;
  }
  setRegionPiece(x, y, selectedPiece);
}

document.getElementById("region-grid").addEventListener("pointerdown", event => {
  if (selectedPiece === "pan" || event.button !== 0) return;
  const tile = event.target.closest(".region-tile");
  if (!tile) return;
  event.preventDefault();
  if (selectedPiece === "label") {
    labelDrag = { x:Number(tile.dataset.x), y:Number(tile.dataset.y) };
    hideLabelTip();
    showLabelSelection(labelAreaBetween(labelDrag, labelDrag));
    return;
  }
  paintingRegion = true;
  paintRegionTile(tile);
});
document.getElementById("region-grid").addEventListener("pointermove", event => {
  if (labelDrag) {
    const over = document.elementFromPoint(event.clientX, event.clientY)?.closest("#region-grid .region-tile");
    if (over) { labelDrag.end = { x:Number(over.dataset.x), y:Number(over.dataset.y) }; showLabelSelection(labelAreaBetween(labelDrag, labelDrag.end)); }
    return;
  }
  if (!paintingRegion || selectedPiece === "pan" || selectedPiece === "label" || selectedPiece.startsWith("b:")) {
    if (event.pointerType === "mouse") {
      const hovered = event.target.closest(".region-tile");
      if (hovered) { showTileInfo(hovered); showLabelTip(Number(hovered.dataset.x), Number(hovered.dataset.y)); }
    }
    return;
  }
  const tile = document.elementFromPoint(event.clientX, event.clientY)?.closest(".region-tile");
  if (tile && tile.closest("#region-grid")) paintRegionTile(tile);
});
document.getElementById("region-grid").addEventListener("click", event => {
  const tile = event.target.closest(".region-tile");
  if (!tile || regionWasDragged) return;
  const spawn = currentRegion && spawnsFor(currentRegion).find(item => item.x === Number(tile.dataset.x) && item.y === Number(tile.dataset.y));
  const building = !document.getElementById("region-editor").hidden && selectedPiece !== "pan";
  if (spawn && spawn !== currentSpawn && !building) { moveToSpawn(spawn); return; }
  showTileInfo(tile);
  showLabelTip(Number(tile.dataset.x), Number(tile.dataset.y));
});
document.getElementById("region-spawn-list").addEventListener("click", event => {
  const chip = event.target.closest("[data-spawn-x]");
  if (!chip || !currentRegion) return;
  const spawn = spawnsFor(currentRegion).find(item => item.x === Number(chip.dataset.spawnX) && item.y === Number(chip.dataset.spawnY));
  if (spawn) moveToSpawn(spawn);
});
document.getElementById("region-zoom-in").addEventListener("click", () => setRegionTileSize(regionTileSize + 8));
document.getElementById("region-zoom-out").addEventListener("click", () => setRegionTileSize(regionTileSize - 8));
document.getElementById("region-go-here").addEventListener("click", () => { if (currentSpawn) scrollToSpawn(currentSpawn); });
document.getElementById("toggle-routes").addEventListener("click", event => {
  const show = event.currentTarget.getAttribute("aria-pressed") !== "true";
  event.currentTarget.setAttribute("aria-pressed", String(show));
  document.getElementById("region-grid").classList.toggle("hide-routes", !show);
});
document.getElementById("region-grid").addEventListener("pointerleave", event => { if (event.pointerType === "mouse") hideLabelTip(); });
window.addEventListener("pointerup", () => {
  paintingRegion = false;
  if (!labelDrag) return;
  const area = labelAreaBetween(labelDrag, labelDrag.end || labelDrag);
  labelDrag = null;
  showLabelSelection(null);
  addLabelArea(area);
});
document.getElementById("label-area-add").addEventListener("click", () => {
  const read = id => Number(document.getElementById(id).value);
  const values = ["label-x1", "label-y1", "label-x2", "label-y2"].map(read);
  const message = document.getElementById("label-message");
  if (values.some(value => !Number.isInteger(value) || value < 1 || value > 50)) { message.textContent = "Use números de 1 a 50 nos dois cantos."; return; }
  const [x1, y1, x2, y2] = values.map(value => value - 1);
  const x = Math.min(x1, x2), y = Math.min(y1, y2);
  if (addLabelArea({ x, y, w:Math.abs(x2 - x1) + 1, h:Math.abs(y2 - y1) + 1 })) ["label-x1", "label-y1", "label-x2", "label-y2"].forEach(id => { document.getElementById(id).value = ""; });
});
window.addEventListener("pointercancel", () => { paintingRegion = false; labelDrag = null; showLabelSelection(null); });
document.getElementById("region-grid").addEventListener("contextmenu", event => {
  if (document.getElementById("region-editor").hidden) return;
  const tile = event.target.closest(".region-tile");
  if (!tile) return;
  event.preventDefault();
  paintRegionTile(tile, true);
});
document.getElementById("save-region").addEventListener("click", async event => {
  if (!currentRegion) return;
  const button = event.currentTarget;
  const message = document.getElementById("region-save-message");
  button.disabled = true; message.textContent = "Salvando…";
  try {
    const pieces = [...regionPieces.entries()].slice(0, 500).map(([key, type]) => {
      const [x, y] = key.split(":").map(Number);
      return { x, y, type };
    });
    await setDoc(doc(db, "map_region_designs", currentRegion.id), {
      locationId:currentRegion.id, ownerId:currentRegion.creatorId || currentUser.uid,
      pieces, updatedBy:currentUser.uid, updatedAt:serverTimestamp()
    });
    let labelNote = "";
    if (regionLabelsDirty && regionLabels) {
      const ownerId = regionLabels.ownerId || currentRegion.creatorId || currentUser.uid;
      await setDoc(doc(db, "map_place_labels", currentRegion.id), {
        locationId:currentRegion.id, ownerId,
        labels:regionLabels.labels.slice(0, 60).map(({ x, y, w, h, name }) => ({ x, y, w:w || 1, h:h || 1, name })),
        shareClan:!!regionLabels.shareClan,
        clan:ownerId === currentUser.uid ? (currentFicha?.cla || "") : (regionLabels.clan || ""),
        sharedWith:regionLabels.sharedWith.slice(0, 40), sharedNicks:regionLabels.sharedNicks.slice(0, 40),
        updatedAt:serverTimestamp()
      });
      regionLabels.ownerId = ownerId;
      regionLabelsDirty = false;
      labelNote = ` e ${regionLabels.labels.length} legenda(s)`;
    }
    message.textContent = `Vila salva com ${pieces.length} peça(s)${labelNote}.${regionPieces.size > 500 ? " Só cabem 500 peças: as últimas não foram salvas." : ""}`;
  } catch (error) { message.textContent = `Erro: ${error.message}`; }
  finally { button.disabled = false; }
});

async function loadLocations() {
  const snapshot = await getDocs(query(collection(db, "map_locations"), limit(300)));
  locations = [
    ...BASE_LOCATIONS,
    ...snapshot.docs.map(item => ({ id:item.id, ...item.data() })),
    ...(isAdmin ? secretLocations.filter(item => !item.visible || item.type === "bijuu").map(item => ({
      ...item, id:`secret-${item.id}`, name:`${item.name} (secreto)`, privateSecret:true
    })) : [])
  ];
  if (myPending.length) {
    locations.push(...myPending.map(item => ({ ...item, id:`pending-${item.id}`, name:`${item.name} (em análise)` })));
  }
  renderLocations(document.getElementById("map-search").value);
}

async function loadMyPending() {
  const snapshot = await getDocs(query(collection(db, "map_submissions"), where("createdBy", "==", currentUser.uid), limit(30)));
  myPending = snapshot.docs.map(item => ({ id:item.id, ...item.data() })).filter(item => item.status === "pending");
}

async function loadAdminSecrets() {
  if (!isAdmin) return;
  const [snapshot, stateSnapshot] = await Promise.all([
    getDocs(query(collection(db, "map_secret_locations"), limit(100))),
    getDoc(doc(db, "map_bijuu_state", "current"))
  ]);
  const secrets = snapshot.docs.map(item => ({ id:item.id, ...item.data() }));
  secretLocations = secrets;
  activeBijuuState = stateSnapshot.exists() && stateSnapshot.data().active ? stateSnapshot.data() : null;
  const bijuuCandidates = secrets.filter(item => item.type === "bijuu");
  document.getElementById("bijuu-candidate-count").textContent = `${bijuuCandidates.length} ponto(s) Bijuu cadastrado(s) · 1 pode permanecer ativo.`;
  document.getElementById("bijuu-draw-status").textContent = stateSnapshot.exists() && stateSnapshot.data().active
    ? `Ativo: ${stateSnapshot.data().bijuuName || stateSnapshot.data().name || "Bijuu oculta"} · raio de ${BIJUU_ACTIVATION_RADIUS_KM} km · ${formatPoint(stateSnapshot.data())}.`
    : "Nenhum sorteio Bijuu está ativo.";
  const container = document.getElementById("secret-location-list");
  container.innerHTML = secrets.length ? secrets.map(item => {
    const pointIsActive = activeBijuuState?.sourceId === item.id;
    return `<article class="secret-location-card ${pointIsActive ? "is-active" : ""}">
    <header><strong>${locationIcon(item.type)} <span>${escapeHtml(item.name)}</span></strong>${item.type === "bijuu" ? `<b class="secret-state ${pointIsActive ? "active" : "inactive"}">${pointIsActive ? "ATIVO" : "INATIVO"}</b>` : ""}</header>
    <small>${item.type === "bijuu" ? `${escapeHtml(item.bijuuName || "Bijuu não identificada")} · ${formatPoint(item)}<br>Raio de ativação: ${BIJUU_ACTIVATION_RADIUS_KM} km` : item.visible ? "Publicado no mapa" : "Privado — somente Administração"}</small>
    ${occupantList(item).length ? `<div class="region-occupants">${occupantTags(item)}</div>` : ""}
    ${item.type === "adm" && !item.visible ? `<button data-publish-secret="${escapeHtml(item.id)}">Tornar visível</button>` : ""}
    ${item.type === "bijuu" ? `<div class="secret-actions"><button data-toggle-bijuu="${escapeHtml(item.id)}">${pointIsActive ? "Desativar" : "Ativar"}</button><button data-reroll-bijuu="${escapeHtml(item.id)}">Resortear</button><button class="danger" data-delete-secret="${escapeHtml(item.id)}">Excluir</button></div>` : `<button class="danger" data-delete-secret="${escapeHtml(item.id)}">Excluir</button>`}
  </article>`}).join("") : "<p>Nenhum ponto secreto cadastrado.</p>";

  container.querySelectorAll("[data-toggle-bijuu]").forEach(button => button.addEventListener("click", async () => {
    const secret = secrets.find(item => item.id === button.dataset.toggleBijuu);
    if (!secret) return;
    button.disabled = true;
    if (activeBijuuState?.sourceId === secret.id) await deleteDoc(doc(db, "map_bijuu_state", "current"));
    else await activateBijuuPoint(secret);
    await Promise.all([loadAdminSecrets(), loadLocations()]);
  }));
  container.querySelectorAll("[data-reroll-bijuu]").forEach(button => button.addEventListener("click", async () => {
    const secret = secrets.find(item => item.id === button.dataset.rerollBijuu);
    if (!secret) return;
    button.disabled = true;
    const position = randomWorldPosition();
    await updateDoc(doc(db, "map_secret_locations", secret.id), { ...position, respawnedBy:currentUser.uid, respawnedAt:serverTimestamp() });
    if (activeBijuuState?.sourceId === secret.id) await activateBijuuPoint({ ...secret, ...position });
    await Promise.all([loadAdminSecrets(), loadLocations()]);
  }));

  container.querySelectorAll("[data-publish-secret]").forEach(button => button.addEventListener("click", async () => {
    const secret = secrets.find(item => item.id === button.dataset.publishSecret);
    if (!secret) return;
    button.disabled = true;
    const publicRef = await addDoc(collection(db, "map_locations"), {
      name:secret.name, type:secret.placeType || "adm", description:secret.description, x:secret.x, y:secret.y,
      ...(occupantList(secret).length ? { occupants:occupantList(secret) } : {}),
      creatorId:secret.createdBy, creatorNick:"Administração", sourceSecretId:secret.id,
      publishedBy:currentUser.uid, createdAt:serverTimestamp()
    });
    await updateDoc(doc(db, "map_secret_locations", secret.id), {
      visible:true, publishedLocationId:publicRef.id, publishedAt:serverTimestamp()
    });
    await Promise.all([loadAdminSecrets(), loadLocations()]);
  }));
  container.querySelectorAll("[data-delete-secret]").forEach(button => button.addEventListener("click", async () => {
    const secret = secrets.find(item => item.id === button.dataset.deleteSecret);
    if (!secret || !confirm(`Apagar o ponto secreto "${secret.name}"?`)) return;
    button.disabled = true;
    const removals = [deleteDoc(doc(db, "map_secret_locations", secret.id))];
    if (secret.publishedLocationId) {
      removals.push(deleteDoc(doc(db, "map_locations", secret.publishedLocationId)));
      removals.push(deleteDoc(doc(db, "map_region_designs", secret.publishedLocationId)));
    }
    if (stateSnapshot.exists() && stateSnapshot.data().sourceId === secret.id) {
      removals.push(deleteDoc(doc(db, "map_bijuu_state", "current")));
    }
    await Promise.all(removals);
    await Promise.all([loadAdminSecrets(), loadLocations()]);
  }));
  renderLocations(document.getElementById("map-search").value);
  renderRoutes();
}

function randomWorldPosition() {
  return { x:Number((5 + Math.random() * 90).toFixed(2)), y:Number((5 + Math.random() * 90).toFixed(2)) };
}

async function activateBijuuPoint(point) {
  const bijuu = BIJUU_CATALOG.find(item => pointMatchesBijuu(point, item));
  if (!bijuu) throw new Error(`O ponto "${point.name}" não possui uma Bijuu válida associada.`);
  await setDoc(doc(db, "map_bijuu_state", "current"), {
    active:true, sourceId:point.id, name:point.name,
    bijuuId:bijuu.id, bijuuName:bijuu.name, tails:bijuu.tails,
    x:Number(point.x), y:Number(point.y), radiusKm:BIJUU_ACTIVATION_RADIUS_KM,
    randomizedBy:currentUser.uid, randomizedAt:serverTimestamp()
  });
}

async function randomizeBijuuPoint() {
  const button = document.getElementById("randomize-bijuu");
  const status = document.getElementById("bijuu-draw-status");
  button.disabled = true;
  status.textContent = "Respawnando os pontos e escolhendo o ativo…";
  try {
    const snapshot = await getDocs(query(collection(db, "map_secret_locations"), where("type", "==", "bijuu"), limit(100)));
    const existingPoints = snapshot.docs.map(item => ({ id:item.id, ...item.data() }));
    if (!existingPoints.length) throw new Error("Cadastre primeiro um ponto de Invocação de Bijuu.");
    const batch = writeBatch(db);
    const respawned = existingPoints.map(point => ({ ...point, ...randomWorldPosition() }));
    respawned.forEach(point => batch.update(doc(db, "map_secret_locations", point.id), {
      x:point.x, y:point.y, respawnedBy:currentUser.uid, respawnedAt:serverTimestamp()
    }));
    await batch.commit();
    const selected = respawned[Math.floor(Math.random() * respawned.length)];
    await activateBijuuPoint(selected);
    const drawnBijuu = BIJUU_CATALOG.find(bijuu => pointMatchesBijuu(selected, bijuu));
    const time = new Date().toLocaleTimeString("pt-BR", { hour:"2-digit", minute:"2-digit", second:"2-digit" });
    await loadAdminSecrets();
    await loadLocations();
    status.textContent = `${existingPoints.length} ponto(s) respawnado(s) às ${time}. Ativo: ${drawnBijuu.name} em ${formatPoint(selected)}.`;
  } catch (error) { status.textContent = `Erro: ${error.message}`; }
  finally { button.disabled = false; }
}

async function loadAdminReview() {
  if (!isAdmin) return;
  const panel = document.getElementById("admin-map-review");
  panel.hidden = false;
  const snapshot = await getDocs(query(collection(db, "map_submissions"), where("status", "==", "pending"), limit(50)));
  const pending = snapshot.docs.map(item => ({ id:item.id, ...item.data() }));
  document.getElementById("pending-list").innerHTML = pending.length ? pending.map(item => `<article class="pending-card"><strong>${escapeHtml(item.name)}</strong><p>${escapeHtml(item.description)}</p><div class="pending-actions"><button data-approve="${escapeHtml(item.id)}">Publicar</button><button data-reject="${escapeHtml(item.id)}">Recusar</button></div></article>`).join("") : "<p>Nenhuma pendência.</p>";
  document.querySelectorAll("[data-approve]").forEach(button => button.addEventListener("click", async () => {
    const item = pending.find(entry => entry.id === button.dataset.approve);
    button.disabled = true;
    await addDoc(collection(db, "map_locations"), { name:item.name, type:item.type, description:item.description, x:item.x, y:item.y, creatorId:item.createdBy, creatorNick:item.creatorNick, publishedBy:currentUser.uid, createdAt:serverTimestamp() });
    await updateDoc(doc(db, "map_submissions", item.id), { status:"approved", reviewedBy:currentUser.uid, reviewedAt:serverTimestamp() });
    await Promise.all([loadAdminReview(), loadLocations()]);
  }));
  document.querySelectorAll("[data-reject]").forEach(button => button.addEventListener("click", async () => {
    button.disabled = true;
    await updateDoc(doc(db, "map_submissions", button.dataset.reject), { status:"rejected", reviewedBy:currentUser.uid, reviewedAt:serverTimestamp() });
    await loadAdminReview();
  }));
}

document.getElementById("zoom-in").addEventListener("click", () => setZoom(zoom * 1.3));
document.getElementById("zoom-out").addEventListener("click", () => setZoom(zoom / 1.3));
document.getElementById("zoom-reset").addEventListener("click", () => { setZoom(fitZoom()); centerMap(); });
document.getElementById("go-here").addEventListener("click", () => {
  const here = hereLocation();
  if (!here) return;
  if (zoom < .8) setZoom(Math.min(1, WORLD_MAP.maxZoom));
  focusLocation(here);
});

// Painel de locais/rotas vira uma "gaveta" no celular.
const mapLayout = document.querySelector(".map-layout");
const sheetToggle = document.getElementById("toggle-sheet");
function closeSheet() { mapLayout.classList.remove("sheet-open"); sheetToggle.setAttribute("aria-expanded", "false"); sheetToggle.textContent = "☰ Locais e rotas"; }
sheetToggle.addEventListener("click", () => {
  const open = mapLayout.classList.toggle("sheet-open");
  sheetToggle.setAttribute("aria-expanded", String(open));
  sheetToggle.textContent = open ? "✕ Fechar lista" : "☰ Locais e rotas";
});
document.getElementById("export-world-map").addEventListener("click", exportWorldMap);
document.getElementById("export-region-map").addEventListener("click", exportRegionMap);
document.getElementById("map-search").addEventListener("input", event => renderLocations(event.target.value));
document.querySelectorAll("[data-location-scope]").forEach(button => button.addEventListener("click", () => {
  locationListScope = button.dataset.locationScope;
  document.querySelectorAll("[data-location-scope]").forEach(item => item.classList.toggle("active", item === button));
  renderLocations(document.getElementById("map-search").value);
}));
document.querySelectorAll("[data-route-scope]").forEach(button => button.addEventListener("click", () => {
  routeListScope = button.dataset.routeScope;
  document.querySelectorAll("[data-route-scope]").forEach(item => item.classList.toggle("active", item === button));
  renderRoutes();
}));
// Dois jeitos de criar local: o do jogador (vai para aprovação) e o da ADM (publica direto ou fica secreto).
let creationMode = "player";
function syncCreationForm() {
  const admin = creationMode === "admin" && isAdmin;
  const typeSelect = document.getElementById("creation-type");
  const adminGroup = document.getElementById("admin-type-group");
  adminGroup.disabled = !admin; adminGroup.hidden = !admin;
  if (!admin && adminGroup.contains(typeSelect.selectedOptions[0])) typeSelect.value = "vila";
  document.querySelectorAll("#creation-dialog .admin-field").forEach(field => { field.hidden = !admin; });
  dialog.classList.toggle("admin-mode", admin);
  document.getElementById("creation-title").textContent = admin ? "Novo local (ADM)" : "Novo local";
  const hasBijuu = admin && document.getElementById("creation-bijuu").value !== "";
  const visibility = document.getElementById("creation-visibility");
  if (hasBijuu) visibility.value = "secret";
  visibility.disabled = hasBijuu;
  const secret = admin && visibility.value === "secret";
  document.getElementById("creation-hint").textContent = !admin
    ? "O local será enviado para aprovação da ADM antes de aparecer para todos."
    : hasBijuu ? "Locais com Bijuu ficam sempre secretos: os jogadores só descobrem chegando perto."
    : secret ? "Fica na lista de locais secretos da ADM até você publicar."
    : "Aparece no mapa para todos assim que você salvar, sem precisar de aprovação.";
  document.getElementById("creation-submit").textContent = !admin ? "Enviar para aprovação" : secret ? "Salvar como secreto" : "Publicar no mapa";
}
function openCreation(mode) {
  creationMode = mode;
  document.getElementById("creation-message").textContent = "";
  syncCreationForm();
  dialog.showModal();
}
document.getElementById("open-creation").addEventListener("click", () => openCreation("player"));
document.getElementById("open-admin-creation").addEventListener("click", () => openCreation("admin"));
["creation-type", "creation-bijuu", "creation-visibility"].forEach(id => document.getElementById(id).addEventListener("change", syncCreationForm));
document.getElementById("randomize-bijuu").addEventListener("click", randomizeBijuuPoint);
document.getElementById("close-bijuu-surprise").addEventListener("click", () => document.getElementById("bijuu-surprise-dialog").close());
document.getElementById("open-route").addEventListener("click", () => {
  if (routeMode) { stopRouteMode(); return; }
  document.getElementById("route-dialog").showModal();
});
document.getElementById("close-route-dialog").addEventListener("click", () => document.getElementById("route-dialog").close());
document.getElementById("route-form").addEventListener("submit", event => {
  event.preventDefault();
  routeDraftName = document.getElementById("route-name").value.trim();
  routeDraftType = document.getElementById("route-type").value;
  document.getElementById("route-dialog").close();
  routeMode = true; routeDraft = []; placing = false; closeSheet();
  document.getElementById("placement-help").hidden = true;
  document.getElementById("route-help").hidden = false;
  document.getElementById("route-help").textContent = `${routeDraftName}: escolha o ponto de partida.`;
  document.getElementById("open-route").textContent = "Cancelar rota";
});
document.getElementById("route-type").addEventListener("change", event => {
  document.getElementById("route-visibility-help").textContent = event.target.value === "commercial"
    ? "Rota comercial: todos os jogadores poderão vê-la permanentemente no mapa."
    : "Rota pessoal: somente você e os administradores poderão vê-la.";
});
document.getElementById("undo-route").addEventListener("click", () => {
  routeDraft.pop();
  document.getElementById("route-help").textContent = routeDraft.length
    ? `${routeDraft.length} ponto(s) · aproximadamente ${routeDistance(routeDraft).toLocaleString("pt-BR")} km.`
    : "Rota: escolha o ponto de partida.";
  document.getElementById("undo-route").hidden = !routeDraft.length;
  document.getElementById("finish-route").hidden = routeDraft.length < 2;
  renderRoutes();
});
document.getElementById("finish-route").addEventListener("click", finishRoute);
document.getElementById("close-creation").addEventListener("click", () => dialog.close());
document.getElementById("close-region").addEventListener("click", () => document.getElementById("region-dialog").close());
document.getElementById("delete-location").addEventListener("click", async event => {
  const button = event.currentTarget;
  const locationId = button.dataset.locationId;
  if (!isAdmin || !locationId || !confirm("Excluir este local do mapa? A construção regional salva também será removida.")) return;
  button.disabled = true;
  try {
    await Promise.all([
      deleteDoc(doc(db, "map_locations", locationId)),
      deleteDoc(doc(db, "map_region_designs", locationId))
    ]);
    if (button.dataset.sourceSecretId) {
      await updateDoc(doc(db, "map_secret_locations", button.dataset.sourceSecretId), {
        visible:false, publishedLocationId:null, unpublishedAt:serverTimestamp()
      });
      await loadAdminSecrets();
    }
    document.getElementById("region-dialog").close();
    currentRegion = null;
    await loadLocations();
  } catch (error) {
    alert(`Não foi possível excluir o local: ${error.message}`);
  } finally {
    button.disabled = false;
  }
});
document.getElementById("choose-position").addEventListener("click", () => { placing = true; dialog.close(); closeSheet(); document.getElementById("placement-help").hidden = false; });

stage.addEventListener("click", event => {
  if (routeMode) {
    const rect = stage.getBoundingClientRect();
    addRoutePoint({ x:((event.clientX-rect.left)/rect.width)*100, y:((event.clientY-rect.top)/rect.height)*100 });
    return;
  }
  if (!placing) return;
  const rect = stage.getBoundingClientRect();
  chosenPosition = { x:((event.clientX - rect.left) / rect.width) * 100, y:((event.clientY - rect.top) / rect.height) * 100 };
  placing = false;
  document.getElementById("placement-help").hidden = true;
  document.getElementById("creation-position").textContent = `Posição: ${chosenPosition.x.toFixed(1)}%, ${chosenPosition.y.toFixed(1)}%`;
  dialog.showModal();
});

document.getElementById("creation-form").addEventListener("submit", async event => {
  event.preventDefault();
  const form = event.currentTarget;
  const message = document.getElementById("creation-message");
  if (!chosenPosition) { message.textContent = "Escolha uma posição no mapa."; return; }
  const submit = form.querySelector('[type="submit"]');
  submit.disabled = true;
  try {
    const type = document.getElementById("creation-type").value;
    const base = {
      name:document.getElementById("creation-name").value.trim(),
      description:document.getElementById("creation-description").value.trim(), ...chosenPosition
    };
    if (creationMode === "admin" && isAdmin) {
      const bijuuId = document.getElementById("creation-bijuu").value;
      const bijuu = BIJUU_CATALOG.find(item => item.id === bijuuId);
      if (bijuuId && !bijuu) throw new Error("Selecione uma Bijuu válida.");
      const secret = Boolean(bijuu) || document.getElementById("creation-visibility").value === "secret";
      const occupants = [...form.querySelectorAll('input[name="occupants"]:checked')].map(input => input.value);
      if (occupants.length) base.occupants = occupants;
      if (secret) {
        await addDoc(collection(db, "map_secret_locations"), {
          ...base, type:bijuu ? "bijuu" : "adm", placeType:type,
          ...(bijuu ? { bijuuId:bijuu.id, bijuuName:bijuu.name, tails:bijuu.tails } : {}),
          createdBy:currentUser.uid, creatorNick:currentFicha.nick || currentUser.uid, visible:false, createdAt:serverTimestamp()
        });
        await loadAdminSecrets();
      } else {
        await addDoc(collection(db, "map_locations"), {
          ...base, type, creatorId:currentUser.uid, creatorNick:"Administração", publishedBy:currentUser.uid, createdAt:serverTimestamp()
        });
      }
    } else {
      if (!["vila", "dojo", "territorio", "ponto", "evento"].includes(type)) throw new Error("Escolha um tipo de local válido.");
      await addDoc(collection(db, "map_submissions"), {
        ...base, type, createdBy:currentUser.uid, creatorNick:currentFicha.nick || currentUser.uid, status:"pending", createdAt:serverTimestamp()
      });
    }
    form.reset(); chosenPosition = null; dialog.close();
    document.getElementById("creation-position").textContent = "Posição ainda não escolhida";
    await loadMyPending(); await loadLocations();
  } catch (error) { message.textContent = `Erro: ${error.message}`; }
  finally { submit.disabled = false; }
});

// ---------- Gestos do mapa-mundi: arrastar (mouse ou dedo), pinça, dois toques e Ctrl+roda ----------
// Um toque curto continua sendo "clique" (abrir local, marcar rota, posicionar criação);
// só vira arrasto depois de mover alguns pixels, então dá para mover o mapa em qualquer modo.
const TAP_SLOP = 8;
const activePointers = new Map();
let gesture = null;
let suppressClick = false;
let lastTap = null;
let pinchFrame = null;

function startPan(pointerId, point, alreadyMoved = false) {
  gesture = { type:"pan", pointerId, x:point.x, y:point.y, left:viewport.scrollLeft, top:viewport.scrollTop, moved:alreadyMoved };
}
function startPinch() {
  const [first, second] = [...activePointers.values()];
  const middle = { x:(first.x + second.x) / 2, y:(first.y + second.y) / 2 };
  gesture = { type:"pinch", distance:Math.hypot(first.x - second.x, first.y - second.y) || 1, zoom, ...stageFractionAt(middle.x, middle.y) };
  suppressClick = true;
  viewport.classList.add("dragging");
}
viewport.addEventListener("pointerdown", event => {
  if (event.pointerType === "mouse" && event.button !== 0) return;
  if (!event.target.closest(".world-route")) document.getElementById("route-tooltip").hidden = true;
  activePointers.set(event.pointerId, { x:event.clientX, y:event.clientY });
  if (activePointers.size === 1) { suppressClick = false; startPan(event.pointerId, { x:event.clientX, y:event.clientY }); }
  else if (activePointers.size === 2) startPinch();
});
viewport.addEventListener("pointermove", event => {
  if (!activePointers.has(event.pointerId)) return;
  activePointers.set(event.pointerId, { x:event.clientX, y:event.clientY });
  if (gesture?.type === "pan" && gesture.pointerId === event.pointerId) {
    const dx = event.clientX - gesture.x, dy = event.clientY - gesture.y;
    if (!gesture.moved && Math.hypot(dx, dy) > TAP_SLOP) {
      gesture.moved = true; suppressClick = true;
      viewport.classList.add("dragging");
      try { viewport.setPointerCapture(event.pointerId); } catch {}
    }
    if (gesture.moved) { viewport.scrollLeft = gesture.left - dx; viewport.scrollTop = gesture.top - dy; }
  } else if (gesture?.type === "pinch" && activePointers.size >= 2 && !pinchFrame) {
    pinchFrame = requestAnimationFrame(() => {
      pinchFrame = null;
      if (gesture?.type !== "pinch" || activePointers.size < 2) return;
      const [first, second] = [...activePointers.values()];
      const middle = { x:(first.x + second.x) / 2, y:(first.y + second.y) / 2 };
      const distance = Math.hypot(first.x - second.x, first.y - second.y);
      setZoom(gesture.zoom * distance / gesture.distance, middle);
      keepFractionUnder(gesture.fx, gesture.fy, middle.x, middle.y);
    });
  }
});
function endPointer(event) {
  if (!activePointers.delete(event.pointerId)) return;
  if (activePointers.size === 1 && gesture?.type === "pinch") {
    const [[pointerId, point]] = [...activePointers.entries()];
    startPan(pointerId, point, true);
    return;
  }
  if (activePointers.size === 0) { gesture = null; viewport.classList.remove("dragging"); }
}
viewport.addEventListener("pointerup", endPointer);
viewport.addEventListener("pointercancel", endPointer);
// Depois de arrastar, o "clique" que o navegador gera ao soltar é ignorado.
viewport.addEventListener("click", event => {
  if (suppressClick) { event.stopPropagation(); event.preventDefault(); suppressClick = false; return; }
  if (routeMode || placing || event.target.closest("button")) { lastTap = null; return; }
  const now = Date.now();
  if (lastTap && now - lastTap.time < 320 && Math.hypot(event.clientX - lastTap.x, event.clientY - lastTap.y) < 30) {
    setZoom(zoom * 1.8, { x:event.clientX, y:event.clientY });
    lastTap = null;
  } else lastTap = { time:now, x:event.clientX, y:event.clientY };
}, true);
// Ctrl + roda do mouse (ou pinça no touchpad) aproxima no ponto do cursor. A roda sozinha continua rolando.
viewport.addEventListener("wheel", event => {
  if (!event.ctrlKey) return;
  event.preventDefault();
  setZoom(zoom * Math.exp(-event.deltaY * .004), { x:event.clientX, y:event.clientY });
}, { passive:false });
viewport.addEventListener("scroll", scheduleHereUpdate, { passive:true });
window.addEventListener("resize", () => { if (zoom < minZoom()) setZoom(minZoom()); scheduleHereUpdate(); });
const regionViewport = document.getElementById("region-viewport");
let regionDrag;
let regionWasDragged = false;
regionViewport.addEventListener("pointerdown", event => { regionWasDragged=false; if (event.pointerType === "touch") return; if (!document.getElementById("region-editor").hidden && selectedPiece !== "pan") return; regionDrag={x:event.clientX,y:event.clientY,left:regionViewport.scrollLeft,top:regionViewport.scrollTop,pointerId:event.pointerId}; regionViewport.classList.add("dragging"); });
regionViewport.addEventListener("pointermove", event => { if (!regionDrag) return; if (!regionWasDragged && Math.abs(event.clientX-regionDrag.x)+Math.abs(event.clientY-regionDrag.y)>5) { regionWasDragged=true; try { regionViewport.setPointerCapture(regionDrag.pointerId); } catch {} } regionViewport.scrollLeft=regionDrag.left-(event.clientX-regionDrag.x); regionViewport.scrollTop=regionDrag.top-(event.clientY-regionDrag.y); });
regionViewport.addEventListener("pointerup", () => { regionDrag=null; regionViewport.classList.remove("dragging"); });
regionViewport.addEventListener("pointercancel", () => { regionDrag=null; regionViewport.classList.remove("dragging"); });
regionViewport.addEventListener("wheel", event => { if (!event.ctrlKey) return; event.preventDefault(); setRegionTileSize(regionTileSize * Math.exp(-event.deltaY * .004)); }, { passive:false });
document.getElementById("btnLogout")?.addEventListener("click", async () => { await signOut(auth); location.href="index.html"; });

onAuthStateChanged(auth, async user => {
  if (!user) return;
  currentUser = user;
  const ficha = await getDoc(doc(db, "fichas", user.uid));
  if (!ficha.exists()) return;
  currentFicha = ficha.data(); isAdmin = currentFicha.admin === true;
  document.getElementById("open-admin-creation").hidden = !isAdmin;
  document.getElementById("map-app").hidden = false;
  readHere();
  setZoom(initialZoom());
  await loadMyPending();
  await loadAdminSecrets();
  await Promise.all([loadLocations(), loadAdminReview(), loadRoutes()]);
  requestAnimationFrame(() => {
    const here = hereLocation();
    if (here) focusLocation(here, false); else centerMap();
    scheduleHereUpdate();
  });
});
