// Revisão de 29/12/2026: leva ao banco os textos novos de 10 clãs (de data/clas.json) e corrige frases antigas nas skills da árvore.
// Uso: node tools/clas/atualizar-efeitos-revisao.mjs            -> simulação: mostra antes e depois, não grava
//      node tools/clas/atualizar-efeitos-revisao.mjs --aplicar  -> backup em shogun-backups e depois grava
// Lê 11 documentos por id (10 clãs e a árvore). Não mexe em ficha, pontos, requisitos nem preço.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = "https://firestore.googleapis.com/v1/projects/shogunjidai-11c32/databases/(default)/documents";
const APLICAR = process.argv.includes("--aplicar");
const CLAS = ["Aburame", "Akimichi", "Chikamatsu", "Hayabusa", "Inuzuka", "Kubisaki", "Kurosuki", "Otenki", "Sakon", "Shirogane"];
// Frases exatas: só troca o que estiver escrito assim.
const FRASES = [
  ["+1 TEC para ocultar passos", "+1 AGI para ocultar passos"],
  ["+1 TEC para ocultação visual estacionária", "+1 AGI para ocultação visual estacionária"],
  ["+1 situacional na próxima defesa com AGI contra", "+1 situacional no TEC da próxima esquiva contra"],
  ["Em crítico já confirmado, escolha", "Em acerto pleno, escolha"]
];

// Usa o login do Firebase que já está neste computador, como os outros scripts da pasta.
async function token() {
  if (process.env.FIRESTORE_TOKEN) return process.env.FIRESTORE_TOKEN;
  const fonte = fs.readFileSync(new URL("./atualizar-efeitos-21-12.mjs", import.meta.url), "utf8");
  const [, client_id] = fonte.match(/client_id: "([^"]+)"/), [, client_secret] = fonte.match(/client_secret: "([^"]+)"/);
  const { tokens } = JSON.parse(fs.readFileSync(path.join(os.homedir(), ".config", "configstore", "firebase-tools.json"), "utf8"));
  if (!tokens?.refresh_token) throw new Error("Firebase sem login neste computador (rode: firebase login).");
  const resposta = await fetch("https://oauth2.googleapis.com/token", { method:"POST",
    body:new URLSearchParams({ grant_type:"refresh_token", refresh_token:tokens.refresh_token, client_id, client_secret }) });
  const { access_token } = await resposta.json();
  if (!access_token) throw new Error("O login do Firebase não foi aceito.");
  return access_token;
}
const TOKEN = await token();
async function api(caminho, opcoes = {}) {
  const resposta = await fetch(`${BASE}/${caminho}`, { ...opcoes, headers:{ authorization:`Bearer ${TOKEN}`, "content-type":"application/json" } });
  if (!resposta.ok) throw new Error(`${resposta.status} em ${caminho}: ${(await resposta.text()).slice(0, 300)}`);
  return resposta.json();
}

let trocas = 0;
function corrigir(valor) {
  if (typeof valor === "string") return FRASES.reduce((texto, [antes, depois]) => {
    if (!texto.includes(antes)) return texto;
    trocas++;
    console.log(`Árvore: "${antes}" vira "${depois}"`);
    return texto.replaceAll(antes, depois);
  }, valor);
  if (Array.isArray(valor)) return valor.map(corrigir);
  if (valor && typeof valor === "object") return Object.fromEntries(Object.entries(valor).map(([chave, item]) => [chave, corrigir(item)]));
  return valor;
}

const novos = new Map(JSON.parse(fs.readFileSync(new URL("../../data/clas.json", import.meta.url), "utf8")).clas.map(cla => [cla.id, cla.efeito]));
const documentos = await Promise.all(CLAS.map(id => api(`clas/${encodeURIComponent(id)}`)));
const arvore = await api("game_data/skills_v1");
const camposDaArvore = corrigir(arvore.fields);
const mudar = CLAS.filter((id, i) => documentos[i].fields?.efeito?.stringValue !== novos.get(id));
for (const id of mudar) console.log(`\n${id}\n  antes: ${documentos[CLAS.indexOf(id)].fields?.efeito?.stringValue || "(vazio)"}\n  depois: ${novos.get(id)}`);
console.log(`\n${mudar.length} clãs e ${trocas} textos da árvore a mudar.`);

if (!APLICAR) console.log("Simulação: nada gravado. Rode com --aplicar para gravar.");
else {
  const pasta = path.join(os.homedir(), "shogun-backups");
  fs.mkdirSync(pasta, { recursive:true });
  const arquivo = path.join(pasta, `revisao-textos-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  fs.writeFileSync(arquivo, JSON.stringify([...documentos, arvore]));
  console.log("Backup:", arquivo);
  for (const id of mudar) await api(`clas/${encodeURIComponent(id)}?updateMask.fieldPaths=efeito`, { method:"PATCH", body:JSON.stringify({ fields:{ efeito:{ stringValue:novos.get(id) } } }) });
  // A árvore só é gravada se ninguém a mudou depois da leitura.
  if (trocas) await api(`game_data/skills_v1?currentDocument.updateTime=${encodeURIComponent(arvore.updateTime)}`, { method:"PATCH", body:JSON.stringify({ fields:camposDaArvore }) });
  console.log("Gravado.");
}
