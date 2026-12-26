"use strict";

const path = require("path");

const firebaseToolsRoot = process.argv[2];
const rawEmail = process.argv[3];
const targetLevel = Number(process.argv[4] || 25);
const apply = process.argv.includes("--apply");

if (!firebaseToolsRoot || !rawEmail) {
  throw new Error("Uso: node set-player-level.cjs <firebase-tools-root> <email> [nivel] [--apply]");
}
if (!Number.isInteger(targetLevel) || targetLevel < 1) throw new Error("Nível inválido.");

const auth = require(path.join(firebaseToolsRoot, "lib", "auth.js"));
const scopes = require(path.join(firebaseToolsRoot, "lib", "scopes.js"));
const account = auth.getProjectDefaultAccount(process.cwd());
if (!account?.tokens?.refresh_token) throw new Error("Firebase CLI não autenticado.");

const projectId = "shogunjidai-11c32";
const firestoreBase = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents`;
const authBase = `https://identitytoolkit.googleapis.com/v1/projects/${projectId}/accounts:batchGet`;

async function request(url, options = {}) {
  const token = await auth.getAccessToken(account.tokens.refresh_token, [scopes.CLOUD_PLATFORM, scopes.FIREBASE_PLATFORM]);
  const response = await fetch(url, {
    ...options,
    headers:{ Authorization:`Bearer ${token.access_token}`, "Content-Type":"application/json", ...(options.headers || {}) }
  });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`API respondeu ${response.status}: ${await response.text()}`);
  return response.status === 204 ? null : response.json();
}

async function findAuthUser(email) {
  let nextPageToken = "";
  do {
    const page = await request(`${authBase}?maxResults=1000${nextPageToken ? `&nextPageToken=${encodeURIComponent(nextPageToken)}` : ""}`);
    const found = (page.users || []).find(user => String(user.email || "").toLowerCase() === email.toLowerCase());
    if (found) return found;
    nextPageToken = page.nextPageToken || "";
  } while (nextPageToken);
  return null;
}

function numberField(document, field) {
  const value = document?.fields?.[field];
  if (!value) return null;
  return Number(value.integerValue ?? value.doubleValue ?? 0);
}

function stringField(document, field) {
  return document?.fields?.[field]?.stringValue || "";
}

async function updateProgress(collection, uid, currentDocument, values) {
  if (!currentDocument) return false;
  const url = `${firestoreBase}/${collection}/${encodeURIComponent(uid)}`
    + `?updateMask.fieldPaths=xp&updateMask.fieldPaths=nivel&updateMask.fieldPaths=pontos`;
  await request(url, {
    method:"PATCH",
    body:JSON.stringify({
      name:currentDocument.name,
      fields:{
        xp:{ integerValue:String(values.xp) },
        nivel:{ integerValue:String(values.nivel) },
        pontos:{ integerValue:String(values.pontos) }
      }
    })
  });
  return true;
}

async function main() {
  const normalizedEmail = rawEmail.includes(".") ? rawEmail : `${rawEmail}.com`;
  const user = await findAuthUser(normalizedEmail);
  if (!user) throw new Error(`Conta não encontrada para ${normalizedEmail}.`);

  const [ficha, player] = await Promise.all([
    request(`${firestoreBase}/fichas/${encodeURIComponent(user.localId)}`),
    request(`${firestoreBase}/players/${encodeURIComponent(user.localId)}`)
  ]);
  if (!ficha && !player) throw new Error("A conta existe no Authentication, mas não possui ficha no Firestore.");
  if ([ficha, player].some(document => stringField(document, "progressionStatus") === "legacy_frozen")) {
    throw new Error("A ficha é legado congelado e não pode receber nível, XP ou pontos.");
  }

  const { xpParaNivel } = await import("../nivel-xp.js");
  const target = {
    nivel:targetLevel,
    xp:xpParaNivel(targetLevel),
    pontos:(targetLevel - 1) * 2
  };
  const source = ficha || player;
  process.stdout.write([
    `Conta confirmada: ${normalizedEmail}`,
    `UID: ${user.localId}`,
    `Ficha atual: nível ${numberField(source, "nivel") ?? "—"}, XP ${numberField(source, "xp") ?? "—"}, pontos ${numberField(source, "pontos") ?? "—"}`,
    `Destino: nível ${target.nivel}, XP ${target.xp}, pontos ${target.pontos}`,
    `Documentos encontrados: fichas=${Boolean(ficha)}, players=${Boolean(player)}`
  ].join("\n") + "\n");

  if (!apply) return;
  const results = await Promise.all([
    updateProgress("fichas", user.localId, ficha, target),
    updateProgress("players", user.localId, player, target)
  ]);
  process.stdout.write(`Atualização concluída em ${results.filter(Boolean).length} documento(s).\n`);
}

main().catch(error => {
  process.stderr.write(`${error.message}\n`);
  process.exitCode = 1;
});
