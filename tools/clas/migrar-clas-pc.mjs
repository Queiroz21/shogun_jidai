// Padroniza a coleção `clas` pela planilha (08/12), rodando no PC com o login do Firebase CLI.
// Uso: node migrar-clas-pc.mjs            -> backup + simulação (não grava nada)
//      node migrar-clas-pc.mjs --aplicar  -> backup + grava
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const PROJETO = "shogunjidai-11c32";
const BASE = `https://firestore.googleapis.com/v1/projects/${PROJETO}/databases/(default)/documents`;
const APLICAR = process.argv.includes("--aplicar");
const AQUI = path.dirname(fileURLToPath(import.meta.url));
const BACKUPS = path.join(os.homedir(), "shogun-backups"); // fora do repositório: tem dados das fichas
const PLANILHA = JSON.parse(fs.readFileSync(path.join(AQUI, "planilha.json"), "utf8"));

const JUNTAR = {
  "Clã Ē": ["E", "Ē"], "Hōzuki": ["Hoozuki"], "Amatsukõ": ["Amatsuko"],
  "Hyuuga": ["Hyuga"], "Kumanoi": ["Kumanoi "], "Ninsõ": ["Ninso", "Ninsõ "],
  "Rinha": ["rinha"], "Ryuudoin": ["Ryudoin"], "Sabaku": ["sabaku"],
  "Uchiha": ["uchiha"], "Sem Clã": ["Sem", "Sem_cla"]
};
const FORA_DA_PLANILHA = ["Amagiri", "Gelel", "Hayabusa", "Kubisaki", "Leilong", "Otenki"];
const norm = t => String(t ?? "").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/_/g, " ").replace(/^cla\s+/, "").trim();

// ---------- token do Firebase CLI ----------
async function token() {
  if (process.env.FIRESTORE_TOKEN) return process.env.FIRESTORE_TOKEN;
  const cfg = JSON.parse(fs.readFileSync(path.join(os.homedir(), ".config", "configstore", "firebase-tools.json"), "utf8"));
  const refresh = cfg.tokens?.refresh_token;
  if (!refresh) throw new Error("Firebase CLI sem login (rode: firebase login)");
  const r = await fetch("https://oauth2.googleapis.com/token", { method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "refresh_token", refresh_token: refresh,
      client_id: "563584335869-fgrhgmd47bqnekij5i8b5pr03ho849e6.apps.googleusercontent.com",
      client_secret: "j9iVZfS8kkCEFUPaAeJV0sAi" }) });
  const j = await r.json();
  if (!j.access_token) throw new Error("Não consegui o token: " + JSON.stringify(j));
  return j.access_token;
}
let TOKEN;
async function api(url, opts = {}) {
  const r = await fetch(url, { ...opts, headers: { authorization: `Bearer ${TOKEN}`, "content-type": "application/json" } });
  const j = await r.json();
  if (!r.ok) throw new Error(`${r.status} ${url}: ${JSON.stringify(j).slice(0, 400)}`);
  return j;
}
async function listar(col) {
  const out = []; let pageToken = "";
  do {
    const j = await api(`${BASE}/${col}?pageSize=300${pageToken ? "&pageToken=" + encodeURIComponent(pageToken) : ""}`);
    out.push(...(j.documents || [])); pageToken = j.nextPageToken || "";
  } while (pageToken);
  return out;
}
const idDe = d => d.name.split("/").pop(); // o REST devolve o ID cru
// No corpo do :commit o nome vai cru: com encodeURIComponent o Firestore cria um ID literal "Sem%20Cl%C3%A3".
const nomeDoc = (col, id) => `projects/${PROJETO}/databases/(default)/documents/${col}/${id}`;
const str = f => f?.stringValue;

(async () => {
  TOKEN = await token();
  // ---------- 1. backup ----------
  const backup = { quando: new Date().toISOString(), clas: await listar("clas"), fichas: await listar("fichas"),
    players: await listar("players"), map_place_labels: await listar("map_place_labels") };
  try { backup.skills_v1 = await api(`${BASE}/game_data/skills_v1`); } catch { backup.skills_v1 = null; }
  fs.mkdirSync(BACKUPS, { recursive: true });
  const arq = path.join(BACKUPS, `backup-clas-${backup.quando.slice(0, 19).replace(/:/g, "-")}.json`);
  fs.writeFileSync(arq, JSON.stringify(backup));
  console.log("Backup:", arq, `(${backup.clas.length} clãs, ${backup.fichas.length} fichas, ${backup.players.length} players, ${backup.map_place_labels.length} legendas)`);

  // ---------- 2. plano ----------
  const antigos = new Map(backup.clas.map(d => [idDe(d), d.fields || {}]));
  const novoDe = new Map();
  for (const p of PLANILHA) { novoDe.set(p.id, p.id); for (const o of JUNTAR[p.id] || []) novoDe.set(o, p.id); }
  const porNome = new Map();
  for (const [o, n] of novoDe) { porNome.set(norm(o), n); porNome.set(norm(n), n); }
  const alvo = v => typeof v === "string" ? (novoDe.get(v) || porNome.get(norm(v)) || null) : null;
  const num = f => f?.integerValue !== undefined ? Number(f.integerValue) : f?.doubleValue;

  const novosDocs = PLANILHA.map(p => {
    const fontes = [p.id, ...(JUNTAR[p.id] || [])].filter(id => antigos.has(id));
    const m = {};
    for (const id of fontes) for (const [k, v] of Object.entries(antigos.get(id))) {
      if (k === "doujutsus" && v.arrayValue) {
        const vals = [...(m.doujutsus?.arrayValue?.values || []), ...(v.arrayValue.values || [])];
        const seen = new Set(); m.doujutsus = { arrayValue: { values: vals.filter(x => { const s = JSON.stringify(x); return !seen.has(s) && seen.add(s); }) } };
      } else if (k.startsWith("bonus_") && num(v) !== undefined) { if (!num(m[k])) m[k] = v; }
      else if (k === "desc" && str(v)) m.desc = { stringValue: str(m.desc) && str(m.desc) !== str(v) ? `${str(m.desc)} / ${str(v)}` : str(v) };
      else if (!(k in m)) m[k] = v;
    }
    m.nome = { stringValue: p.id }; m.regiao = { stringValue: p.regiao }; m.status = { stringValue: p.status || "Disponível" };
    for (const k of ["passiva", "bonus_arvore", "efeito"]) if (p[k]) m[k] = { stringValue: p[k] };
    return { id: p.id, fontes, novo: !fontes.length, fields: m };
  });
  const apagar = [...antigos.keys()].filter(id => novoDe.has(id) && novoDe.get(id) !== id);

  const mudancas = [], naoReconhecidas = [];
  const olhar = (col, docs, campo) => { for (const d of docs) {
    const v = str(d.fields?.[campo]), t = alvo(v);
    if (t && t !== v) mudancas.push({ col, id: idDe(d), nick: str(d.fields?.nick) || "", campo, de: v, para: t });
    else if (col === "fichas" && !t && v && !FORA_DA_PLANILHA.includes(v)) naoReconhecidas.push({ id: idDe(d), nick: str(d.fields?.nick), cla: v });
  } };
  olhar("fichas", backup.fichas, "cla"); olhar("players", backup.players, "cla"); olhar("map_place_labels", backup.map_place_labels, "clan");

  const reqs = []; let skillsFields = null;
  if (backup.skills_v1) {
    skillsFields = JSON.parse(JSON.stringify(backup.skills_v1.fields || {}));
    const andar = (o, p) => {
      if (Array.isArray(o)) return o.forEach((x, i) => andar(x, `${p}[${i}]`));
      if (!o || typeof o !== "object") return;
      const f = o.mapValue?.fields;
      if (f && str(f.type) === "clan" && str(f.value) !== undefined) {
        const t = alvo(str(f.value));
        if (t && t !== str(f.value)) { reqs.push({ onde: p, de: str(f.value), para: t }); f.value = { stringValue: t }; }
      }
      for (const [k, x] of Object.entries(o)) andar(x, `${p}.${k}`);
    };
    andar(skillsFields, "skills_v1");
  }

  console.log("\nCLÃS QUE FICAM:"); console.table(novosDocs.map(d => ({ cla: d.id, regiao: str(d.fields.regiao), juntaDe: d.fontes.join(" + ") || "(novo)" })));
  console.log("DUPLICADOS QUE SAEM:", apagar.join(" | "));
  console.log("FORA DA PLANILHA (não mexo):", FORA_DA_PLANILHA.filter(id => antigos.has(id)).join(", "));
  console.log("REFERÊNCIAS QUE MUDAM:"); console.table(mudancas);
  console.log("REQUISITOS DE SKILL QUE MUDAM:"); console.table(reqs);
  console.log("FICHAS COM CLÃ NÃO RECONHECIDO (não mexo):"); console.table(naoReconhecidas);
  const resumo = { clas: novosDocs.length, novos: novosDocs.filter(d => d.novo).map(d => d.id), saem: apagar,
    fichas: mudancas.filter(m => m.col === "fichas").length, players: mudancas.filter(m => m.col === "players").length,
    legendas: mudancas.filter(m => m.col === "map_place_labels").length, reqs: reqs.length, naoReconhecidas: naoReconhecidas.length };
  console.log("RESUMO", JSON.stringify(resumo));
  if (!APLICAR) return console.log("\nSimulação: nada foi gravado. Rode com --aplicar para gravar.");

  // ---------- 3. gravar: clãs -> referências -> apagar antigos ----------
  const writes = [
    ...novosDocs.map(d => ({ update: { name: nomeDoc("clas", d.id), fields: d.fields } })),
    ...mudancas.map(m => ({ update: { name: nomeDoc(m.col, m.id), fields: { [m.campo]: { stringValue: m.para } } }, updateMask: { fieldPaths: [m.campo] }, currentDocument: { exists: true } })),
    ...(reqs.length ? [{ update: { name: nomeDoc("game_data", "skills_v1"), fields: skillsFields } }] : [])
  ];
  const commit = async ws => { for (let i = 0; i < ws.length; i += 400)
    await api(`${BASE}:commit`, { method: "POST", body: JSON.stringify({ writes: ws.slice(i, i + 400) }) }); };
  await commit(writes);
  await commit(apagar.map(id => ({ delete: nomeDoc("clas", id) })));

  // ---------- 4. conferir ----------
  const final = new Set((await listar("clas")).map(idDe));
  const orfas = (await listar("fichas")).filter(d => str(d.fields?.cla) && !final.has(str(d.fields.cla))).map(d => `${str(d.fields.nick)}: ${str(d.fields.cla)}`);
  console.log(`\nPRONTO. ${final.size} clãs no banco: ${[...final].sort().join(", ")}`);
  console.log("Fichas com clã que não existe no banco:", orfas.length ? orfas.join(" | ") : "nenhuma");
})().catch(e => { console.error("ERRO:", e.message, "\nO backup acima tem tudo como era antes."); process.exit(1); });
