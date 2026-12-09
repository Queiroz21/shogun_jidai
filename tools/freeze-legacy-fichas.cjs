"use strict";

const path = require("path");

const firebaseToolsRoot = process.argv[2];
const apply = process.argv.includes("--apply");
if (!firebaseToolsRoot) {
  throw new Error("Uso: node tools/freeze-legacy-fichas.cjs <firebase-tools-root> [--apply]");
}

const auth = require(path.join(firebaseToolsRoot, "lib", "auth.js"));
const scopes = require(path.join(firebaseToolsRoot, "lib", "scopes.js"));
const account = auth.getProjectDefaultAccount(process.cwd());
if (!account?.tokens?.refresh_token) throw new Error("Firebase CLI não autenticado.");

const projectId = "shogunjidai-11c32";
const base = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents`;

async function request(url, options = {}) {
  const token = await auth.getAccessToken(account.tokens.refresh_token, [scopes.CLOUD_PLATFORM, scopes.FIREBASE_PLATFORM]);
  const response = await fetch(url, {
    ...options,
    headers: { Authorization: `Bearer ${token.access_token}`, "Content-Type": "application/json", ...(options.headers || {}) }
  });
  if (!response.ok) throw new Error(`API respondeu ${response.status}: ${await response.text()}`);
  return response.status === 204 ? null : response.json();
}

async function listCollection(collectionId) {
  const documents = [];
  let pageToken = "";
  do {
    const query = new URLSearchParams({ pageSize: "300", ...(pageToken ? { pageToken } : {}) });
    const page = await request(`${base}/${collectionId}?${query}`);
    documents.push(...(page.documents || []));
    pageToken = page.nextPageToken || "";
  } while (pageToken);
  return documents;
}

function stringField(document, key) {
  return document.fields?.[key]?.stringValue || "";
}

async function freezeDocument(collectionId, document) {
  const id = document.name.split("/").pop();
  // URLSearchParams não preserva chaves repetidas ao construir de objeto.
  const masks = ["progressionStatus", "legacyFrozenAt", "legacyReason"]
    .map(field => `updateMask.fieldPaths=${encodeURIComponent(field)}`).join("&");
  const precondition = `currentDocument.updateTime=${encodeURIComponent(document.updateTime)}`;
  await request(`${base}/${collectionId}/${encodeURIComponent(id)}?${masks}&${precondition}`, {
    method: "PATCH",
    body: JSON.stringify({
      name: document.name,
      fields: {
        progressionStatus: { stringValue: "legacy_frozen" },
        legacyFrozenAt: { timestampValue: new Date().toISOString() },
        legacyReason: { stringValue: "Migração para a nova progressão de Skills (2 pontos por avanço)" }
      }
    })
  });
}

async function main() {
  const collections = ["fichas", "players"];
  const pending = [];
  for (const collectionId of collections) {
    const documents = await listCollection(collectionId);
    for (const document of documents) {
      if (stringField(document, "progressionStatus") === "legacy_frozen") continue;
      pending.push({ collectionId, document });
    }
  }

  process.stdout.write(`Projeto: ${projectId}\nModo: ${apply ? "APLICAR" : "PRÉVIA"}\nDocumentos a congelar: ${pending.length}\n`);
  for (const { collectionId, document } of pending) {
    const id = document.name.split("/").pop();
    const label = stringField(document, "nick") || stringField(document, "nome") || "sem nome";
    process.stdout.write(`- ${collectionId}/${id} · ${label}\n`);
  }

  if (!apply) {
    process.stdout.write("Nenhuma gravação realizada. Execute novamente com --apply para confirmar esta lista.\n");
    return;
  }

  let completed = 0;
  for (const item of pending) {
    await freezeDocument(item.collectionId, item.document);
    completed += 1;
  }
  process.stdout.write(`Congelamento concluído: ${completed} documento(s).\n`);
}

main().catch(error => {
  process.stderr.write(`${error.message}\n`);
  process.exitCode = 1;
});
