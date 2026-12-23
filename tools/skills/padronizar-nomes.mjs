// Padroniza os nomes das skills da árvore (acentos, maiúsculas, espaços e erros de digitação) conforme nomes-skills.json.
// Só muda o campo "name": IDs, níveis, requisitos e fichas ficam iguais.
// Uso: node tools/skills/padronizar-nomes.mjs             -> simulação
//      node tools/skills/padronizar-nomes.mjs --aplicar   -> backup em ~/shogun-backups + gravação
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const DOCUMENTO = "projects/shogunjidai-11c32/databases/(default)/documents/game_data/skills_v1";
const API = "https://firestore.googleapis.com/v1/";
const nomes = JSON.parse(fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), "nomes-skills.json"), "utf8"));

const config = JSON.parse(fs.readFileSync(path.join(os.homedir(), ".config", "configstore", "firebase-tools.json"), "utf8"));
const login = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" },
  body: new URLSearchParams({ grant_type: "refresh_token", refresh_token: config.tokens?.refresh_token,
    client_id: "563584335869-fgrhgmd47bqnekij5i8b5pr03ho849e6.apps.googleusercontent.com", client_secret: "j9iVZfS8kkCEFUPaAeJV0sAi" }) });
const { access_token: token } = await login.json();
if (!token) throw new Error("Firebase CLI sem login (rode: firebase login)");
async function api(caminho, opcoes) {
  const resposta = await fetch(API + caminho, { ...opcoes, headers: { authorization: `Bearer ${token}`, "content-type": "application/json" } });
  if (!resposta.ok) throw new Error(`${resposta.status}: ${(await resposta.text()).slice(0, 400)}`);
  return resposta.json();
}

const atual = await api(DOCUMENTO);
const novo = structuredClone(atual.fields.Skills);
let mudar = 0, prontas = 0;
const divergentes = [];
for (const item of novo.arrayValue.values) {
  const skill = item.mapValue.fields;
  const troca = nomes[skill.id?.stringValue];
  if (!troca) continue;
  if (skill.name?.stringValue === troca.para) prontas++;
  else if (skill.name?.stringValue === troca.de) { skill.name = { stringValue: troca.para }; mudar++; }
  else divergentes.push(`${skill.id.stringValue}: ${skill.name?.stringValue}`);
}
console.log(`Nomes a mudar: ${mudar}; já padronizados: ${prontas}; mudaram desde a revisão (ficam como estão): ${divergentes.length}`, divergentes);
if (!process.argv.includes("--aplicar")) console.log("Simulação: nada gravado.");
else if (mudar) {
  const pasta = path.join(os.homedir(), "shogun-backups");
  fs.mkdirSync(pasta, { recursive: true });
  const backup = path.join(pasta, `skills-nomes-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  fs.writeFileSync(backup, JSON.stringify(atual));
  // updateTime: se alguém mexer na árvore no meio do caminho, a gravação é recusada.
  await api(DOCUMENTO.replace(/\/game_data.*/, ":commit"), { method: "POST", body: JSON.stringify({ writes: [{
    update: { name: DOCUMENTO, fields: { Skills: novo } }, updateMask: { fieldPaths: ["Skills"] }, currentDocument: { updateTime: atual.updateTime } }] }) });
  const lido = (await api(DOCUMENTO)).fields.Skills;
  const iguais = JSON.stringify(lido.arrayValue.values.map(v => [v.mapValue.fields.id, v.mapValue.fields.name]))
    === JSON.stringify(novo.arrayValue.values.map(v => [v.mapValue.fields.id, v.mapValue.fields.name]));
  if (!iguais) throw new Error(`Gravou, mas a leitura não bate. Backup: ${backup}`);
  console.log(`Gravado e conferido. Backup: ${backup}`);
}
