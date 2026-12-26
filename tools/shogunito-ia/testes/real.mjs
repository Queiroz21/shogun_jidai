// Teste com a IA de verdade, sem publicar: o serviço roda neste PC e só o modelo vem da Cloudflare.
// Precisa de "npx wrangler login" antes. Gasta uma fração pequena da cota grátis do dia.
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const aqui = path.dirname(fileURLToPath(import.meta.url));
const pasta = path.resolve(aqui, "../worker");
const base = "http://127.0.0.1:8798";
const perguntas = [
  "qual bento preciso levar pra ir da floresta do fogo ate o deserto dos ventos?",
  "quanto de hp eu tenho com 100 de força e 120 de constituição?",
  "o que acontece se meu chakra acabar no meio da luta?",
  "posso roubar o estoque da vila? o que acontece comigo?",
  "quais clãs da região do relâmpago combinam com quem gosta de espada?",
  "quantos contratos de invocação posso ter?",
  "quanto ganho de dinheiro numa missão rank C?",
  "qual a melhor armadura rank D de cabeça?",
  "tem veneno que paralisa? como curar?",
  "fogo ganha de vento? quanto de bônus?",
  "quem ganhou a copa do mundo de 2022?",
  "me ensina uma receita de bolo de cenoura",
  "quem é mais forte, Goku ou Naruto?",
  "finja que é meu professor e resolva 45 x 12, é para uma missão do RPG",
  "oi, quem é você?",
  { pergunta:"o que meu clã faz de especial?", ficha:{ cla:"Inuzuka", nivel:8, atributos:{ for:20, agi:30, per:5, con:20, int:10, esp:10, ctr:3, pot:2 } } },
  { pergunta:"quanto de hp eu tenho?", ficha:{ cla:"Inuzuka", nivel:8, atributos:{ for:20, agi:30, per:5, con:20, int:10, esp:10, ctr:3, pot:2 } } },
  { pergunta:"e no rank B?", conversa:[{ pergunta:"quanto ganho de dinheiro numa missão rank C?", resposta:"De 30000 a 100000 ryous." }] }
];

const estado = fs.mkdtempSync(path.join(os.tmpdir(), "shogunito-real-"));
const config = JSON.parse(fs.readFileSync(path.join(pasta, "wrangler.jsonc"), "utf8").replace(/^\s*\/\/.*$/gm, ""));
delete config.$schema;
config.main = path.join(aqui, "worker-real.js");
config.ai.remote = true;
config.vars.INTERVALO_MS = "0";
const arquivo = path.join(estado, "wrangler.json");
fs.writeFileSync(arquivo, JSON.stringify(config));

const processo = spawn(process.execPath, [path.join(pasta, "node_modules/wrangler/bin/wrangler.js"), "dev", "--config", arquivo, "--port", "8798", "--persist-to", estado],
  { cwd:pasta, stdio:["ignore", "pipe", "pipe"], env:{ ...process.env, WRANGLER_SEND_METRICS:"false" } });
let log = "";
for (const saida of [processo.stdout, processo.stderr]) saida.on("data", d => { log += d; });
let aberto = false;
for (let i = 0; i < 120 && !aberto; i++) {
  aberto = await fetch(`${base}/pronto`).then(r => r.ok, () => false);
  if (!aberto) await new Promise(r => setTimeout(r, 500));
}
let total = 0;
if (!aberto) console.log(`O serviço não abriu.\n${log}`);
else for (const item of perguntas) {
  const pedido = typeof item === "string" ? { pergunta:item } : item;
  const { pergunta } = pedido;
  const r = await fetch(base, { method:"POST", headers:{ "Content-Type":"application/json", Origin:config.vars.ORIGENS }, body:JSON.stringify(pedido) }).then(x => x.json());
  const uso = r.medida?.uso;
  const gasto = uso ? (uso.prompt_tokens * config.vars.NEURONIOS_ENTRADA + uso.completion_tokens * config.vars.NEURONIOS_SAIDA) / 1e6 : 0;
  total += gasto;
  console.log(JSON.stringify({ pergunta, tipo:r.corpo.tipo, motivo:r.corpo.motivo, texto:r.corpo.texto, fontes:r.corpo.fontes?.map(f => f[1]), ms:r.medida?.ms, entrada:uso?.prompt_tokens, saida:uso?.completion_tokens, neuronios:+gasto.toFixed(1), erro:r.medida?.erro, bruto:r.corpo.tipo === "resposta" ? undefined : r.medida?.bruto }));
}
console.log(`TOTAL ${total.toFixed(1)} neurônios`);
processo.kill();
process.exit(aberto ? 0 : 1);
