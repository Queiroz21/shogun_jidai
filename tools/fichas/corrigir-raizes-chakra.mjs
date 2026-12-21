import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const apply = process.argv.includes('--aplicar');
const project = 'shogunjidai-11c32';
const url = `https://firestore.googleapis.com/v1/projects/${project}/databases/(default)/documents/game_data/skills_v1`;
const config = JSON.parse(fs.readFileSync(path.join(os.homedir(), '.config', 'configstore', 'firebase-tools.json'), 'utf8'));
const response = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: config.tokens.refresh_token, client_id: '563584335869-fgrhgmd47bqnekij5i8b5pr03ho849e6.apps.googleusercontent.com', client_secret: 'j9iVZfS8kkCEFUPaAeJV0sAi' }) });
const token = (await response.json()).access_token;
if (!token) throw new Error('Firebase CLI sem acesso.');
const headers = { authorization: `Bearer ${token}`, 'content-type': 'application/json' };
const docResponse = await fetch(url, { headers });
if (!docResponse.ok) throw new Error(`Leitura do catálogo: ${docResponse.status}`);
const catalog = await docResponse.json();
const field = catalog.fields.Skills ? 'Skills' : 'skills';
const isArray = Boolean(catalog.fields[field].arrayValue);
const entries = isArray
  ? Object.fromEntries((catalog.fields[field].arrayValue.values || []).map(entry => [entry.mapValue?.fields?.id?.stringValue, entry]))
  : catalog.fields[field].mapValue.fields;
const desired = {
  moldar_chakra_1: { type: 'playerLevel', level: 1 },
  katon: { id: 'moldar_chakra_1', lvl: 1 },
  suiton: { id: 'moldar_chakra_1', lvl: 1 },
  raiton: { id: 'moldar_chakra_1', lvl: 1 },
  fuuton: { id: 'moldar_chakra_1', lvl: 1 },
  doton: { id: 'moldar_chakra_1', lvl: 1 }
};
const fields = {};
for (const [id, requirement] of Object.entries(desired)) {
  const skill = entries[id]?.mapValue?.fields;
  if (!skill || Number(skill.max?.integerValue ?? 0) !== 5) throw new Error(`Skill inesperada: ${id}`);
  if (skill.requires?.arrayValue?.values?.length) throw new Error(`Skill já tem requisitos: ${id}`);
  const value = { arrayValue: { values: [{ mapValue: { fields: Object.fromEntries(Object.entries(requirement).map(([key, item]) => [key, typeof item === 'number' ? { integerValue: String(item) } : { stringValue: item }])) } }] } };
  if (isArray) skill.requires = value;
  else fields[id] = { mapValue: { fields: { requires: value } } };
  console.log(`${id}: ${JSON.stringify(requirement)}`);
}
if (!apply) { console.log('Prévia: nada gravado.'); process.exit(0); }
const backupDir = path.join(os.homedir(), 'shogun-backups');
fs.mkdirSync(backupDir, { recursive: true });
const backup = path.join(backupDir, `skills-raizes-chakra-${new Date().toISOString().replace(/[:.]/g, '-')}.json`);
fs.writeFileSync(backup, JSON.stringify({ name: catalog.name, updateTime: catalog.updateTime, before: Object.fromEntries(Object.keys(desired).map(id => [id, entries[id]])) }, null, 2));
const patch = { fields: { [field]: isArray ? catalog.fields[field] : { mapValue: { fields } } } };
const query = new URLSearchParams();
if (isArray) query.append('updateMask.fieldPaths', field);
else for (const id of Object.keys(desired)) query.append('updateMask.fieldPaths', `${field}.${id}.requires`);
query.set('currentDocument.updateTime', catalog.updateTime);
const result = await fetch(`${url}?${query}`, { method: 'PATCH', headers, body: JSON.stringify(patch) });
if (!result.ok) throw new Error(`Gravação: ${result.status} ${await result.text()}`);
console.log(`Seis requisitos gravados. Backup: ${backup}`);
