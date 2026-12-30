// Abre as páginas reais do site em um navegador, ligadas a um banco de mentira na própria máquina.
// O nome do projeto é trocado por "demo-shogun" e toda saída para a internet é barrada: nada chega ao banco de verdade.
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";
import { initializeTestEnvironment } from "@firebase/rules-unit-testing";
import { doc, getDoc, getDocs, collection, setDoc, setLogLevel } from "firebase/firestore";

setLogLevel("silent");
// O emulador informa estes endereços ao iniciar os testes.
const BANCO = process.env.FIRESTORE_EMULATOR_HOST ?? "127.0.0.1:8085";
const CONTAS = process.env.FIREBASE_AUTH_EMULATOR_HOST ?? "127.0.0.1:9099";
const RAIZ = path.resolve(import.meta.dirname, "../..");
const SDK = path.join(import.meta.dirname, "node_modules/firebase");
const SITE = "http://localhost:5600";
const TIPOS = { ".html":"text/html", ".js":"text/javascript", ".css":"text/css", ".json":"application/json", ".png":"image/png", ".webp":"image/webp", ".jpg":"image/jpeg", ".svg":"image/svg+xml" };
export const SENHA = "senha-de-teste";

export const banco = await initializeTestEnvironment({ projectId:"demo-shogun",
  firestore:{ rules:fs.readFileSync(path.join(RAIZ, "firestore.rules"), "utf8"), host:BANCO.split(":")[0], port:Number(BANCO.split(":")[1]) } });

const semRegras = acao => { let saida; return banco.withSecurityRulesDisabled(async c => { saida = await acao(c.firestore()); }).then(() => saida); };
export const gravar = (caminho, dados) => semRegras(db => setDoc(doc(db, caminho), dados));
export const ler = caminho => semRegras(async db => (await getDoc(doc(db, caminho))).data());
export const listar = caminho => semRegras(async db => (await getDocs(collection(db, caminho))).docs.map(d => ({ ...d.data(), id:d.id })));
export const comoConta = uid => banco.authenticatedContext(uid).firestore();

export const ATRIBUTOS = { for:20, agi:20, per:10, con:10, int:10, esp:10, ctr:10, pot:10 };
export const ficha = (uid, dados = {}) => ({ nick:uid, idade:20, cla:"Uzumaki", xp:0, nivel:1, pontos:2, skills:{}, isPrimary:true, linkedTo:uid,
  progressionStatus:"active", atributosBase:ATRIBUTOS, ryous:50000, origem:{ tipo:"cla", area:null }, kitInicial:{ arma:"x", armadura:"y" }, ...dados });

export async function limpar() {
  await banco.clearFirestore();
  await fetch(`http://${CONTAS}/emulator/v1/projects/demo-shogun/accounts`, { method:"DELETE", headers:{ Authorization:"Bearer owner" } });
  const cla = JSON.parse(fs.readFileSync(path.join(RAIZ, "data/zonas-mundo.json"), "utf8")).clas_pontos;
  for (const id of ["Uzumaki", "Uchiha", "Hyuuga"]) await gravar(`clas/${id}`, { nome:id, regiao:"Fogo", status:"Disponível",
    ...(id === "Uchiha" ? { doujutsus:["sharingan"] } : id === "Hyuuga" ? { doujutsus:["byakugan"] } : {}), ponto:cla.some(p => p.cla === id) });
  await gravar("game_data/loja_v1", { itens:[] });
  await gravar("game_data/skills_v1", { Skills:JSON.parse(fs.readFileSync(path.join(RAIZ, "data/skills.json"), "utf8")) });
}

// Conta já existente, com ficha e vínculo como o site cria.
export async function criarConta(nome, dados) {
  const resposta = await fetch(`http://${CONTAS}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=x`, { method:"POST",
    headers:{ "Content-Type":"application/json" }, body:JSON.stringify({ email:`${nome}@teste.local`, password:SENHA }) });
  const { localId:uid } = await resposta.json();
  await gravar(`fichas/${uid}`, ficha(uid, { nick:nome, ...dados }));
  await gravar(`user_account_links/${uid}`, { primaryUID:uid, fichas:[uid] });
  return uid;
}

const navegador = await chromium.launch({ args:["--disable-web-security"], executablePath:process.env.CHROMIUM });
// Uma janela separada por jogador. "avisos" junta os alertas do site; confirmações são aceitas.
// "registro" liga o log do banco no console da página, usado para contar leituras.
export async function janela(nome, { registro = false } = {}) {
  const contexto = await navegador.newContext({ viewport:{ width:1280, height:900 } });
  const avisos = [];
  await contexto.route("**/*", rota => {
    const url = new URL(rota.request().url());
    if ([CONTAS, BANCO].includes(url.host)) return rota.continue();
    if (url.host === "www.gstatic.com" && url.pathname.startsWith("/firebasejs/10.12.0/")) {
      return rota.fulfill({ contentType:"text/javascript", body:fs.readFileSync(path.join(SDK, path.basename(url.pathname))) });
    }
    const arquivo = path.join(RAIZ, decodeURIComponent(url.pathname));
    if (url.origin !== SITE || !arquivo.startsWith(RAIZ) || !fs.existsSync(arquivo) || !fs.statSync(arquivo).isFile()) return rota.abort();
    let corpo = fs.readFileSync(arquivo);
    if (url.pathname === "/oauth.js") {
      corpo = corpo.toString().replace(/projectId: "[^"]+"/, 'projectId: "demo-shogun"')
        .replace(/export const db = getFirestore\(app\);/, `$&
import { connectAuthEmulator } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { connectFirestoreEmulator, setLogLevel } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
if (!globalThis.bancoDeTeste) {
  globalThis.bancoDeTeste = true;
  if (${registro}) setLogLevel("debug");
  connectAuthEmulator(auth, "http://${CONTAS}", { disableWarnings:true });
  connectFirestoreEmulator(db, "${BANCO.split(":")[0]}", ${BANCO.split(":")[1]});
}`);
    }
    return rota.fulfill({ contentType:TIPOS[path.extname(arquivo)] || "text/plain", body:corpo });
  });
  const pagina = await contexto.newPage();
  pagina.setDefaultTimeout(15000);
  if (process.env.VERBOSO) { pagina.on("console", m => console.error("[página]", m.text())); pagina.on("pageerror", e => console.error("[erro]", e.message)); }
  pagina.on("dialog", aviso => { avisos.push(aviso.message()); aviso.accept().catch(() => {}); });
  // O aviso de novidades abre sozinho e cobre a página.
  await pagina.addLocatorHandler(pagina.locator("dialog.portal-notice-dialog[open]"), aviso => aviso.evaluate(janela => janela.close()));
  const abrir = endereco => pagina.goto(`${SITE}/${endereco}`);
  if (nome) {
    await abrir("login.html");
    await pagina.fill("#email", `${nome}@teste.local`);
    await pagina.fill("#senha", SENHA);
    await pagina.click("#btnLogin");
    await pagina.waitForURL("**/arvore_habilidade.html");
  }
  return { pagina, avisos, abrir, fechar:() => contexto.close() };
}
export async function ate(condicao, oQue, prazo = 15000) {
  const fim = Date.now() + prazo;
  for (;;) {
    const valor = await condicao();
    if (valor) return valor;
    if (Date.now() > fim) throw new Error(`Não aconteceu a tempo: ${oQue}`);
    await new Promise(resolve => setTimeout(resolve, 100));
  }
}
export async function encerrar() { await navegador.close(); await banco.cleanup(); }
