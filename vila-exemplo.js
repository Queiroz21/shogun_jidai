// Cria (ou apaga) o "País de Hinode (exemplo)" no Firestore. Só a ADM consegue (regras do Firestore).
import { auth, db, requireAuth } from "./oauth.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { collection, deleteDoc, doc, getDoc, getDocs, limit, query, serverTimestamp, setDoc, where } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

requireAuth();
const status = document.getElementById("status");
const logBox = document.getElementById("log");
const createButton = document.getElementById("create");
const removeButton = document.getElementById("remove");
const escapeHtml = text => String(text).replace(/[&<>"]/g, ch => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;" }[ch]));
const log = text => { logBox.textContent += `${text}\n`; };
const WORLD = { widthKm:6000, heightKm:4000 };
const RADIUS = { assentamento:5, povoado:15, vilarejo:30, aldeia:75, "aldeia-oculta":150, pais:300, reino:300 };
const distanceKm = (a, b) => Math.round(Math.hypot((a.x - b.x) / 100 * WORLD.widthKm, (a.y - b.y) / 100 * WORLD.heightKm));
let plan = null, user = null, ficha = null, legacy = null;
const MAX_MEMBERS = 60;   // limite da lista de membros nas regras do Firestore
const CLAN_HALL = "casa-cha";            // 4x3
const HOUSES = ["casa-1", "casa-2", "casa-3"]; // 3x3
const hash = text => [...String(text)].reduce((n, ch) => (n * 31 + ch.charCodeAt(0)) >>> 0, 7);

// Players legados (ficha congelada): fichas + players, sem repetir.
async function loadLegacy() {
  if (legacy) return legacy;
  const byKey = new Map();
  for (const name of ["fichas", "players"]) {
    try {
      const snap = await getDocs(query(collection(db, name), where("progressionStatus", "==", "legacy_frozen"), limit(500)));
      snap.docs.forEach(item => {
        const data = item.data(); const nick = String(data.nick || "").trim();
        if (!nick) return;
        const key = nick.toLowerCase();
        const old = byKey.get(key);
        if (!old) byKey.set(key, { id:item.id, nick, cla:String(data.cla || "").trim() || "Sem Clã", fromFichas:name === "fichas" });
        else if (name === "fichas" && !old.fromFichas) Object.assign(old, { id:item.id, fromFichas:true, cla:String(data.cla || "").trim() || old.cla });
      });
    } catch (error) { log(`Aviso: não deu para ler ${name} (${error.message})`); }
  }
  legacy = [...byKey.values()].sort((a, b) => a.cla.localeCompare(b.cla) || a.nick.localeCompare(b.nick));
  return legacy;
}

// Distribui casas: casa do clã (vagas "cla") e uma casa por player (vagas "casa"), vizinhos do mesmo clã juntos.
function assignHouses(lots, people) {
  const clans = new Map();
  people.forEach(person => { if (!clans.has(person.cla)) clans.set(person.cla, []); clans.get(person.cla).push(person); });
  const clanOrder = [...clans.keys()].sort((a, b) => clans.get(b).length - clans.get(a).length || a.localeCompare(b));
  // ordem das vagas: distrito dos clãs, bairros dos moradores, resto da capital
  const prefer = ["-2,-5", "-2,-4", "-1,-5", "1,-5", "-2,-3", "0,-3", "1,-3", "-1,-2", "1,-2"];  // clãs, depois bairros da capital, depois os de fora
  const rank = lot => { const i = prefer.indexOf(`${lot.dx},${lot.dy}`); return i < 0 ? 9 : i; };
  const all = lots.flatMap(lot => (lot.slots || []).map(slot => ({ lot, slot })))
    .sort((a, b) => rank(a.lot) - rank(b.lot) || a.slot.y - b.slot.y || a.slot.x - b.slot.x);
  const hallSlots = all.filter(item => item.slot.kind === "cla");
  const houseSlots = all.filter(item => item.slot.kind === "casa");
  const out = new Map(lots.map(lot => [lot, { pieces:[], labels:[] }]));
  const build = ({ lot, slot }, tile, name) => {
    const target = out.get(lot);
    const info = { "casa-cha":[4, 3], "casa-1":[3, 3], "casa-2":[3, 3], "casa-3":[3, 3] }[tile];
    for (let r = 0; r < info[1]; r++) for (let c = 0; c < info[0]; c++) target.pieces.push({ x:slot.x + c, y:slot.y + r, type:`t:${tile}-${r}-${c}` });
    if (name) target.labels.push({ x:slot.x, y:slot.y, w:slot.w, h:slot.h, name });
  };
  const halls = clanOrder.filter(cla => cla !== "Sem Clã");
  hallSlots.forEach((item, index) => build(item, CLAN_HALL, halls[index] ? `${/^cl[ãa]\s/i.test(halls[index]) ? "Casa do" : "Casa do clã"} ${halls[index]} (${clans.get(halls[index]).length} morador${clans.get(halls[index]).length > 1 ? "es" : ""})` : "Casa de clã livre"));
  const queue = clanOrder.flatMap(cla => clans.get(cla));
  houseSlots.forEach((item, index) => {
    const person = queue[index];
    build(item, HOUSES[hash(person?.nick || index) % 3], person ? `Casa de ${person.nick} · ${person.cla}` : "Casa livre (novo morador)");
  });
  return { out, homeless:queue.slice(houseSlots.length), hallsUsed:Math.min(halls.length, hallSlots.length), clansWithoutHall:halls.slice(hallSlots.length), houseCount:houseSlots.length };
}

async function loadPlan() {
  plan ||= await fetch("assets/vila-exemplo/pais-exemplo.json?v=4").then(response => response.json());
  return plan;
}
async function exists() {
  const snap = await getDoc(doc(db, "map_locations", plan.location.id));
  return snap.exists();
}
async function refresh() {
  const has = await exists();
  createButton.disabled = false;
  createButton.textContent = has ? "Recriar o país de exemplo (desfaz as mudanças nele)" : "Criar o país de exemplo";
  removeButton.disabled = !has;
  document.getElementById("open-map").hidden = !has;
  status.textContent = has ? "O país de exemplo já existe no mapa." : "O país de exemplo ainda não existe.";
}

onAuthStateChanged(auth, async current => {
  if (!current) return;
  user = current;
  const snap = await getDoc(doc(db, "fichas", user.uid));
  ficha = snap.exists() ? snap.data() : {};
  if (ficha.admin !== true) { status.textContent = "Só a ADM pode criar o país de exemplo."; return; }
  await loadPlan();
  await refresh();
  const people = await loadLegacy();
  const clanCount = new Set(people.map(person => person.cla)).size;
  const slots = plan.lots.flatMap(lot => lot.slots || []);
  document.getElementById("legacy").innerHTML = `<b>Moradores:</b> ${people.length} players legados em ${clanCount} clãs. `
    + `Vagas: ${slots.filter(slot => slot.kind === "casa").length} casas e ${slots.filter(slot => slot.kind === "cla").length} casas de clã; as que sobrarem ficam como “casa livre”.`
    + (people.length ? `<details><summary>Ver lista</summary><small>${people.map(person => `${escapeHtml(person.nick)} (${escapeHtml(person.cla)})`).join(", ")}</small></details>` : "");
});

createButton.addEventListener("click", async () => {
  createButton.disabled = removeButton.disabled = true;
  logBox.textContent = "";
  try {
    const { location, lots, origin } = await loadPlan();
    // aviso: vilas cujo território encosta no do país
    const all = await getDocs(query(collection(db, "map_locations"), limit(500)));
    const overlaps = all.docs.map(item => ({ id:item.id, ...item.data() }))
      .filter(item => item.type === "vila" && item.id !== location.id)
      .filter(item => distanceKm(item, location) < RADIUS.pais + (RADIUS[item.scale] || 5));
    if (overlaps.length) log(`⚔ Vai aparecer fronteira em disputa com: ${overlaps.map(item => item.name).join(", ")}`);
    const people = await loadLegacy();
    const houses = assignHouses(lots, people);
    const members = people.filter(person => person.fromFichas && person.id !== user.uid).slice(0, MAX_MEMBERS);
    log(`Moradores: ${people.length} players legados · ${houses.hallsUsed} casas de clã · ${Math.min(people.length, houses.houseCount)} casas com dono`);
    if (houses.homeless.length) log(`⚠ Sem casa (faltou vaga): ${houses.homeless.map(person => person.nick).join(", ")}`);
    if (houses.clansWithoutHall.length) log(`⚠ Clãs sem casa de clã (faltou vaga): ${houses.clansWithoutHall.join(", ")}`);
    if (people.filter(person => person.fromFichas).length > MAX_MEMBERS) log(`⚠ A lista de membros vai até ${MAX_MEMBERS}; os outros moram aqui, mas não entram como membros.`);
    log("Criando o país…");
    await setDoc(doc(db, "map_locations", location.id), {
      name:location.name, type:location.type, scale:location.scale, color:location.color, x:location.x, y:location.y,
      description:location.description, occupants:location.occupants, centerLot:location.centerLot, scaleLocked:true,
      creatorId:user.uid, creatorNick:ficha.nick || "Administração", publishedBy:user.uid, members:members.map(person => person.id), memberNicks:members.map(person => person.nick), createdAt:serverTimestamp()
    });
    log("Desenhando a vila de origem…");
    await setDoc(doc(db, "map_region_designs", location.id), {
      locationId:location.id, ownerId:user.uid, pieces:origin.pieces, updatedBy:user.uid, updatedAt:serverTimestamp()
    });
    for (const lot of lots) {
      await setDoc(doc(db, "map_village_lots", `${location.id}_${lot.dx}_${lot.dy}`), {
        locationId:location.id, ownerId:user.uid, dx:lot.dx, dy:lot.dy, zone:lot.zone, pathRow:lot.pathRow,
        terrain:lot.terrain, objects:lot.objects, spawns:lot.spawns, mine:lot.mine || null,
        pieces:[...lot.pieces, ...houses.out.get(lot).pieces].slice(0, 500), labels:houses.out.get(lot).labels,
        createdBy:user.uid, createdAt:serverTimestamp()
      });
      log(`✓ Lote ${lot.dx},${lot.dy}: ${lot.name} (${lot.pieces.filter(piece => piece.type.startsWith("v:")).length} prédios, ${(lot.slots || []).length} casas)`);
    }
    log(`\nPronto! Abra o mapa e procure “${location.name}” na lista de locais. Passe o mouse nas casas para ver de quem são.`);
  } catch (error) { log(`Erro: ${error.message}`); }
  await refresh();
});

removeButton.addEventListener("click", async () => {
  if (!confirm("Apagar o país de exemplo e todos os lotes dele?")) return;
  createButton.disabled = removeButton.disabled = true;
  logBox.textContent = "";
  try {
    const { location } = await loadPlan();
    const lots = await getDocs(query(collection(db, "map_village_lots"), where("locationId", "==", location.id), limit(200)));
    for (const item of lots.docs) await deleteDoc(doc(db, "map_village_lots", item.id));
    log(`Apaguei ${lots.docs.length} lotes.`);
    await deleteDoc(doc(db, "map_region_designs", location.id)).catch(() => {});
    await deleteDoc(doc(db, "map_locations", location.id));
    log("O país de exemplo foi apagado.");
  } catch (error) { log(`Erro: ${error.message}`); }
  await refresh();
});
