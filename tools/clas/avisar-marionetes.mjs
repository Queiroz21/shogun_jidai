// Avisa as fichas ativas de Chikamatsu e Shirogane sobre a página nova de marionetes.
// Uso: node tools/clas/avisar-marionetes.mjs [--aplicar]
// Sem --aplicar: só lista quem receberia. O ID é fixo por ficha: rodar de novo não repete o aviso.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const aplicar = process.argv.includes("--aplicar");
const paginas = { Chikamatsu:"clas.html#chikamatsu", Shirogane:"clas.html#shirogane" };
const cfg = JSON.parse(fs.readFileSync(path.join(os.homedir(), ".config", "configstore", "firebase-tools.json"), "utf8"));
const refresh = cfg.tokens?.refresh_token;
if (!refresh) throw new Error("Faça firebase login antes de executar.");
const auth = await fetch("https://oauth2.googleapis.com/token", { method:"POST", headers:{ "content-type":"application/x-www-form-urlencoded" }, body:new URLSearchParams({
  grant_type:"refresh_token", refresh_token:refresh, client_id:"563584335869-fgrhgmd47bqnekij5i8b5pr03ho849e6.apps.googleusercontent.com", client_secret:"j9iVZfS8kkCEFUPaAeJV0sAi"
}) });
const token = (await auth.json()).access_token;
if (!token) throw new Error("Autenticação Firebase falhou.");
const base = "https://firestore.googleapis.com/v1/projects/shogunjidai-11c32/databases/(default)/documents";
const api = (url, options = {}) => fetch(url, { ...options, headers:{ authorization:`Bearer ${token}`, "content-type":"application/json" } });

const fichas = [];
let page = "";
do {
  const response = await api(`${base}/fichas?pageSize=300${page ? `&pageToken=${encodeURIComponent(page)}` : ""}`);
  const result = await response.json();
  if (!response.ok) throw new Error(`Firestore ${response.status}: ${JSON.stringify(result).slice(0, 300)}`);
  fichas.push(...(result.documents || []));
  page = result.nextPageToken || "";
} while (page);
const texto = (doc, campo) => doc.fields?.[campo]?.stringValue || "";
const destino = fichas.filter(doc => paginas[texto(doc, "cla")] && texto(doc, "progressionStatus") !== "legacy_frozen");
console.log(`${destino.length} ficha(s) ativa(s) de ${fichas.length}.`);
for (const doc of destino) {
  const id = doc.name.split("/").pop(), cla = texto(doc, "cla"), nome = `${texto(doc, "nick") || id} (${cla})`;
  if (!aplicar) { console.log("Receberia:", nome); continue; }
  const response = await api(`${base}/notifications?documentId=novidade-marionetes-2026-12-24-${id}`, { method:"POST", body:JSON.stringify({ fields:{
    receiverId:{ stringValue:id }, type:{ stringValue:"wiki_update" },
    title:{ stringValue:`Novidades para o clã ${cla}` },
    message:{ stringValue:"As regras de marionetes em combate chegaram à página do seu clã, com custos, ações e valores por rank." },
    link:{ stringValue:paginas[cla] }, linkLabel:{ stringValue:"Clique aqui para conferir" },
    read:{ booleanValue:false }, createdAt:{ timestampValue:new Date().toISOString() }
  } }) });
  if (response.status === 409) console.log("Já avisado:", nome);
  else if (!response.ok) throw new Error(`Falha em ${nome}: ${response.status} ${(await response.text()).slice(0, 300)}`);
  else console.log("Avisado:", nome);
}
