"use strict";

const path = require("path");
const firebaseToolsRoot = process.argv[2];
if (!firebaseToolsRoot) throw new Error("Informe o diretório do firebase-tools.");
const auth = require(path.join(firebaseToolsRoot, "lib", "auth.js"));
const scopes = require(path.join(firebaseToolsRoot, "lib", "scopes.js"));
const account = auth.getProjectDefaultAccount(process.cwd());
if (!account?.tokens?.refresh_token) throw new Error("Firebase CLI não autenticado.");

const base = "https://firestore.googleapis.com/v1/projects/shogunjidai-11c32/databases/(default)/documents";
async function request(url) {
  const token = await auth.getAccessToken(account.tokens.refresh_token, [scopes.CLOUD_PLATFORM, scopes.FIREBASE_PLATFORM]);
  const response = await fetch(url, { headers:{ Authorization:`Bearer ${token.access_token}` } });
  if (!response.ok) throw new Error(`Firestore respondeu ${response.status}: ${await response.text()}`);
  return response.json();
}

function decode(value) {
  if (!value) return null;
  if ("stringValue" in value) return value.stringValue;
  if ("integerValue" in value) return Number(value.integerValue);
  if ("doubleValue" in value) return value.doubleValue;
  if ("booleanValue" in value) return value.booleanValue;
  if ("nullValue" in value) return null;
  if (value.arrayValue) return (value.arrayValue.values || []).map(decode);
  if (value.mapValue) return Object.fromEntries(Object.entries(value.mapValue.fields || {}).map(([key, item]) => [key, decode(item)]));
  return null;
}
const decodeFields = fields => Object.fromEntries(Object.entries(fields || {}).map(([key, value]) => [key, decode(value)]));

async function listCollection(name) {
  const docs = [];
  let pageToken = "";
  do {
    const page = await request(`${base}/${name}?pageSize=300${pageToken ? `&pageToken=${encodeURIComponent(pageToken)}` : ""}`);
    docs.push(...(page.documents || []));
    pageToken = page.nextPageToken || "";
  } while (pageToken);
  return docs;
}

async function main() {
  const [catalogDocument, fichaDocuments] = await Promise.all([
    request(`${base}/game_data/invocacoes_v1`),
    listCollection("fichas")
  ]);
  const catalogData = decodeFields(catalogDocument.fields);
  const catalog = Array.isArray(catalogData.invocacoes) ? catalogData.invocacoes : Array.isArray(catalogData.Invocacoes) ? catalogData.Invocacoes : [];
  const definitions = new Map();
  catalog.forEach(item => {
    if (item?.id) definitions.set(String(item.id), item);
    if (item?.name) definitions.set(String(item.name), item);
  });
  let fichasWithAnimals = 0, registeredAnimals = 0, matchedAnimals = 0, legacyAnimals = 0;
  fichaDocuments.forEach(document => {
    const ficha = decodeFields(document.fields);
    const families = ficha["Familia_Invocação"] || {};
    const animals = Object.values(families).flatMap(value => Array.isArray(value) ? value : []);
    if (animals.length) fichasWithAnimals += 1;
    registeredAnimals += animals.length;
    animals.forEach(animal => {
      if (typeof animal === "string") legacyAnimals += 1;
      const id = typeof animal === "string" ? animal : animal?.id;
      const name = typeof animal === "string" ? animal : animal?.name;
      if ((id && definitions.has(String(id))) || (name && definitions.has(String(name)))) matchedAnimals += 1;
    });
  });
  const withoutRegion = catalog.filter(item => !item?.region).length;
  const withoutFamily = catalog.filter(item => !item?.family).length;
  process.stdout.write([
    `Definições no catálogo: ${catalog.length}`,
    `Definições sem região: ${withoutRegion}`,
    `Definições sem família: ${withoutFamily}`,
    `Fichas com animais: ${fichasWithAnimals}`,
    `Animais cadastrados: ${registeredAnimals}`,
    `Animais reconhecidos pelo catálogo: ${matchedAnimals}`,
    `Animais em formato legado: ${legacyAnimals}`
  ].join("\n") + "\n");
}

main().catch(error => { process.stderr.write(`${error.message}\n`); process.exitCode = 1; });
