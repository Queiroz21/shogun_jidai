// Uso: node tools/fichas/premiar-por-nome.mjs --nome "Shimoni" --xp 150 --ryous 5000 --motivo "..." --evento "bug-skills-shimoni-2026" --apelido-privado "Bruno vinicius" [--aplicar]
// Sem --aplicar: apenas mostra a ficha e os valores. O ID do evento impede crédito duplicado.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { xpParaNivel } from "../../nivel-xp.js";

const args = process.argv.slice(2);
const arg = key => { const i = args.indexOf(`--${key}`); return i < 0 ? "" : args[i + 1] || ""; };
const nome = arg("nome").trim();
const fichaId = arg("ficha").trim();
const xp = Number(arg("xp"));
const ryous = Number(arg("ryous"));
const motivo = arg("motivo").trim();
const evento = arg("evento").trim();
const apelido = arg("apelido-privado").trim();
const aplicar = args.includes("--aplicar");
if (!nome || !motivo || !/^[a-z0-9-]{8,80}$/.test(evento) || !Number.isSafeInteger(xp) || xp < 0 || !Number.isSafeInteger(ryous) || ryous < 0 || xp + ryous === 0) {
  throw new Error("Informe --nome, --xp, --ryous, --motivo e --evento único (letras minúsculas, números ou hífen). Valores inteiros não negativos.");
}
const cfg = JSON.parse(fs.readFileSync(path.join(os.homedir(), ".config", "configstore", "firebase-tools.json"), "utf8"));
const refresh = cfg.tokens?.refresh_token;
if (!refresh) throw new Error("Faça firebase login antes de executar.");
const auth = await fetch("https://oauth2.googleapis.com/token", { method:"POST", headers:{ "content-type":"application/x-www-form-urlencoded" }, body:new URLSearchParams({
  grant_type:"refresh_token", refresh_token:refresh, client_id:"563584335869-fgrhgmd47bqnekij5i8b5pr03ho849e6.apps.googleusercontent.com", client_secret:"j9iVZfS8kkCEFUPaAeJV0sAi"
}) });
const token = (await auth.json()).access_token;
if (!token) throw new Error("Autenticação Firebase falhou.");
const base = "https://firestore.googleapis.com/v1/projects/shogunjidai-11c32/databases/(default)/documents";
async function api(url, options = {}) {
  const response = await fetch(url, { ...options, headers:{ authorization:`Bearer ${token}`, "content-type":"application/json" } });
  const result = await response.json();
  if (!response.ok) throw new Error(`Firestore ${response.status}: ${JSON.stringify(result).slice(0, 300)}`);
  return result;
}
const field = (doc, key) => doc.fields?.[key];
const number = value => Number(value?.integerValue ?? value?.doubleValue ?? 0) || 0;
const text = value => value?.stringValue || "";
const stringValue = value => ({ stringValue:String(value) });
const integerValue = value => ({ integerValue:String(value) });
const timestampValue = value => ({ timestampValue:value });
const docId = doc => doc.name.split("/").pop();
const matches = [];
let page = "";
do {
  const result = await api(`${base}/fichas?pageSize=300${page ? `&pageToken=${encodeURIComponent(page)}` : ""}`);
  for (const doc of result.documents || []) if (text(field(doc, "nick")).localeCompare(nome, "pt-BR", { sensitivity:"base" }) === 0) matches.push(doc);
  page = result.nextPageToken || "";
} while (page);
const activeMatches = matches.filter(doc => field(doc, "atributosBase")?.mapValue && text(field(doc, "progressionStatus")) !== "legacy_frozen");
const selected = fichaId ? activeMatches.filter(doc => docId(doc) === fichaId) : activeMatches;
if (selected.length !== 1) throw new Error(`Nome corresponde a ${selected.length} fichas ativas${fichaId ? ` com ID ${fichaId}` : ""}; operação cancelada. Use --ficha ID se houver duplicata.`);
const ficha = selected[0], id = docId(ficha);
if (!field(ficha, "atributosBase")?.mapValue || text(field(ficha, "progressionStatus")) === "legacy_frozen") throw new Error("Ficha legada ou inativa; operação cancelada.");
const beforeXp = number(field(ficha,"xp")), beforeRyous = number(field(ficha,"ryous"));
const afterXp = beforeXp + xp, afterRyous = beforeRyous + ryous;
let nivel = Math.max(1, number(field(ficha,"nivel")));
const oldLevel = nivel;
const cap = nivel > 100 ? Infinity : 100;
while (nivel < cap && afterXp >= xpParaNivel(nivel + 1)) nivel++;
const pontos = number(field(ficha,"pontos")) + (nivel - oldLevel) * 2;
const resource = `projects/shogunjidai-11c32/databases/(default)/documents`;
const logName = `${resource}/xp_logs/${evento}`;
const logUrl = await fetch(`${base}/xp_logs/${evento}`, { headers:{ authorization:`Bearer ${token}` } });
if (logUrl.ok) throw new Error(`Evento ${evento} já foi creditado; operação cancelada.`);
if (logUrl.status !== 404) throw new Error(`Não foi possível conferir o evento: HTTP ${logUrl.status}`);
console.log(JSON.stringify({ ficha:id, nome:text(field(ficha,"nick")), cla:text(field(ficha,"cla")), xp:`${beforeXp} → ${afterXp}`, ryous:`${beforeRyous} → ${afterRyous}`, nivel:`${oldLevel} → ${nivel}`, pontos:`${number(field(ficha,"pontos"))} → ${pontos}`, evento, apelidoPrivado:!!apelido, aplicar }, null, 2));
if (!aplicar) process.exit(0);

const backupDir = path.join(os.homedir(), "shogun-backups");
fs.mkdirSync(backupDir, { recursive:true });
const backup = path.join(backupDir, `premio-${evento}-${new Date().toISOString().replace(/[:.]/g,"-")}.json`);
fs.writeFileSync(backup, JSON.stringify(ficha, null, 2));
const now = new Date().toISOString();
const writes = [{ update:{ name:ficha.name, fields:{ xp:integerValue(afterXp), ryous:integerValue(afterRyous), nivel:integerValue(nivel), pontos:integerValue(pontos) } }, updateMask:{ fieldPaths:["xp","ryous","nivel","pontos"] }, currentDocument:{ updateTime:ficha.updateTime } },
  { update:{ name:logName, fields:{ playerId:stringValue(id), playerNick:stringValue(nome), playerClan:stringValue(text(field(ficha,"cla"))), xpAmount:integerValue(xp), ryous:integerValue(ryous), newXPTotal:integerValue(afterXp), adminId:stringValue("staff-cli"), adminNick:stringValue("Staff Shogun Jidai"), xpComment:stringValue(motivo), source:stringValue("fichas"), rewardEvent:stringValue(evento), dateAdded:timestampValue(now), date:timestampValue(now) } }, currentDocument:{ exists:false } },
  { update:{ name:`${resource}/notifications/${evento}`, fields:{ receiverId:stringValue(id), type:stringValue("character_updated"), title:stringValue("Obrigado pelo reporte!"), message:stringValue(`Sua descoberta de uma falha importante ajudou a proteger o jogo. A staff registrou a correção e concedeu ${xp} XP e ${ryous.toLocaleString("pt-BR")} ryous como agradecimento.`), details:{ mapValue:{ fields:{ xpAmount:integerValue(xp), ryous:integerValue(ryous), levelBefore:integerValue(oldLevel), levelAfter:integerValue(nivel) } } }, read:{ booleanValue:false }, createdAt:timestampValue(now) } }, currentDocument:{ exists:false } }];
if (apelido) writes.push({ update:{ name:`${resource}/admin_ficha_aliases/${id}`, fields:{ alias:stringValue(apelido), fichaId:stringValue(id), updatedAt:timestampValue(now) } }, updateMask:{ fieldPaths:["alias","fichaId","updatedAt"] } });
await api(`${base}:commit`, { method:"POST", body:JSON.stringify({ writes }) });
console.log(`Crédito e notificação aplicados. Backup: ${backup}`);
