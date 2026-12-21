// Remoção única autorizada: conta andresilvestrejr, mantendo dezinho e o prêmio do reporte.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const keepId = "8P7i9dg78uXOMZxKyUWB";
const removeId = "niYyIbRwmifbzwhNwIM85g7yzP33";
const event = "reporte-repetido-skills-gregor-andre-2026-conta-correta";
const cfg = JSON.parse(fs.readFileSync(path.join(os.homedir(), ".config", "configstore", "firebase-tools.json"), "utf8"));
const auth = await fetch("https://oauth2.googleapis.com/token", { method:"POST", headers:{ "content-type":"application/x-www-form-urlencoded" }, body:new URLSearchParams({ grant_type:"refresh_token", refresh_token:cfg.tokens.refresh_token, client_id:"563584335869-fgrhgmd47bqnekij5i8b5pr03ho849e6.apps.googleusercontent.com", client_secret:"j9iVZfS8kkCEFUPaAeJV0sAi" }) });
const token = (await auth.json()).access_token;
if (!token) throw new Error("Autenticação Firebase falhou.");
const resource = "projects/shogunjidai-11c32/databases/(default)/documents";
const base = `https://firestore.googleapis.com/v1/${resource}`;
const headers = { authorization:`Bearer ${token}`, "content-type":"application/json" };
async function api(url, options = {}) {
  const r = await fetch(url, { ...options, headers });
  const j = await r.json();
  if (!r.ok) throw new Error(`HTTP ${r.status}: ${JSON.stringify(j).slice(0, 300)}`);
  return j;
}
async function list(collection) {
  const docs = []; let page = "";
  do {
    const data = await api(`${base}/${collection}?pageSize=300${page ? `&pageToken=${encodeURIComponent(page)}` : ""}`);
    docs.push(...data.documents || []); page = data.nextPageToken || "";
  } while (page);
  return docs;
}
const [keep, remove, links, alias, notice, inventory, allRoutes, account] = await Promise.all([
  api(`${base}/fichas/${keepId}`), api(`${base}/fichas/${removeId}`), api(`${base}/user_account_links/${removeId}`),
  api(`${base}/admin_ficha_aliases/${removeId}`),
  api(`${base}/notifications/reporte-repetido-skills-gregor-andre-2026-corrigido`),
  list(`player_inventory/${removeId}/items`), list("map_routes"),
  api("https://identitytoolkit.googleapis.com/v1/projects/shogunjidai-11c32/accounts:lookup", { method:"POST", body:JSON.stringify({ localId:[removeId] }) })
]);
const routes = allRoutes.filter(d => d.fields?.createdBy?.stringValue === removeId);
const n = (d, k) => Number(d.fields?.[k]?.integerValue || 0);
const s = (d, k) => d.fields?.[k]?.stringValue || "";
if (account.users?.length !== 1 || account.users[0].email !== "andresilvestrejr@hotmail.com" ||
    s(keep,"nick") !== "Gregor Aburame" || s(keep,"linkedTo") !== "Jkt7Y2hPSfMlQJ3pkIETpymBpTJ2" ||
    s(remove,"nick") !== "Gregor Aburame" || s(remove,"linkedTo") !== removeId ||
    n(keep,"xp") !== 0 || n(keep,"ryous") !== 10000 ||
    n(remove,"xp") !== 20 || n(remove,"ryous") !== 10200 ||
    s(notice,"receiverId") !== removeId || s(alias,"alias") !== "André silvestre" ||
    s(links,"primaryUID") !== removeId || inventory.length !== 17 || routes.length !== 2) {
  throw new Error("Os dados mudaram. Revise a ficha e a conta antes de excluir.");
}
const correction = await fetch(`${base}/xp_logs/${event}`, { headers });
if (correction.ok) throw new Error("Correção já aplicada.");
if (correction.status !== 404) throw new Error(`Não foi possível verificar o evento: HTTP ${correction.status}`);
console.log(JSON.stringify({ manter:keepId, excluir:removeId, email:account.users[0].email, itensKit:inventory.length, rotas:routes.length, premio:"20 XP + 200 ryous para a ficha mantida", aplicar:process.argv.includes("--aplicar") }, null, 2));
if (!process.argv.includes("--aplicar")) process.exit(0);
const backupDir = path.join(os.homedir(), "shogun-backups");
fs.mkdirSync(backupDir, { recursive:true });
const backup = path.join(backupDir, `excluir-gregor-duplicado-${new Date().toISOString().replace(/[:.]/g,"-")}.json`);
fs.writeFileSync(backup, JSON.stringify({ keep, remove, links, alias, notice, inventory, routes, authAccount:{ localId:removeId, email:account.users[0].email } }, null, 2));
const str = value => ({ stringValue:value });
const int = value => ({ integerValue:String(value) });
const now = new Date().toISOString();
const writes = [
  { update:{ name:keep.name, fields:{ xp:int(20), ryous:int(10200) } }, updateMask:{ fieldPaths:["xp","ryous"] }, currentDocument:{ updateTime:keep.updateTime } },
  { update:{ name:`${resource}/notifications/${event}`, fields:{ receiverId:str(keepId), type:str("character_updated"), title:str("Obrigado pelo reporte!"), message:str("Seu reporte ajudou a corrigir uma falha de Skills. Você recebeu 20 XP e 200 ryous. Obrigado pela ajuda!"), details:{ mapValue:{ fields:{ xpAmount:int(20), ryous:int(200) } } }, read:{ booleanValue:false }, createdAt:{ timestampValue:now } } }, currentDocument:{ exists:false } },
  { update:{ name:`${resource}/admin_ficha_aliases/${keepId}`, fields:{ alias:str("André silvestre"), fichaId:str(keepId), updatedAt:{ timestampValue:now } } }, currentDocument:{ exists:false } },
  { update:{ name:`${resource}/xp_logs/${event}`, fields:{ playerId:str(keepId), playerNick:str("Gregor Aburame"), fromFichaId:str(removeId), toFichaId:str(keepId), xpAmount:int(20), ryous:int(200), adminId:str("staff-cli"), adminNick:str("Staff Shogun Jidai"), xpComment:str("Conta duplicada criada por engano removida a pedido do usuário. Recompensa restaurada na ficha Gregor Aburame ligada ao login dezinho. Correções anteriores preservadas no histórico."), source:str("correction"), dateAdded:{ timestampValue:now }, date:{ timestampValue:now } } }, currentDocument:{ exists:false } },
  ...[remove, links, alias, notice, ...inventory, ...routes].map(d => ({ delete:d.name, currentDocument:{ updateTime:d.updateTime } }))
];
await api(`${base}:commit`, { method:"POST", body:JSON.stringify({ writes }) });
console.log(`Dados duplicados removidos; prêmio restaurado. Backup: ${backup}`);
await api("https://identitytoolkit.googleapis.com/v1/projects/shogunjidai-11c32/accounts:delete", { method:"POST", body:JSON.stringify({ localId:removeId }) });
console.log(`Login ${account.users[0].email} excluído.`);
