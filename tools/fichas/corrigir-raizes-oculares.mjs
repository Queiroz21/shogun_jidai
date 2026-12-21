import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const apply = process.argv.includes('--aplicar');
const project = 'shogunjidai-11c32';
const url = `https://firestore.googleapis.com/v1/projects/${project}/databases/(default)/documents/game_data/skills_v1`;
const config = JSON.parse(fs.readFileSync(path.join(os.homedir(), '.config', 'configstore', 'firebase-tools.json'), 'utf8'));
const auth = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: config.tokens.refresh_token, client_id: '563584335869-fgrhgmd47bqnekij5i8b5pr03ho849e6.apps.googleusercontent.com', client_secret: 'j9iVZfS8kkCEFUPaAeJV0sAi' }) });
const token = (await auth.json()).access_token;
if (!token) throw new Error('Firebase CLI sem acesso.');
const headers = { authorization: `Bearer ${token}`, 'content-type': 'application/json' };
const response = await fetch(url, { headers });
if (!response.ok) throw new Error(`Leitura do catálogo: ${response.status}`);
const catalog = await response.json();
const field = catalog.fields.Skills ? 'Skills' : 'skills';
const values = catalog.fields[field].arrayValue?.values;
if (!values) throw new Error('Catálogo ocular não está em lista; migração interrompida.');
const desired = { ativacao_inicial: 'Hyuuga', primeiro_tomoe: 'Uchiha' };
const originals = {};
for (const [id, clan] of Object.entries(desired)) {
  const skill = values.find(item => item.mapValue?.fields?.id?.stringValue === id)?.mapValue?.fields;
  if (!skill || Number(skill.max?.integerValue ?? 0) !== 5 || skill.requires?.arrayValue?.values?.length) throw new Error(`Skill inesperada: ${id}`);
  originals[id] = structuredClone(skill);
  skill.requires = { arrayValue: { values: [{ mapValue: { fields: { type: { stringValue: 'clan' }, value: { stringValue: clan } } } }] } };
  console.log(`${id}: clã ${clan}`);
}
if (!apply) { console.log('Prévia: nada gravado.'); process.exit(0); }
const dir = path.join(os.homedir(), 'shogun-backups'); fs.mkdirSync(dir, { recursive: true });
const backup = path.join(dir, `skills-raizes-oculares-${new Date().toISOString().replace(/[:.]/g, '-')}.json`);
fs.writeFileSync(backup, JSON.stringify({ updateTime: catalog.updateTime, originals }, null, 2));
const query = new URLSearchParams({ 'updateMask.fieldPaths': field, 'currentDocument.updateTime': catalog.updateTime });
const result = await fetch(`${url}?${query}`, { method: 'PATCH', headers, body: JSON.stringify({ fields: { [field]: catalog.fields[field] } }) });
if (!result.ok) throw new Error(`Gravação: ${result.status} ${await result.text()}`);
console.log(`Requisitos oculares gravados. Backup: ${backup}`);
