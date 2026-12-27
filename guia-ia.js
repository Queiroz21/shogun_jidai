// Liga o Shogunito ao serviço de IA. Só o endereço público fica aqui: não existe chave no site.
// Com o endereço vazio, a IA fica desligada e o chat usa somente a busca da Wiki.
export const endpoint = "https://shogunito.shogunjidai.workers.dev";
const waitLimit = 15000;
const pausedKey = "shogunito-ia-pausa";

export const aiEnabled = Boolean(endpoint);

function pausedUntil() {
  try { return Number(localStorage.getItem(pausedKey)) || 0; } catch { return 0; }
}

function pause(until) {
  try { localStorage.setItem(pausedKey, String(until)); } catch { /* Sem armazenamento, a próxima pergunta tenta de novo. */ }
}

// A cota da Cloudflare renova à meia-noite UTC (21h de Brasília).
function nextReset() {
  const now = new Date();
  return Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1);
}

// Clã, nível e atributos ajudam nas contas. O nome do personagem e a conta ficam de fora.
const personal = /\b(?:eu|meu|minha|meus|minhas|sou|tenho|posso|consigo|estou|preciso|comigo)\b/i;
function sheetSummary(ficha) {
  if (!ficha) return undefined;
  const atributos = Object.fromEntries(Object.entries(ficha.atributosBase ?? {}).map(([key, value]) => [key, Number(value)]).filter(([, value]) => Number.isInteger(value)));
  return { cla:ficha.cla, nivel:Number(ficha.nivel) || 1, atributos };
}

// Devolve { text, sources }, { missing:true } quando a Wiki não traz a resposta, ou null quando a IA não respondeu.
// Com null, quem chamou segue com a busca comum.
export async function askAi(question, conversation = [], readFicha = async () => null) {
  if (!aiEnabled || pausedUntil() > Date.now()) return null;
  try {
    const ficha = personal.test(question) ? sheetSummary(await readFicha()) : undefined;
    const response = await fetch(endpoint, {
      method:"POST",
      headers:{ "Content-Type":"application/json" },
      credentials:"omit",
      referrerPolicy:"origin",
      body:JSON.stringify({ pergunta:question, conversa:conversation, ficha }),
      signal:AbortSignal.timeout(waitLimit)
    });
    const data = await response.json();
    if (data.motivo === "cota" || data.motivo === "limite-pessoa") pause(nextReset());
    if (data.tipo === "sem-resposta") return { missing:true };
    if (!["resposta", "fora"].includes(data.tipo) || typeof data.texto !== "string") return null;
    // Só aceita links para páginas da própria Wiki.
    const sources = (Array.isArray(data.fontes) ? data.fontes : []).filter(source =>
      Array.isArray(source) && typeof source[0] === "string" && /^[a-z0-9_-]+\.html(?:[?#][^\s]*)?$/i.test(source[1]));
    return { text:data.texto, sources };
  } catch (error) {
    console.warn("IA do Shogunito indisponível, usando a busca da Wiki.", error);
    return null;
  }
}

// Anota a pergunta que a busca comum respondeu, sem nome nem conta, para a staff ver o que o Shogunito não sabe.
// As respostas da IA já são anotadas pelo próprio serviço.
export function noteAnswer(question, answer, found) {
  if (!aiEnabled) return;
  fetch(`${endpoint}/registro`, {
    method:"POST",
    headers:{ "Content-Type":"application/json" },
    credentials:"omit",
    referrerPolicy:"origin",
    keepalive:true,
    body:JSON.stringify({ pergunta:question.slice(0, 400), resposta:answer.slice(0, 1200), tipo:found ? "busca" : "nao-achou" })
  }).catch(() => { /* O histórico é só apoio da staff: sem ele, o chat segue igual. */ });
}
