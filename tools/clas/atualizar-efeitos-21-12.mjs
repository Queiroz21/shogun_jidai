// Clãs 21/12: efeitos novos de Aburame (espécies de inseto), Hatake (ataque em dupla + Presa Branca) e Hoshi (radiação 5% HP).
// Uso: node atualizar-efeitos-21-12.mjs            -> backup + simulação (não grava nada)
//      node atualizar-efeitos-21-12.mjs --aplicar  -> backup + grava só o campo efeito desses clãs
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const PROJETO = "shogunjidai-11c32";
const BASE = `https://firestore.googleapis.com/v1/projects/${PROJETO}/databases/(default)/documents`;
const APLICAR = process.argv.includes("--aplicar");
const AQUI = path.dirname(fileURLToPath(import.meta.url));
const BACKUPS = path.join(os.homedir(), "shogun-backups");
const PLANILHA = JSON.parse(fs.readFileSync(path.join(AQUI, "planilha-20-12.json"), "utf8"));
const CLAS = process.argv.slice(2).filter(a => !a.startsWith("--")).length ? process.argv.slice(2).filter(a => !a.startsWith("--")) : ["Aburame", "Hatake", "Hoshi"];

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
(async () => {
  TOKEN = await token();
  const clas = await listar("clas");
  fs.mkdirSync(BACKUPS, { recursive: true });
  const arq = path.join(BACKUPS, `backup-clas-efeitos-${new Date().toISOString().slice(0, 19).replace(/:/g, "-")}.json`);
  fs.writeFileSync(arq, JSON.stringify(clas));
  console.log("Backup:", arq, `(${clas.length} clãs)`);
  for (const id of CLAS) {
    const p = PLANILHA.find(x => x.id === id);
    const doc = clas.find(d => decodeURIComponent(d.name.split("/").pop()) === id);
    if (!p || !doc) { console.log("NÃO ACHEI:", id); continue; }
    console.log(`\n${id}\n  antes: ${doc.fields?.efeito?.stringValue || "(vazio)"}\n  depois: ${p.efeito}`);
    if (APLICAR) {
      await api(`${BASE}/clas/${encodeURIComponent(id)}?updateMask.fieldPaths=efeito`, { method: "PATCH",
        body: JSON.stringify({ fields: { efeito: { stringValue: p.efeito } } }) });
      console.log("  gravado.");
    }
  }
  if (!APLICAR) console.log("\nSimulação: nada gravado. Rode com --aplicar para gravar.");
})().catch(e => { console.error(e); process.exit(1); });
