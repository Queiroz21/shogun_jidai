// Remove somente as fichas adicionais Aleph Senju e Kafka Aburame, preservando a conta principal e Gregor.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const owner = "Jkt7Y2hPSfMlQJ3pkIETpymBpTJ2";
const expected = new Map([["5gG9ofMqYx45lP0jbySv", "Aleph Senju"], ["VR28HOadUI5gtGrP6FZV", "Kafka Aburame"]]);
const cfg = JSON.parse(fs.readFileSync(path.join(os.homedir(), ".config", "configstore", "firebase-tools.json"), "utf8"));
const auth = await fetch("https://oauth2.googleapis.com/token", { method:"POST", headers:{ "content-type":"application/x-www-form-urlencoded" }, body:new URLSearchParams({ grant_type:"refresh_token", refresh_token:cfg.tokens.refresh_token, client_id:"563584335869-fgrhgmd47bqnekij5i8b5pr03ho849e6.apps.googleusercontent.com", client_secret:"j9iVZfS8kkCEFUPaAeJV0sAi" }) });
const token = (await auth.json()).access_token;
if (!token) throw new Error("Autenticação Firebase falhou.");
const resource = "projects/shogunjidai-11c32/databases/(default)/documents";
const base = `https://firestore.googleapis.com/v1/${resource}`;
async function api(url, options = {}) {
  const r = await fetch(url, { ...options, headers:{ authorization:`Bearer ${token}`, "content-type":"application/json" } });
  const data = await r.json();
  if (!r.ok) throw new Error(`Firestore ${r.status}: ${JSON.stringify(data).slice(0, 300)}`);
  return data;
}
const ids = [...expected.keys()];
const [aleph, kafka, links, ...inventories] = await Promise.all([
  ...ids.map(id => api(`${base}/fichas/${id}`)), api(`${base}/user_account_links/${owner}`),
  ...ids.map(id => api(`${base}/player_inventory/${id}/items?pageSize=300`))
]);
const fichas = [aleph, kafka];
for (const ficha of fichas) {
  const id = ficha.name.split("/").pop(), fields = ficha.fields || {};
  if (fields.nick?.stringValue !== expected.get(id) || fields.linkedTo?.stringValue !== owner || fields.isPrimary?.booleanValue !== false || Number(fields.xp?.integerValue || 0) !== 0 || Object.keys(fields.skills?.mapValue?.fields || {}).length) {
    throw new Error(`Ficha ${id} mudou ou não é a adicional esperada; exclusão cancelada.`);
  }
}
const oldLinks = (links.fields?.fichas?.arrayValue?.values || []).map(value => value.stringValue);
if (links.fields?.primaryUID?.stringValue !== owner || !ids.every(id => oldLinks.includes(id))) throw new Error("Vínculo da conta mudou; exclusão cancelada.");
const remaining = oldLinks.filter(id => !expected.has(id));
console.log(JSON.stringify({ remover:[...expected.values()], inventario:inventories.map((d,i) => ({ ficha:ids[i], itens:d.documents?.length || 0 })), manter:remaining, aplicar:process.argv.includes("--aplicar") }, null, 2));
if (!process.argv.includes("--aplicar")) process.exit(0);
const backupDir = path.join(os.homedir(), "shogun-backups");
fs.mkdirSync(backupDir, { recursive:true });
const backup = path.join(backupDir, `excluir-aleph-kafka-${new Date().toISOString().replace(/[:.]/g,"-")}.json`);
fs.writeFileSync(backup, JSON.stringify({ fichas, links, inventories }, null, 2));
const writes = [
  ...fichas.map(d => ({ delete:d.name, currentDocument:{ updateTime:d.updateTime } })),
  ...inventories.flatMap(d => (d.documents || []).map(item => ({ delete:item.name, currentDocument:{ updateTime:item.updateTime } }))),
  { update:{ name:links.name, fields:{ fichas:{ arrayValue:{ values:remaining.map(id => ({ stringValue:id })) } } } }, updateMask:{ fieldPaths:["fichas"] }, currentDocument:{ updateTime:links.updateTime } }
];
await api(`${base}:commit`, { method:"POST", body:JSON.stringify({ writes }) });
console.log(`Fichas e inventários removidos, conta vinculada atualizada. Backup: ${backup}`);
