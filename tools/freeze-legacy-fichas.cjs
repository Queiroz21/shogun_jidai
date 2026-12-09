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

async function listFichas() {
  const documents = [];
  let pageToken = "";
  do {
    const query = new URLSearchParams({ pageSize: "300", ...(pageToken ? { pageToken } : {}) });
    const page = await request(`${base}/fichas?${query}`);
    documents.push(...(page.documents || []));
    pageToken = page.nextPageToken || "";
  } while (pageToken);
  return documents;
}

function stringField(document, key) {
  return document.fields?.[key]?.stringValue || "";
}

function usesNewAttributeModel(document) {
  return Boolean(document.fields?.atributosBase?.mapValue);
}

function desiredStatus(document) {
  return usesNewAttributeModel(document) ? "active" : "legacy_frozen";
}

async function applyStatus(document, status) {
  const id = document.name.split("/").pop();
  const fields = { progressionStatus: { stringValue: status } };
  if (status === "legacy_frozen") {
    fields.legacyFrozenAt = { timestampValue: new Date().toISOString() };
    fields.legacyReason = { stringValue: "Ficha sem atributosBase: modelo antigo preservado para consulta" };
  }
  const masks = ["progressionStatus", "legacyFrozenAt", "legacyReason"]
    .map(field => `updateMask.fieldPaths=${encodeURIComponent(field)}`).join("&");
  const precondition = `currentDocument.updateTime=${encodeURIComponent(document.updateTime)}`;
  await request(`${base}/fichas/${encodeURIComponent(id)}?${masks}&${precondition}`, {
    method: "PATCH",
    body: JSON.stringify({ name: document.name, fields })
  });
}

async function main() {
  const documents = await listFichas();
  const classified = documents.map(document => ({
    document,
    status: desiredStatus(document),
    current: stringField(document, "progressionStatus"),
    hasLegacyMetadata: Boolean(document.fields?.legacyFrozenAt || document.fields?.legacyReason)
  }));
  const pending = classified.filter(item =>
    item.current !== item.status || (item.status === "active" && item.hasLegacyMetadata)
  );
  const active = classified.filter(item => item.status === "active");
  const legacy = classified.filter(item => item.status === "legacy_frozen");

  process.stdout.write([
    `Projeto: ${projectId}`,
    `Modo: ${apply ? "APLICAR" : "PRÉVIA"}`,
    `Modelo novo ativo (com atributosBase): ${active.length}`,
    `Legado congelado (sem atributosBase): ${legacy.length}`,
    `Documentos a corrigir: ${pending.length}`
  ].join("\n") + "\n");

  for (const { document, status, current } of pending) {
    const id = document.name.split("/").pop();
    const label = stringField(document, "nick") || stringField(document, "nome") || "sem nome";
    process.stdout.write(`- fichas/${id} · ${label} · ${current || "sem status"} → ${status}\n`);
  }

  if (!apply) {
    process.stdout.write("Nenhuma gravação realizada. Execute novamente com --apply após conferir a lista.\n");
    return;
  }
  let completed = 0;
  for (const item of pending) {
    await applyStatus(item.document, item.status);
    completed += 1;
  }
  process.stdout.write(`Classificação concluída: ${completed} documento(s) corrigido(s).\n`);
}

main().catch(error => {
  process.stderr.write(`${error.message}\n`);
  process.exitCode = 1;
});
