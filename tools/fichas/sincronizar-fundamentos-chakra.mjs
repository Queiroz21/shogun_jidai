import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const apply = process.argv.includes('--aplicar');
const project = 'shogunjidai-11c32';
const base = `https://firestore.googleapis.com/v1/projects/${project}/databases/(default)/documents`;
const config = JSON.parse(fs.readFileSync(path.join(os.homedir(), '.config', 'configstore', 'firebase-tools.json'), 'utf8'));
const refreshToken = config.tokens?.refresh_token;
if (!refreshToken) throw new Error('Firebase CLI sem login.');

const auth = await fetch('https://oauth2.googleapis.com/token', {
  method: 'POST',
  headers: { 'content-type': 'application/x-www-form-urlencoded' },
  body: new URLSearchParams({
    grant_type: 'refresh_token',
    refresh_token: refreshToken,
    client_id: '563584335869-fgrhgmd47bqnekij5i8b5pr03ho849e6.apps.googleusercontent.com',
    client_secret: 'j9iVZfS8kkCEFUPaAeJV0sAi'
  })
});
const token = (await auth.json()).access_token;
if (!token) throw new Error('Firebase CLI sem acesso.');
const headers = { authorization: `Bearer ${token}`, 'content-type': 'application/json' };

async function api(url, options = {}, allowMissing = false) {
  const response = await fetch(url, { ...options, headers });
  if (allowMissing && response.status === 404) return null;
  const result = await response.json();
  if (!response.ok) throw new Error(`Firestore ${response.status}: ${JSON.stringify(result).slice(0, 500)}`);
  return result;
}

const str = value => ({ stringValue: value });
const int = value => ({ integerValue: String(value) });
const map = fields => ({ mapValue: { fields } });
const arr = values => ({ arrayValue: { values } });
const playerLevel = level => ({ type: str('playerLevel'), level: int(level) });
const skillLevel = (id, level) => ({ type: str('skill'), id: str(id), lvl: int(level) });
const requirements = (...entries) => arr(entries.map(map));
const canonical = value => {
  if (Array.isArray(value)) return value.map(canonical);
  if (!value || typeof value !== 'object') return value;
  return Object.fromEntries(Object.keys(value).sort().map(key => [key, canonical(value[key])]));
};
const same = (left, right) => JSON.stringify(canonical(left)) === JSON.stringify(canonical(right));

const approved = [
  {
    id: 'moldar_chakra_1',
    requires: requirements(playerLevel(1)),
    desc: `Descrição: Aumenta a Complexidade de Molde máxima. Cada Jutsu exige também seu Rank, nível e requisitos próprios.
lvl 1 → Complexidade 1; autoriza Rank E.
lvl 2 → Complexidade 2.
lvl 3 → Complexidade 3; autoriza Rank D a partir do nível 3.
lvl 4 → Complexidade 4.
lvl 5 → Complexidade 5.
Regras fixas:
• Não ensina Jutsu nem altera custo, dano, alcance ou duração.
• O aprendizado por filler segue a regra publicada na Wiki.`
  },
  {
    id: 'moldar_chakra_2', requires: requirements(skillLevel('moldar_chakra_1', 5)),
    desc: `Descrição: Amplia o Molde para estruturas intermediárias; Rank, nível e requisitos próprios continuam obrigatórios.
lvl 1 → Complexidade 6; autoriza Rank C a partir do nível 8.
lvl 2 → Complexidade 7.
lvl 3 → Complexidade 8.
lvl 4 → Complexidade 9.
lvl 5 → Complexidade 10.
Regras fixas:
• Não ensina Jutsu nem altera custo, dano, alcance ou duração.
• Exige Moldar Chakra Básico 5.`
  },
  {
    id: 'moldar_chakra_3', requires: requirements(skillLevel('moldar_chakra_2', 5)),
    desc: `Descrição: Amplia o Molde para estruturas avançadas; Rank, nível e requisitos próprios continuam obrigatórios.
lvl 1 → Complexidade 11; autoriza Rank B a partir do nível 15.
lvl 2 → Complexidade 12.
lvl 3 → Complexidade 13.
lvl 4 → Complexidade 14.
lvl 5 → Complexidade 15.
Regras fixas:
• Não ensina Jutsu nem altera custo, dano, alcance ou duração.
• Exige Moldar Chakra Intermediário 5.`
  },
  {
    id: 'moldar_chakra_4', requires: requirements(skillLevel('moldar_chakra_3', 5)),
    desc: `Descrição: Conclui a formação geral de Molde; especializações e requisitos da técnica continuam obrigatórios.
lvl 1 → Complexidade 16; autoriza Rank A a partir do nível 25.
lvl 2 → Complexidade 17.
lvl 3 → Complexidade 18.
lvl 4 → Complexidade 19.
lvl 5 → Complexidade 20; autoriza Rank S a partir do nível 35.
Regras fixas:
• Não concede elemento, Jutsu ou desconto global.
• Exige Moldar Chakra Avançado 5.`
  },
  {
    id: 'distribuicao_selo_mao', requires: requirements(playerLevel(1)),
    desc: `Descrição: Reduz a preparação por selos sem remover as demais condições da técnica.
lvl 1 → Reduza 1 selo, até o mínimo de 1.
lvl 2 → Reduza 2 selos, até o mínimo de 1.
lvl 3 → Reduza 3 selos, até o mínimo de 1.
lvl 4 → Reduza 4 selos; use palma ou contato quando a ficha permitir.
lvl 5 → Reduza 5 selos; use uma mão quando a ficha permitir e ainda restar um selo.
Regras fixas:
• Não elimina materiais, preparação, concentração ou outras condições.
• Uma técnica que exige selos conserva o mínimo de um selo.`
  },
  {
    id: 'chakra_pes', requires: requirements(playerLevel(1)),
    desc: `Descrição: Sustenta o corpo sobre superfícies compatíveis mediante controle de Chakra.
lvl 1 → Escale superfícies sólidas inclinadas ou verticais.
lvl 2 → Caminhe sobre água calma.
lvl 3 → Aplique aderência por mãos ou outra parte corporal compatível.
lvl 4 → Atravesse superfícies instáveis ou móveis; pode haver confronto de CTR.
lvl 5 → Corra em velocidade normal sobre superfícies compatíveis.
Regras fixas:
• Ativação de referência: 5 Chakra; manutenção em combate: 2 Chakra por turno.
• Não concede voo, ação adicional ou bônus de deslocamento.
• Superfícies destrutivas continuam causando suas consequências.`
  },
  {
    id: 'canalizacao_micro', requires: requirements(playerLevel(1)),
    desc: `Descrição: Aplica Chakra diretamente a distância em técnicas e mecanismos compatíveis.
lvl 1 → 2 casas retas (4 m) ou 1 diagonal (2 m).
lvl 2 → 4 casas retas (8 m) ou 2 diagonais (4 m).
lvl 3 → 6 casas retas (12 m) ou 3 diagonais (6 m).
lvl 4 → 8 casas retas (16 m) ou 4 diagonais (8 m).
lvl 5 → 10 casas retas (20 m) ou 5 diagonais (10 m).
Regras fixas:
• Cada casa diagonal consome 2 pontos do alcance; frações arredondam para baixo.
• O alcance efetivo é o menor entre Skill, técnica, equipamento e condições da cena.
• Funciona com fios de Chakra, marionetes, armadilhas, selos e transferências compatíveis.
• Não atravessa paredes nem aumenta dano, área, duração ou alvos.`
  },
  {
    id: 'fluxo_chakra', requires: requirements(skillLevel('canalizacao_micro', 3)),
    desc: `Descrição: Define por onde o usuário consegue direcionar e sustentar uma aplicação de Chakra.
lvl 1 → Direcione Chakra para ferramenta ou objeto compatível.
lvl 2 → Direcione Chakra pelo próprio corpo.
lvl 3 → Direcione Chakra por forma externa ou construção compatível.
lvl 4 → Direcione Chakra para outro ser vivo quando a técnica permitir.
lvl 5 → Mude o ponto de aplicação no mesmo alvo, objeto ou meio quando permitido.
Regras fixas:
• Não amplia duração, dano ou número de alvos.
• Não permite sustentar duas técnicas incompatíveis.`
  },
  {
    id: 'canalizacao_fluida', requires: requirements(skillLevel('fluxo_chakra', 2), skillLevel('canalizacao_micro', 3)),
    desc: `Descrição: Amplia as opções de orientação, movimento e duração durante uma manutenção externa.
lvl 1 → Redirecione a orientação de uma técnica sustentada.
lvl 2 → Reposicione a aplicação em uma casa válida sem trocar de alvo.
lvl 3 → Libere a primeira extensão de duração prevista pela técnica.
lvl 4 → Mova-se normalmente durante a manutenção quando a técnica permitir.
lvl 5 → Use extensões adicionais de duração ou reposicionamento previstas na ficha.
Regras fixas:
• Não concede ataque extra, dano adicional ou troca gratuita de alvo.
• Custos, concentração e ações da técnica continuam valendo.`
  },
  {
    id: 'jutsu_continuo', requires: requirements(skillLevel('canalizacao_fluida', 3)),
    desc: `Descrição: Permite sustentar uma técnica explicitamente marcada como contínua, pagando sua manutenção.
lvl 1 → Sustente Jutsu contínuo até Rank E.
lvl 2 → Sustente Jutsu contínuo até Rank D.
lvl 3 → Sustente Jutsu contínuo até Rank C.
lvl 4 → Sustente Jutsu contínuo até Rank B.
lvl 5 → Sustente Jutsu contínuo até Rank A; Rank S conserva regra própria.
Regras fixas:
• Custos, duração, concentração e ações da ficha continuam obrigatórios.
• Manter o efeito não repete dano nem concede outro ataque gratuitamente.`
  },
  {
    id: 'manipulacao_refinada', requires: requirements(skillLevel('canalizacao_fluida', 3), skillLevel('moldar_chakra_2', 1)),
    desc: `Descrição: Em cada estágio, domine permanentemente uma nova categoria de ajuste autorizada pelo Jutsu.
lvl 1 → Escolha 1 categoria: direção, origem, forma, distribuição ou trajetória.
lvl 2 → Domine 2 categorias diferentes no total.
lvl 3 → Domine 3 categorias diferentes no total.
lvl 4 → Domine 4 categorias diferentes no total.
lvl 5 → Domine as 5 categorias.
Regras fixas:
• Registre as escolhas na ficha; cada Jutsu precisa autorizar o ajuste usado.
• Não aumenta dano, área, alcance, duração ou número total de alvos.`
  }
];

const catalog = await api(`${base}/game_data/skills_v1`);
const catalogField = catalog.fields.Skills ? 'Skills' : 'skills';
const catalogValue = catalog.fields[catalogField];
const entries = catalogValue.arrayValue?.values;
if (!Array.isArray(entries)) throw new Error('Catálogo não está no formato de array esperado.');
const byId = new Map(entries.map(entry => [entry.mapValue.fields.id?.stringValue, entry.mapValue.fields]));

const rules = new Map();
for (const item of approved) {
  const skill = byId.get(item.id);
  if (!skill) throw new Error(`Skill inexistente no catálogo: ${item.id}`);
  if (Number(skill.max?.integerValue) !== 5) throw new Error(`Máximo inesperado em ${item.id}.`);
  const rule = await api(`${base}/skill_purchase_rules/${item.id}`, {}, true);
  if (!rule) throw new Error(`Regra de compra inexistente: ${item.id}`);
  if (Number(rule.fields.max?.integerValue ?? 5) !== 5) throw new Error(`Máximo inesperado na regra ${item.id}.`);
  rules.set(item.id, rule);
}

const before = {
  catalog: { name: catalog.name, updateTime: catalog.updateTime, field: catalogField, value: catalogValue },
  rules: Object.fromEntries([...rules].map(([id, rule]) => [id, rule]))
};
const writes = [];

for (const item of approved) {
  const skill = byId.get(item.id);
  skill.desc = str(item.desc);
  skill.requires = item.requires;
  skill.reviewStatus = str('approved');
  const rule = rules.get(item.id);
  writes.push({
    update: { name: rule.name, fields: { requires: item.requires, max: rule.fields.max ?? int(5) } },
    updateMask: { fieldPaths: ['requires', 'max'] },
    currentDocument: { updateTime: rule.updateTime }
  });
}

writes.unshift({
  update: { name: catalog.name, fields: { [catalogField]: catalogValue } },
  updateMask: { fieldPaths: [catalogField] },
  currentDocument: { updateTime: catalog.updateTime }
});

console.log(`Fundamentos conferidos: ${approved.length}. Escritas planejadas: ${writes.length}.`);
for (const item of approved) console.log(`- ${item.id}`);
if (!apply) {
  console.log('Prévia concluída; nada foi gravado. Use --aplicar após revisar.');
  process.exit(0);
}

const backupDir = path.resolve('backups', 'skill-publications');
fs.mkdirSync(backupDir, { recursive: true });
const stamp = new Date().toISOString().replace(/[:.]/g, '-');
const backupPath = path.join(backupDir, `fundamentos-chakra-${stamp}.json`);
fs.writeFileSync(backupPath, JSON.stringify(before, null, 2));
await api(`${base}:commit`, { method: 'POST', body: JSON.stringify({ writes }) });

const published = await api(`${base}/game_data/skills_v1`);
const publishedEntries = published.fields[catalogField].arrayValue.values;
const publishedById = new Map(publishedEntries.map(entry => [entry.mapValue.fields.id?.stringValue, entry.mapValue.fields]));
for (const item of approved) {
  const skill = publishedById.get(item.id);
  if (skill.desc?.stringValue !== item.desc) throw new Error(`Descrição publicada diverge: ${item.id}`);
  if (skill.reviewStatus?.stringValue !== 'approved') throw new Error(`Status publicado diverge: ${item.id}`);
  const rule = await api(`${base}/skill_purchase_rules/${item.id}`);
  if (!same(skill.requires, item.requires)) throw new Error(`Requisito do catálogo diverge: ${item.id}`);
  if (!same(rule.fields.requires, item.requires)) throw new Error(`Regra de compra diverge: ${item.id}`);
}
console.log(`Sincronização e releitura concluídas. Backup: ${backupPath}`);
