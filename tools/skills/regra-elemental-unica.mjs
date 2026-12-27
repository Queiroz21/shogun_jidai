// Regra elemental única (decisão de 26/12): vantagem +50% e desvantagem −50%, também nas três skills de arma.
// Troca só esses textos em game_data/skills_v1. Lê 1 documento e grava 1. Sem --aplicar, mostra a prévia e não grava.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

const trocas = {
  revestimento_de_chakra: [
    ["em desvantagem, 1/2/3/4/5; em relação neutra, 2/4/6/8/10; em vantagem, 4/8/12/16/20.", "em desvantagem, −50% (1/2/3/4/5); em relação neutra, 2/4/6/8/10; em vantagem, +50% (3/6/9/12/15)."],
    ["Com vantagem elemental: 32. Com desvantagem: 23. O dano físico de 20 nunca é dobrado ou reduzido pela relação do Revestimento.", "Com vantagem elemental: 29. Com desvantagem: 23. O dano físico de 20 nunca muda pela relação do Revestimento."]
  ],
  atribuicao_de_caracteristica: [
    ["Vantagem dobra somente o bônus energético do Revestimento; desvantagem o reduz à metade, arredondando para baixo. O dano físico da arma não é dobrado nem reduzido.", "Vantagem dá +50% e desvantagem dá −50% somente ao bônus energético do Revestimento. O dano físico da arma não muda."],
    ["Em vantagem, causa 20 + 12;", "Em vantagem, causa 20 + 9;"]
  ],
  imbuicao_de_projetil: [
    ["Vantagem e desvantagem modificam somente o componente elemental definido pela propriedade. O dano físico do projétil não é dobrado nem reduzido por essa relação.", "Vantagem dá +50% e desvantagem dá −50% somente ao componente elemental definido pela propriedade. O dano físico do projétil não muda por essa relação."]
  ]
};
const normalizar = texto => String(texto ?? "").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");

// Recebe a lista de skills no formato do Firestore, troca os textos nela e devolve o relatório.
export function trocarTextos(skills) {
  const relatorio = { trocados:[], prontos:[], faltando:[] };
  for (const [nome, pares] of Object.entries(trocas)) {
    const campos = skills.map(skill => skill.mapValue.fields).filter(fields => normalizar(fields.name?.stringValue) === nome);
    if (campos.length !== 1) { relatorio.faltando.push(`${nome}: ${campos.length} skills com esse nome`); continue; }
    const [{ desc }] = campos;
    for (const [antes, depois] of pares) {
      if (desc?.stringValue?.includes(antes)) {
        desc.stringValue = desc.stringValue.replace(antes, () => depois);
        relatorio.trocados.push(`${nome}: ${depois}`);
      } else if (desc?.stringValue?.includes(depois)) relatorio.prontos.push(nome);
      else relatorio.faltando.push(`${nome}: texto antigo não encontrado. Descrição atual:\n${desc?.stringValue}`);
    }
  }
  return relatorio;
}

async function principal() {
  const projeto = "projects/shogunjidai-11c32/databases/(default)/documents";
  const base = `https://firestore.googleapis.com/v1/${projeto}`;
  const config = JSON.parse(fs.readFileSync(path.join(os.homedir(), ".config", "configstore", "firebase-tools.json"), "utf8"));
  if (!config.tokens?.refresh_token) throw new Error("Firebase CLI sem login.");
  const login = await fetch("https://oauth2.googleapis.com/token", { method:"POST", body:new URLSearchParams({
    grant_type:"refresh_token", refresh_token:config.tokens.refresh_token,
    client_id:"563584335869-fgrhgmd47bqnekij5i8b5pr03ho849e6.apps.googleusercontent.com", client_secret:"j9iVZfS8kkCEFUPaAeJV0sAi" }) });
  const token = (await login.json()).access_token;
  if (!token) throw new Error("Não foi possível entrar com a Firebase CLI.");
  const headers = { authorization:`Bearer ${token}`, "content-type":"application/json" };

  const resposta = await fetch(`${base}/game_data/skills_v1`, { headers });
  if (!resposta.ok) throw new Error(await resposta.text());
  const original = await resposta.text();
  const catalogo = JSON.parse(original);
  const campo = catalogo.fields.Skills ? "Skills" : "skills";
  const skills = catalogo.fields[campo].arrayValue.values;
  const relatorio = trocarTextos(skills);
  console.log(JSON.stringify(relatorio, null, 2));
  const outras = skills.map(skill => skill.mapValue.fields).filter(({ desc }) => /vantagem[^.\n]{0,60}(?:dobr|metade|×2)|4\/8\/12|\+1 situacional[^.\n]{0,60}vantagem/i.test(desc?.stringValue ?? ""));
  console.log("Outras skills com conta própria de vantagem:", outras.map(({ name }) => name?.stringValue));
  if (relatorio.faltando.length) throw new Error("Há texto diferente do esperado. Nada foi gravado.");
  if (!relatorio.trocados.length) return console.log("Tudo já estava atualizado. Nada foi gravado.");
  if (!process.argv.includes("--aplicar")) return console.log("Prévia concluída. Nada foi gravado.");

  const pasta = path.join(os.homedir(), "shogun-backups");
  fs.mkdirSync(pasta, { recursive:true });
  const copia = path.join(pasta, `skills-antes-regra-elemental-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  fs.writeFileSync(copia, original);
  // A gravação é recusada se alguém mudou o cadastro depois desta leitura.
  const gravacao = await fetch(`${base}:commit`, { method:"POST", headers, body:JSON.stringify({ writes:[{
    update:{ name:`${projeto}/game_data/skills_v1`, fields:{ [campo]:catalogo.fields[campo] } },
    updateMask:{ fieldPaths:[campo] }, currentDocument:{ updateTime:catalogo.updateTime } }] }) });
  if (!gravacao.ok) throw new Error(await gravacao.text());
  console.log(`Gravado: ${relatorio.trocados.length} textos. Cópia anterior: ${copia}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await principal();
