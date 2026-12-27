// O que a ADM define direto no banco (Rank, gasto e Ficha 360° dos jutsus) e o que ainda não está na cópia da Wiki.
// São as mesmas leituras públicas que as páginas da Wiki fazem. Sem resposta do banco, vale só a cópia.
const banco = "projects/shogunjidai-11c32/databases/(default)/documents";
const api = `https://firestore.googleapis.com/v1/${banco}`;
const ranks = ["E", "D", "C", "B", "A", "S"];
const jutsusPorPergunta = 3;
const validadeJutsu = 10 * 60 * 1000;
const validadeLista = 60 * 60 * 1000;
const guardados = new Map();
let criados = { ate:0, lista:[] };

const normal = texto => String(texto ?? "").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const linha = texto => String(texto ?? "").replace(/\s+/g, " ").trim();

function valor(campo) {
  if (!campo) return undefined;
  if ("arrayValue" in campo) return (campo.arrayValue.values ?? []).map(valor);
  if ("integerValue" in campo) return Number(campo.integerValue);
  return campo.stringValue ?? campo.booleanValue ?? campo.doubleValue;
}
const ler = documento => Object.fromEntries(Object.entries(documento.fields ?? {}).map(([nome, campo]) => [nome, valor(campo)]));

// Quem pede o histórico é da ADM? O próprio banco decide: só ela pode ler este documento, que não existe.
// Com a permissão, a resposta é 404. Sem ela, é 401 ou 403. A sessão serve só para esta consulta e não é guardada.
export async function sessaoDaAdm(sessao) {
  if (!/^[\w-]+\.[\w-]+\.[\w-]+$/.test(sessao)) return false;
  const resposta = await fetch(`${api}/shogunito_avisos/porta-da-adm`, { headers:{ Authorization:`Bearer ${sessao}` }, signal:AbortSignal.timeout(5000) });
  if (resposta.status === 200 || resposta.status === 404) return true;
  if (resposta.status === 401 || resposta.status === 403) return false;
  throw new Error(`Firestore ${resposta.status}`);
}

async function pedir(acao, corpo) {
  const resposta = await fetch(`${api}:${acao}`, { method:"POST", headers:{ "Content-Type":"application/json" }, body:JSON.stringify(corpo), signal:AbortSignal.timeout(2000) });
  if (!resposta.ok) throw new Error(`Firestore ${resposta.status}`);
  return resposta.json();
}

export function descrever({ rank, ficha, detalhe }) {
  if (!ranks.includes(rank) && !ficha) return "";
  const gasto = ficha && `Gasto: ${ficha.custo} CH no Rank ${ficha.custoRank}${ficha.manutencao ? ` e ${ficha.manutencao} CH por turno de manutenção` : ""}`;
  const partes = [ranks.includes(rank) && `Rank no Shogun Jidai: ${rank}${detalhe?.revisar ? " (a staff ainda pode ajustar os detalhes)" : ""}`, gasto, ficha?.naturezas?.length && `Natureza: ${ficha.naturezas.join(", ")}`, linha(ficha?.descricao),
    ...["activation", "combat", "resolution"].flatMap(bloco => detalhe?.[bloco] ?? []).map(linha)].filter(Boolean);
  return `Definido pela staff do Shogun Jidai: ${partes.join(". ").slice(0, 900)}`;
}

async function buscarJutsus(ids) {
  const agora = Date.now();
  const faltam = ids.filter(id => !(guardados.get(id)?.ate > agora));
  if (faltam.length) {
    const colecoes = { wiki_jutsu_ranks:"rank", wiki_jutsu_fichas:"ficha", wiki_jutsu_360:"detalhe" };
    const lidos = await pedir("batchGet", { documents:faltam.flatMap(id => Object.keys(colecoes).map(colecao => `${banco}/${colecao}/${id}`)) });
    const novos = new Map(faltam.map(id => [id, {}]));
    for (const { found } of lidos) {
      if (!found) continue;
      const [colecao, id] = found.name.split("/").slice(-2);
      const dados = ler(found);
      novos.get(id)[colecoes[colecao]] = colecao === "wiki_jutsu_ranks" ? dados.rank : dados;
    }
    if (guardados.size > 500) guardados.clear();
    for (const [id, dados] of novos) guardados.set(id, { ate:agora + validadeJutsu, texto:descrever(dados) });
  }
  return new Map(ids.map(id => [id, guardados.get(id)?.texto]));
}

async function listarCriados() {
  if (criados.ate > Date.now()) return criados.lista;
  const lidos = await pedir("runQuery", { structuredQuery:{ from:[{ collectionId:"wiki_jutsu_fichas" }], limit:300,
    where:{ fieldFilter:{ field:{ fieldPath:"novo" }, op:"EQUAL", value:{ booleanValue:true } } } } });
  const lista = lidos.filter(item => item.document).map(item => ({ id:item.document.name.split("/").at(-1), nome:ler(item.document).nome }));
  criados = { ate:Date.now() + validadeLista, lista };
  return lista;
}

const idDoJutsu = trecho => trecho.texto.startsWith("Jutsu") ? trecho.url.match(/^index\.html#([\w%-]+)$/)?.[1] : undefined;

export async function atualizar(trechos, pergunta) {
  try {
    const dita = ` ${normal(pergunta).replace(/[^a-z0-9]+/g, " ")} `;
    const novos = (await listarCriados()).filter(jutsu => jutsu.nome && dita.includes(` ${normal(jutsu.nome).replace(/[^a-z0-9]+/g, " ").trim()} `)).slice(0, 1)
      .map(jutsu => ({ titulo:jutsu.nome, url:`index.html#${encodeURIComponent(jutsu.id)}`, texto:"Jutsu criado por jogador e aprovado pela staff." }));
    const todos = [...novos, ...trechos].slice(0, 7);
    const ids = [...new Set(todos.map(idDoJutsu).filter(Boolean))].slice(0, jutsusPorPergunta).map(decodeURIComponent);
    if (!ids.length) return todos;
    const textos = await buscarJutsus(ids);
    return todos.map(trecho => {
      const id = idDoJutsu(trecho);
      const atual = id && textos.get(decodeURIComponent(id));
      return atual ? { ...trecho, texto:`${atual}\n${trecho.texto.replace("Referência do acervo, sem custo ou dano definidos no RPG.", "").replace(/Rank na fonte: [^.\n]*\.?\s*/, "")}` } : trecho;
    });
  } catch (erro) {
    console.warn("Dados atuais do banco indisponíveis:", String(erro?.message ?? erro).slice(0, 120));
    return trechos;
  }
}
