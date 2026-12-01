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
    || !["", "E", "D", "C", "B", "A", "S"].includes(data.rank))) {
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

  const example = await firestore.get(`/${documents}/wiki_jutsu_peic/acervo-estilo-fogo-tecnica-da-grande-bola-de-fogo`);
  const expected = records.find(([id]) => id === "acervo-estilo-fogo-tecnica-da-grande-bola-de-fogo")?.[1];
  if (example.body.fields.rank.stringValue !== "C" || example.body.fields.points.stringValue !== "10"
    || example.body.fields.version.stringValue !== expected?.version
    || (Number(expected?.version) >= 3 && example.body.fields.resolution?.arrayValue?.values?.length !== 4)) {
    throw new Error("O exemplo de referência não foi confirmado no Firestore.");
  }
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
