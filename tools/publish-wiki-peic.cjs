// Publish a private classification export using the signed-in Firebase CLI account.
const fs = require("node:fs");
const path = require("node:path");

async function main() {
  const [input, cliRoot] = process.argv.slice(2);
  if (!input || !cliRoot) {
    throw new Error("Uso: node tools/publish-wiki-peic.cjs <JSON privado> <pasta firebase-tools>");
  }
  const project = JSON.parse(fs.readFileSync(path.join(__dirname, "..", ".firebaserc"), "utf8")).projects.default;
  const records = Object.entries(JSON.parse(fs.readFileSync(input, "utf8")));
  if (!records.length || records.some(([id, data]) =>
    !/^[a-z0-9-]+$/.test(id) || data.notes.length !== 4
    || !/^[EDCBAS]$/.test(data.rank) || data.version !== "5" || !/^JUTSU_\d+$/.test(data.importId))) {
    throw new Error("Exportação PEIC inválida.");
  }

  const { getGlobalDefaultAccount } = require(path.join(cliRoot, "lib", "auth.js"));
  const { requireAuth } = require(path.join(cliRoot, "lib", "requireAuth.js"));
  const { Client } = require(path.join(cliRoot, "lib", "apiv2.js"));
  await requireAuth({ project, ...getGlobalDefaultAccount() });
  const firestore = new Client({ urlPrefix: "https://firestore.googleapis.com", apiVersion: "v1" });
  const documents = `projects/${project}/databases/(default)/documents`;
  const string = value => ({ stringValue: value });

  for (let index = 0; index < records.length; index += 250) {
    const writes = records.slice(index, index + 250).map(([id, record]) => ({
      update: {
        name: `${documents}/wiki_jutsu_peic/${id}`,
        fields: Object.fromEntries(Object.entries(record).map(([field, value]) => [
          field, Array.isArray(value) ? { arrayValue: { values: value.map(string) } } : string(value)
        ]))
      }
    }));
    const response = await firestore.post(`/${documents}:commit`, { writes });
    if (response.body.writeResults?.length !== writes.length) throw new Error("Gravação PEIC incompleta.");
    console.log(`${index + writes.length}/${records.length} classificações gravadas.`);
  }

  for (const id of ["acervo-estilo-fogo-tecnica-da-grande-bola-de-fogo", "formula-do-selo-de-oito-trigramas", "chicote-de-agua"]) {
    const back = (await firestore.get(`/${documents}/wiki_jutsu_peic/${id}`)).body.fields;
    const expected = records.find(([key]) => key === id)?.[1];
    if (!expected || ["rank", "points", "version", "importId"].some(field => back[field]?.stringValue !== expected[field])
      || back.activation?.arrayValue?.values?.[0]?.stringValue !== expected.activation[0]) {
      throw new Error(`Registro não confirmado no Firestore: ${id}`);
    }
  }
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
