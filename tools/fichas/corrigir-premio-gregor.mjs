// Correção única: o prêmio foi dado ao Gregor ligado à conta antiga; transfere à ficha do login atual.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const oldId = "8P7i9dg78uXOMZxKyUWB";
const newId = "niYyIbRwmifbzwhNwIM85g7yzP33";
const event = "reporte-repetido-skills-gregor-andre-2026";
const correction = `${event}-corrigido`;
const cfg = JSON.parse(fs.readFileSync(path.join(os.homedir(), ".config", "configstore", "firebase-tools.json"), "utf8"));
const auth = await fetch("https://oauth2.googleapis.com/token", { method:"POST", headers:{ "content-type":"application/x-www-form-urlencoded" }, body:new URLSearchParams({ grant_type:"refresh_token", refresh_token:cfg.tokens.refresh_token, client_id:"563584335869-fgrhgmd47bqnekij5i8b5pr03ho849e6.apps.googleusercontent.com", client_secret:"j9iVZfS8kkCEFUPaAeJV0sAi" }) });
const token = (await auth.json()).access_token;
if (!token) throw new Error("Autenticação Firebase falhou.");
const resource = "projects/shogunjidai-11c32/databases/(default)/documents";
const base = `https://firestore.googleapis.com/v1/${resource}`;
async function api(url, options = {}) {
  const r = await fetch(url, { ...options, headers:{ authorization:`Bearer ${token}`, "content-type":"application/json" } });
  const j = await r.json();
  if (!r.ok) throw new Error(`Firestore ${r.status}: ${JSON.stringify(j).slice(0, 300)}`);
  return j;
}
const [oldFicha, newFicha, oldNotice, oldAlias] = await Promise.all([
  api(`${base}/fichas/${oldId}`), api(`${base}/fichas/${newId}`), api(`${base}/notifications/${event}`), api(`${base}/admin_ficha_aliases/${oldId}`)
]);
const n = (d, k) => Number(d.fields?.[k]?.integerValue || 0);
const s = (d, k) => d.fields?.[k]?.stringValue || "";
if (s(oldFicha,"nick") !== "Gregor Aburame" || s(newFicha,"nick") !== "Gregor Aburame" ||
    n(oldFicha,"xp") !== 20 || n(oldFicha,"ryous") !== 10200 ||
    n(newFicha,"xp") !== 0 || n(newFicha,"ryous") !== 10000 ||
    s(oldNotice,"receiverId") !== oldId || s(oldAlias,"alias") !== "André silvestre") {
  throw new Error("Os saldos ou identificadores mudaram; correção cancelada.");
}
const exists = await fetch(`${base}/xp_logs/${correction}`, { headers:{ authorization:`Bearer ${token}` } });
if (exists.ok) throw new Error("Correção já aplicada.");
if (exists.status !== 404) throw new Error(`Não foi possível verificar a correção: HTTP ${exists.status}`);
console.log(`Transferir 20 XP e 200 ryous de ${oldId} para ${newId}, com a notificação e o apelido privado.`);
if (!process.argv.includes("--aplicar")) process.exit(0);
const backupDir = path.join(os.homedir(), "shogun-backups");
fs.mkdirSync(backupDir, { recursive:true });
const backup = path.join(backupDir, `corrigir-premio-gregor-${new Date().toISOString().replace(/[:.]/g,"-")}.json`);
fs.writeFileSync(backup, JSON.stringify({ oldFicha, newFicha, oldNotice, oldAlias }, null, 2));
const str = value => ({ stringValue:value });
const int = value => ({ integerValue:String(value) });
const now = new Date().toISOString();
const writes = [
  { update:{ name:oldFicha.name, fields:{ xp:int(0), ryous:int(10000) } }, updateMask:{ fieldPaths:["xp","ryous"] }, currentDocument:{ updateTime:oldFicha.updateTime } },
  { update:{ name:newFicha.name, fields:{ xp:int(20), ryous:int(10200) } }, updateMask:{ fieldPaths:["xp","ryous"] }, currentDocument:{ updateTime:newFicha.updateTime } },
  { delete:oldNotice.name, currentDocument:{ updateTime:oldNotice.updateTime } },
  { update:{ name:`${resource}/notifications/${correction}`, fields:{ receiverId:str(newId), type:str("character_updated"), title:str("Obrigado pelo reporte!"), message:str("Seu reporte ajudou a corrigir uma falha de Skills. Você recebeu 20 XP e 200 ryous. Obrigado pela ajuda!"), details:{ mapValue:{ fields:{ xpAmount:int(20), ryous:int(200) } } }, read:{ booleanValue:false }, createdAt:{ timestampValue:now } } }, currentDocument:{ exists:false } },
  { delete:oldAlias.name, currentDocument:{ updateTime:oldAlias.updateTime } },
  { update:{ name:`${resource}/admin_ficha_aliases/${newId}`, fields:{ alias:str("André silvestre"), fichaId:str(newId), updatedAt:{ timestampValue:now } } }, currentDocument:{ exists:false } },
  { update:{ name:`${resource}/xp_logs/${correction}`, fields:{ playerId:str(newId), playerNick:str("Gregor Aburame"), fromFichaId:str(oldId), toFichaId:str(newId), xpAmount:int(20), ryous:int(200), adminId:str("staff-cli"), adminNick:str("Staff Shogun Jidai"), xpComment:str("Correção do destino do prêmio: duas fichas ativas chamadas Gregor Aburame. Crédito transferido para o login atual de André; evento original mantido para auditoria."), source:str("correction"), originalEvent:str(event), dateAdded:{ timestampValue:now }, date:{ timestampValue:now } } }, currentDocument:{ exists:false } }
];
await api(`${base}:commit`, { method:"POST", body:JSON.stringify({ writes }) });
console.log(`Correção aplicada. Backup: ${backup}`);
