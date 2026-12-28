import { auth, db, requireAuth } from "./oauth.js";
import { fichaAtiva, fichaCriadora } from "./ficha-ativa.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { addDoc, collection, deleteDoc, doc, getDoc, getDocs, limit, query, runTransaction, serverTimestamp, setDoc, updateDoc, where, writeBatch } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { bentoName, bentoRecipeId, bentosNeeded, bentoWaiver, BENTO_KM, groupAmount, groupCookIssue, pickBentos, routeBentoRank } from "./mapa-provisoes.js?v=rotas1";
import { drawDay, encounterForecast, encounterText, MAX_ROUTE_KM, routeEncounters } from "./rota-encontros.js?v=1";
import { stageStockChanges, stockEntries, villageBalances } from "./estoque-vila.js?v=travessias1";
import { constructionMaterialLabel, newConstructionPieces, planConstruction } from "./construcao-vila.js?v=2";
import { allowedInZone, buildingAt, drawTile, generateLotMap, generateRegionMap, loadTileset, MINE_CHANCE, renderRegionMap, seededRandom, zoneById, zoneFor } from "./mapa-tiles.js?v=legendas1";
import { collectTileFor, drawLocalItems, guaranteeItems, herbsWithAreas, isBentoVegetable, LOCAL_KINDS, localCollectGroups, placeCollectSpots } from "./coleta-regioes.js?v=5";
import { drawDangers, ELITE_CHANCE, eliteGroup, fierceAnimals, PERIGO, placeDangers, spectreTiles } from "./perigos-mapa.js?v=3";
import { AREA_ZONE, clanRuins, clanVillage, LIMPEZAS } from "./mapa-clas.js?v=ruinas1";
import { openKitchen } from "./cozinha.js?v=missoes1";
import { startMerchants } from "./mercadores.js?v=mercadores8";
import { fichasAtivas } from "./fichas-ativas.js?v=1";
import { estaBanido, fichaDoCla, registrosDaFicha } from "./ap.js?v=ap9";
import { gravarListas, juntarListas, listasRef, trancarListas } from "./listas-vila.js?v=2";
import { atualizarDefesas, indiceDaVila, lotesDaVila } from "./espionagem.js?v=convites1";
import { ALCANCE_KM, VILA_ABERTA } from "./espionagem-regras.js?v=convites1";
import { scaleByMembers, VILLAGE_SCALES } from "./vila-escalas.js?v=1";
import { faseDa, liberado, receitaDo } from "./obras-vila.js?v=2";
import { abrirTerritorio, visao } from "./territorios-janela.js?v=2";
import { mapaDoTerritorio } from "./territorios-mapa.js?v=1";
import { CORES, PADROES } from "./territorios-regras.js?v=2";
import { carregarLugares, lerEstado } from "./territorios.js?v=2";
import { abrirVilaFechada, mostrarConvidados } from "./vila-fechada.js?v=convites1";

requireAuth();
const viewport = document.getElementById("map-viewport");
const stage = document.getElementById("map-stage");
const markers = document.getElementById("map-markers");
const dialog = document.getElementById("creation-dialog");
let currentUser;
let currentFicha;
let currentFichaId;
let linkedFichas = []; // fichas da conta, para saber qual delas criou cada lugar
let isAdmin = false;
let zoom = 1;
let placing = false;
let chosenPosition = null;
let locations = [];
let clanBases = [];
let errantSettlements = [], globalDistricts = [];   // lugares fixos (fixedSettlement): 3 dos errantes e 1 por região dos clãs globais
let roadStops = [];  // restaurantes e casas de chá fixos do mundo (data/paradas.json)
let banditPlaces = [];      // territórios de bandidos (data/territorios.json)
let banditState = {};       // dono, melhorias e proteção de cada um (territorios/estado)
let myPending = [];
let secretLocations = [];
let activeBijuuState = null;
let worldRoutes = [];
let routeMode = false;
let routeDraft = [];
let routeProvisions = {};
let routeDraftName = "";
let routeDraftType = "commercial";
let routeDraftScene = "";
// Nuvem do mapa mundi: pedaços liberados pela ADM (map_fog_reveals) + caminhos de rotas com cena aprovada.
let fogReveals = [];
let fogEnabled = false;
let fogPreview = false;
let fogPlacing = false;
let myScenes = [];
let receivedShares = [];
let locationListScope = "global";
let routeListScope = "global";
let currentRegion = null;
let regionPieces = new Map();
let selectedPiece = "pan";
// Mapa local em tiles: modelo do terreno, atlas carregado e legendas (só dono, grupo e liberados veem).
let regionModel = null;
let regionTileset = null;
let regionCollect = { groups:[], spots:[] };  // vegetais, madeiras e outras coletas à vista no mapa local
let showRegionCollect = true;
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
  fogueira:'<path d="M12 3c-2 3-1 4-4 7-2 2-3 5-1 8 1 2 3 3 5 3s4-1 5-3c2-3 1-6-1-8-1 3-2 4-4 5 1-4 0-6 0-12Z"/><path d="M5 22h14"/>',
  territorio:'<path d="M6 21V4m1 1h11l-3 4 3 4H7M3 21h7"/>',
  ponto:'<circle cx="12" cy="12" r="8"/><path d="m15 9-2 4-4 2 2-4 4-2Z"/>',
  evento:'<path d="M12 3 9 9l-4 2 4 3-1 7 4-4 4 4-1-7 4-3-4-2-3-6Z"/>',
  adm:'<path d="M12 3 4 7v5c0 4.8 3.2 8 8 9 4.8-1 8-4.2 8-9V7l-8-4Z"/><path d="M9 12h6M12 9v6"/>',
  bandidos:'<path d="M4 4l10 10M14 14l-2 2 2 2 2-2M20 4 10 14M10 14l2 2-2 2-2-2M5 19l3-3M19 19l-3-3"/>',
  covil:'<path d="M3 20h18M5 20c0-6 3-11 7-11s7 5 7 11"/><path d="M9.5 20c0-3 1.1-5 2.5-5s2.5 2 2.5 5"/>',
  esconderijo:'<path d="M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6Z"/><circle cx="12" cy="12" r="2.5"/><path d="M4 4l16 16"/>',
  ruinas:'<path d="M4 20h16M6 20V9m4 11V7m4 13v-8m4 8V10M5 9h2m2-2h2"/>',
  santuario:'<path d="M3 6c4 1 14 1 18 0M5 9h14M7 6v14M17 6v14M10 9v3h4V9"/>',
  restaurante:'<path d="M3 11h18a9 9 0 0 1-6 8v2H9v-2a9 9 0 0 1-6-8ZM13 11l5-8M17 11l4-7"/>',
  "casa-de-cha":'<path d="M4 9h13v5a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6V9ZM17 10h2a2 2 0 0 1 0 5h-2M8 3c-1 1.5 1 2 0 3.5M13 3c-1 1.5 1 2 0 3.5"/>',
  bijuu:'<path d="M12 3c1.2 3.2 4.8 3.1 6.2 5.7 1.7 3.2-.2 8-6.2 12.3-6-4.3-7.9-9.1-6.2-12.3C7.2 6.1 10.8 6.2 12 3Z"/><circle cx="12" cy="12" r="2.7"/><path d="M12 9.3V5m2.3 5.7 3.6-2.1m-3.6 4.7 3.6 2.1m-5.9-.7V19m-2.3-5.7-3.6 2.1m3.6-4.7L6.1 8.6"/>'
};

const TYPE_LABELS = { vila:"Vila", dojo:"Dojo", fogueira:"Fogueira de encontro", territorio:"Território", ponto:"Ponto de interesse", evento:"Evento", bandidos:"Território de bandidos", covil:"Covil", esconderijo:"Esconderijo", ruinas:"Ruínas", santuario:"Santuário", restaurante:"Restaurante", "casa-de-cha":"Casa de chá", adm:"Local da ADM", bijuu:"Ponto Bijuu" };
const OCCUPANT_LABELS = { pessoas:"👥 Pessoas", inimigos:"⚔ Inimigos", monstros:"👹 Monstros", recursos:"🌿 Recursos" };
const occupantList = item => (Array.isArray(item?.occupants) ? item.occupants : []).filter(key => OCCUPANT_LABELS[key]);
const occupantTags = item => occupantList(item).map(key => `<span class="occupant-tag ${key}">${OCCUPANT_LABELS[key]}</span>`).join("");
const typeLabel = type => TYPE_LABELS[type] || type || "Local";
function iconType(type) { return ICON_PATHS[type] ? type : "ponto"; }
const villageScale = item => VILLAGE_SCALES.find(scale => scale.id === item?.scale) || VILLAGE_SCALES[0];
// Cor da vila (folha de ícones do Sr. Queiroz: 7 escalas x 7 cores). O dono do local escolhe.
const VILLAGE_COLORS = [
  { id:"vermelho", label:"Vermelho", hex:"#c8392e" }, { id:"laranja", label:"Laranja", hex:"#e07a2a" },
  { id:"amarelo", label:"Amarelo", hex:"#e0b52a" }, { id:"verde", label:"Verde", hex:"#3f9a4f" },
  { id:"azul", label:"Azul", hex:"#2f6fc4" }, { id:"roxo", label:"Roxo", hex:"#7a4bc0" }, { id:"preto", label:"Preto", hex:"#2b2d35", ring:"#d4d7e0" },
  { id:"rosa", label:"Rosa", hex:"#e0609e" }
];
const villageColor = item => VILLAGE_COLORS.find(color => color.id === item?.color) || VILLAGE_COLORS[0];
// Círculo do território da vila no mapa mundi (em % do mapa, pra acompanhar o zoom).
function villageTerritory(item) {
  const scale = villageScale(item);
  const width = (scale.radiusKm * 2 / WORLD_MAP.widthKm) * 100, height = (scale.radiusKm * 2 / WORLD_MAP.heightKm) * 100;
  return `<span class="village-territory" style="left:${Number(item.x)}%;top:${Number(item.y)}%;width:${width}%;height:${height}%;--territory:${villageColor(item).ring || villageColor(item).hex}" title="Território de ${escapeHtml(item.name)}: ${scale.radiusKm} km"></span>`;
}
// Fronteiras em disputa: pares de vilas cujos territórios se cruzam. (pedidos "em análise" e locais secretos não contam).
const countsForBorders = item => !isRuin(item) && !String(item.id).startsWith("pending-") && !item.privateSecret;
function territoryConflicts(villages) {
  const pairs = [];
  for (let i = 0; i < villages.length; i++) for (let j = i + 1; j < villages.length; j++) {
    const a = villages[i], b = villages[j];
    const ra = villageScale(a).radiusKm, rb = villageScale(b).radiusKm, d = Math.hypot(((a.x - b.x) / 100) * WORLD_MAP.widthKm, ((a.y - b.y) / 100) * WORLD_MAP.heightKm);
    if (d >= ra + rb) continue;
    const t = d ? Math.min(1, Math.max(0, (d - rb + ra) / 2 / d)) : 0;  // meio da faixa em comum, a partir de a
    pairs.push({ a, b, i, j, depthKm:Math.round(ra + rb - d), x:Number(a.x) + (b.x - a.x) * t, y:Number(a.y) + (b.y - a.y) * t });
  }
  return pairs;
}
// Camada SVG (0–100 = % do mapa) com os territórios e as fronteiras em disputa hachuradas em vermelho.
function territoryLayer(villages) {
  if (!villages.length) return "";
  const shape = item => { const r = villageScale(item).radiusKm; return `cx="${Number(item.x)}" cy="${Number(item.y)}" rx="${r / WORLD_MAP.widthKm * 100}" ry="${r / WORLD_MAP.heightKm * 100}"`; };
  const conflicts = territoryConflicts(villages.filter(countsForBorders));
  const color = item => villageColor(item).ring || villageColor(item).hex;
  const svg = `<svg class="territory-layer" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><defs>
    <pattern id="territory-hatch" width=".45" height=".45" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width=".18" height=".45" fill="rgba(255,64,64,.6)"/></pattern>
    ${conflicts.map(pair => `<clipPath id="territory-clip-${pair.i}-${pair.j}"><ellipse ${shape(pair.a)}/></clipPath>`).join("")}</defs>
    ${villages.map(item => `<ellipse class="territory-area" ${shape(item)} style="--territory:${color(item)}"/>`).join("")}
    ${conflicts.map(pair => `<ellipse class="territory-conflict" ${shape(pair.b)} clip-path="url(#territory-clip-${pair.i}-${pair.j})"/>`).join("")}
  </svg>`;
  const labels = conflicts.map(pair => `<span class="territory-conflict-label" style="left:${pair.x}%;top:${pair.y}%" title="${escapeHtml(pair.a.name)} × ${escapeHtml(pair.b.name)}: ${pair.depthKm} km de território em comum">⚔ Fronteira em disputa</span>`).join("");
  return svg + labels;
}
// Lugares principais do mundo (os 8 da base): ninguém reivindica. Jogador só cria ponto ou evento perto deles (descanso, pausa).
const MAIN_PLACE_RADIUS_KM = 30;
const PLAYER_TYPES_NEAR_MAIN = ["ponto", "evento", "fogueira"];
function mainPlaceNear(point) {
  return null;  // 20/12: sem locais fixos no mapa mundi
}
// Pontos especiais de coleta (ervas, minas, locais novos) vêm de mapa-zonas.js. Regra do Sr. Queiroz:
// ninguém constrói em cima deles; vila, dojo e território só a partir de 10 km.
const COLLECT_SPOT_RADIUS_KM = 10;
const TYPES_BLOCKED_ON_COLLECT = ["vila", "dojo", "territorio"];
function collectSpotNear(point) {
  return (window.SHOGUN_COLETA_PONTOS || []).find(item => pointDistanceKm(item, point) < COLLECT_SPOT_RADIUS_KM) || null;
}
// Vila cujo território cobre o ponto (para não deixar criar vila dentro do raio de outra).
function villageCovering(point) {
  return locations.find(item => item.type === "vila" && pointDistanceKm(item, point) < villageScale(item).radiusKm) || null;
}
// ---------- Prédios da vila (sprites do usuário, por fase; o telhado segue a cor da vila) ----------
// Peça `v:<id>` guardada só no canto de cima, à esquerda; ocupa ceil(w/34) × ceil(h/34) quadrados.
// Fases da lista do Sr. Queiroz (docs/escalas-de-evolucao-do-mapa.md). Níveis (`family` + `nivel`) melhoram o prédio no mesmo lugar.
// Mudou aqui, muda também em data/craft.json (predios).
const VILLAGE_BUILDINGS = [
  { id:"residencia-do-lider", nome:"Residência do Líder", fase:1, w:162, h:102, grupo:"fase" },
  { id:"area-de-treinamento-basica", nome:"Área de Treinamento Básica", fase:1, w:174, h:102, grupo:"fase" },
  { id:"armazem-pequeno", nome:"Armazém Pequeno", fase:1, w:146, h:96, grupo:"fase" },
  { id:"predio-do-lider", nome:"Prédio do Líder", fase:2, w:158, h:134, grupo:"fase" },
  { id:"sala-do-conselho", nome:"Sala do Conselho", fase:2, w:217, h:113, grupo:"fase" },
  { id:"arquivo-da-vila", nome:"Arquivo da Vila", fase:2, w:192, h:127, grupo:"fase" },
  { id:"central-de-missoes", nome:"Central de Missões", fase:2, w:193, h:99, grupo:"fase" },
  { id:"residencias-dos-ninjas", nome:"Residências dos Ninjas", fase:2, w:221, h:87, grupo:"fase" },
  { id:"loja-de-suprimentos", nome:"Loja de Suprimentos", fase:2, w:185, h:104, grupo:"fase" },
  { id:"predio-do-kage", nome:"Prédio do Kage", fase:4, w:225, h:173, grupo:"nivel", family:"predio-do-lider", nivel:2 },
  { id:"departamento-de-inteligencia", nome:"Departamento de Inteligência", fase:3, w:185, h:129, grupo:"fase" },
  { id:"academia-ninja", nome:"Academia Ninja", fase:3, w:237, h:138, grupo:"fase" },
  { id:"campos-de-treino", nome:"Campos de Treino", fase:3, w:258, h:133, grupo:"fase" },
  { id:"mercado-central", nome:"Mercado Central", fase:3, w:240, h:129, grupo:"fase" },
  { id:"tesouraria-da-vila", nome:"Tesouraria da Vila", fase:4, w:259, h:146, grupo:"fase" },
  { id:"dojo-de-taijutsu", nome:"Dojo de Taijutsu", fase:4, w:255, h:137, grupo:"fase" },
  { id:"hospital-ninja", nome:"Hospital Ninja", fase:4, w:260, h:188, grupo:"fase" },
  { id:"distrito-dos-clas", nome:"Distrito dos Clãs", fase:4, w:257, h:131, grupo:"fase" },
  { id:"loja-de-armas-e-pergaminhos", nome:"Loja de Armas e Pergaminhos", fase:4, w:237, h:124, grupo:"fase" },
  { id:"laboratorio-cientifico-ninja", nome:"Laboratório Científico Ninja", fase:5, w:253, h:165, grupo:"fase" },
  { id:"muros-e-torres-de-vigia", nome:"Muros da Vila / Torres de Vigia", fase:5, w:273, h:124, grupo:"fase" },
  { id:"quartel-anbu", nome:"Quartel ANBU", fase:5, w:279, h:169, grupo:"fase" },
  { id:"centro-de-comunicacao-ninja", nome:"Centro de Comunicação Ninja", fase:5, w:243, h:187, grupo:"fase" },
  { id:"centro-de-alarme-ninja", nome:"Centro de Alarme Ninja", fase:6, w:246, h:174, grupo:"fase" },
  { id:"base-anbu", nome:"Base ANBU", fase:6, w:271, h:200, grupo:"fase" },
  { id:"campos-elementais", nome:"Campos Elementais", fase:6, w:236, h:160, grupo:"fase" },
  { id:"santuario-espiritual", nome:"Santuário Espiritual", fase:6, w:250, h:153, grupo:"fase" },
  { id:"salao-dos-herois-da-vila", nome:"Salão dos Heróis da Vila", fase:6, w:244, h:179, grupo:"fase" },
  { id:"sala-do-chakra-central", nome:"Sala do Chakra Central", fase:7, w:279, h:227, grupo:"fase" },
  { id:"torre-dos-selos-antigos", nome:"Torre dos Selos Antigos", fase:7, w:209, h:244, grupo:"fase" },
  { id:"centro-de-treinamento-secreto", nome:"Centro de Treinamento Secreto", fase:7, w:279, h:222, grupo:"fase" },
  { id:"distrito-subterraneo", nome:"Distrito Subterrâneo", fase:7, w:259, h:214, grupo:"fase" },
  { id:"sala-do-conselho-nivel-2", nome:"Sala do Conselho · nível 2", fase:3, w:262, h:170, grupo:"nivel", family:"sala-do-conselho", nivel:2 },
  { id:"central-de-missoes-nivel-2", nome:"Central de Missões · nível 2", fase:3, w:241, h:153, grupo:"nivel", family:"central-de-missoes", nivel:2 },
  { id:"armazem-nivel-2-suprimentos", nome:"Armazém de Suprimentos · nível 2", fase:3, w:257, h:122, grupo:"nivel", family:"armazem-pequeno", nivel:2 },
  { id:"armazem-nivel-3-deposito-de-armas", nome:"Depósito de Armas · nível 3", fase:4, w:275, h:210, grupo:"nivel", family:"armazem-pequeno", nivel:3 },
  { id:"departamento-de-inteligencia-nivel-2", nome:"Departamento de Inteligência · nível 2", fase:4, w:242, h:182, grupo:"nivel", family:"departamento-de-inteligencia", nivel:2 },
  { id:"departamento-de-inteligencia-nivel-3", nome:"Departamento de Inteligência · nível 3", fase:5, w:265, h:228, grupo:"nivel", family:"departamento-de-inteligencia", nivel:3 },
  { id:"academia-ninja-nivel-2", nome:"Academia Ninja · nível 2", fase:5, w:264, h:177, grupo:"nivel", family:"academia-ninja", nivel:2 },
  { id:"hospital-ninja-nivel-2", nome:"Hospital Ninja · nível 2", fase:5, w:277, h:225, grupo:"nivel", family:"hospital-ninja", nivel:2 },
  { id:"campo-de-ninjutsu", nome:"Campo de Ninjutsu", fase:3, w:253, h:129, grupo:"Treino" },
  { id:"area-de-genjutsu", nome:"Área de Genjutsu", fase:4, w:246, h:199, grupo:"Treino" },
  { id:"arena-de-combate", nome:"Arena de Combate", fase:3, w:240, h:124, grupo:"Treino" },
  { id:"zona-de-testes-proibidos", nome:"Zona de Testes Proibidos", fase:6, w:272, h:135, grupo:"Treino" },
  { id:"floresta-de-treinamento", nome:"Floresta de Treinamento", fase:2, w:278, h:143, grupo:"Treino" },
  { id:"sala-de-fuinjutsu", nome:"Sala de Fūinjutsu", fase:4, w:228, h:137, grupo:"Pesquisa" },
  { id:"centro-medico-experimental", nome:"Centro Médico Experimental", fase:5, w:251, h:174, grupo:"Pesquisa" },
  { id:"departamento-de-armas-ninja", nome:"Departamento de Armas Ninja", fase:4, w:246, h:159, grupo:"Pesquisa" },
  { id:"centro-de-regeneracao-de-chakra", nome:"Centro de Regeneração de Chakra", fase:5, w:271, h:195, grupo:"Saúde" },
  { id:"ala-de-cirurgia-avancada", nome:"Ala de Cirurgia Avançada", fase:5, w:275, h:160, grupo:"Saúde" },
  { id:"casa-de-reabilitacao", nome:"Casa de Reabilitação", fase:4, w:237, h:130, grupo:"Saúde" },
  { id:"pousada", nome:"Pousada", fase:2, w:259, h:158, grupo:"Vida civil" },
  { id:"restaurante-e-casa-de-cha", nome:"Restaurante e Casa de Chá", fase:2, w:250, h:163, grupo:"Vida civil" },
  { id:"oficina-de-ferreiro", nome:"Oficina de Ferreiro", fase:2, w:237, h:165, grupo:"Vida civil" },
  { id:"banca-de-informacoes", nome:"Banca de Informações", fase:2, w:242, h:159, grupo:"Vida civil" },
  { id:"biblioteca-ninja", nome:"Biblioteca Ninja", fase:3, w:264, h:202, grupo:"Vida civil" },
  { id:"portoes-fortificados", nome:"Portões Fortificados", fase:4, w:264, h:114, grupo:"Defesa" },
  { id:"posto-de-sentinelas", nome:"Posto de Sentinelas", fase:3, w:221, h:124, grupo:"Defesa" },
  { id:"barreiras-sensoriais", nome:"Barreiras Sensoriais", fase:5, w:252, h:145, grupo:"Defesa" },
  { id:"sala-de-interrogatorio", nome:"Sala de Interrogatório", fase:4, w:207, h:134, grupo:"Operações" },
  { id:"base-de-rastreamento", nome:"Base de Rastreamento", fase:4, w:278, h:127, grupo:"Operações" },
  { id:"departamento-de-criptografia", nome:"Departamento de Criptografia", fase:5, w:251, h:151, grupo:"Operações" },
  { id:"zona-de-invocacao", nome:"Zona de Invocação", fase:6, w:236, h:222, grupo:"Especiais" },
  { id:"sala-dos-pergaminhos-proibidos", nome:"Sala dos Pergaminhos Proibidos", fase:6, w:232, h:197, grupo:"Especiais" },
  { id:"estabulos-ninja", nome:"Estábulos Ninja", fase:3, w:253, h:156, grupo:"Logística" },
  { id:"centro-de-transporte", nome:"Centro de Transporte", fase:3, w:269, h:141, grupo:"Logística" }
].map(item => ({ ...item, cols:Math.ceil(item.w / 34), rows:Math.ceil(item.h / 34) }));
const VILLAGE_BUILDING_BY_ID = new Map(VILLAGE_BUILDINGS.map(item => [item.id, item]));
VILLAGE_BUILDING_BY_ID.set("base-anbu-avancada", VILLAGE_BUILDING_BY_ID.get("base-anbu"));  // nome antigo
// Restaurantes e casas de chá do mapa mundi: o prédio que cada um traz no mapa local e a cor do telhado.
const ROAD_STOPS = { restaurante:{ building:"restaurante", color:"laranja" }, "casa-de-cha":{ building:"restaurante-e-casa-de-cha", color:"verde" } };
VILLAGE_BUILDING_BY_ID.set("restaurante", { ...VILLAGE_BUILDING_BY_ID.get("restaurante-e-casa-de-cha"), id:"restaurante", nome:"Restaurante" });  // fora do catálogo das vilas
const buildingFamily = info => info.family || info.id;
const villageBuildingOf = type => type?.startsWith("v:") ? VILLAGE_BUILDING_BY_ID.get(type.slice(2)) || null : null;
const villageBuildingSrc = (id, home) => `assets/predios/${id}-${ROAD_STOPS[home?.type]?.color || villageColor(home).id}.png?v=predios2`;
// Prédio da vila que cobre o quadrado (x,y), se houver: { x, y (canto), info }.
function villageBuildingAt(pieces, x, y) {
  for (const [key, type] of pieces) {
    const info = villageBuildingOf(type);
    if (!info) continue;
    const [bx, by] = key.split(":").map(Number);
    if (x >= bx && x < bx + info.cols && y >= by && y < by + info.rows) return { x:bx, y:by, info };
  }
  return null;
}
async function drawVillageBuildings(context, pieces, cell, home) {
  const list = [...pieces.entries()].map(([key, type]) => [key.split(":").map(Number), villageBuildingOf(type)]).filter(([, info]) => info);
  list.sort((a, b) => (a[0][1] + a[1].rows) - (b[0][1] + b[1].rows));
  for (const [[x, y], info] of list) {
    try {
      const image = await loadCanvasImage(villageBuildingSrc(info.id, home));
      const width = info.w / 34 * cell, height = info.h / 34 * cell;
      context.drawImage(image, x * cell, (y + info.rows) * cell - height, width, height);
    } catch (error) { /* sprite ausente: pula */ }
  }
}
// ---------- Lotes da vila: o mapa central + mapas vizinhos abertos pelo dono, que encaixam nas bordas ----------
let villageHome = null;          // a vila (map_locations) cujos lotes estão carregados
let villageLots = new Map();     // "dx,dy" → documento de map_village_lots
let savedRegionPieces = [];
let buildBalances = null;
let buildCatalog = null;
let mokutonEligible = new Set();
const lotKey = (dx, dy) => `${dx},${dy}`;
const lotDocId = (home, dx, dy) => `${home.id}_${dx}_${dy}`;
const homeOf = location => location?.home || location;
const lotOf = location => location?.lot || { dx:0, dy:0 };
const openLotCount = () => 1 + villageLots.size;
// Lote central (★): o líder escolhe qual lote aberto é o centro da vila. A vila abre nele.
// Fica em map_locations.centerLot como "dx,dy"; sem o campo, o central é o lote de origem (0,0).
function centerOf(home) {
  const match = /^(-?\d+),(-?\d+)$/.exec(home?.centerLot || "");
  return match ? { dx:Number(match[1]), dy:Number(match[2]) } : { dx:0, dy:0 };
}
const isCenterLot = (home, dx, dy) => { const c = centerOf(home); return c.dx === dx && c.dy === dy; };
function lotName(dx, dy) {
  if (!dx && !dy) return isCenterLot(villageHome, 0, 0) ? "central" : "de origem";
  const parts = [];
  if (dy) parts.push(`${Math.abs(dy)} ao ${dy < 0 ? "norte" : "sul"}`);
  if (dx) parts.push(`${Math.abs(dx)} a ${dx > 0 ? "leste" : "oeste"}`);
  return parts.join(", ");
}
function lotLocation(home, dx, dy) {
  if (!dx && !dy) return home;
  return { ...home, id:lotDocId(home, dx, dy), lot:{ dx, dy }, home, name:`${home.name} · lote ${lotName(dx, dy)}` };
}
// Casa de clã errante reencontrada: até a terceira limpeza é só ruína, sem membros, estoque, obras nem fronteira.
const isRuin = location => Boolean(location?.ruinaDoCla) && (Number(location.limpeza) || 0) < LIMPEZAS.length;
const isRealVillage = location => location?.type === "vila" && !isRuin(location) && !String(location.id).startsWith("base-") && !String(location.id).startsWith("pending-") && !location.privateSecret;
// Vila de exemplo (País de Hinode): todos veem, só a ADM mexe (as regras do Firestore também travam).
const ADMIN_ONLY_VILLAGES = new Set([VILA_ABERTA]);
const lockedForPlayers = home => ADMIN_ONLY_VILLAGES.has(home?.id) && !isAdmin;
// ---------- Vila fechada: quem é de fora vê por dentro só como convidado ou espionando ----------
let bannedVillages = new Set();   // vilas que baniram a ficha ativa
let spying = null;                // { homeId, level, until } enquanto o espião olha a vila
const isGuest = home => (home?.convidados || []).includes(currentFichaId);
const isSpyingOn = home => spying?.homeId === home?.id && spying.until > new Date();
function isInsider(home) {
  if (home?.type !== "vila" || home.fixedSettlement || isRuin(home) || home.id === VILA_ABERTA || isAdmin) return true;
  return isResident(home) || isGuest(home);
}
// Mora na vila: dono, membro ou ninja do clã do povoado.
function isResident(home) {
  if (isVillageOwner(home) || isVillageMember(home)) return true;
  const clan = home.cla || home.clan;
  return Boolean(clan) && !bannedVillages.has(home.id) && fichaDoCla({ ...currentFicha, cla:clanSlug(currentFicha?.cla) }, { cla:clanSlug(clan) });
}
// Rota com cena aprovada, desta ficha, que termina perto da vila.
const arrivalRoute = home => worldRoutes.find(route => route.sceneApproved === true && route.end
  && (route.travelers || []).includes(currentFichaId) && pointDistanceKm(route.end, home) <= ALCANCE_KM);
function openClosedVillage(home) {
  const scale = villageScale(home);
  return abrirVilaFechada({
    vila:home, icone:locationIcon(home.type, home), escala:scale.label, territorio:home.clanBase ? "" : `território de ${scale.radiusKm} km`,
    uid:currentUser.uid, fichaId:currentFichaId, ficha:currentFicha, rota:arrivalRoute(home),
    entrar:(level, until) => { spying = { homeId:home.id, level, until }; saveHere(home); openRegion(home); }
  });
}
const spyLevel = home => !isInsider(home) && isSpyingOn(home) ? spying.level : 0;
const canManageVillage = home => isRealVillage(home) && currentUser && (isAdmin || isVillageOwner(home));
async function loadVillageLots(home) {
  villageHome = home; villageLots = new Map();
  if (!isRealVillage(home)) return;
  try {
    (await lotesDaVila(home.id)).forEach(lot => villageLots.set(lotKey(lot.dx, lot.dy), lot));
  } catch (error) { /* sem a coleção ainda (regras não publicadas): fica só o lote central */ }
}
const hasLot = (dx, dy) => (!dx && !dy) || villageLots.has(lotKey(dx, dy));
const touchesVillage = (dx, dy) => [[0, -1], [0, 1], [-1, 0], [1, 0]].some(([ox, oy]) => hasLot(dx + ox, dy + oy));
async function lotTerrain(dx, dy) {
  if (!dx && !dy) return (await buildRegionModel(villageHome, regionTileset)).terrain;
  return villageLots.get(lotKey(dx, dy))?.terrain || null;
}
async function createLot(dx, dy) {
  if (!isAdmin) {
    document.getElementById("village-lots-message").textContent = "Abertura de lotes em revisão de custos e validação pela staff.";
    return;
  }
  const home = villageHome;
  const message = document.getElementById("village-lots-message");
  if (!canManageVillage(home) || hasLot(dx, dy)) return;
  const scale = villageScale(home);
  if (openLotCount() >= scale.lots) { message.textContent = `${scale.label} só pode ter ${scale.lots} lotes. Suba a vila de escala para abrir mais.`; return; }
  if (!touchesVillage(dx, dy)) { message.textContent = "O lote novo precisa encostar num lote que já existe."; return; }
  message.textContent = "Abrindo o lote…";
  try {
    regionTileset ||= await loadTileset();
    const neighbors = { N:await lotTerrain(dx, dy - 1), S:await lotTerrain(dx, dy + 1), W:await lotTerrain(dx - 1, dy), E:await lotTerrain(dx + 1, dy) };
    const model = generateLotMap(home, regionTileset.manifest, { dx, dy, neighbors, zone:isClanVillage(home) ? zoneById(AREA_ZONE[home.area]) : undefined });
    const data = {
      locationId:home.id, ownerId:home.creatorId || currentUser.uid, dx, dy,
      zone:model.zone, pathRow:model.pathRow ?? null, terrain:model.terrain, objects:model.objects, spawns:model.spawns, mine:model.mine || null,
      pieces:[], createdBy:currentUser.uid, createdAt:serverTimestamp()
    };
    await setDoc(doc(db, "map_village_lots", lotDocId(home, dx, dy)), data);
    await atualizarDefesas([home]);
    villageLots.set(lotKey(dx, dy), { id:lotDocId(home, dx, dy), ...data });
    await openRegion(lotLocation(home, dx, dy), { exact:true });
    document.getElementById("village-lots-message").textContent = model.mine ? `⛏ Sorte! Esse lote tem uma ${model.mine.name.toLowerCase()}.` : "Lote aberto. Ele encaixa nas bordas dos lotes vizinhos.";
  } catch (error) { message.textContent = `Erro ao abrir o lote: ${error.message}`; }
}
function goToLot(dx, dy) {
  if (!villageHome) return;
  if (hasLot(dx, dy)) openRegion(lotLocation(villageHome, dx, dy), { exact:true });
  else createLot(dx, dy);
}
function renderLotNav() {
  const box = document.getElementById("village-lots");
  const home = homeOf(currentRegion);
  if (!box) return;
  const labelTool = document.querySelector('#piece-palette [data-piece="label"]');
  if (labelTool) labelTool.hidden = Boolean(currentRegion?.lot);  // legendas só no lote central
  const buildingsTool = document.querySelector('#piece-palette [data-cat="predios"]');
  if (buildingsTool) buildingsTool.hidden = !isRealVillage(home) && !(isAdmin && home?.type === "vila");
  if (!isRealVillage(home)) { box.hidden = true; return; }
  box.hidden = false;
  const { dx:cx, dy:cy } = lotOf(currentRegion);
  const scale = villageScale(home);
  const manage = isAdmin && canManageVillage(home);
  const room = openLotCount() < scale.lots;
  const over = openLotCount() - scale.lots;
  const keys = [[0, 0], ...[...villageLots.values()].map(lot => [lot.dx, lot.dy])];
  const xs = keys.map(k => k[0]), ys = keys.map(k => k[1]);
  // Mostra a área toda que a escala permite (quadrado em volta do lote central) + uma volta em torno dos lotes abertos.
  let side = 3; while (side * side < scale.lots) side += 2;
  const half = (side - 1) / 2;
  const minX = Math.min(Math.min(...xs) - 1, -half), maxX = Math.max(Math.max(...xs) + 1, half);
  const minY = Math.min(Math.min(...ys) - 1, -half), maxY = Math.max(Math.max(...ys) + 1, half);
  const cells = [];
  for (let y = minY; y <= maxY; y++) for (let x = minX; x <= maxX; x++) {
    const lot = villageLots.get(lotKey(x, y));
    const current = x === cx && y === cy;
    if (hasLot(x, y)) cells.push(`<button type="button" class="lot-cell open${current ? " current" : ""}${lot?.mine ? " mine" : ""}" data-lot="${x},${y}" title="Lote ${lotName(x, y)}${isCenterLot(home, x, y) ? " · central ★" : ""}${lot?.mine ? ` · ${lot.mine.name}` : ""}">${isCenterLot(home, x, y) ? "★" : lot?.mine ? "⛏" : ""}</button>`);
    else if (manage && room && touchesVillage(x, y)) cells.push(`<button type="button" class="lot-cell new" data-lot="${x},${y}" title="Abrir lote ${lotName(x, y)}">+</button>`);
    else cells.push(`<span class="lot-cell empty" title="Espaço para um lote futuro"></span>`);
  }
  const arrow = (label, ox, oy, text) => {
    const x = cx + ox, y = cy + oy;
    const enabled = hasLot(x, y) || (manage && room);
    return `<button type="button" class="lot-arrow" data-lot="${x},${y}" ${enabled ? "" : "disabled"} title="${hasLot(x, y) ? "Ir para" : "Abrir"} o lote ${lotName(x, y)}">${label}<small>${text}</small></button>`;
  };
  const lot = villageLots.get(lotKey(cx, cy));
  box.innerHTML = `
    <div class="lot-head"><strong>Lotes da vila</strong><span>${openLotCount()} de ${scale.lots} abertos · chance de mina ${Math.round(MINE_CHANCE * 100)}% por lote</span></div>
    <div class="lot-body">
      <div class="lot-grid${maxX - minX + 1 > 9 ? " compact" : ""}" style="--cols:${maxX - minX + 1}">${cells.join("")}</div>
      <div class="lot-arrows">${arrow("↑", 0, -1, "norte")}${arrow("←", -1, 0, "oeste")}${arrow("→", 1, 0, "leste")}${arrow("↓", 0, 1, "sul")}</div>
    </div>
    <p class="lot-here">Você está no lote <b>${lotName(cx, cy)}</b>${isCenterLot(home, cx, cy) ? " · ★ central da vila" : ""}${lot?.mine ? ` · ⛏ ${escapeHtml(lot.mine.name)}` : ""}</p>
    <div class="lot-actions">
      ${manage && !isCenterLot(home, cx, cy) ? `<button type="button" id="set-center-lot" title="A vila passa a abrir neste lote">★ Tornar este lote o central</button>` : ""}
      <button type="button" id="export-village-map">Foto da vila inteira</button>
    </div>
    ${over > 0 ? `<p class="lot-over">⚠ ${over} lote(s) acima do limite de ${escapeHtml(scale.label)} (${scale.lots}). Eles continuam, mas não dá para abrir novos até a vila subir de escala.</p>` : !room ? `<p class="lot-over">Limite de lotes de ${escapeHtml(scale.label)} atingido. Para expandir, a vila precisa subir de escala.</p>` : ""}
    <small id="village-lots-message"></small>`;
}
document.getElementById("village-lots").addEventListener("click", event => {
  if (event.target.closest("#export-village-map")) { exportVillageMap(); return; }
  if (event.target.closest("#set-center-lot")) { setCenterLot(event.target.closest("#set-center-lot")); return; }
  const button = event.target.closest("[data-lot]");
  if (!button || button.disabled) return;
  const [dx, dy] = button.dataset.lot.split(",").map(Number);
  goToLot(dx, dy);
});
async function setCenterLot(button) {
  const home = villageHome;
  const { dx, dy } = lotOf(currentRegion);
  if (!canManageVillage(home) || !hasLot(dx, dy) || isCenterLot(home, dx, dy)) return;
  button.disabled = true;
  try {
    const centerLot = lotKey(dx, dy);
    await updateDoc(doc(db, "map_locations", home.id), { centerLot });
    home.centerLot = centerLot; if (currentRegion !== home) currentRegion.centerLot = centerLot;
    const item = locations.find(location => location.id === home.id); if (item) item.centerLot = centerLot;
    renderLotNav();
    document.getElementById("village-lots-message").textContent = "★ Pronto: a vila agora abre neste lote.";
  } catch (error) {
    button.disabled = false;
    document.getElementById("village-lots-message").textContent = `Não foi possível mudar o lote central: ${error.message}`;
  }
}
function updateLotsInfo() {
  const info = document.getElementById("region-lots");
  const home = homeOf(currentRegion);
  if (!info) return;
  if (home?.type !== "vila" || home.fixedSettlement || isRuin(home)) { info.textContent = ""; return; }
  const { lots } = villageScale(home);
  info.textContent = `Lotes abertos: ${openLotCount()} de ${lots}`;
  info.classList.toggle("full", openLotCount() >= lots);
}
// Desenha as peças colocadas pelo dono (caminhos, tiles, construções) por cima do mapa base.
async function drawPieces(context, pieces, cell) {
  const uniquePaths = [...new Set([...pieces.values()].filter(type => type.startsWith("path-")))];
  const pathImages = new Map(await Promise.all(uniquePaths.map(async type => [type, await loadCanvasImage(`assets/path-tiles/${type}.png`)])));
  pieces.forEach((type, key) => {
    const [x, y] = key.split(":").map(Number);
    if (pathImages.has(type)) context.drawImage(pathImages.get(type), x * cell, y * cell, cell, cell);
    else if (type.startsWith("t:") && regionTileset) drawTile(context, regionTileset, type.slice(2), x, y, cell);
  });
  await drawVillageBuildings(context, pieces, cell, villageHome || homeOf(currentRegion));
}
// Foto única com todos os lotes da vila lado a lado.
async function exportVillageMap() {
  const home = villageHome;
  const button = document.getElementById("export-village-map");
  if (!home || !button) return;
  const originalText = button.textContent;
  button.disabled = true; button.textContent = "Montando a foto…";
  try {
    regionTileset ||= await loadTileset();
    const keys = [[0, 0], ...[...villageLots.values()].map(lot => [lot.dx, lot.dy])];
    const xs = keys.map(k => k[0]), ys = keys.map(k => k[1]);
    const minX = Math.min(...xs), minY = Math.min(...ys), spanX = Math.max(...xs) - minX + 1, spanY = Math.max(...ys) - minY + 1;
    const cell = Math.max(6, Math.min(34, Math.floor(9000 / (50 * Math.max(spanX, spanY)))));
    const canvas = document.createElement("canvas"); canvas.width = spanX * 50 * cell; canvas.height = spanY * 50 * cell;
    const context = canvas.getContext("2d");
    context.fillStyle = "#101826"; context.fillRect(0, 0, canvas.width, canvas.height);
    for (const [dx, dy] of keys) {
      const lot = villageLots.get(lotKey(dx, dy));
      const model = lot ? { zone:lot.zone, terrain:lot.terrain, objects:lot.objects, buildings:[], pathRow:lot.pathRow ?? undefined } : await buildRegionModel(home, regionTileset);
      const tile = document.createElement("canvas");
      renderRegionMap(tile, model, regionTileset);
      let pieces = new Map();
      if (lot) (lot.pieces || []).forEach(piece => pieces.set(`${piece.x}:${piece.y}`, piece.type));
      else if (currentRegion === home) pieces = regionPieces;
      else {
        try { const snap = await getDoc(doc(db, "map_region_designs", home.id)); if (snap.exists()) (snap.data().pieces || []).forEach(piece => pieces.set(`${piece.x}:${piece.y}`, piece.type)); } catch {}
      }
      if (lot && currentRegion?.lot && currentRegion.lot.dx === dx && currentRegion.lot.dy === dy) pieces = regionPieces;
      const tileContext = tile.getContext("2d"); tileContext.imageSmoothingEnabled = false;
      if (showRegionCollect) {
        const place = lot ? lotLocation(home, dx, dy) : home;
        const collect = await collectAt(place, model, regionTileset).catch(() => null);
        if (collect) drawCollect(tileContext, visibleCollectSpots(collect, pieces, regionTileset.manifest), regionTileset, 34);
      }
      await drawPieces(tileContext, pieces, 34);
      context.drawImage(tile, (dx - minX) * 50 * cell, (dy - minY) * 50 * cell, 50 * cell, 50 * cell);
    }
    downloadCanvas(canvas, `${safeMapFileName(home.name)}-vila-inteira.png`);
  } catch (error) { alert(`Não foi possível montar a foto da vila: ${error.message}`); }
  finally { button.disabled = false; button.textContent = originalText; }
}
// Ícones montados com as construções dos tiles (assets/map-icons, gerados por gerar-icones.py).
const TILE_ICONS = { dojo:1, territorio:1, ponto:1, evento:1, bandidos:1, covil:1, esconderijo:1, ruinas:1, santuario:1, adm:1 };
function placeLabel(item) {
  return item?.type === "vila" ? villageScale(item).label : typeLabel(item?.type);
}
function locationIcon(type, item = null) {
  const safeType = iconType(type);
  if (safeType === "vila") {
    const scale = villageScale(item);
    return `<span class="map-location-icon tile-icon village-icon" data-type="vila" data-scale="${scale.id}"><img src="assets/map-icons/vilas/${scale.id}-${villageColor(item).id}.png?v=predios2" alt="" draggable="false"></span>`;
  }
  if (ROAD_STOPS[safeType]) return `<span class="map-location-icon tile-icon village-icon stop-icon" data-type="${safeType}"><img src="assets/map-icons/tipo-${safeType}.png?v=paradas1" alt="" draggable="false"></span>`;
  if (item?.territorio) {
    const flag = banditState[item.id]?.fichaId ? `<i class="territory-flag" style="background:${CORES[banditState[item.id].cor]}"></i>` : "";
    return `<span class="map-location-icon tile-icon territory-icon" data-type="bandidos"><img src="assets/map-icons/tipo-bandidos.png?v=icones1" alt="" draggable="false">${flag}</span>`;
  }
  if (TILE_ICONS[safeType]) return `<span class="map-location-icon tile-icon" data-type="${safeType}"><img src="assets/map-icons/tipo-${safeType}.png?v=icones1" alt="" draggable="false"></span>`;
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
const COMPACT_SCREEN = "(max-width:760px), (max-height:480px) and (pointer:coarse)";
const isCompactScreen = () => window.matchMedia(COMPACT_SCREEN).matches;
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

// Apontamento temporário: não grava no Firebase, em URL ou no armazenamento local.
const coordinateForm = document.getElementById("map-coordinate-form");
const coordinatePointer = document.getElementById("map-coordinate-pointer");
const coordinateMessage = document.getElementById("map-coordinate-message");
coordinateForm.addEventListener("submit", event => {
  event.preventDefault();
  const rawX = document.getElementById("map-coordinate-x").value.trim();
  const rawY = document.getElementById("map-coordinate-y").value.trim();
  const x = Number(rawX.replace(",", "."));
  const y = Number(rawY.replace(",", "."));
  if (!rawX || !rawY || !Number.isFinite(x) || !Number.isFinite(y) || x < 0 || x > 100 || y < 0 || y > 100) {
    coordinateMessage.textContent = "Informe X e Y entre 0 e 100. Ex.: 47,1 e 37,6.";
    return;
  }
  coordinatePointer.style.left = `${x}%`;
  coordinatePointer.style.top = `${y}%`;
  const label = document.createElement("span");
  label.textContent = `X ${x.toLocaleString("pt-BR", { maximumFractionDigits:2 })} · Y ${y.toLocaleString("pt-BR", { maximumFractionDigits:2 })}`;
  coordinatePointer.replaceChildren(label);
  coordinatePointer.hidden = false;
  if (zoom < .65) setZoom(.75);
  focusLocation({ x, y });
  coordinateMessage.textContent = "Ponto temporário no mapa. Nada foi registrado.";
});
document.getElementById("map-coordinate-clear").addEventListener("click", () => {
  coordinatePointer.hidden = true;
  coordinatePointer.replaceChildren();
  coordinateForm.reset();
  coordinateMessage.textContent = "Só aparece nesta tela; nada é registrado.";
});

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
  // Restaurante e casa de chá: chega direto na porta.
  const door = ROAD_STOPS[homeOf(location).type] && spawns.find(item => item.name.startsWith("Porta:"));
  const spawn = door || spawns.find(isEntrance) || spawns[0];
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
  document.getElementById("region-biome").innerHTML = `${regionModel?.conves ? "🌊 Alto-mar" : `${zone.icon} ${zone.name}`} · Você está em: ${escapeHtml(currentSpawn.name)}`;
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
const hereKey = () => `shogun-jidai:mapa:aqui:${currentFichaId || currentUser?.uid || "anon"}`;
let hereLocationId = null;
function readHere() { try { hereLocationId = localStorage.getItem(hereKey()); } catch { hereLocationId = null; } }
function saveHere(location) {
  if (!location || String(location.id).startsWith("pending-")) return;
  hereLocationId = location.id;
  try { localStorage.setItem(hereKey(), location.id); } catch {}
  document.querySelectorAll(".map-marker.is-here").forEach(item => item.classList.remove("is-here"));
  markers.querySelector(`.map-marker[data-id="${CSS.escape(location.id)}"]`)?.classList.add("is-here");
  document.getElementById("go-here").hidden = false;
  window.dispatchEvent(new Event("map-knowledge-changed"));
  scheduleHereUpdate();
}
const hereLocation = () => locations.find(item => item.id === hereLocationId);
const clanSlug = value => String(value ?? "").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
const ownClanBase = () => currentFicha?.origem?.tipo === "errante" ? null : clanBases.find(base => clanSlug(base.clan) === clanSlug(currentFicha?.cla));
// Clã global: não tem região própria, então não está em clas_pontos nem em clas_errantes.
const isGlobalClan = clan => Boolean(clan && zonasMundo) && ![...(zonasMundo.clas_pontos || []), ...(zonasMundo.clas_errantes || [])].some(item => clanSlug(item.cla) === clanSlug(clan));
const ownSettlement = () => {
  const { origem, cla } = currentFicha || {};
  if (origem?.tipo === "errante") return errantSettlements.find(item => item.area === origem.area);
  return origem?.tipo === "cla" && isGlobalClan(cla) ? globalDistricts.find(item => item.area === origem.area) : null;
};
const ownStartingPlace = () => ownSettlement() || ownClanBase();

async function loadClanBases() {
  zonasMundo ||= await fetch("data/zonas-mundo.json?v=errantes1").then(response => {
    if (!response.ok) throw new Error("Catálogo das bases de clã indisponível.");
    return response.json();
  });
  clanBases = (zonasMundo.clas_pontos || []).map(base => ({
    id:`base-cla-${clanSlug(base.cla)}`, type:"vila", clanBase:true, clan:base.cla,
    name:base.nome_local || base.cla, description:base.descricao || "Base do clã", scale:base.escala || "povoado",
    x:base.x, y:base.y, area:base.area, categoria:base.categoria, lider:base.lider
  }));
  const [errantes, bairros] = await Promise.all(["data/assentamentos-errantes.json?v=1", "data/bairros-globais.json?v=1"].map(url => fetch(url).then(response => {
    if (!response.ok) throw new Error(`${url} indisponível.`);
    return response.json();
  })));
  globalDistricts = bairros.map(item => ({ ...item, type:"vila", fixedSettlement:true, globalDistrict:true, scale:"assentamento" }));
  errantSettlements = errantes.map(item => ({ ...item, type:"vila", fixedSettlement:true, scale:"assentamento", categoria:"errante",
    conselheiros:(zonasMundo.clas_errantes || []).filter(clan => clan.area === item.area && clan.conselheiro && !clan.bloqueado).map(clan => ({ ...clan.conselheiro, cla:clan.cla })) }));
}
// Sem o arquivo das paradas o mapa continua abrindo, só sem elas.
async function loadRoadStops() {
  try {
    const response = await fetch("data/paradas.json?v=1");
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    roadStops = await response.json();
  } catch (error) { console.warn("Restaurantes e casas de chá indisponíveis:", error); }
}
// Territórios de bandidos: sem o arquivo ou sem o banco, o mapa abre sem eles.
async function loadBanditPlaces() {
  try { [banditPlaces, banditState] = await Promise.all([carregarLugares(), lerEstado()]); }
  catch (error) { console.warn("Territórios de bandidos indisponíveis:", error); }
}
const banditLocations = () => banditPlaces.map(place => ({ id:place.id, type:"bandidos", territorio:place, area:place.area, x:place.x, y:place.y,
  name:banditState[place.id]?.nome || place.nome, description:PADROES[place.padrao].entrada }));
async function reloadBanditState() {
  banditState = await lerEstado();
  const fresh = new Map(banditLocations().map(item => [item.id, item]));
  locations = locations.map(item => fresh.get(item.id) || item);
  renderLocations(document.getElementById("map-search").value);
  return banditState;
}
const banditContext = location => ({ lugar:location.territorio, estado:banditState, icone:() => locationIcon("bandidos", location), ficha:currentFicha, fichaId:currentFichaId,
  uid:currentUser.uid, admin:isAdmin, rota:arrivalRoute(location), registro:banditState[location.id],
  entrar:() => openRegion(locations.find(item => item.id === location.id), { inside:true }), mudou:reloadBanditState });
// Povoado de clã gravado no banco (map_locations com "cla") assume o lugar do ponto fixo do clã.
function mergeClanVillages(saved) {
  clanBases = clanBases.map(base => {
    const village = saved.find(item => item.cla && clanSlug(item.cla) === clanSlug(base.clan));
    if (!village) return base;
    if (hereLocationId === base.id) hereLocationId = village.id;
    return { ...base, ...village, clanBase:true };
  });
}
const isClanVillage = home => Boolean(home?.cla) && !String(home.id).startsWith("base-");
function clanVillageModel(home, manifest) {
  const sizes = Object.fromEntries(VILLAGE_BUILDING_BY_ID);
  sizes.t = manifest.buildings;
  if (home.ruinaDoCla) return clanRuins({ cla:home.ruinaDoCla, area:home.area, categoria:"errante" }, sizes, Number(home.limpeza) || 0);
  return clanVillage({ cla:home.cla, area:home.area, categoria:home.categoria }, sizes);
}
function openClanBase(clan) {
  const base = clanBases.find(item => clanSlug(item.clan) === clanSlug(clan));
  if (!base || !canSeeMapPoint(base) || placing || fogPlacing) return;
  if (routeMode) { addRoutePoint(base); return; }
  closeSheet(); focusLocation(base); if (isInsider(base)) saveHere(base); openRegion(base);
}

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
    .filter(item => !item.privateSecret && canSeeMapPoint(item))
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
  const home = ownStartingPlace();
  chip.innerHTML = `<span class="map-here-biome" title="${escapeHtml(biome.tip)}">${biome.icon}</span><span><span class="map-here-view">${viewing}</span>${hereLine}${home ? `<span class="map-here-view">${home.globalDistrict ? "Seu bairro" : home.fixedSettlement ? "Seu assentamento" : "Seu clã"}: <strong>${escapeHtml(home.name)}</strong></span>` : ""}</span>`;
}

function renderLocations(filter = "") {
  const visible = locations.filter(item => `${item.name} ${item.type} ${item.description}`.toLowerCase().includes(filter.toLowerCase()))
    .filter(canSeeMapPoint);
  const listed = visible.filter(item => locationListScope === "mine"
    ? isOwnLocation(item)
    : !item.privateSecret && !String(item.id).startsWith("pending-"));
  const markerLocations = locationListScope === "mine" ? listed : visible;
  const radiusWidth = (BIJUU_ACTIVATION_RADIUS_KM * 2 / WORLD_MAP.widthKm) * WORLD_MAP.width;
  const radiusHeight = (BIJUU_ACTIVATION_RADIUS_KM * 2 / WORLD_MAP.heightKm) * WORLD_MAP.height;
  const activeRadius = isAdmin && activeBijuuState ? `<span class="bijuu-active-radius" style="left:${Number(activeBijuuState.x)}%;top:${Number(activeBijuuState.y)}%;width:${radiusWidth / WORLD_MAP.width * 100}%;height:${radiusHeight / WORLD_MAP.height * 100}%" title="Raio ativo: ${BIJUU_ACTIVATION_RADIUS_KM} km"></span>` : "";
  const territories = territoryLayer(visible.filter(item => item.type === "vila" && !item.clanBase && !item.fixedSettlement && !isRuin(item)));
  markers.innerHTML = territories + activeRadius + markerLocations.filter(item => !item.clanBase).map(item => `<button class="map-marker${item.id === hereLocationId ? " is-here" : ""}" data-id="${escapeHtml(item.id)}" data-type="${escapeHtml(item.type)}"${item.territorio ? " data-territory" : ""}${item.area ? ` data-area="${escapeHtml(item.area)}"` : ""} style="left:${Number(item.x)}%;top:${Number(item.y)}%" title="${escapeHtml(item.name)} · ${formatPoint(item)}">${locationIcon(item.type, item)}<span>${escapeHtml(item.name)}</span><em class="map-here-badge">Você está aqui</em></button>`).join("");
  document.getElementById("location-list").innerHTML = listed.length ? listed.map(item => `<button class="location-card" data-id="${escapeHtml(item.id)}">${locationIcon(item.type, item)}<span><strong>${escapeHtml(item.name)}</strong><small>${escapeHtml(placeLabel(item))} · ${escapeHtml(item.creatorNick || "Mundo Ninja")}</small>${occupantList(item).length ? `<small>${occupantList(item).map(key => OCCUPANT_LABELS[key]).join(" · ")}</small>` : ""}<small class="location-coordinates">${formatPoint(item)}${isAdmin && activeBijuuState ? `<br>Distância até a Bijuu ativa: ≈ ${pointDistanceKm(item, activeBijuuState).toLocaleString("pt-BR")} km` : ""}</small></span></button>`).join("") : `<p>Nenhum ${locationListScope === "mine" ? "local seu" : "local global"} encontrado.</p>`;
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
    if (item) { closeSheet(); focusLocation(item); if (isInsider(item) && !item.territorio) saveHere(item); openRegion(item); }
  }));
  document.getElementById("go-here").hidden = !hereLocation();
  const home = ownStartingPlace();
  const homeButton = document.getElementById("go-clan");
  homeButton.hidden = !home;
  homeButton.textContent = home?.globalDistrict ? "Casa" : home?.fixedSettlement ? "Base" : "Clã";
  homeButton.title = home?.globalDistrict ? "Ir para o meu bairro" : home?.fixedSettlement ? "Ir para o assentamento de origem" : "Ir para a base do meu clã";
  homeButton.setAttribute("aria-label", homeButton.title);
  window.dispatchEvent(new Event("map-knowledge-changed"));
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

// Rotas novas guardam a ficha que traçou; as antigas, só a conta.
const isOwnRoute = route => route.createdBy === currentUser?.uid && (route.routeFichaId || currentUser.uid) === currentFichaId;
function routesInCurrentScope() {
  if (routeListScope === "pending" && isAdmin) return worldRoutes.filter(routeHasPendingScene);
  if (routeListScope === "mine") return [...worldRoutes.filter(route => isOwnRoute(route) || route.companheiros?.includes(currentFichaId) || (route.type !== "commercial" && traveledBy(route))), ...sharedRoutes()];
  return worldRoutes.filter(route => route.type === "commercial");
}

// Encontros de estrada (rota-encontros.js): marcados no caminho até a cena ser aprovada.
let encounterBands = null, encounterLoad = null;
function loadEncounterData() {
  return encounterLoad ||= Promise.all(["data/zonas-mundo.json?v=errantes1", "data/coleta-mundo.json?v=origem1"].map(url => fetch(url).then(response => {
    if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
    return response.json();
  }))).then(([zones, collect]) => { zonasMundo ||= zones; encounterBands = collect.faixas; renderRoutes(); })
    .catch(error => { encounterLoad = null; console.warn("Encontros da rota indisponíveis", error); });
}
const encountersOf = route => encounterBands && zonasMundo ? routeEncounters(route, zonasMundo.areas, encounterBands) : [];
const encounterPins = route => route.sceneApproved === true ? "" : encountersOf(route).map((item, index) =>
  `<g class="route-encounter${item.elite ? " elite" : ""}" data-encounter-route="${escapeHtml(route.id)}" data-encounter="${index}" role="button" tabindex="0" aria-label="${escapeHtml(encounterText(item))}" transform="translate(${item.x} ${item.y}) scale(${WORLD_MAP.height / WORLD_MAP.width} 1)"><circle/><text>${item.rank}</text></g>`).join("");
const encounterWho = item => item.papeis.length > 1 ? `${item.papeis.length} bandidos` : "Bandido";
// Mapa local do encontro: um trecho da estrada, com os inimigos dele. Sai todo da rota; nada é lido nem gravado no banco.
const encounterPlace = ({ route, item, index }) => ({ id:`encontro-${route.id}-${index}`, type:"fogueira", encontro:item, x:item.x, y:item.y,
  name:`Encontro ${index + 1}: ${encounterWho(item)} rank ${item.rank}`,
  description:`${item.area}, por volta do km ${item.km.toLocaleString("pt-BR")} da rota “${route.name || "Rota"}”. Conte na cena: lutar, fugir ou negociar.` });
function encounterModel(location, manifest) {
  const area = worldAreaAt(location);
  if (area && area.categoria !== "mar") {
    const model = generateRegionMap(location, manifest, { zone:zoneById(AREA_ZONE[area.id]) });
    const center = model.spawns.at(-1);
    return { ...model, spawns:model.spawns.map(spawn => spawn === center && !isEntrance(spawn) ? { ...spawn, name:"Fogueira da estrada" } : spawn) };
  }
  // No mar, o encontro é no convés do barco.
  const deck = (x, y) => y >= 20 && y <= 29 && x >= 12 + Math.max(0, 22 - y, y - 27) && x <= 37 - Math.abs(y - 24.5);
  const objects = {};
  for (let y = 20; y < 30; y++) for (let x = 10; x < 40; x++) if (deck(x, y)) objects[`${x},${y}`] = (x + y) % 5 ? "piso-madeira-1" : "piso-madeira-2";
  return { zone:"costa", terrain:Array(50).fill("w".repeat(50)), objects, buildings:[], conves:deck,
    startPieces:[[15, 22, "barril"], [15, 23, "barril"], [15, 26, "caixa"], [16, 27, "sacos"], [31, 22, "lampiao"], [31, 27, "lampiao"], [24, 24, "bandeira"]].map(([x, y, tile]) => ({ x, y, type:`t:${tile}` })),
    spawns:[{ x:18, y:25, name:"Convés do barco" }] };
}
// Os inimigos ficam juntos: em volta da fogueira, na estrada, ou na frente do convés.
function encounterSpots(location, model, manifest) {
  const { papeis, rank, origem } = location.encontro, groups = new Map(), spots = [], taken = new Set((model.startPieces || []).map(piece => `${piece.x},${piece.y}`));
  const fire = Object.entries(model.objects).find(([, name]) => name === "fogueira")?.[0].split(",").map(Number);
  const [cx, cy] = model.conves ? [28, 25] : fire || [25, 25];
  const cells = [];
  for (let y = 3; y < 47; y++) for (let x = 3; x < 47; x++) cells.push({ x, y, far:Math.hypot(x - cx, y - cy) });
  const free = ({ x, y, far }) => far >= 1.5 && !taken.has(`${x},${y}`) && (model.conves ? model.conves(x, y) : !model.objects[`${x},${y}`] && "gtsp".includes(model.terrain[y][x]));
  cells.sort((a, b) => a.far - b.far);
  papeis.forEach(papel => {
    const tile = `inimigo-${clanSlug(papel)}-${rank.toLowerCase()}`, spot = manifest.tiles[tile] && cells.find(free);
    if (!spot) return;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) taken.add(`${spot.x + dx},${spot.y + dy}`);
    if (!groups.has(tile)) groups.set(tile, { kind:"perigo", gang:true, elite:rank === "A", tile, tiles:[tile], nome:"Bandido", ranks:rank, items:[], origem, papeis:[papel] });
    spots.push({ x:spot.x, y:spot.y, tile, group:groups.get(tile) });
  });
  return spots;
}
const encounterList = route => {
  const list = encountersOf(route);
  return list.length ? `<div class="route-encounters"><b>⚔ Encontros no caminho</b><ol>${list.map(item => `<li>${escapeHtml(encounterText(item))}</li>`).join("")}</ol><small>Conte cada um na cena: lutar, fugir ou negociar.</small></div>` : "";
};

function renderRoutes() {
  const svg = document.getElementById("map-routes");
  const scopedRoutes = routesInCurrentScope();
  if (!encounterBands && scopedRoutes.some(route => route.diaSorteio)) loadEncounterData();
  svg.innerHTML = scopedRoutes.map(route => {
    const points = route.points?.length >= 2 ? route.points : [route.start, route.end].filter(Boolean);
    if (points.length < 2) return "";
    const path = route.points?.length >= 2 ? routePath(points) : legacyRouteCurve(route.start, route.end);
    const distance = Number(route.distanceKm || routeDistance(points));
    const label = routeLabelPoint(points);
    return `<path class="world-route ${escapeHtml(route.type || "trail")}${routeHasPendingScene(route) ? " scene-pending" : ""}${route.shared ? " shared" : ""}" data-route-id="${escapeHtml(route.id)}" d="${path}"></path><text class="route-distance" x="${label.x}" y="${label.y-1}">≈ ${distance.toLocaleString("pt-BR")} km</text>${encounterPins(route)}`;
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
  // Círculo do encontro: passar o mouse diz quem está ali; clicar, tocar ou apertar Enter abre o mapa do trecho.
  svg.querySelectorAll("[data-encounter]").forEach(pin => {
    const find = () => {
      const route = scopedRoutes.find(item => item.id === pin.dataset.encounterRoute), item = route && encountersOf(route)[pin.dataset.encounter];
      return item && { route, item, index:Number(pin.dataset.encounter) };
    };
    const show = () => {
      const found = find();
      if (!found || routeMode) return;
      const { route, item } = found;
      tooltip.innerHTML = `<strong>⚔ ${encounterWho(item)} · rank ${item.rank}</strong><span>${escapeHtml(item.papeis.join(", "))}</span><span>${escapeHtml(item.area)}</span><span>Por volta do km ${item.km.toLocaleString("pt-BR")} da rota “${escapeHtml(route.name || "Rota")}”</span><span>Clique para ver o lugar.</span>`;
      tooltip.hidden = false;
      const spot = pin.getBoundingClientRect(), box = tooltip.getBoundingClientRect();
      tooltip.style.left = `${Math.max(8, Math.min(spot.right + 8, window.innerWidth - box.width - 8))}px`;
      tooltip.style.top = `${Math.max(8, Math.min(spot.bottom + 8, window.innerHeight - box.height - 8))}px`;
    };
    const hide = () => { tooltip.hidden = true; };
    const open = () => { const found = find(); hide(); if (found) { closeSheet(); openRegion(encounterPlace(found)); } };
    pin.addEventListener("pointermove", event => { if (event.pointerType === "mouse" && !event.buttons && tooltip.hidden) show(); });
    pin.addEventListener("pointerleave", hide);
    pin.addEventListener("focus", () => { if (pin.matches(":focus-visible")) show(); });
    pin.addEventListener("blur", hide);
    // Traçando rota ou escolhendo um ponto, o clique continua valendo para o mapa.
    pin.addEventListener("click", event => { if (routeMode || placing || fogPlacing) return; event.stopPropagation(); open(); });
    pin.addEventListener("keydown", event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); open(); } });
  });
  if (routeDraft.length) svg.insertAdjacentHTML("beforeend", `<path class="world-route-draft" d="${routePath(routeDraft)}"/>${routeDraft.map(point => `<circle class="route-draft-point" cx="${point.x}" cy="${point.y}" r=".55" fill="#fff"/>`).join("")}`);
  const routeList = document.getElementById("route-list");
  routeList.innerHTML = scopedRoutes.length ? scopedRoutes.map(route => {
    const points = route.points?.length >= 2 ? route.points : [route.start,route.end].filter(Boolean);
    const canDelete = isAdmin || (route.createdBy === currentUser?.uid && !routeHasPendingScene(route));
    const visibility = route.type === "commercial" ? "Pública" : route.shared ? "Compartilhada" : route.createdBy === currentUser?.uid ? "Pessoal" : route.companheiros?.includes(currentFichaId) ? "Você vai junto" : "Você passou por ela";
    return `<article class="route-card"><strong>${escapeHtml(route.name || "Rota")}</strong><small>${typeNames[route.type] || "Trilha"} · ${visibility}</small><small class="route-coordinates">Início: ${formatPoint(points[0])}<br>Destino: ${formatPoint(points.at(-1))}</small><small>Distância total: ≈ ${Number(route.distanceKm || routeDistance(points)).toLocaleString("pt-BR")} km</small>${routeSceneLine(route)}${encounterList(route)}${bijuuDistanceDetails(points.at(-1))}${!route.shared && route.type !== "commercial" && route.createdBy === currentUser?.uid && !route.commercialRequest ? `<button data-commercial-request="${escapeHtml(route.id)}">Pedir para virar comercial</button>` : ""}${isAdmin && !route.shared && route.type !== "commercial" && route.commercialRequest ? `<button data-commercial-approve="${escapeHtml(route.id)}">Aprovar como comercial</button>` : ""}${canDelete && !route.shared ? `<button data-delete-route="${escapeHtml(route.id)}">Apagar rota</button>` : ""}</article>`;
  }).join("") : `<p>${routeListScope === "pending" ? "Nenhuma pendência de rota." : `Nenhuma ${routeListScope === "mine" ? "rota sua" : "rota global"}.`}</p>`;
  routeList.querySelectorAll("[data-commercial-request],[data-commercial-approve]").forEach(button => button.addEventListener("click", async () => {
    const id = button.dataset.commercialRequest || button.dataset.commercialApprove;
    const route = worldRoutes.find(item => item.id === id);
    if (!route) return;
    button.disabled = true;
    const change = button.dataset.commercialApprove
      ? { type:"commercial", commercialRequest:false, commercialApprovedBy:currentUser.uid, commercialApprovedAt:serverTimestamp() }
      : { commercialRequest:true, commercialRequestedAt:serverTimestamp() };
    try { await updateDoc(doc(db, "map_routes", id), change); Object.assign(route, change); renderRoutes(); }
    catch (error) { button.disabled = false; alert(`Não foi possível: ${error.message}`); }
  }));
  routeList.querySelectorAll("[data-delete-route]").forEach(button => button.addEventListener("click", async () => {
    if (!confirm("Apagar esta rota permanentemente?")) return;
    button.disabled = true;
    try {
      await deleteDoc(doc(db,"map_routes",button.dataset.deleteRoute));
      worldRoutes = worldRoutes.filter(route => route.id !== button.dataset.deleteRoute);
      renderRoutes();
      renderFog(); renderLocations(document.getElementById("map-search").value);
    } catch (error) { button.disabled=false; alert(`Não foi possível apagar: ${error.message}`); }
  }));
  renderFog();
}

async function loadRoutes() {
  if (isAdmin) {
    const routesRef = collection(db, "map_routes");
    const [snapshot, pending] = await Promise.all([
      getDocs(query(routesRef, limit(150))),
      getDocs(query(routesRef, where("scenePending", "==", true)))
    ]);
    worldRoutes = [...new Map([...snapshot.docs, ...pending.docs].map(item => [item.id, { id:item.id, ...item.data() }])).values()];
  } else {
    const [commercialSnapshot, personalSnapshot, traveledSnapshot] = await Promise.all([
      getDocs(query(collection(db, "map_routes"), where("type", "==", "commercial"), limit(150))),
      getDocs(query(collection(db, "map_routes"), where("createdBy", "==", currentUser.uid))),
      getDocs(query(collection(db, "map_routes"), where("travelers", "array-contains", currentUser.uid), limit(150))).catch(() => ({ docs:[] }))
    ]);
    const merged = new Map();
    [...commercialSnapshot.docs, ...personalSnapshot.docs, ...traveledSnapshot.docs].forEach(item => merged.set(item.id, { id:item.id, ...item.data() }));
    worldRoutes = [...merged.values()];
  }
  renderRoutes();
}

// ---------- Nuvem do mapa mundi (v=nuvem1) ----------
// Regra do Sr. Queiroz (09/12): um pedaço do mapa só perde a nuvem quando é liberado (ADM)
// ou quando há uma rota desenhada ali, e a rota só revela se estiver ligada a uma cena APROVADA.
// "Cena" = pedido de "Solicitar XP" (xp_requests, com link da cena); aprovada = ADM terminou a avaliação.
// Ajuste 09/12: só descobre o caminho quem PASSOU pela rota (autor ou participante da cena aprovada = travelers)
// ou quem recebeu o mapa compartilhado (map_shares). Rota comercial: a linha aparece para todos, mas a nuvem continua.
// Compartilhar com o grupo (clã / vila / reino) exige a vila ter o prédio abaixo; com um viajante (nick) é sempre livre.
const SHARE_GROUP_BUILDING = "arquivo-da-vila";
const FOG_ROUTE_KM = 60;          // largura que a rota abre para cada lado do caminho
const FOG_KM_PER_UNIT = WORLD_MAP.widthKm / 150; // viewBox 150x100 = 6000x4000 km (escala igual nos dois eixos)
const SCENE_APPROVED = ["completed", "approved"];
const fogActive = () => fogEnabled && (!isAdmin || fogPreview);
const myFichaIds = () => [currentFichaId || currentUser?.uid].filter(Boolean);
const toKm = point => ({ x:Number(point.x) / 100 * WORLD_MAP.widthKm, y:Number(point.y) / 100 * WORLD_MAP.heightKm });
const routePoints = route => route.points?.length >= 2 ? route.points : [route.start, route.end].filter(Boolean);
const revealsForMe = () => [
  ...startingReveals(),
  ...fogReveals.filter(item => item.forAll || myFichaIds().includes(item.fichaId)),
  ...receivedShares.flatMap(share => share.reveals || [])
];
const traveledBy = route => (route.travelers || []).some(id => myFichaIds().includes(id))
  || (!route.travelers?.length && myFichaIds().includes(route.createdBy));
const routeHasPendingScene = route => (route.scenePending === true || Boolean(route.sceneId)) && route.sceneApproved !== true;
const routeRevealsFog = route => route.shared === true || (route.sceneApproved === true && traveledBy(route))
  || (routeHasPendingScene(route) && route.scenePending === true
    && (route.routeFichaId === currentFichaId && route.createdBy === currentUser?.uid || route.companheiros?.includes(currentFichaId)));
// Rotas pessoais que chegaram por compartilhamento (cópia do caminho, só leitura).
const sharedRoutes = () => {
  const seen = new Set(worldRoutes.map(route => route.id));
  return receivedShares.flatMap(share => (share.routes || []).map(route => ({ ...route, shared:true, sharedBy:share.fromNick || "alguém" })))
    .filter(route => !seen.has(route.id) && seen.add(route.id));
};
const discoveredRoutes = () => [...worldRoutes, ...sharedRoutes()].filter(routeRevealsFog);

function segmentDistanceKm(p, a, b) {
  const dx = b.x - a.x, dy = b.y - a.y;
  const t = dx || dy ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy))) : 0;
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
}
function isRevealed(point) {
  const p = toKm(point);
  if (revealsForMe().some(item => Math.hypot(p.x - toKm(item).x, p.y - toKm(item).y) <= Number(item.radiusKm || 0))) return true;
  return discoveredRoutes().some(route => {
    const pts = routePoints(route).map(toKm);
    return pts.slice(1).some((b, index) => segmentDistanceKm(p, pts[index], b) <= FOG_ROUTE_KM);
  });
}

function startingReveals() {
  const home = ownStartingPlace();
  const origin = originPoint();
  return [home || origin].filter(Boolean)
    .map(point => ({ x:point.x, y:point.y, radiusKm:150 }));
}
const originPoint = () => ownSettlement() || zonasMundo?.areas.find(area => area.id === currentFicha?.origem?.area)?.rotulo;
const locationCreatorIds = () => [...new Set([currentUser?.uid, currentFichaId].filter(Boolean))];
// Lugar criado pela ficha ativa. Os das outras fichas da mesma conta não contam.
const isOwnLocation = point => Boolean(currentUser && fichaCriadora(point, currentUser.uid, linkedFichas) === currentFichaId);
function canSeeMapPoint(point) {
  return !fogActive() || (point.id && point.id === hereLocationId)
    || isOwnLocation(point) || isRevealed(point);
}

function renderFog() {
  const svg = document.getElementById("map-fog");
  if (!svg) return;
  // <svg> não tem a propriedade .hidden: mexe direto no atributo.
  svg.toggleAttribute("hidden", !fogActive());
  window.dispatchEvent(new Event("map-knowledge-changed"));
  if (!fogActive()) { svg.innerHTML = ""; return; }
  const u = km => km / FOG_KM_PER_UNIT;
  const holes = revealsForMe().map(item => `<circle cx="${Number(item.x) * 1.5}" cy="${Number(item.y)}" r="${u(Number(item.radiusKm || 0))}" fill="url(#fog-hole)"/>`).join("");
  const paths = discoveredRoutes().map(route => {
    const d = routePath(routePoints(route).map(point => ({ x:Number(point.x) * 1.5, y:Number(point.y) })));
    return `<path d="${d}" fill="none" stroke="#000" stroke-opacity=".55" stroke-width="${u(FOG_ROUTE_KM * 2.6)}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#000" stroke-width="${u(FOG_ROUTE_KM * 2)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  }).join("");
  svg.innerHTML = `<defs>
    <radialGradient id="fog-hole"><stop offset=".7" stop-color="#000"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
    <mask id="fog-mask" maskUnits="userSpaceOnUse" x="-5" y="-5" width="160" height="110"><rect x="-5" y="-5" width="160" height="110" fill="#fff"/>${holes}${paths}</mask>
  </defs><rect x="0" y="0" width="150" height="100" fill="#07101b" fill-opacity=".62" mask="url(#fog-mask)"/>`;
}

function routeSceneLine(route) {
  if (route.shared) return `<small class="route-scene ok">🗺 Mapa compartilhado por ${escapeHtml(route.sharedBy)}</small>`;
  const commercialLine = route.type !== "commercial" && route.commercialRequest ? `<small class="route-scene wait">🏪 Pedido para virar comercial em análise pela ADM</small>` : "";
  const groupLine = route.bentoPessoas > 1 && !route.bentoDispensado ? `<small>👨‍🍳 Bento de grupo para ${Number(route.bentoPessoas)} pessoas, feito por ${escapeHtml(route.bentoCozinheiroNick)}${route.companheiroNick ? ` · viajantes: ${escapeHtml(route.viajanteNick)} e ${escapeHtml(route.companheiroNick)}` : ""}</small>` : "";
  const bentoLine = route.bentoDispensado ? '<small>Bento dispensado para esta atividade local.</small>'
    : route.bentoEmCena ? `<small>🍱 Preparar na cena: ${bentoCountLabel({ rank:route.bentoExigido, count:Number(route.bentoQuantidade) || 1 })}, ${bentoShare(route.bentoPessoas)} · <a href="${bentoHref(route.bentoExigido, worldAreaAt(routePoints(route)[0])?.categoria)}" target="_blank" rel="noopener">ver receita ↗</a></small>` : "";
  return routeSceneStatus(route) + bentoLine + groupLine + commercialLine;
}
function routeSceneStatus(route) {
  if (route.scenePending === true && !route.sceneId) {
    return `<small class="route-scene wait">⏳ Cena em andamento · ${route.companheiros?.includes(currentFichaId) ? "quem traçou a rota vincula a cena em" : "vincule esta rota em"} <a href="solicitar_xp.html">Solicitar XP</a>. Somente a ADM pode apagar a pendência.</small>`;
  }
  if (!route.sceneId) return `<small class="route-scene none">Sem cena: não tira a nuvem</small>`;
  const link = route.sceneUrl && /^https?:\/\//i.test(route.sceneUrl) ? ` · <a href="${escapeHtml(route.sceneUrl)}" target="_blank" rel="noopener noreferrer">abrir cena ↗</a>` : "";
  return route.sceneApproved === true
    ? `<small class="route-scene ok">✅ Cena aprovada: caminho sem nuvem para quem passou por ela${link}</small>`
    : `<small class="route-scene wait">⏳ Cena em análise${route.scenePending === true ? " · caminho liberado para quem está na viagem" : " · a nuvem sai quando for aprovada"}${link}. Somente a ADM pode apagar a pendência.</small>`;
}

async function loadFog() {
  try {
    const config = await getDoc(doc(db, "game_data", "mapa_nuvem"));
    fogEnabled = config.exists() && config.data().ativa === true;
  } catch (error) { console.warn("Configuração da nuvem indisponível", error); }
  try {
    const reveals = await getDocs(query(collection(db, "map_fog_reveals"), limit(300)));
    fogReveals = reveals.docs.map(item => ({ id:item.id, ...item.data() }));
  } catch (error) { console.warn("Pedaços liberados indisponíveis", error); fogReveals = []; }
  try {
    const shares = await getDocs(query(collection(db, "map_shares"), where("toIds", "array-contains", currentUser.uid), limit(100)));
    receivedShares = shares.docs.map(item => ({ id:item.id, ...item.data() }));
  } catch (error) { console.warn("Mapas compartilhados indisponíveis", error); receivedShares = []; }
  if (isAdmin) {
    document.getElementById("admin-fog-panel").hidden = false;
    document.getElementById("fog-enabled").checked = fogEnabled;
    renderFogAdminList();
  }
}

// Cenas que o jogador pode ligar a uma rota: os pedidos de XP que ele mesmo enviou.
async function loadMyScenes() {
  const snapshot = await getDocs(query(collection(db, "xp_requests"), where("requesterId", "==", currentUser.uid)));
  myScenes = snapshot.docs.map(item => ({ id:item.id, ...item.data() }))
    .filter(scene => scene.status !== "cancelled" && scene.tipo !== "jutsu")
    .filter(scene => (scene.requesterFichaId || scene.requesterId) === currentFichaId)
    .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
}
function fillSceneSelect() {
  const select = document.getElementById("route-scene");
  const shortText = scene => {
    const characters = Array.from(sceneSummary(scene));
    return characters.length > 24 ? `${characters.slice(0, 24).join("")}…` : characters.join("");
  };
  select.innerHTML = `<option value="">Pendente — cena em andamento</option>` + myScenes.map(scene => {
    const approved = SCENE_APPROVED.includes(scene.status);
    return `<option value="${escapeHtml(scene.id)}">${approved ? "✅ Aprovada" : "⏳ Em análise"} · ${escapeHtml(shortText(scene))}</option>`;
  }).join("");
  select.value = "";
  showRouteScenePreview();
}

const sceneSummary = scene => String(scene.summary || scene.sceneUrl || "Cena").replace(/\s+/g, " ").trim();
function showRouteScenePreview() {
  const scene = myScenes.find(item => item.id === document.getElementById("route-scene").value);
  const preview = document.getElementById("route-scene-preview");
  preview.hidden = !scene;
  preview.textContent = scene ? sceneSummary(scene) : "";
}
document.getElementById("route-scene").addEventListener("change", showRouteScenePreview);

// Quando a cena de uma rota é aprovada depois, marca a rota (a regra do Firestore confere a cena).
async function syncRouteScenes() {
  const waiting = worldRoutes.filter(route => route.sceneId && route.sceneApproved !== true && (isAdmin || route.createdBy === currentUser?.uid));
  let changed = false;
  for (const route of waiting) {
    try {
      const scene = await getDoc(doc(db, "xp_requests", route.sceneId));
      if (!scene.exists() || !SCENE_APPROVED.includes(scene.data().status)) continue;
      await updateDoc(doc(db, "map_routes", route.id), { sceneApproved:true, sceneApprovedAt:serverTimestamp() });
      route.sceneApproved = true; changed = true;
    } catch (error) { console.warn("Não foi possível conferir a cena da rota", route.id, error); }
  }
  if (changed) { renderRoutes(); renderLocations(document.getElementById("map-search").value); }
}

function renderFogAdminList() {
  const list = document.getElementById("fog-reveal-list");
  list.innerHTML = fogReveals.length ? fogReveals.map(item => `<div class="fog-reveal-card"><span>${formatPoint(item)} · ${Number(item.radiusKm)} km · ${item.forAll ? "todos" : escapeHtml(item.nick || item.fichaId)}</span><button type="button" data-fog-delete="${escapeHtml(item.id)}">Pôr nuvem de volta</button></div>`).join("") : `<p class="map-hint">Nenhum pedaço liberado ainda.</p>`;
  list.querySelectorAll("[data-fog-delete]").forEach(button => button.addEventListener("click", async () => {
    button.disabled = true;
    try {
      await deleteDoc(doc(db, "map_fog_reveals", button.dataset.fogDelete));
      fogReveals = fogReveals.filter(item => item.id !== button.dataset.fogDelete);
      renderFogAdminList(); renderFog(); renderLocations(document.getElementById("map-search").value);
    } catch (error) { button.disabled = false; alert(`Não foi possível: ${error.message}`); }
  }));
}

async function placeFogReveal(point) {
  const message = document.getElementById("fog-message");
  const radiusKm = Math.max(20, Math.min(1500, Number(document.getElementById("fog-radius").value) || 150));
  const nick = document.getElementById("fog-target").value.trim();
  message.textContent = "Liberando…";
  try {
    let target = { forAll:true, fichaId:null, nick:null };
    if (nick) {
      const snapshot = await getDocs(query(collection(db, "fichas"), where("nick", "==", nick), limit(1)));
      if (snapshot.empty) { message.textContent = `Nenhuma ficha com o nick "${nick}".`; return; }
      target = { forAll:false, fichaId:snapshot.docs[0].id, nick };
    }
    const data = { x:Number(point.x.toFixed(2)), y:Number(point.y.toFixed(2)), radiusKm, ...target, createdBy:currentUser.uid, createdAt:serverTimestamp() };
    const created = await addDoc(collection(db, "map_fog_reveals"), data);
    fogReveals.push({ id:created.id, ...data });
    message.textContent = `Pedaço liberado (${radiusKm} km) para ${nick || "todos"}.`;
    renderFogAdminList(); renderFog(); renderLocations(document.getElementById("map-search").value);
  } catch (error) { message.textContent = `Erro: ${error.message}`; }
}
// ---------- Compartilhar mapa ----------
// Copia o que o jogador descobriu (rotas por onde passou, pedaços liberados só para ele e mapas que recebeu)
// para um viajante (nick) ou para o grupo (clã / vila / reino). Quem recebe passa a ver esses pedaços.
const myVillages = () => locations.filter(item => item.type === "vila" && !item.privateSecret && !String(item.id).startsWith("pending-")
  && (isVillageOwner(item) || isVillageMember(item)));
async function villageHasBuilding(village, buildingId) {
  const has = pieces => (pieces || []).some(piece => String(piece.type || "").replace(/^v:/, "") === buildingId);
  try {
    const index = await indiceDaVila(village.id);
    if (index) return index.predios.includes(buildingId);
    const design = await getDoc(doc(db, "map_region_designs", village.id));
    if (design.exists() && has(design.data().pieces)) return true;
    const lots = await getDocs(query(collection(db, "map_village_lots"), where("locationId", "==", village.id), limit(200)));
    return lots.docs.some(lot => has(lot.data().pieces));
  } catch { return false; }
}
function sharePayload() {
  const mine = [...worldRoutes.filter(route => route.sceneApproved === true && traveledBy(route)), ...sharedRoutes()];
  return {
    routes:mine.slice(0, 120).map(route => ({ id:route.id, name:String(route.name || "Rota").slice(0, 60), type:route.type || "trail", points:routePoints(route).map(point => ({ x:Number(point.x), y:Number(point.y) })) })),
    reveals:revealsForMe().filter(item => !item.forAll).slice(0, 120).map(item => ({ x:Number(item.x), y:Number(item.y), radiusKm:Number(item.radiusKm) }))
  };
}
async function shareTargets(kind, value) {
  if (kind === "nick") {
    const snapshot = await getDocs(query(collection(db, "fichas"), where("nick", "==", value), limit(1)));
    if (snapshot.empty) throw new Error(`Nenhuma ficha com o nick "${value}".`);
    return { ids:[snapshot.docs[0].id], label:value };
  }
  if (kind === "cla") {
    if (!currentFicha?.cla) throw new Error("Sua ficha não tem clã.");
    const snapshot = await getDocs(query(collection(db, "fichas"), where("cla", "==", currentFicha.cla), limit(200)));
    return { ids:snapshot.docs.map(item => item.id), label:`clã ${currentFicha.cla}` };
  }
  const village = myVillages().find(item => item.id === value);
  if (!village) throw new Error("Escolha uma vila ou reino de que você participa.");
  return { ids:[village.creatorId, ...(village.members || [])].filter(Boolean), label:village.name };
}
function openShareDialog() {
  const villageSelect = document.getElementById("share-village");
  villageSelect.innerHTML = myVillages().map(item => `<option value="${escapeHtml(item.id)}">${escapeHtml(item.name)} · ${escapeHtml(placeLabel(item))}</option>`).join("") || `<option value="">Você não participa de nenhuma vila</option>`;
  const payload = sharePayload();
  document.getElementById("share-summary").textContent = payload.routes.length || payload.reveals.length
    ? `Vai junto: ${payload.routes.length} rota(s) por onde você passou e ${payload.reveals.length} pedaço(s) liberado(s) para você.`
    : "Você ainda não descobriu nada para compartilhar (rotas com cena aprovada ou pedaços liberados pela ADM).";
  document.getElementById("share-message").textContent = "";
  syncShareForm();
  document.getElementById("share-dialog").showModal();
}
function syncShareForm() {
  const kind = document.getElementById("share-kind").value;
  document.getElementById("share-nick-field").hidden = kind !== "nick";
  document.getElementById("share-village-field").hidden = kind !== "vila";
  document.getElementById("share-group-hint").hidden = kind === "nick";
}
async function submitShare(event) {
  event.preventDefault();
  const message = document.getElementById("share-message");
  const button = event.currentTarget.querySelector('[type="submit"]');
  const kind = document.getElementById("share-kind").value;
  const value = kind === "nick" ? document.getElementById("share-nick").value.trim() : kind === "vila" ? document.getElementById("share-village").value : "";
  const payload = sharePayload();
  if (!payload.routes.length && !payload.reveals.length) { message.textContent = "Nada para compartilhar ainda."; return; }
  if (kind === "nick" && !value) { message.textContent = "Escreva o nick do viajante."; return; }
  button.disabled = true; message.textContent = "Compartilhando…";
  try {
    if (kind !== "nick" && !isAdmin) {
      const villages = kind === "vila" ? myVillages().filter(item => item.id === value) : myVillages();
      let ok = false;
      for (const village of villages) if (await villageHasBuilding(village, SHARE_GROUP_BUILDING)) { ok = true; break; }
      if (!ok) throw new Error(`Para compartilhar com o grupo, ${kind === "vila" ? "essa vila" : "uma vila sua"} precisa ter o Arquivo da Vila construído.`);
    }
    const target = await shareTargets(kind, value);
    const toIds = [...new Set(target.ids)].filter(id => id && !myFichaIds().includes(id)).slice(0, 200);
    if (!toIds.length) throw new Error("Ninguém além de você nesse grupo.");
    await addDoc(collection(db, "map_shares"), {
      fromUid:currentUser.uid, fromNick:currentFicha?.nick || "", toKind:kind, toLabel:target.label, toIds,
      ...payload, createdAt:serverTimestamp()
    });
    message.textContent = `Mapa compartilhado com ${target.label} (${toIds.length} pessoa(s)).`;
  } catch (error) { message.textContent = error.message; }
  finally { button.disabled = false; }
}

function stopFogPlacing() {
  fogPlacing = false;
  document.getElementById("fog-help").hidden = true;
  document.getElementById("fog-place").classList.remove("active");
  document.getElementById("fog-place").textContent = "Liberar pedaço no mapa";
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
    const collectCanvas = document.querySelector("#region-grid canvas.region-collect-layer");
    if (collectCanvas) context.drawImage(collectCanvas, 0, 0, size, size);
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
    await drawVillageBuildings(context, regionPieces, cell, homeOf(currentRegion));
    downloadCanvas(canvas, `${safeMapFileName(currentRegion.name)}-mapa-local.png`);
  } catch (error) { alert(`Não foi possível gerar a foto do mapa local: ${error.message}`); }
  finally { button.disabled = false; button.textContent = originalText; }
}

function stopRouteMode() {
  routeMode = false; routeDraft = []; routeHelpTurn++;
  document.getElementById("route-help").hidden = true;
  document.getElementById("open-route").textContent = "Traçar rota";
  document.getElementById("undo-route").hidden = true;
  document.getElementById("finish-route").hidden = true;
  renderRoutes();
}

function addRoutePoint(point) {
  if (routeDraft.length >= 30) return;
  routeDraft.push(point);
  syncRouteDraft();
}

// Atualiza a ajuda e os botões do traçado e diz, a cada ponto, qual bento o caminho marcado exige.
let routeHelpTurn = 0;
async function syncRouteDraft() {
  const turn = ++routeHelpTurn, points = [...routeDraft];
  const help = document.getElementById("route-help");
  help.textContent = !points.length ? "Rota: escolha o ponto de partida."
    : points.length === 1 ? "Marque os desvios e o destino."
    : `${points.length} pontos · aproximadamente ${routeDistance(points).toLocaleString("pt-BR")} km. Continue marcando ou conclua.`;
  document.getElementById("undo-route").hidden = !points.length;
  const tooLong = routeTooLong(points);
  document.getElementById("finish-route").hidden = points.length < 2 || tooLong;
  renderRoutes();
  if (points.length < 2) return;
  if (tooLong) { help.textContent = `${points.length} pontos · aproximadamente ${routeDistance(points).toLocaleString("pt-BR")} km. ${tooLongText()}`; return; }
  try {
    const need = await routeBentoFor(points);
    if (turn !== routeHelpTurn) return;
    const encounters = drawsEncounters() ? `<span class="route-bento-need">⚔ ${encounterForecast(routeDistance(points))}</span>` : "";
    help.insertAdjacentHTML("beforeend", (need.waived
      ? `<span class="route-bento-need">🍱 Bento dispensado: atividade simples na sua região, com menos de um dia.</span>`
      : `<span class="route-bento-need">🍱 Exige <b>${bentoCountLabel(need)}</b> ou melhor, ${bentoShare(routeProvisions.people)}: ${escapeHtml(need.why)}.${bentoCountWhy(need)}</span>`) + encounters);
  } catch (error) { console.warn("Não foi possível calcular o bento da rota", error); }
}

// ---------- Bento de viagem (regra em data/oficios.json → regras_viagem; PROPOSTA, números ajustáveis aqui) ----------
// Verifica a dispensa local, o preparo na cena vinculada ou o bento disponível na ficha.
const BENTO_RANKS = ["E", "D", "C", "B", "A", "S", "SS"];
const bentoLabel = rank => `Bento ${escapeHtml(rank)} (${escapeHtml(bentoName(rank))})`;
const bentoShare = people => people > 1 ? `1 para ${Number(people)} pessoas` : "1 por viajante";
const bentoCountLabel = need => `${need.count > 1 ? `${need.count}× ` : ""}${bentoLabel(need.rank)}`;
const bentoCountWhy = need => need.count > 1 ? ` Cada um sustenta ${BENTO_KM[need.rank].toLocaleString("pt-BR")} km.` : "";
// A rota comercial que a ADM desenha para o mundo não é viagem de ninguém.
const routeTooLong = points => drawsEncounters() && routeDistance(points) > MAX_ROUTE_KM;
const tooLongText = () => `A rota passa do limite de ${MAX_ROUTE_KM.toLocaleString("pt-BR")} km. Desfaça o último ponto e, se quiser seguir viagem, continue em outra rota.`;
const drawsEncounters = () => !(isAdmin && routeDraftType === "commercial");
const bentoHref = (rank, region) => {
  const id = bentoRecipeId(rank, region);
  return `oficios.html#${id ? `bento/${id}` : "bentos"}`;
};
let zonasMundo = null;
window.addEventListener("origem-ficha", event => {
  if (!currentFicha) return;
  const previousHome = ownStartingPlace();
  currentFicha.origem = event.detail;
  if (event.detail.tipo === "errante" && (!hereLocationId || hereLocationId === previousHome?.id)) {
    try { if (!localStorage.getItem(hereKey())) hereLocationId = ownSettlement()?.id || null; } catch {}
  }
  renderFog();
  renderLocations(document.getElementById("map-search").value);
  if (hereLocation()) focusLocation(hereLocation()); else if (originPoint()) focusLocation(originPoint());
});
const pointInRing = (x, y, ring) => {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i], [xj, yj] = ring[j];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
};
async function routeBentoNeed(points, type, checkHome) {
  zonasMundo ||= await fetch("data/zonas-mundo.json?v=errantes1").then(response => response.json());
  const samples = [];
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i], b = points[i + 1];
    const steps = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 0.5));
    for (let k = 0; k < steps; k++) samples.push({ x:a.x + (b.x - a.x) * k / steps, y:a.y + (b.y - a.y) * k / steps });
  }
  samples.push(points.at(-1));
  // Par-ou-ímpar entre os anéis: o Grande Mar tem furos onde fica a terra.
  const findArea = point => zonasMundo.areas.find(area => area.poligonos.filter(ring => pointInRing(Number(point.x), Number(point.y), ring)).length % 2 === 1);
  const sampledAreas = samples.map(findArea);
  const { rank, why, staysInStartArea } = routeBentoRank(sampledAreas, routeDistance(points), type);
  let staysInHomeArea = false;
  const chosenArea = sampledAreas[0];
  if (checkHome && chosenArea && staysInStartArea) {
    const homes = locations.filter(location => isRealVillage(location) && (isVillageOwner(location) || isVillageMember(location)));
    staysInHomeArea = homes.some(home => findArea(home)?.id === chosenArea.id);
    // Origem escolhida no primeiro acesso (base do clã ou zona errante) vale como casa sem vila.
    if (!homes.length && currentFicha?.origem?.area) staysInHomeArea = currentFicha.origem.area === chosenArea.id;
    else if (!homes.length && currentFicha?.cla) {
      try {
        const clan = await getDoc(doc(db, "clas", currentFicha.cla));
        const normalized = String(clan.data()?.regiao ?? "").normalize("NFD").replace(/\p{M}/gu, "").trim().toLowerCase();
        staysInHomeArea = (normalized === "vento" ? "ventos" : normalized) === chosenArea.categoria && chosenArea.categoria !== "errante";
      } catch (error) { console.warn("Não foi possível verificar a região do clã.", error); }
    }
  }
  const distance = routeDistance(points);
  return { rank, why, staysInHomeArea, distance, count:bentosNeeded(rank, distance), region:sampledAreas[0]?.categoria || "" };
}
// Bento do caminho com as escolhas do formulário da rota; waived = atividade local dispensada.
async function routeBentoFor(points) {
  const need = await routeBentoNeed(points, routeDraftType, bentoWaiver({ ...routeProvisions, staysInHomeArea:true, distance:routeDistance(points) }));
  return { ...need, waived:bentoWaiver({ ...routeProvisions, staysInHomeArea:need.staysInHomeArea, distance:need.distance }) };
}
async function myBentos() {
  const snapshot = await getDocs(collection(db, "player_inventory", currentFichaId, "items"));
  return snapshot.docs.map(item => ({ id:item.id, ...item.data() }))
    .filter(item => !item.vendido && !item.forSale && !item.consumido && (item.type === "Bento" || item.tipo === "Bento" || /^bent[oô]/i.test(String(item.nome || ""))));
}
async function bentoCheck(need) {
  const bentos = await myBentos();
  const rankOk = item => BENTO_RANKS.indexOf(item.ranking || item.rank || "E") >= BENTO_RANKS.indexOf(need.rank);
  // Bento comprado numa casa do mapa serve 2 (campo "pessoas"): só ele vale na opção de 2 pessoas sem cozinheiro, e fica por último na individual.
  const serves = item => Number(item.pessoas) || 1;
  const ok = bentos.filter(item => rankOk(item) && (!routeProvisions.house || serves(item) >= routeProvisions.people))
    .sort((a, b) => serves(a) - serves(b) || BENTO_RANKS.indexOf(a.ranking || a.rank || "E") - BENTO_RANKS.indexOf(b.ranking || b.rank || "E"));
  const picked = pickBentos(ok, need.distance);
  return { ...need, bento:picked[0] || null, picked, total:bentos.length };
}

// Mostra qual bento a rota pede e a receita. Com "blocked", a rota ainda não foi salva e dá para trocar para o preparo na cena.
const BENTO_SLOTS = { proteina:"carne ou peixe", vegetal:"vegetal" };
let bentoBook = null;
const loadBentoBook = () => bentoBook ||= Promise.all(["data/oficios.json?v=caixas1", "data/craft.json?v=caixas1"].map(url => fetch(url).then(response => {
  if (!response.ok) throw new Error(url);
  return response.json();
}))).then(([oficios, craft]) => ({ bentos:oficios.bentos, names:new Map([...craft.itens, ...oficios.materiais_oficio, ...oficios.pergaminhos].map(entry => [entry.id, entry.nome])) }))
  .catch(error => { bentoBook = null; throw error; });
async function showBentoNeed(need, blocked) {
  const dialog = document.getElementById("bento-dialog"), recipe = document.getElementById("bento-recipe");
  const recipeId = bentoRecipeId(need.rank, need.region), people = routeProvisions.people, times = need.count > 1 ? `${need.count}× ` : "";
  document.getElementById("bento-title").textContent = `🍱 ${times}${bentoName(need.rank)} · rank ${need.rank}`;
  document.getElementById("bento-reason").textContent = `Motivo: ${need.why}.${bentoCountWhy(need)}`;
  document.getElementById("bento-status").textContent = blocked
    ? `A rota ainda não foi salva: ${need.count > 1 ? `seus bentos não cobrem os ${need.distance.toLocaleString("pt-BR")} km. Leve ${need.count} de rank ${need.rank} ou melhores` : `você não tem Bento ${need.rank} ou melhor no inventário`}.`
    : `Rota salva. Descreva o preparo ${need.count > 1 ? `destes ${need.count} bentos` : "deste bento"} na cena, ${bentoShare(people)}.${people > 1 ? ` ${routeProvisions.cookNick} precisa estar no mesmo lugar que o grupo na partida.` : ""}`;
  document.getElementById("bento-link").href = bentoHref(need.rank, need.region);
  document.getElementById("bento-cook").hidden = !blocked;
  const effect = document.getElementById("bento-effect");
  recipe.innerHTML = ""; effect.textContent = "";
  if (!dialog.open) dialog.showModal();
  try {
    const { bentos, names } = await loadBentoBook();
    // Sem receita regional, os papéis do rank são os mesmos; só os exemplos da região ficam de fora.
    const bento = bentos.find(entry => entry.id === recipeId) || bentos.find(entry => entry.rank === need.rank);
    if (!bento) return;
    if (recipeId) document.getElementById("bento-title").textContent = `🍱 ${times}${bento.nome} · rank ${need.rank}`;
    effect.textContent = `O que faz: sustenta ${bento.duracao_dias} dia${bento.duracao_dias > 1 ? "s" : ""} de viagem. ${bento.propriedade}`;
    recipe.innerHTML = (need.count > 1 ? `<li><b>Receita de cada um dos ${need.count} bentos</b></li>` : "") + bento.receita.map(slot => `<li><b>${escapeHtml(slot.papel)}</b>: ${escapeHtml(slot.categoria
      ? `${groupAmount(slot.qtd, people)}× ${BENTO_SLOTS[slot.categoria] || slot.categoria} rank ${slot.rank_min} ou maior`
      : (slot.itens || []).map(entry => {
        const id = typeof entry === "string" ? entry : entry.novo || entry.item;
        return `${entry.qtd > 1 ? `${entry.qtd}× ` : ""}${names.get(id) || id}`;
      }).join(" + "))}</li>`).join("");
  } catch (error) { console.warn("Receita do bento indisponível", error); }
}

async function finishRoute() {
  const finish = document.getElementById("finish-route");
  if (routeDraft.length < 2 || finish.disabled || routeTooLong(routeDraft)) return;
  finish.disabled = true;
  routeHelpTurn++;
  const points = [...routeDraft];
  const distanceKm = routeDistance(points);
  const help = document.getElementById("route-help");
  help.textContent = "Conferindo o bento da viagem…";
  try {
    const scene = myScenes.find(item => item.id === routeDraftScene);
    const need = await routeBentoFor(points);
    let bentoFields = need.waived ? { bentoDispensado:true }
      : { bentoExigido:need.rank, bentoNecessarios:need.count };
    let cookNeed = null;
    if (!isAdmin || routeProvisions.cookInScene) {
      if (need.waived) {
        bentoFields = { bentoDispensado:true };
      } else if (routeProvisions.cookInScene) {
        Object.assign(bentoFields, { bentoQuantidade:need.count, bentoEmCena:true });
        cookNeed = need;
      } else {
        const check = await bentoCheck(need);
        if (!check.bento && routeProvisions.house) {
          help.textContent = `Esta rota exige ${need.count > 1 ? `${need.count} bentos` : "Bento"} ${need.rank} (${bentoName(need.rank)}) ou melhor, comprado em restaurante ou casa de chá (serve 2 pessoas), e você não tem o bastante. Compre no balcão ou trace a rota de novo com outra provisão.`;
          return;
        }
        if (!check.bento) {
          help.innerHTML = `Esta rota exige <b>${bentoCountLabel(need)}</b> ou melhor (${escapeHtml(need.why)}).`;
          showBentoNeed(need, true);
          return;
        }
        const selected = new Map();
        for (const item of check.picked) {
          const entry = selected.get(item.id) || { itemId:item.id, nome:item.nome || "Bento", rank:item.ranking || item.rank || "E", quantidade:0 };
          entry.quantidade++;
          selected.set(item.id, entry);
        }
        const bentoSelecionados = [...selected.values()];
        Object.assign(bentoFields, { bentoQuantidade:check.picked.length, bentoItemId:check.bento.id,
          bentoItens:check.picked.map(item => item.id), bentoSelecionados,
          bentoNome:bentoSelecionados.map(({ nome, quantidade }) => `${quantidade}× ${nome}`).join(", ").slice(0, 200) });
        if (routeProvisions.house) routeProvisions.cookNick = String(check.bento.compradoEm || "casa do mapa").slice(0, 80);
      }
    }
    if (bentoFields.bentoExigido && routeProvisions.people > 1) Object.assign(bentoFields, {
      bentoPessoas:routeProvisions.people, ...(routeProvisions.house ? {} : { bentoCozinheiroId:routeProvisions.cookId }), bentoCozinheiroNick:routeProvisions.cookNick
    });
    // Viagem feita por fora: a cena já estava aprovada antes de a rota existir. Avisa e marca para a ADM aplicar a Fadiga de Viagem.
    if (scene && SCENE_APPROVED.includes(scene.status) && !isAdmin) {
      alert("Atenção: esta cena já foi aprovada antes de a rota ser traçada (viagem feita por fora da rota). A rota será salva, mas fica marcada para a ADM aplicar a penalidade de Fadiga de Viagem.");
      bentoFields.rotaDepoisDaCena = true;
    }
    help.textContent = "Salvando rota…";
    // Quem estava na cena "passou" pela rota: autor + participantes (ids das fichas).
    const approved = Boolean(scene && SCENE_APPROVED.includes(scene.status));
    const travelers = [...new Set([currentUser.uid, currentFichaId, ...(routeProvisions.companion?.ids || []),
      ...(scene?.participants || []).map(item => item.id)].filter(Boolean))].slice(0, 30);
    const sceneFields = { routeFichaId:currentFichaId, scenePending:!approved, sceneApproved:approved, travelers,
      ...(scene ? { sceneId:scene.id, sceneUrl:String(scene.sceneUrl || "") } : {}),
      ...(routeProvisions.companion ? { companheiros:routeProvisions.companion.ids, companheiroNick:routeProvisions.companion.nick, viajanteNick:currentFicha.nick || "Viajante" } : {}) };
    const routeData = {
      name:routeDraftName || `Rota de ${currentFicha.nick || "viajante"}`, type:routeDraftType, points,
      start:points[0], end:points.at(-1), distanceKm, ...sceneFields, ...bentoFields,
      atividade:routeProvisions.mission, rankAtividade:routeProvisions.rank, duracaoCena:routeProvisions.duration,
      ...(drawsEncounters() ? { diaSorteio:drawDay() } : {}),
      createdBy:currentUser.uid
    };
    const routeDoc = await addDoc(collection(db, "map_routes"), { ...routeData, createdAt:serverTimestamp() });
    worldRoutes.push({ id:routeDoc.id, ...routeData });
    if (sceneFields.scenePending) {
      routeListScope = "mine";
      document.querySelectorAll("[data-route-scope]").forEach(item => item.classList.toggle("active", item.dataset.routeScope === "mine"));
    }
    stopRouteMode();
    renderLocations(document.getElementById("map-search").value);
    if (cookNeed) showBentoNeed(cookNeed, false);
    await tryBijuuEncounter(routeDoc.id, points.at(-1));
  } catch (error) { help.textContent = `Erro: ${error.message}`; }
  finally { finish.disabled = false; }
}

// Para jogadores, o próprio banco recusa o encontro fora do raio. Contas ADM podem gravar em tudo,
// então precisam conferir o sorteio ativo antes: sem isto, toda rota de ADM virava um encontro com Shukaku.
// Devolve undefined para jogadores (sem leitura do estado) e null quando não há Bijuu ativa ao alcance.
async function reachableBijuuForAdmin(end) {
  let snapshot;
  try { snapshot = await getDoc(doc(db, "map_bijuu_state", "current")); }
  catch (error) {
    if (error.code === "permission-denied") return undefined;
    throw error;
  }
  const state = snapshot.exists() ? snapshot.data() : null;
  if (state?.active !== true) return null;
  const distance = Math.hypot(
    (Number(end.x) - state.x) / 100 * WORLD_MAP.widthKm,
    (Number(end.y) - state.y) / 100 * WORLD_MAP.heightKm
  );
  return distance <= BIJUU_ACTIVATION_RADIUS_KM ? state : null;
}

async function tryBijuuEncounter(routeId, end) {
  let encounterDetected = false;
  try {
    const reachable = await reachableBijuuForAdmin(end);
    if (reachable === null) return;
    const candidates = reachable ? BIJUU_CATALOG.filter(item => item.id === reachable.bijuuId) : BIJUU_CATALOG;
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
    for (const bijuu of candidates) {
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
    if (currentFicha.progressionStatus === "legacy_frozen") throw new Error("esta ficha é antiga e está congelada. Jogue com uma ficha ativa.");
    await updateDoc(doc(db, "fichas", currentFichaId), {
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
  const villageBuilding = villageBuildingOf(type);
  if (villageBuilding) {
    const image = document.createElement("img");
    image.src = villageBuildingSrc(villageBuilding.id, homeOf(currentRegion)); image.alt = ""; image.draggable = false;
    piece.className = "region-piece village-building";
    piece.style.setProperty("--bw", villageBuilding.w / 34);
    piece.style.setProperty("--bh", villageBuilding.h / 34);
    piece.style.setProperty("--rows", villageBuilding.rows);
    piece.style.zIndex = 4 + Number(tile.dataset.y) + villageBuilding.rows;
    piece.title = villageBuilding.nome;
    piece.appendChild(image);
  } else if (atlasPos) {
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
  const zone = regionModel && location === currentRegion ? zoneById(regionModel.zone) : zoneFor(location) || zoneById("floresta");
  const errante = errantAreaAt(location), madeira = woodRegionsAt(location);
  const local = madeira ? { ...zone, madeira } : zone;
  if (errante) return { ...local, errante };
  const caca = huntFaunaAt(location);
  return caca ? { ...local, caca } : local;
}
// Categorias das árvores de corte do local: a da região dele ou, em território errante, as das regiões vizinhas.
function woodRegionsAt(location) {
  const area = editorAreaAt(location);
  if (!area || area.categoria === "mar") return null;
  if (area.categoria !== "errante") return [area.categoria];
  const near = zonasMundo.areas.filter(entry => area.vizinhas.includes(entry.id)).map(entry => entry.categoria);
  return [...new Set(near)].filter(category => category !== "mar" && category !== "errante");
}
// Região do mapa-mundi de um local: a já gravada nele (povoado de clã, assentamento errante) ou a do ponto X-Y.
function editorAreaAt(location) {
  const place = location?.home || location;
  const saved = isClanVillage(place) || place?.fixedSettlement || place?.ruinaDoCla;
  return (saved && zonasMundo?.areas.find(entry => entry.id === place.area)) || worldAreaAt(place);
}
// Fauna de caça do local pela região do mapa-mundi: a da categoria dela, ou "neve" nas duas regiões geladas.
function huntFaunaAt(location) {
  const area = editorAreaAt(location);
  if (!area || area.categoria === "mar") return null;
  return AREA_ZONE[area.id] === "neve" ? "neve" : area.categoria;
}
function worldAreaAt(place) {
  if (!zonasMundo || place?.x == null || place?.y == null) return null;
  return zonasMundo.areas.find(entry => entry.poligonos.filter(ring => pointInRing(Number(place.x), Number(place.y), ring)).length % 2 === 1) || null;
}
// Território errante do local (Refúgio do Degelo, Vale dos Foragidos, Savana dos Sem-Clã): o editor mostra a fauna dele.
function errantAreaAt(location) {
  const place = location?.home || location;
  if (place?.fixedSettlement && !place.globalDistrict && place.area) return place.area;
  const area = worldAreaAt(place);
  return area?.categoria === "errante" ? area.id : null;
}
// Os 3 locais-base com foto usam os caminhos e spawns já aprovados; o resto é gerado pela região (X-Y).
const BASE_TILE_MAPS = { "base-coroa":{ zone:"neve", routes:"snow" }, "base-deserto":{ zone:"deserto", routes:"desert" } };
let forestPreset = null;
// Semente do sorteio do mapa: o local aprovado guarda a do pedido (campo semente) e continua com o mapa visto em análise.
const mapSeed = location => (!location.lot && location.semente) || location.id;
async function buildRegionModel(location, tileset) {
  if (location.lot) {
    const lot = villageLots.get(lotKey(location.lot.dx, location.lot.dy));
    if (lot) return { zone:lot.zone, terrain:lot.terrain, objects:lot.objects || {}, buildings:[], pathRow:lot.pathRow ?? undefined, spawns:lot.spawns || [] };
  }
  if (isClanVillage(location) || location.ruinaDoCla) return clanVillageModel(location, tileset.manifest);
  if (location.id === "base-bosque") {
    forestPreset ||= await fetch("assets/map-tiles/forest-preset.json?v=1").then(response => response.json());
    return { ...forestPreset, zone:"floresta", spawns:REGION_ROUTES.forest.spawns, routePaths:REGION_ROUTES.forest.paths };
  }
  const base = BASE_TILE_MAPS[location.id];
  if (base) {
    const data = REGION_ROUTES[base.routes];
    return { ...generateRegionMap(location, tileset.manifest, { zone:zoneById(base.zone), paths:data.paths, spawns:data.spawns }), routePaths:data.paths };
  }
  if (location.encontro) return encounterModel(location, tileset.manifest);
  if (location.territorio) return mapaDoTerritorio(location.territorio, tileset.manifest, banditState[location.id]);
  if (ROAD_STOPS[location.type]) return roadStopModel(location, tileset.manifest);
  return generateRegionMap({ ...location, id:mapSeed(location) }, tileset.manifest);
}
// Mapa local gerado pela região, com o restaurante ou a casa de chá no centro (startPieces) enquanto a ADM não desenhar por cima.
function roadStopModel(location, manifest) {
  const info = VILLAGE_BUILDING_BY_ID.get(ROAD_STOPS[location.type].building);
  const sizes = { ...manifest, buildings:{ ...manifest.buildings, [location.type]:{ w:info.cols, h:info.rows, nome:TYPE_LABELS[location.type] } } };
  const model = generateRegionMap(location, sizes);
  return { ...model, buildings:[], terrain:model.terrain.map(row => row.replaceAll("B", "t")),
    startPieces:model.buildings.map(({ x, y }) => ({ x, y, type:`v:${info.id}` })) };
}
// ---------- Vegetais, madeiras e ervas no mapa local ----------
// Cada mapa sorteia, entre os itens da região do mapa-mundi, o que aparece nele (coleta-regioes.js); pode não sair nada.
// O sorteio usa o id do local como semente: não muda ao reabrir, vale para os mapas que já existem e nada é gravado no banco.
let collectCatalog = null;
const loadCollectCatalog = () => collectCatalog ||= Promise.all(["data/craft.json?v=caixas1", "data/coleta-mundo.json?v=origem1", "data/oficios.json?v=caixas1"].map(url => fetch(url).then(response => {
  if (!response.ok) throw new Error(url);
  return response.json();
}))).then(([craft, coleta, oficios]) => ({ animals:oficios.animais, items:[...craft.itens.filter(entry => !entry.tipo.startsWith("erva-")), ...herbsWithAreas(craft.itens, coleta), ...coleta.minerios.filter(entry => !craft.itens.some(other => other.id === entry.id))], bands:coleta.faixas }))
  .catch(error => { collectCatalog = null; throw error; });
// Gente do território: bandidos do chefe ou capangas do dono, nos lugares marcados pelo desenho.
function banditGuards(location, model, tiles) {
  const owner = banditState[location.id]?.nick, groups = new Map();
  return model.guardas.map(({ x, y, tile, chefe }) => {
    const { papel, rank } = tiles[tile], key = `${tile}:${chefe}`;
    if (!groups.has(key)) groups.set(key, { kind:"perigo", gang:true, tile, tiles:[tile], nome:chefe ? location.territorio.chefe.nome : owner ? `Capanga de ${owner}` : "Bandido", ranks:rank, items:[], origem:chefe ? "chefe do lugar" : "", papeis:[papel] });
    return { x, y, tile, group:groups.get(key) };
  });
}
async function collectAt(location, model, tileset) {
  const area = editorAreaAt(location);
  if (location.encontro) return { area, groups:[], spots:encounterSpots(location, model, tileset.manifest) };
  if (model.guardas) return { area, groups:[], spots:banditGuards(location, model, tileset.manifest.tiles) };
  if (!area || area.categoria === "mar") return { groups:[], spots:[] };
  const { items, bands, animals } = await loadCollectCatalog();
  const seed = mapSeed(location), random = seededRandom(`${seed}:coleta`), tiles = tileset.manifest.tiles;
  let drawn = drawLocalItems(area.id, items, bands, random);
  // Só a base do clã tem mínimo garantido; os outros lotes dela seguem o sorteio comum.
  if (location.clanBase && !location.lot) drawn = guaranteeItems(drawn, area.id, items, bands, seededRandom(`${location.id}:garantia`));
  const groups = localCollectGroups(area.id, drawn, bands, tiles);
  const collected = placeCollectSpots(model, groups, random);
  if (ROAD_STOPS[homeOf(location).type]) return { area, groups, regionGroups:localCollectGroups(area.id, items, bands, tiles), items, spots:collected };  // parada segura: sem bandido nem fera
  // Bandidos e animais agressivos: sorteio à parte, também com semente fixa pelo id.
  const chance = seededRandom(`${seed}:perigos`), errante = errantAreaAt(location);
  const prefix = errante ? `caca-errante-${errante}-` : `caca-${huntFaunaAt(location)}-`;
  const drawHere = random => drawDangers(area.id, bands, fierceAnimals(animals, prefix), tiles, random);
  let dangers = drawHere(chance);
  // A ADM publicou "com inimigos": se o sorteio não deu nenhum, repete só o dos perigos até sair. Terreno e coleta não mudam.
  if (location.comInimigos && !location.lot) for (let turn = 1; !dangers.length && turn <= 60; turn++) dangers = drawHere(seededRandom(`${seed}:perigos:${turn}`));
  // O rank A vem do sorteio feito na criação do local e fica só no mapa principal dele, não nos lotes.
  const elite = location.bandidoRankA && !location.lot, eliteRandom = seededRandom(`${seed}:rank-a`);
  if (elite && !location.semente) dangers.unshift(eliteGroup(tiles, eliteRandom));
  const spots = [...collected, ...placeDangers(model, dangers, collected, chance)];
  // Local vindo de um pedido: o rank A entra por último, sem tirar do lugar o que o jogador já via.
  if (elite && location.semente) spots.push(...placeDangers(model, [eliteGroup(tiles, eliteRandom)], spots, eliteRandom));
  return { area, groups, regionGroups:localCollectGroups(area.id, items, bands, tiles), items, spots };
}
// 2% dos locais novos nascem com um bandido rank A. No mar não há mapa de terra para ele aparecer.
function rollElite(location, random) {
  const area = editorAreaAt(location);
  return Boolean(area) && area.categoria !== "mar" && random() < ELITE_CHANCE;
}
const ELITE_NOTICE = `<p class="elite-notice">⚠ Bandido rank A</p>`;
const kindOf = kind => kind === "perigo" ? PERIGO : LOCAL_KINDS[kind];
// Pontos à vista: os da região que não ficaram debaixo de uma peça, mais as peças de coleta colocadas pelo editor.
function visibleCollectSpots(collect, pieces, manifest) {
  const placed = [...pieces].filter(([, type]) => type.startsWith("t:") && ["coleta", "inimigo"].includes(manifest.tiles[type.slice(2)]?.c)).map(([key, type]) => {
    const [x, y] = key.split(":").map(Number), tile = type.slice(2), meta = manifest.tiles[tile];
    // Peça posta à mão que não saiu no sorteio: a legenda usa o que esse tile representa na região.
    const known = [...collect.groups, ...(collect.regionGroups || [])].find(group => group.tile === tile);
    const kind = meta.g === "madeira" ? "madeira" : meta.g === "recurso" ? "vegetais" : meta.g === "inimigo" ? "perigo" : meta.g === "erva" ? (tile.startsWith("erva-medicinal") ? "medicinais" : "venenosas") : null;
    return { x, y, tile, piece:true, group:known || { tile, kind, nome:meta.n, ranks:"", items:(collect.items || []).filter(entry => !kind && collectTileFor(entry, manifest.tiles) === tile) } };
  });
  return [...collect.spots.filter(spot => !pieces.has(`${spot.x}:${spot.y}`) && !villageBuildingAt(pieces, spot.x, spot.y)), ...placed];
}
function drawCollect(context, spots, tileset, cell) {
  context.save(); context.imageSmoothingEnabled = false;
  spots.flatMap(spectreTiles).forEach(part => drawTile(context, tileset, part.tile, part.x, part.y, cell));
  spots.forEach(spot => {
    // O espectro já destaca o rank A: sem o selo redondo por cima dele.
    if (spectreTiles(spot).length) return spot.piece || drawTile(context, tileset, spot.tile, spot.x, spot.y, cell);
    const color = kindOf(spot.group.kind)?.cor || "#8fd3ff";
    context.beginPath(); context.arc((spot.x + .5) * cell, (spot.y + .5) * cell, cell * .56, 0, Math.PI * 2);
    context.fillStyle = `${color}55`; context.fill();
    context.lineWidth = Math.max(1.5, cell * .07); context.strokeStyle = "#000b"; context.stroke();
    context.lineWidth = Math.max(1, cell * .05); context.strokeStyle = color; context.stroke();
    if (!spot.piece) drawTile(context, tileset, spot.tile, spot.x, spot.y, cell);
  });
  context.restore();
}
function renderRegionCollect() {
  const grid = document.getElementById("region-grid"), box = document.getElementById("region-collect");
  grid.querySelector("canvas.region-collect-layer")?.remove();
  const spots = regionTileset && regionModel ? visibleCollectSpots(regionCollect, regionPieces, regionTileset.manifest) : [];
  regionCollect.visible = spots;
  box.hidden = !spots.length && !regionCollect.area;
  document.getElementById("region-collect-title").textContent = `Coleta${regionCollect.area ? ` · ${regionCollect.area.nome}` : ""}${spots.some(spot => spot.group.kind !== "perigo") ? "" : spots.length ? " · só perigo neste mapa, nada para colher" : " · nada de especial neste mapa"}`;
  document.getElementById("toggle-collect").hidden = !spots.length;
  document.getElementById("region-collect-list").replaceChildren();
  if (!spots.length) return;
  if (showRegionCollect) {
    const canvas = document.createElement("canvas");
    canvas.className = "region-collect-layer"; canvas.width = canvas.height = 50 * 34;
    drawCollect(canvas.getContext("2d"), spots, regionTileset, 34);
    (grid.querySelector("canvas.region-base") || grid.firstChild).after(canvas);
  }
  const groups = [...new Set(spots.map(spot => spot.group))].filter((group, index, list) => list.findIndex(other => other.kind === group.kind && other.tile === group.tile) === index);
  const chip = group => {
    const [column, row] = regionTileset.manifest.pos[group.tile];
    return `<button type="button" class="collect-chip kind-${group.kind || "outros"}" data-collect-tile="${escapeHtml(group.tile)}"><i style="--c:${column};--r:${row}"></i>${escapeHtml(group.nome)}${group.ranks ? ` <small>${escapeHtml(group.ranks)}</small>` : ""}</button>`;
  };
  const row = (title, list) => list.length ? `<div class="collect-row"><strong>${title}</strong>${list.map(chip).join("")}</div>` : "";
  document.getElementById("region-collect-list").innerHTML = Object.entries(LOCAL_KINDS).map(([kind, info]) => row(`${info.icon} ${info.short}`, groups.filter(group => group.kind === kind))).join("")
    + row("⛏ Minérios", groups.filter(group => !group.kind))
    + row(`${PERIGO.icon} ${PERIGO.short}`, groups.filter(group => group.kind === "perigo"));
}
// O espectro do rank A ocupa 3x3 quadrados: qualquer um deles mostra o nome dele.
const collectSpotAt = (x, y) => showRegionCollect ? regionCollect.visible?.find(spot => spot.x === x && spot.y === y) || regionCollect.visible?.find(spot => spectreTiles(spot).some(part => part.x === x && part.y === y)) || null : null;
const dangerText = group => `<strong>${PERIGO.icon} ${escapeHtml(group.nome)}${group.ranks ? ` (rank ${escapeHtml(group.ranks)})` : ""}</strong>${group.gang ? `: ${escapeHtml(group.papeis.join(", "))}${group.origem ? ` · ${escapeHtml(group.origem)}` : ""}` : group.animal ? `: ${escapeHtml(group.animal.comportamento)}` : ""}${group.animal ? "" : ` · <a href="expedicoes.html">Roleta de encontros</a>`}`;
const collectText = group => group.kind === "perigo" ? dangerText(group) : `<strong>${LOCAL_KINDS[group.kind]?.icon || "🌿"} ${escapeHtml(group.nome)}</strong>${group.items.length ? `: ${group.items.map(entry => `<a href="craft.html#item/${encodeURIComponent(entry.id)}">${escapeHtml(entry.nome)}</a> (${escapeHtml(entry.rank || "—")}${isBentoVegetable(entry) ? " 🍱" : ""})`).join(", ")}` : ""}`;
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
  if (villageBuildingOf(type)) return villageBuildingOf(type).nome;
  if (type.startsWith("t:")) return regionTileset?.manifest.tiles[type.slice(2)]?.n || "peça";
  return { house:"casa", tree:"árvore", wall:"muro", water:"água construída", hall:"prédio principal", road:"caminho" }[type] || (type.startsWith("path-") ? "caminho" : "");
}
// Área que a legenda cobre: a construção inteira (do mapa ou colocada no editor) ou só o quadrado.
function labelAreaAt(x, y) {
  const building = buildingPieceInfo(regionPieces.get(`${x}:${y}`));
  if (building) return { x:x - building.col, y:y - building.row, w:building.w, h:building.h };
  const placed = villageBuildingAt(regionPieces, x, y);
  if (placed) return { x:placed.x, y:placed.y, w:placed.info.cols, h:placed.info.rows };
  const base = regionModel && regionTileset && !regionPieces.has(`${x}:${y}`) ? buildingAt(regionModel, regionTileset.manifest, x, y) : null;
  if (base) { const info = regionTileset.manifest.buildings[base.name]; return { x:base.x, y:base.y, w:info.w, h:info.h }; }
  return { x, y, w:1, h:1 };
}

// ---------- Nome de tudo que aparece no mapa local ----------
const TILE_NAMES = { "Lago / mar":"Água (lago ou mar)", "Selva / mangue":"Mangue", "Rio":"Água do rio", "Gelo":"Água congelada" };
// Nome de um tile do desenho, e se ele é só o chão, a água ou a mata do lugar (legenda discreta, sem moldura).
function tileThing(name) {
  const path = /^ps?-(\d+)-/.exec(name), meta = regionTileset.manifest.tiles[name];
  if (path) return { name:regionTileset.manifest.materials[path[1]] || "Caminho", ground:true };
  return meta && { name:TILE_NAMES[meta.n] || meta.n, ground:meta.l === "chao" && ["chao", "natureza", "agua"].includes(meta.c) && !/^(ponte|pedras-no-rio)/.test(name) };
}
// O que está num quadrado: construção inteira, peça posta pelo editor ou o que o mapa desenhou ali.
function thingAt(x, y) {
  if (!regionTileset || !regionModel) return null;
  const type = regionPieces.get(`${x}:${y}`), area = labelAreaAt(x, y), placed = villageBuildingAt(regionPieces, x, y);
  const base = type || placed ? null : buildingAt(regionModel, regionTileset.manifest, x, y);
  const building = buildingPieceInfo(type) || placed?.info || (base && regionTileset.manifest.buildings[base.name]);
  if (building) return { ...area, name:building.nome };
  const path = /^path-(\d+)-/.exec(type || "");
  if (path) return { ...area, name:PATH_ATLAS.materials[path[1]] || "Caminho", ground:true };
  if (type && !type.startsWith("t:")) return { ...area, name:pieceLabel(type) };
  const tile = type ? type.slice(2) : regionModel.drawn?.[y * 50 + x], thing = tile && tileThing(tile);
  return thing ? { ...area, ...thing } : null;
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
  const spot = collectSpotAt(x, y);
  const place = labelAt(x, y), thing = thingAt(x, y);
  // Lugar com nome dado pelo dono: numa área grande, diz também o que é o objeto apontado.
  const inPlace = place && thing && !thing.ground && (place.w || 1) * (place.h || 1) > thing.w * thing.h ? { ...place, name:`${place.name} · ${thing.name}` } : place;
  const label = inPlace || (spot && { x:spot.x, y:spot.y, name:`${kindOf(spot.group.kind)?.icon || "🌿"} ${spot.group.nome}${spot.group.ranks ? ` · rank ${spot.group.ranks}` : ""}` }) || thing;
  if (!tip) return;
  if (!label) { tip.hidden = true; return; }
  tip.style.setProperty("--lx", label.x); tip.style.setProperty("--ly", label.y);
  tip.style.setProperty("--lw", label.w || 1); tip.style.setProperty("--lh", label.h || 1);
  tip.dataset.name = label.name;
  tip.classList.toggle("ground", !!label.ground);
  // Perto da borda da janela o nome passa para baixo ou para o lado, para não sair cortado.
  const view = document.getElementById("region-viewport"), middle = (label.x + (label.w || 1) / 2) * regionTileSize - view.scrollLeft, room = Math.min(120, label.name.length * 4 + 14);
  tip.classList.toggle("below", label.y * regionTileSize - view.scrollTop < 34);
  tip.classList.toggle("from-left", middle < room);
  tip.classList.toggle("from-right", middle >= room && middle > view.clientWidth - room);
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
  if (tileCategory === "predios") {
    const home = homeOf(currentRegion), phase = faseDa(home);
    const scaleLabel = fase => VILLAGE_SCALES[fase - 1]?.label || "";
    const button = info => {
      const locked = !isAdmin && !liberado(info, home);
      return `<button type="button" class="tile-variant building-variant village-variant${selectedPiece === `v:${info.id}` ? " active" : ""}" data-tile-piece="v:${info.id}" ${locked ? "disabled" : ""} title="${escapeHtml(info.nome)} · fase ${info.fase} (${scaleLabel(info.fase)}) · ${info.cols}×${info.rows}${locked ? " · bloqueado" : ""}" style="background-image:url('${villageBuildingSrc(info.id, home)}')"><span>${escapeHtml(info.nome)}${locked ? ` 🔒 ${scaleLabel(info.fase)}` : ""}</span></button>`;
    };
    const section = (title, list) => list.length ? `<h4 class="village-group">${escapeHtml(title)}</h4>${list.map(button).join("")}` : "";
    items = [
      ...VILLAGE_SCALES.map((scale, index) => section(`Fase ${index + 1} · ${scale.label}`, VILLAGE_BUILDINGS.filter(info => !info.family && info.fase === index + 1))),
      section("Melhorias (toque em cima do prédio que já existe)", VILLAGE_BUILDINGS.filter(info => info.family))
    ];
    document.getElementById("tile-zone-note").textContent = `Prédios até a fase ${phase} (${villageScale(home).label}); os das fases seguintes liberam quando a vila sobe. Toque no mapa onde fica o canto de cima, à esquerda; para melhorar, escolha o nível e toque em cima do prédio.`;
    container.innerHTML = items.join("");
    return;
  }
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

// Botão do balcão, só nos restaurantes e casas de chá do mapa mundi.
function syncKitchenButton(home) {
  let button = document.getElementById("open-kitchen");
  if (!button) {
    button = document.createElement("button");
    button.type = "button"; button.id = "open-kitchen";
    document.getElementById("village-lots").before(button);
  }
  button.hidden = !ROAD_STOPS[home.type];
  button.classList.toggle("is-tea", home.type === "casa-de-cha");
  button.textContent = `${home.type === "casa-de-cha" ? "🍵" : "🍜"} Sentar no balcão: preparar bento e ouvir a missão da casa`;
  button.onclick = () => openKitchen({ stop:home, area:worldAreaAt(home), uid:currentUser.uid, fichaId:currentFichaId });
}
async function openRegion(location, { exact = false, inside = false } = {}) {
  const home = homeOf(location);
  if (location.territorio && !(inside && visao(banditContext(location)) >= 3)) return abrirTerritorio(banditContext(location));
  if (!isInsider(home) && !isSpyingOn(home)) return openClosedVillage(home);
  conferirVila(home);
  if (!location.lot || villageHome?.id !== home.id) await loadVillageLots(home);
  // Entrando pela vila (mapa mundi), vai direto ao lote central escolhido pelo líder.
  if (!exact && !location.lot && isRealVillage(home)) {
    const center = centerOf(home);
    if ((center.dx || center.dy) && hasLot(center.dx, center.dy)) location = lotLocation(home, center.dx, center.dy);
  }
  if (homeOf(currentRegion)?.id !== home.id) {  // outro local: os detalhes voltam recolhidos no celular
    document.querySelector(".region-window").classList.remove("show-details");
    document.getElementById("toggle-region-details").setAttribute("aria-expanded", "false");
  }
  currentRegion = location;
  refreshVillageStock(home, true);
  document.getElementById("region-title").textContent = location.name;
  document.getElementById("region-description").textContent = location.description || "Região do Mundo Ninja";
  if (location.clanBase || location.fixedSettlement) {
    const info = document.getElementById("region-description");
    if (location.lider) info.append(document.createTextNode(` · Líder: ${location.lider.nome}`));
    const link = document.createElement("a");
    link.href = location.globalDistrict ? "historia.html#bairros-globais" : location.fixedSettlement ? `historia.html#${location.id}` : `clas.html#${clanSlug(location.clan)}`;
    link.textContent = location.globalDistrict ? "Ver bairros na Wiki" : location.fixedSettlement ? "Ver assentamento na Wiki" : "Ver clã na Wiki";
    info.append(document.createTextNode(" · "), link);
  }
  document.getElementById("region-occupants").innerHTML = occupantTags(location) + (isAdmin && location.bandidoRankA && !location.lot ? ELITE_NOTICE : "");
  document.getElementById("region-coordinates").textContent = `Posição no mundo: ${formatPoint(location)}`;
  document.getElementById("region-icon").innerHTML = locationIcon(home.type, home);
  syncRegionScale(home);
  syncKitchenButton(home);
  const deleteButton = document.getElementById("delete-location");
  const canDeleteLocation = isAdmin
    && !String(location.id).startsWith("base-")
    && !String(location.id).startsWith("pending-")
    && !location.privateSecret
    && !location.territorio
    && !location.encontro
    && !location.lot;
  deleteButton.hidden = !canDeleteLocation;
  deleteButton.dataset.locationId = canDeleteLocation ? location.id : "";
  deleteButton.dataset.sourceSecretId = canDeleteLocation ? (location.sourceSecretId || "") : "";
  const tiles = [];
  for (let y = 0; y < 50; y++) {
    for (let x = 0; x < 50; x++) {
      tiles.push(`<button class="region-tile" data-x="${x}" data-y="${y}" aria-label="Quadrante ${x + 1}, ${y + 1}"></button>`);
    }
  }
  const grid = document.getElementById("region-grid");
  grid.className = selectedPiece !== "pan" ? "building" : "";
  regionCollect = { groups:[], spots:[] };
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
  document.getElementById("region-tile-info").textContent = `${zone.tip} Os círculos são as entradas e os pontos do caminho: toque num deles para ir até lá. Passe o mouse (ou toque) em qualquer coisa do mapa para ver o que ela é.`;
  regionPieces = new Map((regionModel?.startPieces || []).map(piece => [`${piece.x}:${piece.y}`, piece.type]));
  try {
    if (location.lot) {
      (villageLots.get(lotKey(location.lot.dx, location.lot.dy))?.pieces || []).forEach(piece => regionPieces.set(`${piece.x}:${piece.y}`, piece.type));
    } else if (!location.encontro) {
      const designSnapshot = await getDoc(doc(db, "map_region_designs", location.id));
      if (designSnapshot.exists()) {
        regionPieces.clear();
        (designSnapshot.data().pieces || []).forEach(piece => regionPieces.set(`${piece.x}:${piece.y}`, piece.type));
      }
    }
    updateLotsInfo();
  } catch (error) {

  }
  savedRegionPieces = [...regionPieces.entries()].map(([key, type]) => {
    const [x, y] = key.split(":").map(Number);
    return { x, y, type };
  });
  regionPieces.forEach((type, key) => {
    const [x, y] = key.split(":");
    const tile = grid.querySelector(`[data-x="${x}"][data-y="${y}"]`);
    if (tile) renderRegionPiece(tile, type);
  });
  try { if (regionModel) regionCollect = await collectAt(location, regionModel, regionTileset); }
  catch (error) { console.warn("Vegetais e madeiras do mapa local indisponíveis:", error); }
  renderRegionCollect();
  // Construção local em revisão: sem receita e débito verificáveis no servidor, só a ADM edita.
  const canEdit = isAdmin && !home.fixedSettlement && !home.encontro;
  regionCanEdit = canEdit;
  document.getElementById("region-editor").hidden = !canEdit;
  if (location.lot) {
    // legendas gravadas no próprio lote (ex.: casas dos moradores da região de teste); aparecem ao passar o mouse
    const lotLabels = villageLots.get(lotKey(location.lot.dx, location.lot.dy))?.labels;
    regionLabels = Array.isArray(lotLabels) && lotLabels.length ? { labels:lotLabels.map(label => ({ ...label })), shareClan:false, sharedWith:[], sharedNicks:[], fromLot:true } : null;
    regionLabelsDirty = false;
  } else if (location.encontro) regionLabels = null;
  else await loadRegionLabels(location);
  renderLabelPanel();
  renderLotNav();
  if (tileCategory) renderTileVariants();
  currentSpawn = pickSpawn(location);
  renderSpawns();
  if (!document.getElementById("region-dialog").open) document.getElementById("region-dialog").showModal();
  // No encontro, a janela já abre em cima dos inimigos.
  requestAnimationFrame(() => scrollToSpawn(location.encontro && regionCollect.spots[0] || currentSpawn, false));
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
  const thing = thingAt(x, y);
  const label = labelAt(x, y);
  const spot = collectSpotAt(x, y);
  const distance = currentSpawn ? Math.round(Math.hypot(x - currentSpawn.x, y - currentSpawn.y)) : 0;
  document.getElementById("region-tile-info").innerHTML = `${thing && !spot ? `<strong>${escapeHtml(thing.name)}</strong> · ` : ""}Quadrante ${x + 1}, ${y + 1}${spawn ? ` · ponto de spawn <strong>${escapeHtml(spawn.name)}</strong>` : ""}${currentSpawn && distance ? ` · ${distance} quadrado(s) de onde você está` : " · você está aqui"}${label ? ` · <strong>🏷 ${escapeHtml(label.name)}</strong>` : ""}${spot ? ` · ${collectText(spot.group)}` : ""}`;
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
    if (!sameCategory || !/^[tbv]:/.test(selectedPiece)) selectedPiece = "pan";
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
  renderSelectedConstruction();
  document.querySelectorAll("#tile-variants .tile-variant").forEach(item => item.classList.toggle("active", item === button));
  document.getElementById("region-grid").classList.add("building");
});
document.getElementById("region-build-mokuton").addEventListener("change", renderSelectedConstruction);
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

function renderSelectedConstruction() {
  const home = homeOf(currentRegion);
  const funding = document.getElementById("region-build-stock");
  if (!isRealVillage(home) || funding.hidden) return;
  const draft = [...regionPieces.entries()].map(([key, type]) => {
    const [x, y] = key.split(":").map(Number);
    return { x, y, type };
  });
  const added = newConstructionPieces(savedRegionPieces, draft).map(piece => villageBuildingOf(piece.type)).filter(Boolean);
  if (added.length) funding.open = true;
  const requirements = added.flatMap(building => receitaDo(building, home));
  const mokuton = document.getElementById("region-build-mokuton").value;
  const budget = document.getElementById("region-build-budget");
  const status = document.getElementById("region-build-status");
  const save = document.getElementById("save-region");
  document.getElementById("region-build-materials").textContent = added.length
    ? `${added.length} obra(s) nova(s) no mapa: ${added.map(building => building.nome).join(", ")}.`
    : "Nenhuma obra nova no mapa. As peças visuais não geram recursos de coleta.";
  budget.replaceChildren();
  const totals = new Map();
  for (const material of requirements) {
    const key = material.kind === "supply" ? material.itemId : `${material.kind}:${material.rank}`;
    const entry = totals.get(key) || { ...material, quantity:0 };
    entry.quantity += material.quantity;
    totals.set(key, entry);
  }
  for (const material of totals.values()) {
    const row = document.createElement("li");
    row.textContent = `${material.quantity} un. de ${constructionMaterialLabel(material)}${mokuton && material.kind === "wood" ? " · suprida por Mokuton" : ""}`;
    budget.append(row);
  }
  if (!added.length) { status.textContent = "Sem materiais novos a gastar."; save.disabled = false; return; }
  if (!buildBalances || !buildCatalog) { status.textContent = "Conferindo estoque da vila…"; save.disabled = true; return; }
  try {
    const debit = planConstruction(requirements, buildBalances, buildCatalog, Boolean(mokuton));
    status.textContent = `Estoque suficiente. Débito previsto: ${[...debit].map(([id, quantity]) => `${quantity} ${buildCatalog.get(id)?.nome || id}`).join(" · ") || "madeira suprida por Mokuton"}.`;
    save.disabled = false;
  } catch (error) {
    status.textContent = `Sem recurso suficiente: ${error.message}`;
    save.disabled = true;
  }
}

async function refreshVillageStock(home, reset = false) {
  const panel = document.getElementById("region-stock");
  const funding = document.getElementById("region-build-stock");
  const select = document.getElementById("region-build-mokuton");
  const list = document.getElementById("region-stock-list");
  const message = document.getElementById("region-stock-message");
  const canRead = isRealVillage(home) && (isAdmin || isVillageOwner(home) || isVillageMember(home) || spyLevel(home) >= 3);
  panel.hidden = !canRead;
  funding.hidden = !canRead || !(isAdmin || isVillageOwner(home) || isVillageVice(home));
  list.replaceChildren();
  if (reset) {
    panel.open = false;
    funding.open = false;
    buildBalances = null;
    buildCatalog = null;
    mokutonEligible = new Set();
    document.getElementById("region-build-materials").textContent = "Monte o mapa para ver o orçamento total.";
    select.replaceChildren(new Option("Obra com madeira do estoque", ""));
    if (!funding.hidden) {
      const roster = [[home.creatorId, home.creatorNick], ...(home.members ?? []).map((uid, index) => [uid, home.memberNicks?.[index]])];
      for (const [uid, name] of new Map(roster)) if (uid) {
        const ficha = await getDoc(doc(db, "fichas", uid)).catch(() => null);
        if (ficha?.exists() && ficha.data().mokutonObraLiberado === true && ficha.data().progressionStatus !== "legacy_frozen") {
          select.add(new Option(name || ficha.data().nick || "Membro da vila", uid));
          mokutonEligible.add(uid);
        }
      }
    }
  }
  if (!canRead) return;
  document.getElementById("region-stock-link").href = `estoques.html?vila=${encodeURIComponent(home.id)}`;
  message.textContent = "Carregando saldo…";
  try {
    const [balances, catalog] = await Promise.all([villageBalances(home.id), stockEntries().catch(() => new Map())]);
    if (homeOf(currentRegion)?.id !== home.id) return;
    buildBalances = balances;
    buildCatalog = catalog;
    renderSelectedConstruction();
    for (const { id, quantity } of balances.sort((a, b) => a.id.localeCompare(b.id))) {
      const line = document.createElement("li");
      line.textContent = `${catalog.get(id)?.nome ?? id} · ${quantity}`;
      list.append(line);
    }
    message.textContent = balances.length ? "" : "Estoque vazio.";
  } catch (error) {
    if (homeOf(currentRegion)?.id === home.id) message.textContent = "Não foi possível consultar o estoque.";
    console.error(error);
  }
}

function setRegionPiece(x, y, type) {
  if (x < 0 || y < 0 || x > 49 || y > 49) return;
  const tile = document.querySelector(`#region-grid [data-x="${x}"][data-y="${y}"]`);
  if (type) regionPieces.set(`${x}:${y}`, type); else regionPieces.delete(`${x}:${y}`);
  if (tile) renderRegionPiece(tile, type);
  queueMicrotask(renderSelectedConstruction);
  scheduleRegionCollect();
}
// Peça nova por cima de um ponto de coleta esconde o ponto; um redesenho por quadro basta.
let collectFrame = 0;
function scheduleRegionCollect() { cancelAnimationFrame(collectFrame); collectFrame = requestAnimationFrame(renderRegionCollect); }
function paintRegionTile(tile, erase = false) {
  if (document.getElementById("region-editor").hidden) return;
  const x = Number(tile.dataset.x), y = Number(tile.dataset.y);
  const key = `${x}:${y}`;
  if (selectedPiece === "label") return;
  if (erase || selectedPiece === "erase") {
    const placed = villageBuildingAt(regionPieces, x, y);
    if (placed) { setRegionPiece(placed.x, placed.y, null); return; }
    const building = buildingPieceInfo(regionPieces.get(key));
    if (building) {  // apaga a construção inteira
      for (let r = 0; r < building.h; r++) for (let c = 0; c < building.w; c++) {
        const bx = x - building.col + c, by = y - building.row + r;
        if (regionPieces.get(`${bx}:${by}`) === `t:${building.name}-${r}-${c}`) setRegionPiece(bx, by, null);
      }
    } else setRegionPiece(x, y, null);
    return;
  }
  if (selectedPiece.startsWith("v:")) {  // prédio da vila: tira os que ficariam por baixo
    const info = villageBuildingOf(selectedPiece);
    if (!info) return;
    let px = Math.min(x, 50 - info.cols), py = Math.min(y, 50 - info.rows);
    const under = villageBuildingAt(regionPieces, x, y);
    if (under && buildingFamily(under.info) === buildingFamily(info)) {  // melhoria/troca de nível no mesmo lugar (mesma base)
      px = Math.min(under.x, 50 - info.cols); py = Math.max(0, Math.min(under.y + under.info.rows - info.rows, 50 - info.rows));
    }
    for (const [key2, type] of [...regionPieces]) {
      const other = villageBuildingOf(type); if (!other) continue;
      const [ox, oy] = key2.split(":").map(Number);
      if (ox < px + info.cols && px < ox + other.cols && oy < py + info.rows && py < oy + other.rows) setRegionPiece(ox, oy, null);
    }
    setRegionPiece(px, py, selectedPiece);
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
  if (!paintingRegion || selectedPiece === "pan" || selectedPiece === "label" || /^[bv]:/.test(selectedPiece)) {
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
document.getElementById("region-collect-list").addEventListener("click", event => {
  const chip = event.target.closest("[data-collect-tile]");
  if (!chip) return;
  const spots = (regionCollect.visible || []).filter(spot => spot.group.tile === chip.dataset.collectTile);
  if (!spots.length) return;
  if (!showRegionCollect) toggleRegionCollect();
  // Tocar de novo na mesma peça da legenda leva ao próximo ponto dela.
  const next = spots[(Number(chip.dataset.next) || 0) % spots.length];
  chip.dataset.next = (Number(chip.dataset.next) || 0) + 1;
  document.getElementById("region-viewport").scrollIntoView({ block:"nearest", behavior:"smooth" });
  scrollToSpawn(next);
  showLabelTip(next.x, next.y);
  document.getElementById("region-tile-info").innerHTML = `Quadrante ${next.x + 1}, ${next.y + 1} · ${collectText(next.group)}`;
});
function toggleRegionCollect() {
  showRegionCollect = !showRegionCollect;
  document.getElementById("toggle-collect").setAttribute("aria-pressed", String(showRegionCollect));
  hideLabelTip();
  renderRegionCollect();
}
// No celular a legenda começa fechada, para sobrar tela para o mapa.
if (isCompactScreen()) document.getElementById("region-collect").open = false;
// O botão fica dentro do título da legenda: sem o preventDefault, o toque também abriria/fecharia a legenda.
document.getElementById("toggle-collect").addEventListener("click", event => { event.preventDefault(); toggleRegionCollect(); });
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
  const location = currentRegion;
  const button = event.currentTarget;
  const message = document.getElementById("region-save-message");
  button.disabled = true; message.textContent = "Salvando…";
  try {
    const pieces = [...regionPieces.entries()].slice(0, 500).map(([key, type]) => {
      const [x, y] = key.split(":").map(Number);
      return { x, y, type };
    });
    const design = doc(db, location.lot ? "map_village_lots" : "map_region_designs", location.id);
    const fields = { pieces, updatedBy:currentUser.uid, updatedAt:serverTimestamp() };
    if (!location.lot) Object.assign(fields, { locationId:location.id, ownerId:location.creatorId || currentUser.uid });
    const home = homeOf(location);
    let debited = false;
    if (isRealVillage(home)) {
      const mokuton = document.getElementById("region-build-mokuton");
      const contributor = mokuton.value;
      if (contributor && !mokutonEligible.has(contributor)) throw new Error("Mokuton não liberado para este membro.");
      const contributorName = mokuton.selectedOptions[0]?.textContent || "";
      debited = await runTransaction(db, async transaction => {
        const previous = await transaction.get(design);
        const added = newConstructionPieces(previous.data()?.pieces ?? [], pieces).map(piece => villageBuildingOf(piece.type)).filter(Boolean);
        if (added.length) {
          const [place, lists] = [await transaction.get(doc(db, "map_locations", home.id)), await transaction.get(listasRef(home.id))];
          const liveHome = { ...place.data(), ...lists.data() };
          if (!isVillageOwner(liveHome) && !isVillageVice(liveHome)) throw new Error("Apenas líder e vice podem registrar construções com o estoque da vila.");
          if (contributor && liveHome.creatorId !== contributor && !liveHome.members?.includes(contributor)) {
            throw new Error("A contribuição de Mokuton precisa vir de um membro atual da vila.");
          }
          if (contributor) {
            const contributorFicha = await transaction.get(doc(db, "fichas", contributor));
            if (!contributorFicha.exists() || contributorFicha.data().mokutonObraLiberado !== true || contributorFicha.data().progressionStatus === "legacy_frozen") {
              throw new Error("Mokuton não está liberado na ficha do membro escolhido.");
            }
          }
          const [balances, catalog] = await Promise.all([villageBalances(home.id), stockEntries()]);
          const requirements = added.flatMap(building => receitaDo(building, liveHome));
          const costs = planConstruction(requirements, balances, catalog, Boolean(contributor));
          const reason = `${contributor ? `Senjutsu com Mokuton de ${contributorName} · ` : ""}Construção: ${added.map(building => building.nome).join(", ")}`.slice(0, 160);
          await stageStockChanges(transaction, [...costs].map(([itemId, quantity]) => ({
            villageId:home.id, itemId, quantity, operation:"spend", reason, actor:currentUser.uid
          })));
        }
        if (location.lot) transaction.update(design, fields);
        else transaction.set(design, fields);
        return added.length > 0;
      });
      if (debited && homeOf(currentRegion)?.id === home.id) refreshVillageStock(home, true);
    } else if (location.lot) await updateDoc(design, fields);
    else await setDoc(design, fields);
    if (isRealVillage(home)) await atualizarDefesas([home]);
    if (location !== currentRegion) return;
    if (currentRegion.lot) {
      const cached = villageLots.get(lotKey(currentRegion.lot.dx, currentRegion.lot.dy));
      if (cached) cached.pieces = pieces;
    }
    savedRegionPieces = pieces;
    renderSelectedConstruction();
    let labelNote = "";
    if (regionLabelsDirty && regionLabels && !currentRegion.lot && (isAdmin || currentRegion.creatorId === currentUser.uid)) {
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
    message.textContent = `Vila salva com ${pieces.length} peça(s)${labelNote}.${debited ? " Materiais debitados do estoque da vila." : ""}${regionPieces.size > 500 ? " Só cabem 500 peças: as últimas não foram salvas." : ""}`;
  } catch (error) { message.textContent = /Faltam|Saldo inválido/.test(error.message) ? `Sem recurso suficiente: ${error.message}` : `Erro: ${error.message}`; }
  finally { if (isRealVillage(homeOf(currentRegion))) renderSelectedConstruction(); else button.disabled = false; }
});

async function loadLocations() {
  const locationsRef = collection(db, "map_locations");
  const snapshots = await Promise.all([
    getDocs(query(locationsRef, limit(300))),
    ...locationCreatorIds().map(uid => getDocs(query(locationsRef, where("creatorId", "==", uid))))
  ]);
  const saved = [...new Map(snapshots.flatMap(snapshot => snapshot.docs)
    .map(item => [item.id, { id:item.id, ...item.data() }])).values()];
  await juntarListas(saved, { fichaId:currentFichaId, admin:isAdmin,
    minha:home => home.type === "vila" && (isVillageOwner(home) || Boolean(home.cla) && fichaDoCla({ ...currentFicha, cla:clanSlug(currentFicha?.cla) }, { cla:clanSlug(home.cla) })) })
    .catch(error => console.warn("Listas das vilas indisponíveis", error));
  mergeClanVillages(saved);
  locations = [
    // 20/12: os 8 locais fixos (BASE_LOCATIONS) saíram do mapa a pedido do usuário; ficam só no código para os mapas locais.
    ...clanBases,
    ...errantSettlements,
    ...globalDistricts,
    ...saved.filter(item => !item.cla),
    ...roadStops,
    ...banditLocations(),
    ...(isAdmin ? secretLocations.filter(item => !item.visible || item.type === "bijuu").map(item => ({
      ...item, id:`secret-${item.id}`, name:`${item.name} (secreto)`, privateSecret:true
    })) : [])
  ];
  if (myPending.length) {
    locations.push(...myPending.map(item => ({ ...item, id:`pending-${item.id}`, name:`${item.name} (em análise)` })));
  }
  renderLocations(document.getElementById("map-search").value);
}

// Prédio erguido por script ou antes da espionagem: a ADM refaz as defesas. As listas de membros saem de
// map_locations, que todos leem, para vila_listas. Só a vila aberta pela ADM ou recém-publicada é conferida,
// uma vez por visita ao mapa: conferir todas custa centenas de leituras. Construir pelo mapa já atualiza as defesas.
const vilasConferidas = new Set();
async function conferirVila(vila) {
  if (!isAdmin || !isRealVillage(vila) || vilasConferidas.has(vila.id)) return;
  vilasConferidas.add(vila.id);
  try { await Promise.all([trancarListas([vila]), atualizarDefesas([vila])]); }
  catch (error) { vilasConferidas.delete(vila.id); console.warn("Vila não conferida", vila.id, error); }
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
    <header><strong>${locationIcon(item.type === "adm" && item.placeType ? item.placeType : item.type, item)} <span>${escapeHtml(item.name)}</span></strong>${item.type === "bijuu" ? `<b class="secret-state ${pointIsActive ? "active" : "inactive"}">${pointIsActive ? "ATIVO" : "INATIVO"}</b>` : ""}</header>
    <small>${item.type === "bijuu" ? `${escapeHtml(item.bijuuName || "Bijuu não identificada")} · ${formatPoint(item)}<br>Raio de ativação: ${BIJUU_ACTIVATION_RADIUS_KM} km` : item.visible ? "Publicado no mapa" : "Privado — somente Administração"}</small>
    ${occupantList(item).length ? `<div class="region-occupants">${occupantTags(item)}</div>` : ""}
    ${item.bandidoRankA ? ELITE_NOTICE : ""}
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
      ...((secret.placeType || "adm") === "vila" ? { scale:"assentamento" } : {}),  // escala: sempre automática (pelos membros)
      ...(secret.color && (secret.placeType || "adm") === "vila" ? { color:secret.color } : {}),
      ...(occupantList(secret).length ? { occupants:occupantList(secret) } : {}),
      ...(secret.bandidoRankA ? { bandidoRankA:true } : {}),
      ...(secret.ruinaDoCla ? { ruinaDoCla:secret.ruinaDoCla, area:secret.area, limpeza:0 } : {}),
      creatorId:secret.createdBy, creatorNick:"Administração", sourceSecretId:secret.id,
      publishedBy:currentUser.uid, createdAt:serverTimestamp()
    });
    if (!secret.ruinaDoCla) await conferirVila({ id:publicRef.id, type:secret.placeType });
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
  // O sorteio usa o id do pedido: dá sempre o mesmo resultado para a ADM e o jogador não fica sabendo antes.
  const pending = snapshot.docs.map(item => ({ id:item.id, ...item.data() })).map(item => ({ ...item, bandidoRankA:rollElite(item, seededRandom(`${item.id}:rank-a`)) }));
  document.getElementById("pending-list").innerHTML = pending.length ? pending.map(item => `<article class="pending-card${item.bandidoRankA ? " elite" : ""}">${item.bandidoRankA ? ELITE_NOTICE : ""}<strong>${escapeHtml(item.name)}</strong><small>${escapeHtml(placeLabel(item))} · ${escapeHtml(item.creatorNick || "")}</small><p>${escapeHtml(item.description)}</p><div class="pending-actions"><button data-approve="${escapeHtml(item.id)}">Publicar</button><button data-approve="${escapeHtml(item.id)}" data-enemies title="Mantém o mapa do jogador e garante bandidos ou feras nele">Publicar com inimigos</button><button data-reject="${escapeHtml(item.id)}">Recusar</button></div></article>`).join("") : "<p>Nenhuma pendência.</p>";
  document.querySelectorAll("[data-approve]").forEach(button => button.addEventListener("click", async () => {
    const item = pending.find(entry => entry.id === button.dataset.approve);
    button.closest(".pending-actions").querySelectorAll("button").forEach(other => { other.disabled = true; });
    const novo = await addDoc(collection(db, "map_locations"), { name:item.name, type:item.type, description:item.description, x:item.x, y:item.y, ...(item.type === "vila" ? { scale:"assentamento", ...(item.color ? { color:villageColor(item).id } : {}) } : {}), ...(item.bandidoRankA ? { bandidoRankA:true } : {}), creatorId:item.createdBy, creatorNick:item.creatorNick, semente:`pending-${item.id}`, ...("enemies" in button.dataset ? { comInimigos:true } : {}), publishedBy:currentUser.uid, createdAt:serverTimestamp() });
    await conferirVila({ id:novo.id, type:item.type });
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
document.getElementById("go-clan").addEventListener("click", () => {
  const base = ownStartingPlace();
  if (!base) return;
  if (base.clanBase) window.dispatchEvent(new CustomEvent("map-focus-clan", { detail:base }));
  if (zoom < .8) setZoom(Math.min(1, WORLD_MAP.maxZoom));
  focusLocation(base);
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
// No celular o menu do portal e os detalhes do local ficam recolhidos, para o mapa ocupar a tela.
function toggleCompactPanel(button, target, className) {
  button.addEventListener("click", () => button.setAttribute("aria-expanded", String(target.classList.toggle(className))));
}
toggleCompactPanel(document.getElementById("toggle-portal-menu"), document.body, "menu-open");
toggleCompactPanel(document.getElementById("toggle-region-details"), document.querySelector(".region-window"), "show-details");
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
  typeSelect.querySelector('option[value="vila"]').textContent = admin ? "Vila" : "Assentamento (começo de uma vila)";
  document.getElementById("creation-color-field").hidden = typeSelect.value !== "vila";
  dialog.classList.toggle("admin-mode", admin);
  document.getElementById("creation-title").textContent = admin ? "Novo local (ADM)" : "Novo local";
  const hasBijuu = admin && document.getElementById("creation-bijuu").value !== "";
  const visibility = document.getElementById("creation-visibility");
  if (hasBijuu) visibility.value = "secret";
  visibility.disabled = hasBijuu;
  const secret = admin && visibility.value === "secret";
  document.getElementById("creation-hint").textContent = !admin
    ? `Vai para aprovação da ADM antes de aparecer para todos. Toda vila começa como Assentamento. A menos de ${MAIN_PLACE_RADIUS_KM} km dos lugares principais do mundo só dá para criar Ponto de interesse, Evento ou Fogueira de encontro.`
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
document.getElementById("open-share").addEventListener("click", openShareDialog);
document.getElementById("close-share-dialog").addEventListener("click", () => document.getElementById("share-dialog").close());
document.getElementById("share-kind").addEventListener("change", syncShareForm);
document.getElementById("share-form").addEventListener("submit", submitShare);
document.getElementById("fog-place").addEventListener("click", () => {
  if (fogPlacing) { stopFogPlacing(); return; }
  if (routeMode) stopRouteMode();
  fogPlacing = true; placing = false; closeSheet();
  document.getElementById("fog-help").hidden = false;
  document.getElementById("fog-place").classList.add("active");
  document.getElementById("fog-place").textContent = "Cancelar liberação";
});
document.getElementById("fog-enabled").addEventListener("change", async event => {
  const input = event.target;
  input.disabled = true;
  try {
    await setDoc(doc(db, "game_data", "mapa_nuvem"), { ativa:input.checked, updatedBy:currentUser.uid, updatedAt:serverTimestamp() }, { merge:true });
    fogEnabled = input.checked;
    document.getElementById("fog-message").textContent = fogEnabled ? "Nuvem ligada: os jogadores só veem o que foi liberado." : "Nuvem desligada: os jogadores veem o mapa inteiro.";
  } catch (error) { input.checked = !input.checked; alert(`Não foi possível: ${error.message}`); }
  finally { input.disabled = false; renderFog(); renderLocations(document.getElementById("map-search").value); }
});
document.getElementById("fog-preview").addEventListener("change", event => {
  fogPreview = event.target.checked;
  renderFog(); renderLocations(document.getElementById("map-search").value);
});
document.getElementById("open-route").addEventListener("click", () => {
  if (routeMode) { stopRouteMode(); return; }
  if (fogPlacing) stopFogPlacing();
  document.getElementById("route-dialog").showModal();
  loadMyScenes().then(fillSceneSelect).catch(error => console.warn("Não foi possível carregar suas cenas", error));
});
document.getElementById("close-route-dialog").addEventListener("click", () => document.getElementById("route-dialog").close());
const syncRouteCook = () => {
  const choice = document.getElementById("route-people").value;
  document.getElementById("route-cook-field").hidden = ["1", "house"].includes(choice);
  document.getElementById("route-companion-field").hidden = choice !== "house";
  if (choice === "house") fillCompanions().catch(error => {
    console.warn("Lista de fichas indisponível", error);
    document.getElementById("route-cook-message").textContent = "Não deu para carregar a lista de jogadores. Escolha a opção de novo.";
  });
};
// Lista por nick e clã, porque há fichas com o mesmo nick. "companions" guarda a ficha e a conta dona dela, que é quem abre o mapa.
let companions = null;
async function fillCompanions() {
  if (companions) return;
  companions = new Map((await fichasAtivas())
    .filter(ficha => ficha.nick && ficha.id !== currentFichaId)
    .sort((a, b) => a.nick.localeCompare(b.nick, "pt"))
    .map(ficha => [ficha.id, { nick:ficha.nick, cla:ficha.cla || "Sem clã", ids:[...new Set([ficha.id, ficha.linkedTo || ficha.id])] }]));
  document.getElementById("route-companion").append(...[...companions].map(([id, { nick, cla }]) => new Option(`${nick} · ${cla}`, id)));
}
document.getElementById("route-people").addEventListener("change", syncRouteCook);
// Bento de grupo: confere na ficha do cozinheiro se a skill dele serve essa quantidade de pessoas.
async function groupCook(people, nick) {
  if (!nick) throw new Error("Escreva o nick do cozinheiro.");
  const snapshot = await getDocs(query(collection(db, "fichas"), where("nick", "==", nick), limit(1)));
  if (snapshot.empty) throw new Error(`Nenhuma ficha com o nick “${nick}”. Escreva igual ao da ficha.`);
  const issue = groupCookIssue(snapshot.docs[0].data(), people);
  if (issue) throw new Error(issue);
  return { cookId:snapshot.docs[0].id, cookNick:nick };
}
document.getElementById("route-form").addEventListener("submit", async event => {
  event.preventDefault();
  const start = event.currentTarget.querySelector('[type="submit"]'), message = document.getElementById("route-cook-message");
  // "house": bento comprado em restaurante ou casa de chá, que serve 2 sem precisar de cozinheiro.
  const house = document.getElementById("route-people").value === "house";
  const people = house ? 2 : Number(document.getElementById("route-people").value);
  let cook = {};
  message.textContent = "";
  if (house && document.getElementById("route-bento").value === "scene") {
    message.textContent = "O bento comprado sai do inventário. Troque Provisões para “Usar bento do inventário”.";
    message.scrollIntoView({ block:"center" });
    return;
  }
  const companion = house ? companions?.get(document.getElementById("route-companion").value) : null;
  if (house && !companion) {
    message.textContent = "Escolha quem vai com você: este bento serve 2 pessoas.";
    message.scrollIntoView({ block:"center" });
    return;
  }
  if (people > 1 && !house) {
    start.disabled = true;
    try { cook = await groupCook(people, document.getElementById("route-cook").value.trim()); }
    catch (error) { message.textContent = error.message; message.scrollIntoView({ block:"center" }); return; }
    finally { start.disabled = false; }
    if (!document.getElementById("route-dialog").open) return;
  }
  routeDraftName = document.getElementById("route-name").value.trim();
  routeDraftType = document.getElementById("route-type").value;
  routeDraftScene = document.getElementById("route-scene").value;
  const duration = document.getElementById("route-duration").value;
  routeProvisions = {
    mission:document.getElementById("route-mission").value, rank:document.getElementById("route-rank").value,
    duration, wholeDay:duration === "short" ? false : duration === "whole" ? true : null,
    cookInScene:document.getElementById("route-bento").value === "scene", people, house, companion, ...cook
  };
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
document.getElementById("undo-route").addEventListener("click", () => { routeDraft.pop(); syncRouteDraft(); });
document.getElementById("close-bento").addEventListener("click", () => document.getElementById("bento-dialog").close());
document.getElementById("bento-cook").addEventListener("click", () => {
  document.getElementById("bento-dialog").close();
  routeProvisions.cookInScene = true;
  finishRoute();
});
document.getElementById("finish-route").addEventListener("click", finishRoute);
document.getElementById("close-creation").addEventListener("click", () => dialog.close());
document.getElementById("close-region").addEventListener("click", () => document.getElementById("region-dialog").close());
// Escala da vila: calculada pelo sistema a partir dos membros (clãs/pessoas); ninguém escolhe à mão. Só "Reino" é marcado pela ADM.
// Local que não é vila: explica por que não há membros/lotes; a ADM pode transformar em vila (Assentamento).
function syncNotVillageNote(location) {
  let note = document.getElementById("region-not-village");
  if (!note) {
    note = document.createElement("div");
    note.id = "region-not-village"; note.className = "region-not-village";
    document.getElementById("region-scale").after(note);
  }
  const real = location && !String(location.id).startsWith("base-") && !location.privateSecret && !location.encontro && !location.territorio;
  const pending = String(location?.id || "").startsWith("pending-");
  if (!location || location.type === "vila" && !pending || !real) { note.hidden = true; note.innerHTML = ""; return; }
  note.hidden = false;
  if (pending) { note.innerHTML = `<span>⏳ Vila em análise: membros e lotes liberam quando a ADM aprovar.</span>`; return; }
  note.innerHTML = `<span>Tipo: <b>${escapeHtml(typeLabel(location.type))}</b>. Membros, escala e lotes só existem em <b>vilas</b>.</span>`
    + (isAdmin && !location.lot ? `<button type="button" id="make-village">Transformar em vila</button>` : "");
  document.getElementById("make-village")?.addEventListener("click", async event => {
    if (!confirm(`Transformar "${location.name}" em vila (Assentamento)? O dono continua sendo quem criou o local.`)) return;
    event.target.disabled = true;
    try {
      await updateDoc(doc(db, "map_locations", location.id), { type:"vila", scale:"assentamento" });
      location.type = "vila"; location.scale = "assentamento";
      await loadLocations();
      openRegion(location, { exact:true });
    } catch (error) {
      alert(`Não foi possível transformar em vila: ${error.message}`);
      event.target.disabled = false;
    }
  });
}
function syncRegionScale(location) {
  const box = document.getElementById("region-scale");
  const reinoButton = document.getElementById("region-reino-toggle");
  const isVillage = location?.type === "vila";
  box.hidden = !isVillage;
  syncNotVillageNote(location);
  if (!isVillage) { renderVillageMembers(null); return; }
  if (location.fixedSettlement) {
    document.getElementById("region-scale-label").textContent = location.globalDistrict ? "Bairro dos clãs globais" : "Assentamento errante";
    document.getElementById("region-territory").textContent = location.globalDistrict ? "Lugar neutro · sem líder · expansão indisponível" : "Sem líder · só conselheiros · expansão indisponível";
    document.getElementById("region-disputes").textContent = "";
    document.getElementById("region-lots").textContent = "";
    reinoButton.hidden = true;
    document.getElementById("region-colors").hidden = true;
    renderVillageMembers(location);
    return;
  }
  if (isRuin(location)) {
    const feitas = Number(location.limpeza) || 0;
    document.getElementById("region-scale-label").textContent = `Ruínas do clã ${location.ruinaDoCla} · limpeza ${feitas} de ${LIMPEZAS.length}`;
    document.getElementById("region-territory").textContent = `Próxima cena: limpar ${LIMPEZAS[feitas]}`;
    document.getElementById("region-disputes").textContent = "";
    document.getElementById("region-lots").textContent = "";
    reinoButton.hidden = true;
    document.getElementById("region-colors").hidden = true;
    renderRuinPanel(location);
    return;
  }
  const scale = villageScale(location);
  document.getElementById("region-scale-label").textContent = `${scale.label} — ${scale.rule}`;
  const disputes = territoryConflicts(locations.filter(item => item.type === "vila" && countsForBorders(item))).filter(pair => pair.a.id === location.id || pair.b.id === location.id).map(pair => (pair.a.id === location.id ? pair.b : pair.a).name);
  document.getElementById("region-disputes").textContent = disputes.length ? `⚔ Fronteira em disputa com ${disputes.join(", ")}` : "";
  document.getElementById("region-territory").textContent = scale.claims
    ? `Território: ${scale.radiusKm} km de base + o que reivindicar e conseguir manter · até ${scale.lots} lotes`
    : `Território: ${scale.radiusKm} km de raio · até ${scale.lots} lotes (mapas) para construir`;
  updateLotsInfo();
  const realLocation = !String(location.id).startsWith("base-") && !String(location.id).startsWith("pending-") && !location.privateSecret;
  // ADM: só marca/tira "Reino" (não é automático). As demais escalas vêm dos membros.
  reinoButton.hidden = !(isAdmin && realLocation);
  reinoButton.textContent = scale.id === "reino" ? "Tirar Reino (volta à escala dos membros)" : "Marcar como Reino (ADM)";
  // Cor: o dono da vila (quem criou) ou a ADM podem trocar.
  const canColor = realLocation && currentUser && (isAdmin || isVillageOwner(location));
  const current = villageColor(location).id;
  const colors = document.getElementById("region-colors");
  colors.hidden = !canColor;
  const spy = spyLevel(location);
  const spyNote = document.getElementById("region-spying");
  spyNote.hidden = !spy;
  if (spy) spyNote.textContent = `🥷 Espionando até ${spying.until.toLocaleTimeString("pt-BR", { hour:"2-digit", minute:"2-digit" })}. ${spy >= 3 ? "Você também vê o estoque e os moradores." : "O estoque e os moradores continuam escondidos."}`;
  const invites = isRealVillage(location) && !location.lot && !lockedForPlayers(location) && (isAdmin || isResident(location));
  mostrarConvidados(location, invites ? { id:currentFichaId, nick:currentFicha.nick, lider:isAdmin || isVillageOwner(location) } : null, findFichaByNick);
  renderVillageMembers((realLocation || location.clanBase) && (!spy || spy >= 3) ? location : null);
  colors.innerHTML = canColor ? VILLAGE_COLORS.map(color => `<button type="button" class="village-color-swatch${color.id === current ? " active" : ""}" data-village-color="${color.id}" style="--swatch:${color.hex}" title="${color.label}" aria-label="Cor ${color.label}"></button>`).join("") : "";
}
document.getElementById("region-colors").addEventListener("click", async event => {
  const button = event.target.closest("[data-village-color]");
  const home = homeOf(currentRegion);
  if (!button || !home) return;
  const color = villageColor({ color:button.dataset.villageColor }).id;
  if (color === villageColor(home).id) return;
  const box = event.currentTarget;
  box.querySelectorAll("button").forEach(item => { item.disabled = true; });
  try {
    await updateDoc(doc(db, "map_locations", home.id), { color });
    home.color = color; if (currentRegion !== home) currentRegion.color = color;
    document.getElementById("region-icon").innerHTML = locationIcon(home.type, home);
    syncRegionScale(home);
    await loadLocations();
  } catch (error) {
    alert(`Não foi possível trocar a cor: ${error.message}`);
    syncRegionScale(home);
  }
});
// ---------- Membros da vila: o dono (quem criou) e os vice-líderes adicionam pessoas pelo nick; membros constroem nos lotes. ----------
// Dono 👑 (creatorId) · vice-líderes ⚔️ (vila_listas.vices, sempre dentro de members) · demais membros.
const isVillageMember = home => Boolean(currentUser && (home?.members || []).includes(currentFichaId));
const villageVices = home => (home?.vices || []).filter(uid => (home?.members || []).includes(uid));
const isVillageOwner = home => Boolean(home?.creatorId) && isOwnLocation(home);
// As regras do banco só aceitam vice pela ficha da própria conta.
const isVillageVice = home => Boolean(currentUser && currentFichaId === currentUser.uid && villageVices(home).includes(currentFichaId));
const memberFichas = new Map();
async function fichaOf(uid) {
  if (!memberFichas.has(uid)) {
    try { const snap = await getDoc(doc(db, "fichas", uid)); memberFichas.set(uid, snap.exists() ? snap.data() : {}); }
    catch (error) { memberFichas.set(uid, {}); }
  }
  return memberFichas.get(uid);
}
// Pessoas e clãs da vila (dono + membros), lidos das fichas.
async function villagePeople(home, members = home.members || [], memberNicks = home.memberNicks || []) {
  const creatorFicha = home.creatorId ? await fichaOf(home.creatorId) : {};
  const administrativeCreator = home.creatorNick === "Administração"
    || (creatorFicha.admin === true && (isClanVillage(home) || home.creatorId === home.publishedBy));
  const roster = members.map((uid, index) => ({ uid, nick:memberNicks[index], owner:false }));
  if (home.creatorId && !administrativeCreator) {
    roster.unshift({ uid:home.creatorId, nick:home.creatorNick, owner:true });
  }
  const people = await Promise.all(roster.filter(person => person.uid).map(async person => {
    const ficha = await fichaOf(person.uid);
    return { ...person, nick:ficha.nick || person.nick || "?", cla:ficha.cla || "" };
  }));
  const clans = new Map();
  people.forEach(person => { if (person.cla) clans.set(person.cla, (clans.get(person.cla) || 0) + 1); });
  return { people, clans };
}

async function villageResidents(home) {
  if ((!home.clanBase && !home.fixedSettlement) || !home.area) return [];
  const snapshot = await getDocs(query(collection(db, "fichas"), where("origem.area", "==", home.area)));
  return snapshot.docs.map(record => ({ uid:record.id, ...record.data() }))
    .filter(ficha => ficha.nick && !ficha.admin && ficha.progressionStatus !== "legacy_frozen"
      && (home.globalDistrict ? ficha.origem?.tipo === "cla" && isGlobalClan(ficha.cla) : home.fixedSettlement ? ficha.origem?.tipo === "errante"
        : ficha.origem?.tipo === "cla" && clanSlug(ficha.cla) === clanSlug(home.clan || home.cla)))
    .sort((a, b) => a.nick.localeCompare(b.nick, "pt-BR"));
}

// Ruína: o que falta limpar. A ADM registra cada cena aprovada; na última, o ninja do clã que abriu vira guardião.
function renderRuinPanel(home) {
  ++membersRenderToken;
  const box = document.getElementById("region-members"), feitas = Number(home.limpeza) || 0;
  box.hidden = false;
  box.innerHTML = `<section class="members-scale"><b>Reerguer este lugar</b>
    <ul>${LIMPEZAS.map((parte, index) => `<li>${index < feitas ? "✅" : "⬜"} Limpar ${parte}</li>`).join("")}</ul>
    <small>Cada limpeza é uma cena aprovada. No fim, o lugar vira um Assentamento e quem abriu é o guardião.</small>
    ${isAdmin ? `${feitas === LIMPEZAS.length - 1 ? `<label>Nick do guardião <input id="ruin-guardian" maxlength="60" autocomplete="off"></label>` : ""}
      <button type="button" id="ruin-clean" class="member-leave">Registrar cena: limpar ${LIMPEZAS[feitas]}</button><small id="ruin-status" role="status"></small>` : ""}</section>`;
  document.getElementById("ruin-clean")?.addEventListener("click", async event => {
    const button = event.currentTarget, status = document.getElementById("ruin-status");
    button.disabled = true;
    try {
      const changes = { limpeza:feitas + 1 };
      if (feitas === LIMPEZAS.length - 1) {
        const nick = document.getElementById("ruin-guardian").value.trim();
        if (!nick) throw new Error("Escreva o nick de quem abriu o lugar.");
        const found = (await getDocs(query(collection(db, "fichas"), where("nick", "==", nick), limit(1)))).docs[0];
        if (!found) throw new Error(`Ninguém com o nick "${nick}".`);
        if (clanSlug(found.data().cla) !== clanSlug(home.ruinaDoCla)) throw new Error(`${nick} não é do clã ${home.ruinaDoCla}.`);
        const clan = (zonasMundo?.clas_errantes || []).find(item => clanSlug(item.cla) === clanSlug(home.ruinaDoCla));
        Object.assign(changes, { creatorId:found.data().linkedTo || found.id, creatorNick:found.data().nick, scale:"assentamento", ...(clan ? { name:clan.lugar } : {}) });
      }
      await updateDoc(doc(db, "map_locations", home.id), changes);
      Object.assign(home, changes);
      await conferirVila(home);
      await loadLocations();
      await openRegion(locations.find(item => item.id === home.id) || home);
    } catch (error) { status.textContent = `Erro: ${error.message}`; button.disabled = false; }
  });
}

function villageResidentsHTML(home, residents) {
  const leader = home.lider;
  const npc = leader?.npc && leader.nome ? `<details class="members-scale"><summary>Ficha de NPC · ${escapeHtml(leader.nome)}</summary>
    <small>Liderança do clã ${escapeHtml(home.clan || home.cla || "")}${leader.nivel ? ` · Nível ${escapeHtml(leader.nivel)}` : ""}</small>
    ${leader.especializacao ? `<div>${escapeHtml(leader.especializacao)}</div>` : ""}
    ${leader.jeito ? `<div>${escapeHtml(leader.jeito)}</div>` : ""}</details>` : "";
  const counselors = home.conselheiros?.length ? `<section class="members-scale"><b>Conselheiros</b>
    <small>Ajudam quem os procurar em cena. Não mandam em ninguém.</small>
    ${home.conselheiros.map(person => `<details><summary>${escapeHtml(person.nome)} · clã ${escapeHtml(person.cla)} · Nível ${escapeHtml(person.nivel)}</summary>
      <div>${escapeHtml(person.especializacao)}</div><div>${escapeHtml(person.jeito)}</div></details>`).join("")}</section>` : "";
  return `${npc}${counselors}<section class="members-scale"><b>Moradores por origem</b>
    ${residents === null ? "<small>Não foi possível carregar os moradores.</small>" : residents.length
      ? `<ul>${residents.map(ficha => `<li>${escapeHtml(ficha.nick)}${home.globalDistrict ? ` · ${escapeHtml(ficha.cla)}` : ""} · Nível ${Number(ficha.nivel) || 1}</li>`).join("")}</ul>`
      : "<small>Nenhum jogador com origem registrada neste local.</small>"}</section>`;
}
// Escala calculada para uma lista de membros. Reino (marcado pela ADM) nunca cai sozinho.
async function computedVillageScale(home, members, memberNicks) {
  if (home.scale === "reino" || home.scaleLocked) return villageScale(home).id;  // scaleLocked: escala fixada pela ADM (ex.: região de teste)
  const { clans } = await villagePeople(home, members, memberNicks);
  return scaleByMembers([...clans.values()]);
}
const canWriteVillageScale = home => isRealVillage(home) && currentUser && (isAdmin || isVillageOwner(home) || isVillageVice(home));
// Grava a escala calculada se a gravada estiver diferente (dono, vice ou ADM com a vila aberta).
let scaleSyncing = false;
async function applyComputedScale(home, computed) {
  const stored = villageScale(home).id;
  if (scaleSyncing || home.scale === "reino" || computed === stored || !canWriteVillageScale(home)) return;
  scaleSyncing = true;
  try {
    await updateDoc(doc(db, "map_locations", home.id), { scale:computed });
    setVillageScaleLocal(home, computed);
    await loadLocations();
  } catch (error) { console.warn("Não foi possível atualizar a escala da vila", error); }
  finally { scaleSyncing = false; }
}
function setVillageScaleLocal(home, scaleId) {
  home.scale = scaleId;
  if (currentRegion && currentRegion !== home && homeOf(currentRegion) === home) currentRegion.scale = scaleId;
  if (currentRegion && homeOf(currentRegion).id === home.id) {
    document.getElementById("region-icon").innerHTML = locationIcon(home.type, home);
    syncRegionScale(home);
    renderLotNav();
  }
}
// O que falta para a próxima escala (texto da regra da próxima).
function nextScaleHint(current) {
  const index = VILLAGE_SCALES.findIndex(scale => scale.id === current.id);
  const next = VILLAGE_SCALES[index + 1];
  if (!next) return "Escala máxima.";
  if (next.id === "reino") return `Próxima: <b>${next.label}</b> — ${escapeHtml(next.rule)} (a ADM marca).`;
  return `Próxima: <b>${next.label}</b> — precisa de ${escapeHtml(next.rule)}.`;
}
let membersRenderToken = 0;
async function renderVillageMembers(home) {
  const box = document.getElementById("region-members");
  const token = ++membersRenderToken;
  if (!home || home.type !== "vila" || !currentUser) { box.hidden = true; box.innerHTML = ""; return; }
  const owner = isAdmin || isVillageOwner(home);           // promove/rebaixa vice, tira membros
  const canAdd = isVillageOwner(home) || isVillageVice(home); // só dono e vices adicionam pelo nick (pedido do Sr. Queiroz)
  const vices = villageVices(home);
  const showsResidents = home.clanBase || home.fixedSettlement;
  const [{ people, clans }, residents] = await Promise.all([
    villagePeople(home),
    showsResidents ? villageResidents(home).catch(error => { console.warn("Moradores indisponíveis", error); return null; }) : []
  ]);
  if (token !== membersRenderToken) return;
  const residentsHTML = showsResidents ? villageResidentsHTML(home, residents) : "";
  if (home.fixedSettlement || !isRealVillage(home)) {
    box.hidden = !showsResidents;
    box.innerHTML = residentsHTML;
    return;
  }
  const computed = home.scale === "reino" || home.scaleLocked ? villageScale(home).id : scaleByMembers([...clans.values()]);
  const current = villageScale({ scale:computed });
  // Visual (v=membros1): liderança em destaque, demais agrupados por clã, ações discretas só para dono/ADM.
  const actions = person => {
    if (!owner || person.owner) return "";
    const vice = vices.includes(person.uid);
    return `<span class="member-actions"><button type="button" class="member-act" data-toggle-vice="${escapeHtml(person.uid)}" title="${vice ? "Rebaixar a membro" : "Promover a vice-líder"}" aria-label="${vice ? "Rebaixar a membro" : "Promover a vice-líder"}">${vice ? "↓" : "⚔️"}</button><button type="button" class="member-act danger" data-remove-member="${escapeHtml(person.uid)}" title="Tirar da vila" aria-label="Tirar da vila">✕</button></span>`;
  };
  const clanHue = name => [...name].reduce((sum, char) => (sum * 31 + char.charCodeAt(0)) % 360, 7);
  const row = person => `<li class="member-row" data-search="${escapeHtml(`${person.nick} ${person.cla}`.toLowerCase())}"><span class="member-nick">${escapeHtml(person.nick)}</span>${actions(person)}</li>`;
  const leaders = people.filter(person => person.owner || vices.includes(person.uid));
  const leaderCard = person => {
    const isOwner = person.owner;
    return `<div class="member-leader ${isOwner ? "is-owner" : "is-vice"}" data-search="${escapeHtml(`${person.nick} ${person.cla}`.toLowerCase())}"><span class="member-badge">${isOwner ? "👑" : "⚔️"}</span><span class="member-leader-text"><b>${escapeHtml(person.nick)}</b><small>${isOwner ? "Dono" : "Vice-líder"}${person.cla ? ` · ${escapeHtml(person.cla)}` : ""}</small></span>${actions(person)}</div>`;
  };
  const groups = new Map();
  people.filter(person => !leaders.includes(person)).forEach(person => {
    const key = person.cla || "Sem clã";
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(person);
  });
  const sortedGroups = [...groups.entries()].sort((a, b) => (a[0] === "Sem clã") - (b[0] === "Sem clã") || b[1].length - a[1].length || a[0].localeCompare(b[0], "pt"));
  const groupCard = ([cla, list]) => `<section class="member-clan" style="--clan:hsl(${clanHue(cla)} 70% 62%)"><h4><span>${escapeHtml(cla)}</span><small>${list.length}</small></h4><ul>${list.sort((a, b) => a.nick.localeCompare(b.nick, "pt")).map(row).join("")}</ul></section>`;
  const index = VILLAGE_SCALES.findIndex(scale => scale.id === current.id);
  const scaleSource = current.id === "reino" ? "marcada pela ADM" : isClanVillage(home) ? "fixada pela ADM (povoado do clã)" : home.scaleLocked ? "fixada pela ADM (região de teste)" : "calculada pelos membros";
  const steps = VILLAGE_SCALES.map((scale, i) => `<span class="scale-step${i < index ? " done" : i === index ? " now" : ""}" title="Fase ${i + 1} · ${escapeHtml(scale.label)}"></span>`).join("");
  const slots = (home.members || []).length;
  // A janela se redesenha sozinha (escala, membros): o nick que o líder está digitando não pode sumir.
  const oldInput = box.dataset.villageId === home.id ? document.getElementById("member-nick") : null;
  const typed = oldInput?.value ?? "", typing = Boolean(oldInput) && oldInput === document.activeElement;
  box.dataset.villageId = home.id;
  box.hidden = false;
  box.innerHTML = `${residentsHTML}<div class="members-head"><b>👥 Membros cadastrados</b><span class="members-pill">${people.length} ${people.length === 1 ? "pessoa" : "pessoas"}</span><span class="members-pill">${clans.size} ${clans.size === 1 ? "clã" : "clãs"}</span><span class="members-pill muted" title="Limite de membros da vila">${slots}/60 vagas</span></div>
    <div class="members-scale"><div class="scale-now"><span class="scale-badge">Fase ${index + 1} · ${current.label}</span><small>${scaleSource}</small></div><div class="scale-steps">${steps}</div><small class="scale-next">${nextScaleHint(current)}</small></div>
    ${people.length > 10 ? `<input type="search" class="member-search" id="member-search" placeholder="🔎 Buscar membro ou clã" autocomplete="off">` : ""}
    ${leaders.length ? `<div class="member-leaders">${leaders.map(leaderCard).join("")}</div>` : ""}
    ${sortedGroups.length ? `<div class="member-clans">${sortedGroups.map(groupCard).join("")}</div>` : ""}
    ${canAdd ? `<div class="member-add"><input id="member-nick" placeholder="Nick do jogador para adicionar" maxlength="40" autocomplete="off"><button type="button" id="member-add">+ Adicionar</button></div>` : ""}
    ${isVillageMember(home) && !isVillageOwner(home) && currentFichaId === currentUser.uid ? `<button type="button" id="member-leave" class="member-leave">Sair da vila</button>` : ""}
    <small id="member-message"></small>`;
  const nickInput = document.getElementById("member-nick");
  if (nickInput && typed) nickInput.value = typed;
  if (nickInput && typing) nickInput.focus();
  // Escala gravada diferente da calculada: dono/vice/ADM corrigem ao abrir a vila.
  if (computed !== villageScale(home).id) applyComputedScale(home, computed);
}
// Salva membros (e vices, se mudaram) e a escala recalculada quando quem salva pode gravá-la.
async function findFichaByNick(nick) {
  const found = (await getDocs(query(collection(db, "fichas"), where("nick", "==", nick), limit(1)))).docs[0];
  return found ? { id:found.id, nick:found.data().nick || nick } : null;
}
async function saveMembers(home, members, memberNicks, done, { vices = null, withScale = true } = {}) {
  const update = { members, memberNicks };
  if (vices) update.vices = vices;
  let scale = null;
  if (withScale && canWriteVillageScale(home)) {
    scale = await computedVillageScale(home, members, memberNicks);
    if (scale === villageScale(home).id || scale === "reino") scale = null;
  }
  const batch = writeBatch(db);
  gravarListas(home, update, batch);
  if (scale) batch.update(doc(db, "map_locations", home.id), { scale });
  await batch.commit();
  home.listasGravadas = true;
  home.members = members; home.memberNicks = memberNicks;
  if (vices) home.vices = vices;
  if (scale) home.scale = scale;
  if (currentRegion && currentRegion !== home) {
    currentRegion.members = members; currentRegion.memberNicks = memberNicks;
    if (vices) currentRegion.vices = vices;
    if (scale) currentRegion.scale = scale;
  }
  if (scale) { document.getElementById("region-icon").innerHTML = locationIcon(home.type, home); renderLotNav(); }
  syncRegionScale(home);
  if (scale) loadLocations();
  if (done) setTimeout(() => { const message = document.getElementById("member-message"); if (message) message.textContent = done; }, 300);
}
document.getElementById("region-members").addEventListener("click", async rawEvent => {
  const button = rawEvent.target.closest("button");
  if (!button) return;
  const event = { target:button };
  const home = homeOf(currentRegion);
  if (!home) return;
  const message = document.getElementById("member-message");
  const members = [...(home.members || [])], memberNicks = [...(home.memberNicks || [])];
  const vices = villageVices(home);
  const owner = isAdmin || isVillageOwner(home);
  try {
    if (event.target.id === "member-add") {
      if (!isVillageOwner(home) && !isVillageVice(home)) return;
      const input = document.getElementById("member-nick");
      const nick = input.value.trim();
      if (!nick) return;
      message.textContent = "Procurando…";
      const snapshot = await getDocs(query(collection(db, "fichas"), where("nick", "==", nick), limit(1)));
      if (!snapshot.docs.length) { message.textContent = `Não achei ninguém com o nick “${nick}”.`; return; }
      const uid = snapshot.docs[0].id;
      // Quem publicou a vila como ADM só faz parte dela se entrar na lista de membros.
      const staffVillage = home.creatorId === home.publishedBy || home.creatorNick === "Administração";
      if ((uid === home.creatorId && !staffVillage) || members.includes(uid)) { message.textContent = `${nick} já é da vila.`; return; }
      if (members.length >= 60) { message.textContent = "A vila já tem 60 membros (limite)."; return; }
      memberFichas.set(uid, snapshot.docs[0].data());
      input.value = "";
      members.push(uid); memberNicks.push(snapshot.docs[0].data().nick || nick);
      await saveMembers(home, members, memberNicks, `${nick} agora é da vila e pode construir nos lotes.`);
    } else if (event.target.dataset.toggleVice) {
      if (!owner) return;
      const uid = event.target.dataset.toggleVice;
      if (!members.includes(uid)) return;
      const nick = memberNicks[members.indexOf(uid)] || "Jogador";
      const wasVice = vices.includes(uid);
      const next = wasVice ? vices.filter(id => id !== uid) : [...vices, uid];
      await gravarListas(home, { vices:next });
      home.listasGravadas = true;
      home.vices = next; if (currentRegion && currentRegion !== home) currentRegion.vices = next;
      syncRegionScale(home);
      setTimeout(() => { const msg = document.getElementById("member-message"); if (msg) msg.textContent = wasVice ? `${nick} voltou a ser membro.` : `${nick} agora é vice-líder ⚔️.`; }, 300);
    } else if (event.target.dataset.removeMember) {
      if (!owner) return;
      const uid = event.target.dataset.removeMember;
      const index = members.indexOf(uid);
      if (index < 0) return;
      const nick = memberNicks[index];
      members.splice(index, 1); memberNicks.splice(index, 1);
      await saveMembers(home, members, memberNicks, `${nick || "Jogador"} saiu da vila.`, { vices:vices.includes(uid) ? vices.filter(id => id !== uid) : null });
    } else if (event.target.id === "member-leave") {
      const index = members.indexOf(currentUser.uid);
      if (index < 0) return;
      members.splice(index, 1); memberNicks.splice(index, 1);
      const wasVice = vices.includes(currentUser.uid);
      // Quem sai não grava a escala (as regras não deixam); o dono/vice/ADM corrige ao abrir a vila.
      await saveMembers(home, members, memberNicks, "Você saiu da vila.", { vices:wasVice ? vices.filter(id => id !== currentUser.uid) : null, withScale:isAdmin });
      document.getElementById("region-editor").hidden = !isAdmin;
    }
  } catch (error) { if (message) message.textContent = `Erro: ${error.message}`; }
});
// Busca na lista de membros (só esconde/mostra; não mexe em dados).
document.getElementById("region-members").addEventListener("input", event => {
  if (event.target.id !== "member-search") return;
  const term = event.target.value.trim().toLowerCase();
  const box = document.getElementById("region-members");
  box.querySelectorAll("[data-search]").forEach(item => { item.hidden = Boolean(term) && !item.dataset.search.includes(term); });
  box.querySelectorAll(".member-clan").forEach(group => { group.hidden = Boolean(term) && !group.querySelector(".member-row:not([hidden])") && !group.querySelector("h4 span").textContent.toLowerCase().includes(term); if (!group.hidden && term && group.querySelector("h4 span").textContent.toLowerCase().includes(term)) group.querySelectorAll(".member-row").forEach(item => { item.hidden = false; }); });
});
document.getElementById("region-members").addEventListener("keydown", event => {
  if (event.key === "Enter" && event.target.id === "member-nick") { event.preventDefault(); document.getElementById("member-add").click(); }
});
// ADM: marcar/tirar "Reino". Ao tirar, volta para a escala calculada pelos membros.
document.getElementById("region-reino-toggle").addEventListener("click", async event => {
  const button = event.currentTarget;
  const home = homeOf(currentRegion);
  if (!isAdmin || !home) return;
  const toReino = home.scale !== "reino";
  if (!confirm(toReino ? `Marcar "${home.name}" como Reino?` : `Tirar o Reino de "${home.name}"? A escala volta a ser a calculada pelos membros.`)) return;
  button.disabled = true;
  try {
    let scaleId = "reino";
    if (!toReino) { const { clans } = await villagePeople(home); scaleId = scaleByMembers([...clans.values()]); }
    await updateDoc(doc(db, "map_locations", home.id), { scale:scaleId });
    setVillageScaleLocal(home, scaleId);
    await loadLocations();
  } catch (error) {
    alert(`Não foi possível mudar a escala: ${error.message}`);
    syncRegionScale(home);
  } finally { button.disabled = false; }
});
document.getElementById("delete-location").addEventListener("click", async event => {
  const button = event.currentTarget;
  const locationId = button.dataset.locationId;
  if (!isAdmin || !locationId || !confirm("Excluir este local do mapa? A construção regional salva também será removida.")) return;
  button.disabled = true;
  try {
    await Promise.all([
      deleteDoc(doc(db, "map_locations", locationId)),
      deleteDoc(doc(db, "map_region_designs", locationId)),
      deleteDoc(listasRef(locationId))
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
  if (fogPlacing) {
    const rect = stage.getBoundingClientRect();
    stopFogPlacing();
    placeFogReveal({ x:((event.clientX-rect.left)/rect.width)*100, y:((event.clientY-rect.top)/rect.height)*100 });
    return;
  }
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
    const playerMode = !(creationMode === "admin" && isAdmin);
    const mainPlace = mainPlaceNear(chosenPosition);
    if (playerMode && mainPlace && !PLAYER_TYPES_NEAR_MAIN.includes(type)) throw new Error(`Esse ponto fica em ${mainPlace.name}, um lugar principal do mundo: ninguém reivindica ali. Perto dele dá para criar só Ponto de interesse, Evento ou Fogueira de encontro. Escolha um lugar a mais de ${MAIN_PLACE_RADIUS_KM} km.`);
    const collectSpot = TYPES_BLOCKED_ON_COLLECT.includes(type) ? collectSpotNear(chosenPosition) : null;
    if (collectSpot) throw new Error(`Esse ponto fica em cima de ${collectSpot.nome}, um ponto especial de coleta. Dá para construir perto, mas a pelo menos ${COLLECT_SPOT_RADIUS_KM} km dele.`);
    if (type === "vila") {
      base.scale = "assentamento";  // ninguém escolhe a escala: começa em Assentamento e o sistema recalcula pelos membros
      base.color = villageColor({ color:document.getElementById("creation-color").value }).id;
      const neighbor = villageCovering(chosenPosition);
      if (neighbor && !(creationMode === "admin" && isAdmin)) throw new Error(`Esse ponto fica dentro do território de ${neighbor.name} (${villageScale(neighbor).radiusKm} km). Escolha um lugar mais longe.`);
    }
    if (creationMode === "admin" && isAdmin) {
      const bijuuId = document.getElementById("creation-bijuu").value;
      const bijuu = BIJUU_CATALOG.find(item => item.id === bijuuId);
      if (bijuuId && !bijuu) throw new Error("Selecione uma Bijuu válida.");
      const secret = Boolean(bijuu) || document.getElementById("creation-visibility").value === "secret";
      const occupants = [...form.querySelectorAll('input[name="occupants"]:checked')].map(input => input.value);
      if (occupants.length) base.occupants = occupants;
      if (rollElite(chosenPosition, Math.random)) base.bandidoRankA = true;
      if (secret) {
        await addDoc(collection(db, "map_secret_locations"), {
          ...base, type:bijuu ? "bijuu" : "adm", placeType:type,
          ...(bijuu ? { bijuuId:bijuu.id, bijuuName:bijuu.name, tails:bijuu.tails } : {}),
          createdBy:currentUser.uid, creatorNick:currentFicha.nick || currentUser.uid, visible:false, createdAt:serverTimestamp()
        });
        await loadAdminSecrets();
      } else {
        const novo = await addDoc(collection(db, "map_locations"), {
          ...base, type, creatorId:currentUser.uid, creatorNick:"Administração", publishedBy:currentUser.uid, createdAt:serverTimestamp()
        });
        await conferirVila({ id:novo.id, type });
      }
    } else {
      if (!["vila", "dojo", "fogueira", "territorio", "ponto", "evento"].includes(type)) throw new Error("Escolha um tipo de local válido.");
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

// Arrastar no celular: a posição é aplicada uma vez por quadro (requestAnimationFrame), não a cada evento do dedo,
// e ao soltar o mapa continua deslizando e freia aos poucos (inércia), como uma página normal.
let panFrame = null, panTarget = null, inertiaFrame = null;
function applyPan() {
  panFrame = null;
  if (!panTarget) return;
  viewport.scrollLeft = panTarget.left; viewport.scrollTop = panTarget.top;
}
function schedulePan(left, top) {
  panTarget = { left, top };
  if (!panFrame) panFrame = requestAnimationFrame(applyPan);
}
function stopInertia() { if (inertiaFrame) { cancelAnimationFrame(inertiaFrame); inertiaFrame = null; } }
function startInertia(vx, vy) {
  stopInertia();
  let last = performance.now();
  const step = now => {
    const dt = Math.min(40, now - last); last = now;
    const decay = Math.pow(.94, dt / 16.7);
    vx *= decay; vy *= decay;
    if (Math.hypot(vx, vy) < .03) { inertiaFrame = null; return; }
    viewport.scrollLeft -= vx * dt; viewport.scrollTop -= vy * dt;
    inertiaFrame = requestAnimationFrame(step);
  };
  inertiaFrame = requestAnimationFrame(step);
}
function startPan(pointerId, point, alreadyMoved = false) {
  stopInertia();
  gesture = { type:"pan", pointerId, x:point.x, y:point.y, left:viewport.scrollLeft, top:viewport.scrollTop, moved:alreadyMoved, samples:[] };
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
  stopInertia();
  if (activePointers.size === 1) { suppressClick = false; startPan(event.pointerId, { x:event.clientX, y:event.clientY }); }
  else if (activePointers.size === 2) startPinch();
});
viewport.addEventListener("pointermove", event => {
  if (!activePointers.has(event.pointerId)) return;
  activePointers.set(event.pointerId, { x:event.clientX, y:event.clientY });
  if (gesture?.type === "pan" && gesture.pointerId === event.pointerId) {
    const dx = event.clientX - gesture.x, dy = event.clientY - gesture.y;
    if (!gesture.moved && Math.hypot(dx, dy) > TAP_SLOP) {
      // Começa a contar do ponto atual, para o mapa não dar um pulo de 8 px no início.
      gesture.moved = true; suppressClick = true;
      gesture.x = event.clientX; gesture.y = event.clientY;
      viewport.classList.add("dragging");
      try { viewport.setPointerCapture(event.pointerId); } catch {}
      return;
    }
    if (gesture.moved) {
      schedulePan(gesture.left - dx, gesture.top - dy);
      const now = performance.now();
      gesture.samples.push({ t:now, x:event.clientX, y:event.clientY });
      while (gesture.samples.length > 2 && now - gesture.samples[0].t > 100) gesture.samples.shift();
    }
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
  if (activePointers.size === 0) {
    if (gesture?.type === "pan" && gesture.moved && event.pointerType !== "mouse" && event.type === "pointerup") {
      const samples = gesture.samples, first = samples[0], last = samples[samples.length - 1];
      const dt = last && first ? last.t - first.t : 0;
      if (dt > 10 && performance.now() - last.t < 80) startInertia((last.x - first.x) / dt, (last.y - first.y) / dt);
    }
    gesture = null; viewport.classList.remove("dragging");
  }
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
viewport.addEventListener("scroll", () => { scheduleHereUpdate(); document.getElementById("route-tooltip").hidden = true; }, { passive:true });
window.addEventListener("resize", () => { if (zoom < minZoom()) setZoom(minZoom()); scheduleHereUpdate(); });
const regionViewport = document.getElementById("region-viewport");
let regionDrag;
let regionWasDragged = false;
regionViewport.addEventListener("pointerdown", event => { regionWasDragged=false; if (event.pointerType === "touch") return; if (!document.getElementById("region-editor").hidden && selectedPiece !== "pan") return; regionDrag={x:event.clientX,y:event.clientY,left:regionViewport.scrollLeft,top:regionViewport.scrollTop,pointerId:event.pointerId}; regionViewport.classList.add("dragging"); });
regionViewport.addEventListener("pointermove", event => { if (!regionDrag) return; if (!regionWasDragged && Math.abs(event.clientX-regionDrag.x)+Math.abs(event.clientY-regionDrag.y)>5) { regionWasDragged=true; try { regionViewport.setPointerCapture(regionDrag.pointerId); } catch {} } regionViewport.scrollLeft=regionDrag.left-(event.clientX-regionDrag.x); regionViewport.scrollTop=regionDrag.top-(event.clientY-regionDrag.y); });
regionViewport.addEventListener("pointerup", () => { regionDrag=null; regionViewport.classList.remove("dragging"); });
regionViewport.addEventListener("pointercancel", () => { regionDrag=null; regionViewport.classList.remove("dragging"); });
regionViewport.addEventListener("wheel", event => { if (!event.ctrlKey) return; event.preventDefault(); setRegionTileSize(regionTileSize * Math.exp(-event.deltaY * .004)); }, { passive:false });

// Pinça no mapa local: o quadrado que está entre os dedos continua embaixo deles.
let regionPinch = null;
const pinchPoints = ([a, b]) => ({ distance:Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) || 1, x:(a.clientX + b.clientX) / 2, y:(a.clientY + b.clientY) / 2 });
regionViewport.addEventListener("touchstart", event => {
  if (event.touches.length !== 2) return;
  event.preventDefault();
  const { distance, x, y } = pinchPoints(event.touches), rect = regionViewport.getBoundingClientRect();
  regionPinch = { distance, size:regionTileSize, tileX:(regionViewport.scrollLeft + x - rect.left) / regionTileSize, tileY:(regionViewport.scrollTop + y - rect.top) / regionTileSize };
}, { passive:false });
regionViewport.addEventListener("touchmove", event => {
  if (!regionPinch || event.touches.length !== 2) return;
  event.preventDefault();
  const { distance, x, y } = pinchPoints(event.touches), rect = regionViewport.getBoundingClientRect();
  setRegionTileSize(regionPinch.size * distance / regionPinch.distance);
  regionViewport.scrollLeft = regionPinch.tileX * regionTileSize - (x - rect.left);
  regionViewport.scrollTop = regionPinch.tileY * regionTileSize - (y - rect.top);
}, { passive:false });
["touchend", "touchcancel"].forEach(type => regionViewport.addEventListener(type, event => { if (event.touches.length < 2) regionPinch = null; }));

onAuthStateChanged(auth, async user => {
  if (!user) return;
  currentUser = user;
  const { id, ficha, fichas } = await fichaAtiva(user.uid);
  if (!ficha) return;
  linkedFichas = fichas;
  currentFicha = { ...ficha }; currentFichaId = id;
  // As permissões do banco seguem a conta logada; a visão do mapa segue a ficha ativa: só a ficha ADM vê as ferramentas de ADM.
  isAdmin = ficha.admin === true && fichas.some(item => item.id === user.uid && item.admin === true);
  document.getElementById("open-admin-creation").hidden = !isAdmin;
  document.getElementById("admin-pending-routes").hidden = !isAdmin;
  readHere();
  await Promise.all([loadClanBases().catch(error => console.warn(error)), loadRoadStops(), loadBanditPlaces()]);
  if (!hereLocationId) hereLocationId = ownStartingPlace()?.id || null;
  if (!isAdmin) bannedVillages = new Set((await registrosDaFicha(id).catch(() => [])).filter(estaBanido).map(({ vilaId }) => vilaId));
  await loadMyPending();
  await loadAdminSecrets();
  await loadFog();
  window.SHOGUN_MAP_VIEW = {
    canSee: canSeeMapPoint,
    ownClan: clan => Boolean(ownClanBase() && clanSlug(clan) === clanSlug(currentFicha?.cla)),
    openClan: openClanBase
  };
  await Promise.all([loadLocations(), loadAdminReview(), loadRoutes()]);
  document.getElementById("map-app").hidden = false;
  setZoom(initialZoom());
  renderLocations(document.getElementById("map-search").value);
  syncRouteScenes();
  startMerchants({ routes:() => discoveredRoutes().map(routePoints), seesAll:() => isAdmin && !fogPreview, busy:() => placing || routeMode || fogPlacing, fichaId:() => currentFichaId,
    focus:point => { closeSheet(); focusLocation(point); } }).catch(error => console.warn("Mercadores indisponíveis", error));
  requestAnimationFrame(() => {
    const here = hereLocation();
    if (here) focusLocation(here, false); else if (originPoint()) focusLocation(originPoint(), false); else centerMap();
    scheduleHereUpdate();
  });
});
