"use strict";

const path = require("path");

const firebaseToolsRoot = process.argv[2];
const apply = process.argv.includes("--apply");
if (!firebaseToolsRoot) throw new Error("Informe o diretório do firebase-tools.");

const auth = require(path.join(firebaseToolsRoot, "lib", "auth.js"));
const scopes = require(path.join(firebaseToolsRoot, "lib", "scopes.js"));
const account = auth.getProjectDefaultAccount(process.cwd());
if (!account?.tokens?.refresh_token) throw new Error("Firebase CLI não autenticado.");

async function request(url, options = {}) {
  const token = await auth.getAccessToken(account.tokens.refresh_token, [scopes.CLOUD_PLATFORM, scopes.FIREBASE_PLATFORM]);
  const response = await fetch(url, {
    ...options,
    headers:{ Authorization:`Bearer ${token.access_token}`, "Content-Type":"application/json", ...(options.headers || {}) }
  });
  if (!response.ok) throw new Error(`Firestore respondeu ${response.status}: ${await response.text()}`);
  return response.status === 204 ? null : response.json();
}

const base = "https://firestore.googleapis.com/v1/projects/shogunjidai-11c32/databases/(default)/documents";

async function listCollection(name) {
  const documents = [];
  let pageToken = "";
  do {
    const suffix = pageToken ? `&pageToken=${encodeURIComponent(pageToken)}` : "";
    const page = await request(`${base}/${name}?pageSize=300${suffix}`);
    documents.push(...(page.documents || []));
    pageToken = page.nextPageToken || "";
  } while (pageToken);
  return documents;
}

async function main() {
  const [allFichas, encounters] = await Promise.all([listCollection("fichas"), listCollection("map_bijuu_encounters")]);
  const fichas = allFichas.filter(item => item.fields?.biju != null || item.fields?.bijuuEncounterId != null);
  process.stdout.write(`Jinchuurikis encontrados: ${fichas.length}\nRegistros de encontro: ${encounters.length}\n`);
  if (!apply || (!fichas.length && !encounters.length)) return;

  const writes = [
    ...fichas.map(item => ({
      update:{ name:item.name, fields:{} },
      updateMask:{ fieldPaths:["biju", "bijuuEncounterId"] },
      currentDocument:{ updateTime:item.updateTime }
    })),
    ...encounters.map(item => ({ delete:item.name, currentDocument:{ updateTime:item.updateTime } }))
  ];
  for (let offset = 0; offset < writes.length; offset += 400) {
    await request(`${base}:commit`, { method:"POST", body:JSON.stringify({ writes:writes.slice(offset, offset + 400) }) });
  }
  process.stdout.write(`Limpeza concluída: ${fichas.length} ficha(s) desvinculada(s) e ${encounters.length} encontro(s) removido(s).\n`);
}

main().catch(error => {
  process.stderr.write(`${error.message}\n`);
  process.exitCode = 1;
});
