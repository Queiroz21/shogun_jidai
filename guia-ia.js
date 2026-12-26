// Liga o Shogunito ao serviço de IA. Só o endereço público fica aqui: não existe chave no site.
// Com o endereço vazio, a IA fica desligada e o chat usa somente a busca da Wiki.
const endpoint = "";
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

// Devolve { text, sources } ou null. Com null, quem chamou segue com a busca comum.
export async function askAi(question, previous = "") {
  if (!aiEnabled || pausedUntil() > Date.now()) return null;
  try {
    const response = await fetch(endpoint, {
      method:"POST",
      headers:{ "Content-Type":"application/json" },
      credentials:"omit",
      referrerPolicy:"origin",
      body:JSON.stringify({ pergunta:question, anterior:previous }),
      signal:AbortSignal.timeout(waitLimit)
    });
    const data = await response.json();
    if (data.motivo === "cota" || data.motivo === "limite-pessoa") pause(nextReset());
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
