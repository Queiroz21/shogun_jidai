// Coloca 2 itens de rank S e 1 de rank D no estoque do Clã Juugo (pedido do usuário em 24/12), pelo PC, com o login do Firebase CLI.
// Cada item entra com 1 unidade e um registro no histórico, como um depósito comum. Rodar de novo não repete a entrega.
//   node tools/estoque/colocar-itens-juugo.mjs            só confere e lista (não grava)
//   node tools/estoque/colocar-itens-juugo.mjs --aplicar  backup em ~/shogun-backups/, grava e confere
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const VILA = "cla-juugo";
const ITENS = ["madeira-primeva", "raiz-primordial", "madeira-densa"];
const RAIZ = path.resolve(import.meta.dirname, "../..");
const DOCS = "projects/shogunjidai-11c32/databases/(default)/documents";
const BASE = `https://firestore.googleapis.com/v1/${DOCS}`;
const ler = f => fs.readFileSync(path.join(RAIZ, f), "utf8");
const catalogo = new Map(JSON.parse(ler("data/craft.json")).itens.map(item => [item.id, item]));

// O token sai do login do Firebase CLI; o par público client_id/secret do CLI é lido do script de reset.
const reset = ler("tools/reset-mapa/resetar-vilas-pc.mjs");
const cfg = JSON.parse(fs.readFileSync(path.join(os.homedir(), ".config", "configstore", "firebase-tools.json"), "utf8"));
const login = await (await fetch("https://oauth2.googleapis.com/token", { method:"POST", body:new URLSearchParams({
  grant_type:"refresh_token", refresh_token:cfg.tokens.refresh_token,
  client_id:reset.match(/client_id: "([^"]+)"/)[1], client_secret:reset.match(/client_secret: "([^"]+)"/)[1] }) })).json();
if (!login.access_token) throw new Error("Sem token: rode firebase login");

async function api(url, opts = {}) {
  const r = await fetch(url, { ...opts, headers:{ authorization:`Bearer ${login.access_token}`, "content-type":"application/json" } });
  if (r.status === 404 && !opts.method) return null;
  const j = await r.json();
  if (!r.ok) throw new Error(`${r.status}: ${JSON.stringify(j).slice(0, 400)}`);
  return j;
}

const vila = await api(`${BASE}/map_locations/${VILA}`);
if (!vila) throw new Error("O povoado do Clã Juugo não existe no banco.");
const autor = vila.fields.creatorId.stringValue;
const writes = [], antigos = [];
for (const itemId of ITENS) {
  const item = catalogo.get(itemId);
  if (!item) throw new Error(`${itemId} não está no catálogo`);
  const movimento = `entrega2412${itemId.replaceAll("-", "")}`;
  if (await api(`${BASE}/guild_stock/${VILA}/history/${movimento}`)) { console.log(`= ${item.nome}: já entregue, não repito`); continue; }
  const saldo = await api(`${BASE}/guild_stock/${VILA}/items/${itemId}`);
  if (saldo) antigos.push(saldo);
  const antes = Number(saldo?.fields.quantity.integerValue ?? 0);
  const inteiro = n => ({ integerValue:String(n) }), texto = t => ({ stringValue:t });
  // Se alguém mexer no saldo enquanto isso, a gravação inteira é recusada.
  writes.push({ update:{ name:`${DOCS}/guild_stock/${VILA}/items/${itemId}`, fields:{ quantity:inteiro(antes + 1), movementId:texto(movimento) } },
    currentDocument:saldo ? { updateTime:saldo.updateTime } : { exists:false } });
  writes.push({ update:{ name:`${DOCS}/guild_stock/${VILA}/history/${movimento}`, fields:{ itemId:texto(itemId), before:inteiro(antes), after:inteiro(antes + 1),
    reason:texto("Entrega da administração"), actor:texto(autor) } }, currentDocument:{ exists:false },
    updateTransforms:[{ fieldPath:"createdAt", setToServerValue:"REQUEST_TIME" }] });
  console.log(`+ ${item.nome} · rank ${item.rank} · ${antes} → ${antes + 1}`);
}
console.log(`${writes.length / 2} itens a colocar em ${vila.fields.name.stringValue}.`);
if (!process.argv.includes("--aplicar") || !writes.length) process.exit(0);

const pasta = path.join(os.homedir(), "shogun-backups");
fs.mkdirSync(pasta, { recursive:true });
const arquivo = path.join(pasta, `estoque-juugo-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
fs.writeFileSync(arquivo, JSON.stringify({ saldosAntes:antigos, itens:ITENS }, null, 1));
await api(`${BASE}:commit`, { method:"POST", body:JSON.stringify({ writes }) });
for (const itemId of ITENS) console.log(`Conferido: ${itemId} = ${(await api(`${BASE}/guild_stock/${VILA}/items/${itemId}`)).fields.quantity.integerValue}`);
console.log(`Backup: ${arquivo}`);
