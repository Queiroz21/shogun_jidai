import { auth, db, requireAuth } from "./oauth.js";
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { addDoc, collection, deleteDoc, doc, getDoc, getDocs, limit, query, serverTimestamp, setDoc, updateDoc, where, writeBatch } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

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
  bijuu:'<path d="M12 3c1.2 3.2 4.8 3.1 6.2 5.7 1.7 3.2-.2 8-6.2 12.3-6-4.3-7.9-9.1-6.2-12.3C7.2 6.1 10.8 6.2 12 3Z"/><circle cx="12" cy="12" r="2.7"/><path d="M12 9.3V5m2.3 5.7 3.6-2.1m-3.6 4.7 3.6 2.1m-5.9-.7V19m-2.3-5.7-3.6 2.1m3.6-4.7L6.1 8.6"/>'
};

function iconType(type) { return ICON_PATHS[type] ? type : "ponto"; }
function locationIcon(type) {
  const safeType = iconType(type);
  return `<span class="map-location-icon" data-type="${safeType}"><svg viewBox="0 0 24 24" aria-hidden="true">${ICON_PATHS[safeType]}</svg></span>`;
}
function rpgMiniIcon(type) {
  const safeType = iconType(type);
  return `<span class="rpg-mini-icon" data-type="${safeType}"><svg viewBox="0 0 24 24" aria-hidden="true">${ICON_PATHS[safeType]}</svg></span>`;
}

function setZoom(next, center = true) {
  zoom = Math.max(WORLD_MAP.minZoom, Math.min(WORLD_MAP.maxZoom, next));
  stage.style.width = `${WORLD_MAP.width * zoom}px`;
  stage.style.height = `${WORLD_MAP.height * zoom}px`;
  stage.style.backgroundSize = `${WORLD_MAP.width * zoom}px ${WORLD_MAP.height * zoom}px`;
  markers.style.transform = `scale(${zoom})`;
  markers.style.transformOrigin = "top left";
  document.getElementById("map-routes").style.transform = `scale(${zoom})`;
  document.getElementById("zoom-label").textContent = `${Math.round(zoom * 100)}%`;
  if (center) centerMap();
}

function centerMap() {
  viewport.scrollTo({ left:(viewport.scrollWidth - viewport.clientWidth) / 2, top:(viewport.scrollHeight - viewport.clientHeight) / 2, behavior:"smooth" });
}

function focusLocation(location) {
  viewport.scrollTo({
    left:(location.x / 100) * WORLD_MAP.width * zoom - viewport.clientWidth / 2,
    top:(location.y / 100) * WORLD_MAP.height * zoom - viewport.clientHeight / 2,
    behavior:"smooth"
  });
}

function renderLocations(filter = "") {
  const visible = locations.filter(item => `${item.name} ${item.type} ${item.description}`.toLowerCase().includes(filter.toLowerCase()));
  const listed = visible.filter(item => locationListScope === "mine"
    ? item.creatorId === currentUser?.uid || item.createdBy === currentUser?.uid
    : !item.privateSecret && !String(item.id).startsWith("pending-"));
  const radiusWidth = (BIJUU_ACTIVATION_RADIUS_KM * 2 / WORLD_MAP.widthKm) * WORLD_MAP.width;
  const radiusHeight = (BIJUU_ACTIVATION_RADIUS_KM * 2 / WORLD_MAP.heightKm) * WORLD_MAP.height;
  const activeRadius = isAdmin && activeBijuuState ? `<span class="bijuu-active-radius" style="left:${Number(activeBijuuState.x)}%;top:${Number(activeBijuuState.y)}%;width:${radiusWidth}px;height:${radiusHeight}px" title="Raio ativo: ${BIJUU_ACTIVATION_RADIUS_KM} km"></span>` : "";
  markers.innerHTML = activeRadius + visible.map(item => `<button class="map-marker" data-id="${escapeHtml(item.id)}" data-type="${escapeHtml(item.type)}" style="left:${Number(item.x)}%;top:${Number(item.y)}%" title="${escapeHtml(item.name)} · ${formatPoint(item)}">${locationIcon(item.type)}<span>${escapeHtml(item.name)}</span></button>`).join("");
  document.getElementById("location-list").innerHTML = listed.length ? listed.map(item => `<button class="location-card" data-id="${escapeHtml(item.id)}">${locationIcon(item.type)}<span><strong>${escapeHtml(item.name)}</strong><small>${escapeHtml(item.type)} · ${escapeHtml(item.creatorNick || "Mundo Ninja")}</small><small class="location-coordinates">${formatPoint(item)}${isAdmin && activeBijuuState ? `<br>Distância até a Bijuu ativa: ≈ ${pointDistanceKm(item, activeBijuuState).toLocaleString("pt-BR")} km` : ""}</small></span></button>`).join("") : `<p>Nenhum ${locationListScope === "mine" ? "local seu" : "local global"} encontrado.</p>`;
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
    if (item) { focusLocation(item); openRegion(item); }
  }));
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
  if (routeDraft.length) svg.insertAdjacentHTML("beforeend", `<path class="world-route-draft" d="${routePath(routeDraft)}"/>${routeDraft.map(point => `<circle cx="${point.x}" cy="${point.y}" r=".55" fill="#fff"/>`).join("")}`);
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
    const biome = regionBiome(currentRegion);
    const backgroundSource = biome === "snow" ? "assets/battlemap-snow.png" : ["desert", "volcanic"].includes(biome) ? "assets/battlemap-desert.png" : "assets/battlemap-forest.png";
    const background = await loadCanvasImage(backgroundSource);
    context.drawImage(background, 0, 0, size, size);
    context.strokeStyle = "rgba(235,245,230,.22)"; context.lineWidth = 1;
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
  if (pathMatch) {
    const row = Number(pathMatch[1]), column = Number(pathMatch[2]);
    piece.className = "region-piece path-sprite";
    piece.style.backgroundImage = `url("assets/path-tiles/path-${row}-${column}.png")`;
  } else {
    piece.className = `region-piece ${type}`;
  }
  tile.appendChild(piece);
}

async function openRegion(location) {
  currentRegion = location;
  document.getElementById("region-title").textContent = location.name;
  document.getElementById("region-description").textContent = location.description || "Região do Mundo Ninja";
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
      const terrain = terrainFor(location, x, y);
      const isLandmark = x === 25 && y === 25;
      tiles.push(`<button class="region-tile ${terrain}${isLandmark ? " region-landmark" : ""}" data-x="${x}" data-y="${y}" title="Quadrante ${x + 1}, ${y + 1} · ${terrain}">${isLandmark ? rpgMiniIcon(location.type) : ""}</button>`);
    }
  }
  const grid = document.getElementById("region-grid");
  grid.className = `biome-${regionBiome(location)}${selectedPiece !== "pan" ? " building" : ""}`;
  grid.innerHTML = tiles.join("");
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
  document.getElementById("region-editor").hidden = !canEdit;
  const regionViewport = document.getElementById("region-viewport");
  document.getElementById("region-dialog").showModal();
  requestAnimationFrame(() => regionViewport.scrollTo({ left:(regionViewport.scrollWidth-regionViewport.clientWidth)/2, top:(regionViewport.scrollHeight-regionViewport.clientHeight)/2 }));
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

document.querySelectorAll("#piece-palette [data-piece]").forEach(button => button.addEventListener("click", () => {
  const requestedPiece = button.dataset.piece;
  const choosingPath = requestedPiece === "road";
  document.getElementById("path-picker").hidden = !choosingPath;
  selectedPiece = choosingPath ? (selectedPiece.startsWith("path-") ? selectedPiece : `path-${materialSelect.value}-0`) : requestedPiece;
  if (choosingPath) renderPathVariants(Number(materialSelect.value));
  document.querySelectorAll("#piece-palette [data-piece]").forEach(item => item.classList.toggle("active", item === button));
  document.getElementById("region-grid").classList.toggle("building", selectedPiece !== "pan");
}));
document.querySelector('#piece-palette [data-piece="pan"]').classList.add("active");

function paintRegionTile(tile, erase = false) {
  if (document.getElementById("region-editor").hidden) return;
  const key = `${tile.dataset.x}:${tile.dataset.y}`;
  if (erase || selectedPiece === "erase") { regionPieces.delete(key); renderRegionPiece(tile, null); }
  else { regionPieces.set(key, selectedPiece); renderRegionPiece(tile, selectedPiece); }
}

document.getElementById("region-grid").addEventListener("pointerdown", event => {
  if (selectedPiece === "pan" || event.button !== 0) return;
  const tile = event.target.closest(".region-tile");
  if (!tile) return;
  event.preventDefault();
  paintingRegion = true;
  paintRegionTile(tile);
});
document.getElementById("region-grid").addEventListener("pointerover", event => {
  if (!paintingRegion || selectedPiece === "pan") return;
  const tile = event.target.closest(".region-tile");
  if (tile) paintRegionTile(tile);
});
window.addEventListener("pointerup", () => { paintingRegion = false; });
document.getElementById("region-grid").addEventListener("contextmenu", event => {
  if (document.getElementById("region-editor").hidden) return;
  const tile = event.target.closest(".region-tile");
  if (!tile) return;
  event.preventDefault();
  regionPieces.delete(`${tile.dataset.x}:${tile.dataset.y}`);
  renderRegionPiece(tile, null);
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
    message.textContent = `Vila salva com ${pieces.length} peça(s).`;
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
      name:secret.name, type:"adm", description:secret.description, x:secret.x, y:secret.y,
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

document.getElementById("zoom-in").addEventListener("click", () => setZoom(zoom + .15));
document.getElementById("zoom-out").addEventListener("click", () => setZoom(zoom - .15));
document.getElementById("zoom-reset").addEventListener("click", () => { setZoom(1, false); centerMap(); });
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
document.getElementById("open-creation").addEventListener("click", () => dialog.showModal());
document.getElementById("creation-type").addEventListener("change", event => {
  document.getElementById("creation-bijuu-field").hidden = event.target.value !== "bijuu";
});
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
  routeMode = true; routeDraft = []; placing = false;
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
document.getElementById("choose-position").addEventListener("click", () => { placing = true; dialog.close(); document.getElementById("placement-help").hidden = false; });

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
    const payload = {
      name:document.getElementById("creation-name").value.trim(), type,
      description:document.getElementById("creation-description").value.trim(), ...chosenPosition,
      createdBy:currentUser.uid, creatorNick:currentFicha.nick || currentUser.uid, status:"pending", createdAt:serverTimestamp()
    };
    if (type === "bijuu") {
      const bijuu = BIJUU_CATALOG.find(item => item.id === document.getElementById("creation-bijuu").value);
      if (!bijuu) throw new Error("Selecione uma Bijuu válida.");
      Object.assign(payload, { bijuuId:bijuu.id, bijuuName:bijuu.name, tails:bijuu.tails });
    }
    if (isAdmin && ["adm", "bijuu"].includes(type)) {
      await addDoc(collection(db, "map_secret_locations"), { ...payload, visible:false });
      await loadAdminSecrets();
    } else {
      await addDoc(collection(db, "map_submissions"), payload);
    }
    form.reset(); chosenPosition = null; dialog.close();
    await loadMyPending(); await loadLocations();
  } catch (error) { message.textContent = `Erro: ${error.message}`; }
  finally { submit.disabled = false; }
});

let drag;
viewport.addEventListener("pointerdown", event => { if (placing || routeMode || event.target.closest("button")) return; drag={x:event.clientX,y:event.clientY,left:viewport.scrollLeft,top:viewport.scrollTop}; viewport.classList.add("dragging"); viewport.setPointerCapture(event.pointerId); });
viewport.addEventListener("pointermove", event => { if (!drag) return; viewport.scrollLeft=drag.left-(event.clientX-drag.x); viewport.scrollTop=drag.top-(event.clientY-drag.y); });
viewport.addEventListener("pointerup", () => { drag=null; viewport.classList.remove("dragging"); });
const regionViewport = document.getElementById("region-viewport");
let regionDrag;
let regionWasDragged = false;
regionViewport.addEventListener("pointerdown", event => { if (!document.getElementById("region-editor").hidden && selectedPiece !== "pan") return; regionWasDragged=false; regionDrag={x:event.clientX,y:event.clientY,left:regionViewport.scrollLeft,top:regionViewport.scrollTop}; regionViewport.classList.add("dragging"); regionViewport.setPointerCapture(event.pointerId); });
regionViewport.addEventListener("pointermove", event => { if (!regionDrag) return; if (Math.abs(event.clientX-regionDrag.x)+Math.abs(event.clientY-regionDrag.y)>5) regionWasDragged=true; regionViewport.scrollLeft=regionDrag.left-(event.clientX-regionDrag.x); regionViewport.scrollTop=regionDrag.top-(event.clientY-regionDrag.y); });
regionViewport.addEventListener("pointerup", () => { regionDrag=null; regionViewport.classList.remove("dragging"); });
document.getElementById("btnLogout")?.addEventListener("click", async () => { await signOut(auth); location.href="index.html"; });

onAuthStateChanged(auth, async user => {
  if (!user) return;
  currentUser = user;
  const ficha = await getDoc(doc(db, "fichas", user.uid));
  if (!ficha.exists()) return;
  currentFicha = ficha.data(); isAdmin = currentFicha.admin === true;
  document.querySelectorAll("[data-admin-only]").forEach(option => { option.hidden = !isAdmin; });
  document.getElementById("map-app").hidden = false;
  setZoom(1, false);
  await loadMyPending();
  await loadAdminSecrets();
  await Promise.all([loadLocations(), loadAdminReview(), loadRoutes()]);
  requestAnimationFrame(centerMap);
});
