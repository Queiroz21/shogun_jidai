// Troca o nome da base dos Inuzuka no site e no banco. Pedido do usuário em 28/12: sair o "Canil das Ilhas Rubras".
//   node tools/clas/trocar-nome-inuzuka.mjs "Nome Novo" --site      troca nos arquivos data/
//   node tools/clas/trocar-nome-inuzuka.mjs "Nome Novo"             confere o banco e lista (não grava; cerca de 320 leituras)
//   node tools/clas/trocar-nome-inuzuka.mjs "Nome Novo" --aplicar   backup em ~/shogun-backups/, grava e confere
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const VELHO = "Canil das Ilhas Rubras", DESCRICAO_VELHA = "Povoado barulhento de canis e matilhas entre as árvores vermelhas.";
const DESCRICAO = "Povoado barulhento entre as árvores vermelhas, onde cada família vive e treina com os seus cães.";
const NOVO = process.argv[2];
if (!NOVO || NOVO.startsWith("--")) throw new Error('Diga o nome novo: node tools/clas/trocar-nome-inuzuka.mjs "Nome Novo"');
const RAIZ = path.resolve(import.meta.dirname, "../..");
const trocar = t => t.replaceAll(VELHO, NOVO).replaceAll(DESCRICAO_VELHA, DESCRICAO);

if (process.argv.includes("--site")) {
  for (const arquivo of ["data/zonas-mundo.json", "data/mercadores.json"]) {
    const destino = path.join(RAIZ, arquivo), antes = fs.readFileSync(destino, "utf8"), depois = trocar(antes);
    if (depois === antes) throw new Error(`${arquivo}: nome antigo não encontrado`);
    JSON.parse(depois);
    fs.writeFileSync(destino, depois);
    console.log(`${arquivo}: trocado`);
  }
  process.exit(0);
}

const DOCS = "projects/shogunjidai-11c32/databases/(default)/documents";
const BASE = `https://firestore.googleapis.com/v1/${DOCS}`;
// O token sai do login do Firebase CLI; o par público client_id/secret do CLI é lido do script de reset.
const reset = fs.readFileSync(path.join(RAIZ, "tools/reset-mapa/resetar-vilas-pc.mjs"), "utf8");
const cfg = JSON.parse(fs.readFileSync(path.join(os.homedir(), ".config", "configstore", "firebase-tools.json"), "utf8"));
const login = await (await fetch("https://oauth2.googleapis.com/token", { method:"POST", headers:{ "content-type":"application/x-www-form-urlencoded" },
  body:new URLSearchParams({ grant_type:"refresh_token", refresh_token:cfg.tokens.refresh_token,
    client_id:reset.match(/client_id: "([^"]+)"/)[1], client_secret:reset.match(/client_secret: "([^"]+)"/)[1] }) })).json();
if (!login.access_token) throw new Error("Sem token: rode firebase login");
async function api(url, opts = {}) {
  const r = await fetch(url, { ...opts, headers:{ authorization:`Bearer ${login.access_token}`, "content-type":"application/json" } });
  const j = await r.json(); if (!r.ok) throw new Error(`${r.status}: ${JSON.stringify(j).slice(0, 400)}`); return j;
}
async function listar(col) {
  const out = []; let page = "";
  do { const j = await api(`${BASE}/${col}?pageSize=300${page ? "&pageToken=" + encodeURIComponent(page) : ""}`); out.push(...(j.documents || [])); page = j.nextPageToken || ""; } while (page);
  return out;
}
// Só estes campos guardam o nome da vila; texto escrito por jogador não é tocado.
const CAMPOS = { map_locations:["name", "description"], ap_vilas:["vilaNome"], xp_logs:["ap.vilaNome"], notifications:["details.reputacao"] };
const ler = (fields, campo) => campo.split(".").reduce((v, parte, i) => i ? v?.mapValue?.fields?.[parte] : v?.[parte], fields)?.stringValue;
const montar = (campo, texto) => campo.split(".").reduceRight((v, parte, i) => ({ [parte]:i === campo.split(".").length - 1 ? v : { mapValue:{ fields:v } } }), { stringValue:texto });
async function procurar() {
  const achados = [];
  for (const [col, campos] of Object.entries(CAMPOS)) {
    const docs = col === "map_locations" ? [await api(`${BASE}/map_locations/cla-inuzuka`)] : await listar(col);
    for (const d of docs) for (const campo of campos) {
      const antes = ler(d.fields, campo);
      if (antes && trocar(antes) !== antes) achados.push({ doc:d, campo, antes, depois:trocar(antes) });
    }
  }
  return achados;
}
const achados = await procurar();
for (const a of achados) console.log(`${a.doc.name.split("/documents/")[1]} · ${a.campo}\n  de:   ${a.antes}\n  para: ${a.depois}`);
console.log(`${achados.length} campo(s) a trocar.`);
if (!process.argv.includes("--aplicar") || !achados.length) process.exit(0);
const pasta = path.join(os.homedir(), "shogun-backups"); fs.mkdirSync(pasta, { recursive:true });
const arquivo = path.join(pasta, `nome-inuzuka-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
fs.writeFileSync(arquivo, JSON.stringify(achados.map(a => a.doc), null, 1));
console.log(`Backup gravado: ${arquivo}`);
await api(`${BASE}:commit`, { method:"POST", body:JSON.stringify({ writes:achados.map(a => ({
  update:{ name:a.doc.name, fields:montar(a.campo, a.depois) }, updateMask:{ fieldPaths:[a.campo] }, currentDocument:{ exists:true } })) }) });
const sobra = await procurar();
if (sobra.length) throw new Error(`Ainda restam ${sobra.length} campo(s) com o nome antigo.`);
console.log("Conferido: nenhum registro com o nome antigo.");
