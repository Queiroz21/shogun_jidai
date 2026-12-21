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
const response = await fetch(`${base}/game_data/skills_v1`, { headers });
if (!response.ok) throw new Error(`Leitura do catálogo: ${response.status}`);
const catalog = await response.json();
const value = catalog.fields.Skills ?? catalog.fields.skills;
const entries = value.arrayValue?.values ?? Object.entries(value.mapValue?.fields ?? {}).map(([id, skill]) => ({ mapValue: { fields: { ...skill.mapValue.fields, id: { stringValue: id } } } }));
const valid = entries.map(item => item.mapValue?.fields).filter(Boolean).filter(skill => {
  const max = Number(skill.max?.integerValue ?? skill.max?.doubleValue ?? 0);
  const requires = skill.requires?.arrayValue?.values ?? [];
  return max > 0 && requires.length >= 1 && requires.length <= 5 && requires.every(item => {
    const req = item.mapValue?.fields;
    if (!req) return false;
    const type = req.type?.stringValue ?? 'skill';
    return type === 'skill' ? Boolean(req.id?.stringValue) && Number(req.lvl?.integerValue ?? req.level?.integerValue ?? 1) >= 1
      : type === 'playerLevel' ? Number(req.level?.integerValue ?? 0) >= 1
      : type === 'region' || type === 'clan' ? Boolean(req.value?.stringValue)
      : false;
  });
});
console.log(`Catálogo: ${entries.length}; regras válidas para publicar: ${valid.length}; sem requisitos ou inválidas: ${entries.length - valid.length}.`);
for (const id of ['moldar_chakra_1', 'katon', 'suiton', 'raiton', 'fuuton', 'doton']) {
  if (!valid.some(skill => skill.id?.stringValue === id)) throw new Error(`Raiz não liberável: ${id}`);
}
if (!apply) { console.log('Prévia: nada gravado.'); process.exit(0); }
let written = 0;
for (let i = 0; i < valid.length; i += 200) {
  const chunk = valid.slice(i, i + 200);
  const writes = chunk.map(skill => ({ update: { name: `projects/${project}/databases/(default)/documents/skill_purchase_rules/${skill.id.stringValue}`, fields: { max: skill.max, requires: skill.requires } } }));
  const result = await fetch(`${base}:batchWrite`, { method: 'POST', headers, body: JSON.stringify({ writes }) });
  if (!result.ok) throw new Error(`Publicação ${result.status}: ${await result.text()}`);
  const data = await result.json();
  for (const status of data.status ?? []) if (status.code) throw new Error(`Falha em uma regra: ${JSON.stringify(status)}`);
  written += chunk.length;
  console.log(`Publicadas ${written}/${valid.length}.`);
}
