// Publica Cozinheiro Aprendiz e Mestre dos Temperos na árvore e deixa Chef dos Cinco Sabores bloqueado.
// Textos vêm da Wiki (wiki-skills-mental.js). IDs, nós pais e fichas não mudam.
// Uso, na raiz do projeto: node tools/fichas/publicar-cozinheiro.mjs             -> simulação
//                          node tools/fichas/publicar-cozinheiro.mjs --aplicar   -> backup em ~/shogun-backups + gravação
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath, pathToFileURL } from "node:url";

const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), "../..");
const DOCS = "projects/shogunjidai-11c32/databases/(default)/documents";
const API = "https://firestore.googleapis.com/v1/";
const APRENDIZ = "mm_3868110645", MESTRE = "mm_3868111044", CHEF = "mm_3868111135";
const PAIS = { [APRENDIZ]:"artes_nobres", [MESTRE]:APRENDIZ, [CHEF]:MESTRE };
const skillReq = (id, lvl) => ({ type:"skill", id, lvl });
export const NOVAS = [
  { id:APRENDIZ, wiki:"cozinheiro-aprendiz", requires:[skillReq("paladar_agucado", 1), skillReq("cacador_amador", 1)] },
  { id:MESTRE, wiki:"mestre-dos-temperos", requires:[skillReq(APRENDIZ, 5), skillReq("fundamentos_oficina", 1)] }
];
const TEXTO_CHEF = "Bloqueada por enquanto. Vai servir 4 pessoas com um preparo e será aberta quando houver mais jogadores.";

const fv = value => Array.isArray(value) ? { arrayValue:{ values:value.map(fv) } }
  : typeof value === "object" ? { mapValue:{ fields:Object.fromEntries(Object.entries(value).map(([key, child]) => [key, fv(child)])) } }
  : typeof value === "number" ? { integerValue:String(value) } : { stringValue:String(value) };

function artigosDaWiki() {
  const context = { skillArticleMetadata:{} };
  vm.createContext(context);
  vm.runInContext(`${fs.readFileSync(path.join(RAIZ, "wiki-skills-mental.js"), "utf8")};globalThis.exported = mentalSkillArticles;`, context);
  return new Map(context.exported.map(article => [article.id, article]));
}
function descricao(article) {
  const texto = article.sections.find(([title]) => title === "Estágios")[1];
  const niveis = [...texto.matchAll(/Nível (\d) (.+?)(?= Nível \d |$)/g)];
  if (niveis.length !== 5) throw new Error(`${article.id} sem cinco níveis.`);
  return [`Descrição: ${article.summary}`, ...niveis.map(([, nivel, efeito]) => `lvl ${nivel} → ${efeito}`), "Regras:",
    ...article.sections.filter(([title]) => title !== "Estágios").map(([title, text]) => `• ${title}: ${text}`)].join("\n");
}
// Muda só os nós do cozinheiro na lista lida do Firestore (formato REST). Devolve os ids alterados.
export function aplicarNaArvore(values) {
  const porId = new Map(values.map(value => [value.mapValue.fields.id?.stringValue, value.mapValue.fields]));
  for (const [id, pai] of Object.entries(PAIS)) {
    if (porId.get(id)?.parent?.stringValue !== pai) throw new Error(`Nó ${id} ausente ou com outro pai. Nada foi gravado.`);
  }
  for (const { requires } of NOVAS) for (const { id } of requires) {
    if (!porId.has(id)) throw new Error(`Requisito ${id} não existe na árvore. Nada foi gravado.`);
    if (!Object.hasOwn(PAIS, id) && !(Number(porId.get(id).max?.integerValue) > 0)) throw new Error(`Requisito ${id} não pode ser comprado. Nada foi gravado.`);
  }
  const artigos = artigosDaWiki();
  for (const { id, wiki, requires } of NOVAS) {
    const article = artigos.get(wiki);
    Object.assign(porId.get(id), { name:fv(article.name), desc:fv(descricao(article)), max:fv(5), buy:fv(1), requires:fv(requires), reviewStatus:fv("approved") });
  }
  Object.assign(porId.get(CHEF), { name:fv("Chef dos Cinco Sabores"), desc:fv(TEXTO_CHEF), max:fv(0), reviewStatus:fv("locked") });
}

async function main() {
  const config = JSON.parse(fs.readFileSync(path.join(os.homedir(), ".config", "configstore", "firebase-tools.json"), "utf8"));
  const login = await fetch("https://oauth2.googleapis.com/token", { method:"POST", headers:{ "content-type":"application/x-www-form-urlencoded" },
    body:new URLSearchParams({ grant_type:"refresh_token", refresh_token:config.tokens?.refresh_token,
      client_id:"563584335869-fgrhgmd47bqnekij5i8b5pr03ho849e6.apps.googleusercontent.com", client_secret:"j9iVZfS8kkCEFUPaAeJV0sAi" }) });
  const { access_token:token } = await login.json();
  if (!token) throw new Error("Firebase CLI sem login (rode: firebase login)");
  const api = async (caminho, opcoes) => {
    const resposta = await fetch(API + caminho, { ...opcoes, headers:{ authorization:`Bearer ${token}`, "content-type":"application/json" } });
    if (!resposta.ok) throw new Error(`${resposta.status}: ${(await resposta.text()).slice(0, 400)}`);
    return resposta.json();
  };
  const atual = await api(`${DOCS}/game_data/skills_v1`);
  if (!atual.fields.Skills?.arrayValue) throw new Error("Catálogo em formato inesperado. Nada foi gravado.");
  const novo = structuredClone(atual.fields.Skills);
  aplicarNaArvore(novo.arrayValue.values);
  const antes = new Map(atual.fields.Skills.arrayValue.values.map(value => [value.mapValue.fields.id?.stringValue, value.mapValue.fields]));
  for (const id of Object.keys(PAIS)) console.log(`${id}: ${antes.get(id).name?.stringValue}, níveis hoje ${antes.get(id).max?.integerValue ?? 0}`);
  console.log(`Skills no catálogo: ${antes.size}; a alterar: ${Object.keys(PAIS).length}.`);
  if (!process.argv.includes("--aplicar")) { console.log("Simulação: nada gravado."); return; }
  const pasta = path.join(os.homedir(), "shogun-backups");
  fs.mkdirSync(pasta, { recursive:true });
  const backup = path.join(pasta, `skills-cozinheiro-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  fs.writeFileSync(backup, JSON.stringify(atual));
  // Tudo em uma gravação só; se alguém mexer na árvore no meio do caminho, ela é recusada (updateTime).
  await api(`${DOCS}:commit`, { method:"POST", body:JSON.stringify({ writes:[
    { update:{ name:`${DOCS}/game_data/skills_v1`, fields:{ Skills:novo } }, updateMask:{ fieldPaths:["Skills"] }, currentDocument:{ updateTime:atual.updateTime } },
    ...NOVAS.map(({ id, requires }) => ({ update:{ name:`${DOCS}/skill_purchase_rules/${id}`, fields:{ max:fv(5), requires:fv(requires) } } }))
  ] }) });
  const lido = new Map((await api(`${DOCS}/game_data/skills_v1`)).fields.Skills.arrayValue.values.map(value => [value.mapValue.fields.id?.stringValue, value.mapValue.fields]));
  for (const { id } of NOVAS) {
    const regra = await api(`${DOCS}/skill_purchase_rules/${id}`);
    if (lido.get(id).max?.integerValue !== "5" || regra.fields.max?.integerValue !== "5") throw new Error(`Gravou, mas a leitura de ${id} não bate. Backup: ${backup}`);
  }
  console.log(`Gravado e conferido. Backup: ${backup}`);
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
