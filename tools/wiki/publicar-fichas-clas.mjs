// Grava no banco o Rank, o gasto e a Ficha 360° dos jutsus de fichas-clas.mjs, em nome da ADM que aprovou.
// Uso: node tools/wiki/publicar-fichas-clas.mjs             prévia, só lê
//      node tools/wiki/publicar-fichas-clas.mjs --aplicar   guarda uma cópia do que havia, grava e relê
//      node tools/wiki/publicar-fichas-clas.mjs --desfazer <cópia.json>
// Com FIRESTORE_EMULATOR_HOST definido, usa o emulador.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { JUTSUS, descricao, ficha360 } from './fichas-clas.mjs';

const MOTIVO = 'Aprovado e revisado de acordo com anime e lógica que criamos no rpg';
const ADM = 'Queiroz ADM';
// Golpe instantâneo publicado em 23/12 com manutenção por engano.
const SEM_MANUTENCAO = 'acervo-palma-inferior';
const emulador = process.env.FIRESTORE_EMULATOR_HOST;
const raiz = `projects/${emulador ? 'demo-shogun' : 'shogunjidai-11c32'}/databases/(default)/documents`;
const base = `${emulador ? `http://${emulador}` : 'https://firestore.googleapis.com'}/v1/${raiz}`;

const encode = v => v === null ? { nullValue:null } : typeof v === 'boolean' ? { booleanValue:v } : typeof v === 'string' ? { stringValue:v }
  : typeof v === 'number' ? (Number.isInteger(v) ? { integerValue:String(v) } : { doubleValue:v })
  : Array.isArray(v) ? { arrayValue:{ values:v.map(encode) } } : { mapValue:{ fields:campos(v) } };
const campos = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, encode(v)]));
const decode = v => 'integerValue' in v ? Number(v.integerValue) : 'arrayValue' in v ? (v.arrayValue.values ?? []).map(decode)
  : 'mapValue' in v ? Object.fromEntries(Object.entries(v.mapValue.fields ?? {}).map(([k, x]) => [k, decode(x)])) : 'nullValue' in v ? null : Object.values(v)[0];
const novoId = () => Array.from({ length:20 }, () => 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'[crypto.randomInt(62)]).join('');


async function acesso() {
  if (emulador) return 'owner';
  const config = JSON.parse(fs.readFileSync(path.join(os.homedir(), '.config', 'configstore', 'firebase-tools.json'), 'utf8'));
  // Credencial pública do Firebase CLI, a mesma dos outros scripts em tools/fichas.
  const fonte = fs.readFileSync(new URL('../fichas/publicar-yang-a.mjs', import.meta.url), 'utf8');
  const cliente = nome => fonte.match(new RegExp(`${nome}: '([^']+)'`))[1];
  const auth = await fetch('https://oauth2.googleapis.com/token', { method:'POST', headers:{ 'content-type':'application/x-www-form-urlencoded' },
    body:new URLSearchParams({ grant_type:'refresh_token', refresh_token:config.tokens.refresh_token, client_id:cliente('client_id'), client_secret:cliente('client_secret') }) });
  const token = (await auth.json()).access_token;
  if (!token) throw new Error('Firebase CLI sem acesso.');
  return token;
}

const token = await acesso();
async function post(operacao, body) {
  const r = await fetch(`${base}:${operacao}`, { method:'POST', headers:{ authorization:`Bearer ${token}`, 'content-type':'application/json' }, body:JSON.stringify(body) });
  if (!r.ok) throw new Error(`${r.status} ${(await r.text()).slice(0, 800)}`);
  return r.json();
}
const caminhoDe = nome => nome.slice(raiz.length + 1);
const ler = async caminhos => new Map((await post('batchGet', { documents:caminhos.map(c => `${raiz}/${c}`) }))
  .map(r => r.found ? [caminhoDe(r.found.name), r.found] : [caminhoDe(r.missing), null]));

// Volta cada documento ao que era. Só mexe no que ninguém mudou depois da gravação.
async function desfazer(arquivo) {
  const { antes, gravados } = JSON.parse(fs.readFileSync(arquivo, 'utf8'));
  assert.ok(gravados.every(g => g.nome.startsWith(`${raiz}/`)), 'a cópia é de outro banco');
  const agora = await ler(gravados.map(g => caminhoDe(g.nome)));
  const mudados = gravados.filter(g => agora.get(caminhoDe(g.nome))?.updateTime !== g.updateTime).map(g => caminhoDe(g.nome));
  if (mudados.length) throw new Error(`Mudaram depois da gravação, confira à mão: ${mudados.join(', ')}`);
  await post('commit', { writes:gravados.map(({ nome, updateTime }) => {
    const fields = antes[caminhoDe(nome)]?.fields;
    return { ...(fields ? { update:{ name:nome, fields } } : { delete:nome }), currentDocument:{ updateTime } };
  }) });
  console.log(`${gravados.length} documentos de volta ao que eram.`);
}

async function publicar(aplicar) {
  const adms = (await post('runQuery', { structuredQuery:{ from:[{ collectionId:'fichas' }],
    where:{ fieldFilter:{ field:{ fieldPath:'admin' }, op:'EQUAL', value:{ booleanValue:true } } } } }))
    .filter(r => r.document?.fields.nick?.stringValue === ADM);
  assert.equal(adms.length, 1, `conta ${ADM}`);
  const uid = adms[0].document.name.split('/').pop();
  console.log(`Aprovação em nome de: ${ADM}`);

  const colecoes = ['wiki_jutsu_ranks', 'wiki_jutsu_fichas', 'wiki_jutsu_360'];
  const palma = ['wiki_jutsu_fichas', 'wiki_jutsu_360'].map(c => `${c}/${SEM_MANUTENCAO}`);
  const antes = await ler([...palma, ...JUTSUS.flatMap(j => colecoes.map(c => `${c}/${j.id}`))]);
  const escrever = (caminho, dados, hora) => ({ update:{ name:`${raiz}/${caminho}`, fields:campos(dados) },
    ...(hora ? { updateTransforms:[{ fieldPath:hora, setToServerValue:'REQUEST_TIME' }] } : {}),
    currentDocument:antes.get(caminho) ? { updateTime:antes.get(caminho).updateTime } : { exists:false } });

  const writes = [];
  for (const j of JUTSUS) {
    const rankAntes = antes.get(`wiki_jutsu_ranks/${j.id}`)?.fields.rank?.stringValue ?? '';
    assert.ok(j.jaTemRank ? rankAntes === j.rank : !rankAntes, `${j.nome}: Rank atual "${rankAntes}" não é o esperado`);
    if (!j.jaTemRank) {
      const historyId = novoId();
      writes.push(escrever(`wiki_jutsu_ranks/${j.id}`, { rank:j.rank, historyId }),
        escrever(`wiki_jutsu_ranks/${j.id}/history/${historyId}`, { before:'', after:j.rank, reason:MOTIVO, adminUid:uid, adminName:ADM }, 'changedAt'));
    }
    writes.push(
      escrever(`wiki_jutsu_fichas/${j.id}`, { nome:j.nome, custo:j.custo, custoRank:j.rank, manutencao:j.manutencao ?? 0, naturezas:j.naturezas ?? [],
        tipos:j.tipos ?? [], novo:Boolean(j.novo), descricao:descricao(j), atualizadoPor:uid }, 'atualizadoEm'),
      escrever(`wiki_jutsu_360/${j.id}`, ficha360(j)));
    const trocadas = colecoes.slice(1).filter(c => antes.get(`${c}/${j.id}`));
    console.log(`${j.cla} · ${j.nome} · ${rankAntes || 'sem Rank'} → ${j.rank} · ${j.custo} CH${j.manutencao ? ` + ${j.manutencao} por turno` : ''} · ${j.combate[0]}${trocadas.length ? ` [troca ${trocadas.join(' e ')}]` : ''}`);
  }
  const [fichaPalma, dadosPalma] = palma.map(c => antes.get(c));
  assert.ok(fichaPalma && dadosPalma, 'Palma Inferior sem ficha');
  const mascara = (doc, campo, valor) => writes.push({ update:{ name:doc.name, fields:{ [campo]:encode(valor) } }, updateMask:{ fieldPaths:[campo] }, currentDocument:{ updateTime:doc.updateTime } });
  mascara(fichaPalma, 'manutencao', 0);
  mascara(dadosPalma, 'activation', decode(dadosPalma.fields.activation).filter(linha => !linha.startsWith('Manutenção ·')));
  console.log('Hyuuga · Palma Inferior · manutenção por turno retirada');

  console.log(`${JUTSUS.length + 1} jutsus, ${writes.length} documentos a gravar.`);
  assert.ok(writes.length <= 500, 'mais de 500 gravações em uma transação');
  if (!aplicar) { console.log('Prévia. Nada gravado.'); return; }

  const pasta = path.join(os.homedir(), 'shogun-backups');
  fs.mkdirSync(pasta, { recursive:true });
  const copia = path.join(pasta, `fichas-clas-${new Date().toISOString().replace(/[:.]/g, '-')}.json`);
  const guardar = gravados => fs.writeFileSync(copia, JSON.stringify({ antes:Object.fromEntries(antes), gravados }, null, 2));
  guardar(writes.map(w => ({ nome:w.update.name })));
  console.log(`Cópia do que havia antes: ${copia}`);
  const { writeResults, commitTime } = await post('commit', { writes });
  guardar(writes.map((w, i) => ({ nome:w.update.name, updateTime:writeResults[i].updateTime ?? commitTime })));

  const depois = await ler(writes.map(w => caminhoDe(w.update.name)));
  for (const w of writes) {
    const doc = depois.get(caminhoDe(w.update.name));
    for (const [nome, valor] of Object.entries(w.update.fields)) assert.deepEqual(decode(doc.fields[nome]), decode(valor), `${w.update.name} ${nome}`);
  }
  console.log(`${writes.length} documentos gravados e relidos.`);
}

const [opcao, arquivo] = process.argv.slice(2);
if (opcao === '--desfazer') await desfazer(arquivo);
else await publicar(opcao === '--aplicar');
