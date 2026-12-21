import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const apply = process.argv.includes('--aplicar');
const project = 'shogunjidai-11c32';
const base = `https://firestore.googleapis.com/v1/projects/${project}/databases/(default)/documents`;
const config = JSON.parse(fs.readFileSync(path.join(os.homedir(), '.config', 'configstore', 'firebase-tools.json'), 'utf8'));
const auth = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: config.tokens.refresh_token, client_id: '563584335869-fgrhgmd47bqnekij5i8b5pr03ho849e6.apps.googleusercontent.com', client_secret: 'j9iVZfS8kkCEFUPaAeJV0sAi' }) });
const token = (await auth.json()).access_token;
if (!token) throw new Error('Firebase CLI sem acesso.');
const headers = { authorization: `Bearer ${token}`, 'content-type': 'application/json' };
const docs = [];
let pageToken = '';
do {
  const response = await fetch(`${base}/fichas?pageSize=300${pageToken ? `&pageToken=${encodeURIComponent(pageToken)}` : ''}`, { headers });
  if (!response.ok) throw new Error(`Leitura das fichas: ${response.status}`);
  const data = await response.json();
  docs.push(...(data.documents ?? [])); pageToken = data.nextPageToken ?? '';
} while (pageToken);
const targets = docs.filter(doc => doc.fields?.cla?.stringValue === 'Hyuuga' && doc.fields?.progressionStatus?.stringValue === 'active');
console.log(`Fichas Hyuuga ativas: ${targets.length}.`);
const planned = [];
for (const doc of targets) {
  const f = doc.fields;
  const oldStage = Number(f.skills?.mapValue?.fields?.ativacao_inicial?.integerValue ?? 0);
  const hasByakugan = f.doujutsus?.arrayValue?.values?.some(value => value.stringValue === 'byakugan') ?? false;
  const bonus = f.inicialBonus2?.booleanValue === true;
  const givePoints = !bonus;
  if (oldStage > 1) throw new Error(`Estágio ocular inesperado: ${doc.name}`);
  if (oldStage === 1 && hasByakugan && !givePoints) continue;
  planned.push({ doc, oldStage, hasByakugan, givePoints });
  console.log(`${f.nick?.stringValue ?? doc.name}: ativação ${oldStage} → 1; Byakugan ${hasByakugan ? 'já presente' : 'adicionar'}; pontos ${Number(f.pontos?.integerValue ?? 0)}${givePoints ? ' + 2' : ' sem alteração'}`);
}
if (!apply) { console.log('Prévia: nada gravado.'); process.exit(0); }
if (!planned.length) { console.log('Nenhuma ficha para corrigir.'); process.exit(0); }
const dir = path.join(os.homedir(), 'shogun-backups'); fs.mkdirSync(dir, { recursive: true });
const backup = path.join(dir, `hyuuga-ativos-${new Date().toISOString().replace(/[:.]/g, '-')}.json`);
fs.writeFileSync(backup, JSON.stringify(planned.map(({ doc }) => doc), null, 2));
const writes = planned.map(({ doc, oldStage, hasByakugan, givePoints }) => {
  const fields = {};
  const fieldPaths = [];
  if (oldStage === 0) { fields.skills = { mapValue: { fields: { ativacao_inicial: { integerValue: '1' } } } }; fieldPaths.push('skills.ativacao_inicial'); }
  if (!hasByakugan) { fields.doujutsus = { arrayValue: { values: [{ stringValue: 'byakugan' }] } }; fieldPaths.push('doujutsus'); }
  if (givePoints) { fields.inicialBonus2 = { booleanValue: true }; fieldPaths.push('inicialBonus2'); }
  return { update: { name: doc.name, fields }, updateMask: { fieldPaths }, ...(givePoints ? { updateTransforms: [{ fieldPath: 'pontos', increment: { integerValue: '2' } }] } : {}), currentDocument: { updateTime: doc.updateTime } };
});
const response = await fetch(`${base}:batchWrite`, { method: 'POST', headers, body: JSON.stringify({ writes }) });
if (!response.ok) throw new Error(`Correção: ${response.status} ${await response.text()}`);
const result = await response.json();
for (const status of result.status ?? []) if (status.code) throw new Error(`Falha em uma ficha: ${JSON.stringify(status)}`);
console.log(`${writes.length} fichas corrigidas. Backup: ${backup}`);
