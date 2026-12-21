// +2 Pontos disponíveis (árvore) para todas as fichas ATIVAS, uma vez só, pelo PC com o login do Firebase CLI.
// Ativa = tem atributosBase e não está congelada (progressionStatus "legacy_frozen").
// Quem já tem inicialBonus2 = true é pulado, então rodar de novo não dá os pontos duas vezes.
// Fichas criadas pelo cadastro novo já nascem com pontos 2 e inicialBonus2 = true.
// Sempre grava um backup JSON das fichas alteradas em ~/shogun-backups/ ANTES de gravar.
// Uso (na raiz do repo):
//   node tools/fichas/bonus-inicial-2-pc.mjs             só lista quem receberia (não grava nada)
//   node tools/fichas/bonus-inicial-2-pc.mjs --aplicar   faz o backup e grava
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const PROJETO = "shogunjidai-11c32";
const DB = `projects/${PROJETO}/databases/(default)`;
const BASE = `https://firestore.googleapis.com/v1/${DB}/documents`;
const BONUS = 2;
const APLICAR = process.argv.includes("--aplicar");
const FICHA_ID = process.argv.includes("--ficha") ? process.argv[process.argv.indexOf("--ficha") + 1] : null;
const idDe = d => d.name.split("/").pop();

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
const campo = (d, k) => d.fields?.[k];
const numero = x => Number(x?.integerValue ?? x?.doubleValue ?? 0) || 0;
const ativa = d => campo(d, "atributosBase")?.mapValue && campo(d, "progressionStatus")?.stringValue !== "legacy_frozen";
const jaRecebeu = d => campo(d, "inicialBonus2")?.booleanValue === true;
const nome = d => campo(d, "nick")?.stringValue || campo(d, "nome")?.stringValue || "(sem nick)";

async function main() {
  TOKEN = await token();
  const fichas = await listar("fichas");
  const ativas = fichas.filter(ativa);
  const recebem = ativas.filter(d => !jaRecebeu(d) && (!FICHA_ID || idDe(d) === FICHA_ID));
  console.log(`Fichas no banco: ${fichas.length} · ativas: ${ativas.length} · já receberam: ${ativas.length - recebem.length} · congeladas/antigas (ficam de fora): ${fichas.length - ativas.length}`);
  console.log(`\nVão receber +${BONUS} Pontos disponíveis (${recebem.length}):`);
  for (const d of recebem) {
    const p = numero(campo(d, "pontos"));
    console.log(`  - ${nome(d)} · nível ${numero(campo(d, "nivel")) || 1} · pontos ${p} → ${p + BONUS} · ${idDe(d)}`);
  }
  if (!APLICAR) { console.log("\nNada foi gravado. Para gravar de verdade: node tools/fichas/bonus-inicial-2-pc.mjs --aplicar"); return; }
  if (!recebem.length) { console.log("\nNinguém para atualizar."); return; }

  const pasta = path.join(os.homedir(), "shogun-backups"); fs.mkdirSync(pasta, { recursive: true });
  const arq = path.join(pasta, `bonus-inicial-2-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  fs.writeFileSync(arq, JSON.stringify({ quando: new Date().toISOString(),
    fichas: recebem.map(d => ({ name: d.name, updateTime: d.updateTime, fields: d.fields })) }, null, 1));
  console.log(`\nBackup gravado: ${arq}`);

  // Cada ficha: +2 em pontos (incremento, não sobrescreve) e marca inicialBonus2.
  // A condição updateTime faz a gravação falhar se a ficha mudou depois da leitura; aí é só rodar de novo.
  let ok = 0; const falhas = [];
  for (let i = 0; i < recebem.length; i += 200) {
    const lote = recebem.slice(i, i + 200);
    const j = await api(`${BASE}:batchWrite`, { method: "POST", body: JSON.stringify({ writes: lote.map(d => ({
      update: { name: d.name, fields: { inicialBonus2: { booleanValue: true } } },
      updateMask: { fieldPaths: ["inicialBonus2"] },
      updateTransforms: [{ fieldPath: "pontos", increment: { integerValue: String(BONUS) } }],
      currentDocument: { updateTime: d.updateTime }
    })) }) });
    (j.status || []).forEach((s, k) => s.code ? falhas.push(`${nome(lote[k])} (${s.message || s.code})`) : ok++);
  }
  console.log(`Pronto: ${ok} fichas receberam +${BONUS} Pontos disponíveis.`);
  if (falhas.length) console.log(`Não gravadas (${falhas.length}), rode de novo para tentar: ${falhas.join("; ")}`);
}
main().catch(e => { console.error(e.message || e); process.exit(1); });
