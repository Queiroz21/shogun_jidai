import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const project = 'shogunjidai-11c32';
const base = `https://firestore.googleapis.com/v1/projects/${project}/databases/(default)/documents`;
const config = JSON.parse(fs.readFileSync(path.join(os.homedir(), '.config', 'configstore', 'firebase-tools.json'), 'utf8'));
const refresh = config.tokens?.refresh_token;
if (!refresh) throw new Error('Firebase CLI sem login.');
const auth = await fetch('https://oauth2.googleapis.com/token', {method:'POST',headers:{'content-type':'application/x-www-form-urlencoded'},body:new URLSearchParams({grant_type:'refresh_token',refresh_token:refresh,client_id:'563584335869-fgrhgmd47bqnekij5i8b5pr03ho849e6.apps.googleusercontent.com',client_secret:'j9iVZfS8kkCEFUPaAeJV0sAi'})});
const token = (await auth.json()).access_token;
if (!token) throw new Error('Firebase CLI sem acesso.');
const decode = value => !value ? undefined : 'stringValue' in value ? value.stringValue : 'integerValue' in value ? Number(value.integerValue) : 'doubleValue' in value ? value.doubleValue : 'booleanValue' in value ? value.booleanValue : 'arrayValue' in value ? (value.arrayValue.values??[]).map(decode) : 'mapValue' in value ? Object.fromEntries(Object.entries(value.mapValue.fields??{}).map(([key,child])=>[key,decode(child)])) : undefined;
let page = '', total = 0, elemental = 0, domain = 0;
const details = [];
do {
  const response = await fetch(`${base}/fichas?pageSize=300${page ? `&pageToken=${encodeURIComponent(page)}` : ''}`, {headers:{authorization:`Bearer ${token}`}});
  if (!response.ok) throw new Error(`Firestore ${response.status}`);
  const result = await response.json();
  for (const doc of result.documents??[]) {
    total++;
    const ficha = Object.fromEntries(Object.entries(doc.fields??{}).map(([key,value])=>[key,decode(value)]));
    const owned = ficha.skills??{};
    if (['katon','fuuton','raiton','doton','suiton'].some(id=>(Number(owned[id])||0)>0)) elemental++;
    const domains = Object.entries(owned).filter(([id,level])=>id.startsWith('dominio_') && Number(level)>0);
    if (['conducao_nervosa','descarga_aprimorada','penetracao_relampago','propagacao_eletrica'].some(id=>Number(owned[id])>0)) details.push({id:doc.name.split('/').pop(),name:ficha.nick??ficha.nome??'',raiton:Object.fromEntries(Object.entries(owned).filter(([id])=>['pulso_eletrico','conducao_nervosa','descarga_aprimorada','penetracao_relampago','propagacao_eletrica','dominio_raiton'].includes(id)))});
    if (['corte_aprimorado','propagacao_aerea','duro_como_pedra'].some(id=>Number(owned[id])>0)) details.push({id:doc.name.split('/').pop(),name:ficha.nick??ficha.nome??'',other:Object.fromEntries(Object.entries(owned).filter(([id])=>['lamina_vento','pressao_ventos','corte_aprimorado','propagacao_aerea','conexao_solo','duro_como_pedra'].includes(id)))});
    if (!domains.length) continue;
    domain++;
    details.push({id:doc.name.split('/').pop(),name:ficha.nick??ficha.nome??'',domains:Object.fromEntries(domains),prerequisites:Object.fromEntries(Object.entries(owned).filter(([id])=>['pulso_eletrico','conducao_nervosa','descarga_aprimorada','lamina_vento','pressao_ventos','sensibilidade_aerea','conexao_solo'].includes(id)))});
  }
  page = result.nextPageToken??'';
} while (page);
console.log(JSON.stringify({total,elemental,domain,details},null,2));
