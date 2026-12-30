// Avaliação do jutsu aprendido em uma cena (aba Solicitações XP). Uma avaliação por solicitação, separada do XP:
// o ADM confirma a técnica, o Rank, o gasto e quais participantes aprenderam. Tudo é gravado em uma transação.
import { auth, db } from "./oauth.js";
import { collection, doc, getDoc, getDocs, query, runTransaction, serverTimestamp, setDoc, where } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { NATUREZAS, RANKS_JUTSU, REGUA, TIPOS, gastoDoJutsu, textoGasto } from "./jutsu-custo.js?v=revisao1";
import { montarFicha360 } from "./jutsu-360.js?v=2";
import { carregarJutsus, escapar, idDoNovo, montarBusca } from "./jutsu-catalogo.js?v=revisao1";
import { FONTES, faltaParaORank, fillersDoJutsu, explicarTreino, linkValido } from "./jutsu-aprendizado.js?v=molde3";

// Pedido só de jutsu (retroativo): não tem XP a avaliar e usa estados próprios, que não contam como cena aprovada no mapa.
export const soJutsu = request => request.tipo === "jutsu";
export const jutsuPendente = request => request.jutsu?.status === "pending" && request.status !== "cancelled";

export function resumoJutsu(request) {
  const j = request.jutsu;
  if (!j) return `<div class="jutsu-resumo"><span style="color:#9fb4ce;font-size:.9rem">Nenhum jutsu indicado nesta cena.</span>
    <button type="button" class="jutsu-abrir" data-jutsu-request="${escapar(request.id)}">+ Registrar jutsu</button></div>`;
  const nicks = new Map((request.participants || []).map(p => [p.id, p.nick || p.id]));
  const nomes = ids => (ids || []).map(id => nicks.get(id) || id).join(", ") || "ninguém";
  const linha = j.status === "approved"
    ? `<small style="display:block;color:#6fda8a">Aprovado: Rank ${escapar(j.rank)}, ${Number(j.custo)} CH. Aprenderam: ${escapar(nomes(j.aprendizes))}</small>`
    : j.status === "refused"
      ? `<small style="display:block;color:#ffb3a7">Não aprovado: ${escapar(j.motivo)}</small>`
      : `<small style="display:block;color:#ffca7a">Pendente. Indicados: ${escapar(nomes(j.aprendizes))}</small>`;
  return `<div class="jutsu-resumo"><span><strong>📜 ${escapar(j.nome)}</strong>${j.articleId ? "" : " <small>(novo na Wiki)</small>"}${linha}</span>
    <button type="button" class="jutsu-abrir" data-jutsu-request="${escapar(request.id)}">${j.status === "pending" ? "Avaliar jutsu" : "Corrigir"}</button></div>`;
}

const marcados = (raiz, seletor) => [...raiz.querySelectorAll(`${seletor}:checked`)].map(input => input.value);

// Tipos que alguma passiva de clã consulta, deduzidos do que a Wiki já informa. O ADM pode corrigir em "Ajustar".
const PISTAS_DE_TIPO = [["Invocação", /\binvocac/], ["Selamento ou restrição", /\bsel(o|os|amento)\b/], ["Mental", /\bmente\b/],
  ["Ocultação", /\bocultac/], ["Ossos", /\boss(o|os|ea)\b/]];
function tiposDoArtigo(artigo) {
  const nome = artigo.nome.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  return PISTAS_DE_TIPO.filter(([tipo, pista]) => pista.test(nome)
    || (tipo === "Selamento ou restrição" && artigo.estilos.includes("Fūinjutsu"))).map(([tipo]) => tipo);
}

export async function abrirAvaliacao(container, request, aoSalvar) {
  container.textContent = "Carregando a avaliação…";
  const atual = request.jutsu;
  let jutsus, fichas;
  try {
    [jutsus, fichas] = await Promise.all([
      carregarJutsus(),
      Promise.all((request.participants || []).map(async p => {
        const snap = await getDoc(doc(db, "fichas", p.id));
        return { id:p.id, nick:p.nick || p.id, dados:snap.exists() ? snap.data() : null };
      }))
    ]);
  } catch (error) {
    console.error("Falha ao abrir a avaliação do jutsu", error);
    container.textContent = "Não foi possível carregar a Wiki ou as fichas. Tente novamente.";
    return;
  }
  const chips = (nome, lista) => lista.map(item =>
    `<label><input type="checkbox" data-${nome} value="${escapar(item)}">${escapar(item)}</label>`).join("");
  container.innerHTML = `<div class="jutsu-corpo">
    <div><span class="jutsu-titulo">Jutsu</span><div data-busca></div></div>
    <div data-descricao-campo><label>O que o jutsu faz (aparece na Wiki)
      <textarea data-descricao maxlength="1500"></textarea></label></div>
    <div data-rank-visivel><label data-rank-campo>Rank<select data-rank><option value="">Escolha</option>${RANKS_JUTSU.map(r => `<option>${r}</option>`).join("")}</select></label></div>
    <div class="jutsu-da-wiki" data-da-wiki hidden></div>
    <div data-treino></div>
    <div><span class="jutsu-titulo">Quem aprendeu?</span><div class="jutsu-quem" data-quem></div>
      <p class="jutsu-ajuda">Só quem ficar marcado recebe o jutsu na ficha. Os avisos em amarelo não bloqueiam: a decisão é da ADM. Afinidade, linhagem e pergaminho são conferidos na cena e na bolsa.</p></div>
    <details data-ajustar><summary data-ajustar-titulo></summary>
      <div class="jutsu-corpo"><div data-rank-guardado></div>
      <div class="jutsu-linha">
        <label>Gasto em Chakra<input type="number" data-custo min="0" max="500" step="1"></label>
        <label>Manutenção por turno<input type="number" data-manutencao min="0" max="500" step="1" value="0"></label>
      </div>
      <p class="jutsu-ajuda" data-regua></p>
      <div><p class="jutsu-ajuda">Natureza (serve para o desconto de clã)</p><div class="jutsu-chips">${chips("natureza", NATUREZAS)}</div></div>
      <div><p class="jutsu-ajuda">Tipo (serve para o desconto de clã)</p><div class="jutsu-chips">${chips("tipo", TIPOS)}</div></div></div></details>
    <label>Observação da ADM
      <textarea data-motivo maxlength="600"></textarea></label>
    <p class="jutsu-ajuda">Só precisa mexer aqui para recusar (diga o motivo ao jogador) ou se mudar o Rank (vai para o histórico público).</p>
    <p class="jutsu-ajuda jutsu-aviso" data-status role="status"></p>
    <div class="jutsu-acoes"><button type="button" data-aprovar>Aprovar jutsu</button>
      <button type="button" class="jutsu-recusar" data-recusar>Não aprovar</button></div></div>`;
  const el = seletor => container.querySelector(seletor);
  const rank = el("[data-rank]"), custo = el("[data-custo]"), manutencao = el("[data-manutencao]");
  const status = el("[data-status]"), motivo = el("[data-motivo]"), quem = el("[data-quem]");
  motivo.value = atual?.motivo || `Avaliado na cena de ${request.requesterNick || "jogador"}.`;
  el("[data-descricao]").value = atual?.descricao || "";

  const treinos = [...new Set([request.sceneUrl, ...(Array.isArray(atual?.treinos) ? atual.treinos : [])].filter(link => link && linkValido(link)))];
  const fonte = FONTES[atual?.fonte] ? atual.fonte : "";
  el("[data-treino]").innerHTML = !fonte ? `<p class="jutsu-ajuda jutsu-aviso">Pedido sem a informação de como o jutsu foi aprendido.</p>`
    : `<span class="jutsu-titulo">Treino</span><p class="jutsu-ajuda">${escapar(FONTES[fonte])}${atual.origem ? `: <strong>${escapar(atual.origem)}</strong>` : ""}</p>
      ${fonte === "mestre" ? '<p class="jutsu-ajuda">Confira a participação do mestre e o jutsu na ficha. Para NPC criado pelo jogador, confirme a aprovação da staff anterior ao treino.</p>' : ""}
      <p class="jutsu-ajuda">Fillers informados: ${treinos.map((link, i) => `<a href="${escapar(link)}" target="_blank" rel="noopener noreferrer" style="color:#ffb347">${i + 1}º ↗</a>`).join(" · ")}</p>`;

  // Sem indicação do jogador, ninguém vem marcado: o ADM escolhe.
  const indicados = new Set(atual?.aprendizes || []);
  const jutsuAtual = () => ({ rank:rank.value, custo:custo.valueAsNumber, manutencao:manutencao.valueAsNumber || 0,
    naturezas:marcados(container, "[data-natureza]"), tipos:marcados(container, "[data-tipo]") });
  const gastoDe = ficha => {
    if (!rank.value || !ficha) return "";
    const gasto = gastoDoJutsu(ficha, jutsuAtual());
    return `Vai gastar ${textoGasto(gasto)}${gasto.pct || gasto.notas.length ? "" : ", sem desconto"}`;
  };
  const desenharQuem = () => {
    const escolhidos = quem.childElementCount ? new Set(marcados(quem, "input")) : indicados;
    const idJutsu = busca.valor()?.articleId;
    quem.innerHTML = fichas.map(f => {
      const inapta = !f.dados?.atributosBase || f.dados.progressionStatus === "legacy_frozen";
      const nivel = Number(f.dados?.nivel) || 1;
      const conhecido = idJutsu && f.dados?.jutsus?.[idJutsu] && f.dados.jutsus[idJutsu].requestId !== request.id;
      const falta = rank.value && f.dados ? faltaParaORank(f.dados, rank.value) : [];
      const total = fillersDoJutsu(f.dados, rank.value, fonte);
      const aviso = inapta ? "Ficha legada ou indisponível" : conhecido ? "Já tem este jutsu na ficha"
        : [falta.length ? `Rank ${rank.value} pede ${falta.join(" e ")}` : "",
          total && treinos.length < total ? `Precisa de ${total} fillers, informou ${treinos.length}` : ""].filter(Boolean).join(". ");
      const conta = !inapta && !conhecido && total ? `${explicarTreino(f.dados, rank.value, fonte)} Fillers: ${treinos.length} de ${total}${treinos.length >= total ? " ✓" : ""}` : "";
      return `<label><input type="checkbox" value="${escapar(f.id)}" ${!inapta && escolhidos.has(f.id) ? "checked" : ""} ${inapta ? "disabled" : ""}>
        <span>${escapar(f.nick)}<small>${escapar(f.dados?.cla || "Sem clã")} · nível ${nivel}</small>${inapta ? "" : `<small>${escapar(gastoDe(f.dados))}</small>`}${conta ? `<small>${escapar(conta)}</small>` : ""}${aviso ? `<small class="jutsu-aviso">${escapar(aviso)}</small>` : ""}</span></label>`;
    }).join("");
  };
  // Jutsu que já está na Wiki: os dados vêm dela e o ADM só confirma quem aprendeu.
  const mostrarDaWiki = () => {
    const conhecido = Boolean(busca.valor()?.articleId);
    const caixa = el("[data-da-wiki]");
    caixa.hidden = !conhecido || !rank.value;
    el("[data-ajustar-titulo]").textContent = conhecido ? "Ajustar gasto, natureza ou tipo (opcional)" : "Gasto, natureza e tipo do jutsu novo";
    if (caixa.hidden) return;
    const j = jutsuAtual(), regua = REGUA[j.rank];
    const fora = j.custo < regua.min || j.custo > regua.max;
    caixa.innerHTML = `<strong>Rank ${escapar(j.rank)} · ${Number(j.custo) || 0} CH${j.manutencao ? ` + ${j.manutencao} CH por turno` : ""}</strong>
      <small>${escapar([...j.naturezas, ...j.tipos].join(", ") || "Sem natureza elemental")}</small>
      ${fora ? `<small class="jutsu-aviso">A régua do Rank ${escapar(j.rank)} vai de ${regua.min} a ${regua.max} CH.</small>` : ""}`;
  };
  const atualizar = () => { mostrarDaWiki(); desenharQuem(); };
  let sugerido = null;
  const preencherGasto = () => {
    const regua = REGUA[rank.value];
    el("[data-regua]").textContent = regua ? `Rank ${rank.value}: de ${regua.min} a ${regua.max} CH, padrão ${regua.padrao}. Informe o gasto cheio: o desconto de clã e de Controle é calculado sozinho.` : "";
    if (!regua) return;
    const proprio = sugerido?.rank === rank.value && Number.isFinite(sugerido.custo);
    custo.value = proprio ? sugerido.custo : regua.padrao;
    manutencao.value = proprio ? sugerido.manutencao || 0 : 0;
  };
  let consulta = 0;
  const carregarTecnica = async () => {
    const vez = ++consulta;
    const escolhido = busca.valor();
    el("[data-descricao-campo]").hidden = Boolean(escolhido?.articleId);
    el("[data-ajustar]").open = Boolean(escolhido && !escolhido.articleId);
    el("[data-rank-visivel]").append(el("[data-rank-campo]"));
    sugerido = null;
    atualizar();
    if (!escolhido) return;
    const artigo = jutsus.find(j => j.id === escolhido.articleId);
    let naturezas = artigo?.naturezas || [];
    let tipos = artigo ? tiposDoArtigo(artigo) : [];
    if (artigo) {
      const [oficial, ficha, peic] = await Promise.all([["wiki_jutsu_ranks"], ["wiki_jutsu_fichas"], ["wiki_jutsu_peic"]]
        .map(([nome]) => getDoc(doc(db, nome, artigo.id)).then(s => s.data()).catch(() => undefined)));
      if (vez !== consulta || !container.isConnected) return;
      if (peic) sugerido = { rank:peic.rank, custo:lerCH(peic.activation?.[0]), manutencao:lerCH(peic.activation?.[1]) || 0 };
      if (ficha) {
        sugerido = { rank:ficha.custoRank, custo:ficha.custo, manutencao:ficha.manutencao };
        naturezas = ficha.naturezas || naturezas;
        tipos = ficha.tipos || tipos;
      }
      rank.value = oficial?.rank || "";
      // Com Rank oficial não há o que escolher: o campo vai para "Ajustar".
      if (rank.value) el("[data-rank-guardado]").append(el("[data-rank-campo]"));
      if (!rank.value && peic?.rank) status.textContent = `Sem Rank oficial ainda. A IA sugere Rank ${peic.rank}.`;
      else status.textContent = "";
    }
    container.querySelectorAll("[data-natureza]").forEach(i => { i.checked = naturezas.includes(i.value); });
    container.querySelectorAll("[data-tipo]").forEach(i => { i.checked = tipos.includes(i.value); });
    preencherGasto();
    atualizar();
  };
  const busca = montarBusca(el("[data-busca]"), {
    inicial:atual ? { articleId:atual.articleId || "", nome:atual.nome } : null, onChange:carregarTecnica });
  rank.addEventListener("change", () => { preencherGasto(); atualizar(); });
  el("[data-ajustar]").addEventListener("input", event => { if (event.target !== rank) atualizar(); });
  const botoes = container.querySelectorAll(".jutsu-acoes button");
  const salvar = async decisao => {
    botoes.forEach(b => { b.disabled = true; });
    status.textContent = "Salvando…";
    try {
      await gravar(request.id, decisao);
      await aoSalvar();
    } catch (error) {
      console.error("Falha ao avaliar o jutsu", error);
      status.textContent = `Não foi possível salvar: ${error.message}`;
      botoes.forEach(b => { b.disabled = false; });
    }
  };
  el("[data-aprovar]").addEventListener("click", () => {
    const tecnica = busca.valor();
    const aprendizes = marcados(quem, "input");
    const novo = !tecnica?.articleId;
    const descricao = el("[data-descricao]").value.trim();
    const falta = !tecnica ? "Escolha o jutsu na lista." : !rank.value ? "Escolha o Rank."
      : custo.value === "" || !custo.validity.valid || !manutencao.validity.valid ? "Informe um gasto inteiro de 0 a 500."
      : novo && descricao.length < 20 ? "Descreva o jutsu novo com pelo menos 20 caracteres."
      : !aprendizes.length ? "Marque quem aprendeu o jutsu." : !motivo.value.trim() ? "Escreva a justificativa." : "";
    if (falta) {
      if (/gasto/.test(falta)) el("[data-ajustar]").open = true;
      status.textContent = falta;
      return;
    }
    const id = novo ? idDoNovo(tecnica.nome) : tecnica.articleId;
    const existente = novo && jutsus.find(j => j.id === id);
    if (existente && atual?.articleId !== id) { status.textContent = `Já existe na Wiki: ${existente.nome}. Escolha esse jutsu na busca.`; return; }
    salvar({ status:"approved", id, nome:tecnica.nome, novo:id.startsWith("rpg-"), criando:novo, descricao,
      rank:rank.value, custo:custo.valueAsNumber, manutencao:manutencao.valueAsNumber || 0, aprendizes, motivo:motivo.value.trim(),
      naturezas:marcados(container, "[data-natureza]"), tipos:marcados(container, "[data-tipo]") });
  });
  el("[data-recusar]").addEventListener("click", () => {
    if (!busca.valor()) { status.textContent = "Escolha o jutsu que está sendo recusado."; return; }
    if (!motivo.value.trim() || motivo.value.trim() === `Avaliado na cena de ${request.requesterNick || "jogador"}.`) {
      status.textContent = "Escreva o motivo da recusa para o jogador."; motivo.focus(); return;
    }
    salvar({ status:"refused", id:busca.valor().articleId, nome:busca.valor().nome, aprendizes:[], motivo:motivo.value.trim() });
  });
  await carregarTecnica();
}

// Jutsus que a staff já tinha aprovado antes da Ficha 360° pública: copia só os blocos descritivos deles.
export async function publicarFichas360(aoAvancar) {
  const [oficiais, publicas] = await Promise.all([
    getDocs(query(collection(db, "wiki_jutsu_ranks"), where("rank", "in", RANKS_JUTSU))), getDocs(collection(db, "wiki_jutsu_360"))]);
  const prontas = new Map(publicas.docs.map(d => [d.id, d.data().rank]));
  const faltam = oficiais.docs.filter(d => prontas.get(d.id) !== d.data().rank);
  let publicadas = 0;
  for (let i = 0; i < faltam.length; i += 20) {
    aoAvancar(`Publicando ${i} de ${faltam.length}…`);
    const lote = await Promise.all(faltam.slice(i, i + 20).map(async d => {
      const ficha = montarFicha360((await getDoc(doc(db, "wiki_jutsu_peic", d.id))).data(), d.data().rank);
      if (ficha) await setDoc(doc(db, "wiki_jutsu_360", d.id), ficha);
      return Boolean(ficha);
    }));
    publicadas += lote.filter(Boolean).length;
  }
  return { publicadas, semAvaliacao:faltam.length - publicadas };
}

function lerCH(linha) {
  const valor = String(linha ?? "").match(/·\s*(\d+)\s*CH/);
  return valor ? Number(valor[1]) : undefined;
}

async function gravar(requestId, d) {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error("Entre novamente com sua conta de ADM.");
  const requestRef = doc(db, "xp_requests", requestId);
  const aprovado = d.status === "approved";
  await runTransaction(db, async t => {
    const pedido = (await t.get(requestRef)).data();
    if (!pedido || pedido.status === "cancelled") throw new Error("A solicitação foi cancelada.");
    const participantes = pedido.participants || [];
    if (d.aprendizes.some(id => !participantes.some(p => p.id === id))) throw new Error("Só participantes da cena podem receber o jutsu.");
    const [admin, ...fichas] = await Promise.all([uid, ...participantes.map(p => p.id)].map(id => t.get(doc(db, "fichas", id))));
    const rankRef = aprovado && doc(db, "wiki_jutsu_ranks", d.id);
    const wikiRef = aprovado && doc(db, "wiki_jutsu_fichas", d.id);
    const rankAntes = aprovado ? (await t.get(rankRef)).data()?.rank ?? "" : "";
    const wikiAntes = aprovado ? (await t.get(wikiRef)).data() : undefined;
    const ficha360 = aprovado && montarFicha360((await t.get(doc(db, "wiki_jutsu_peic", d.id))).data(), d.rank);

    if (d.criando && wikiAntes) throw new Error(`Já existe na Wiki um jutsu com o nome ${wikiAntes.nome}. Recarregue a página e escolha-o na busca.`);

    const receberam = [];
    for (const snap of fichas) {
      if (!snap.exists()) continue;
      const ficha = snap.data();
      const antes = ficha.jutsus || {};
      // Uma correção desfaz o que esta mesma solicitação tinha dado; jutsus vindos de outras cenas ficam.
      const depois = Object.fromEntries(Object.entries(antes).filter(([, j]) => j.requestId !== requestId));
      if (d.aprendizes.includes(snap.id)) {
        if (!ficha.atributosBase || ficha.progressionStatus === "legacy_frozen") throw new Error(`${ficha.nick || snap.id} tem ficha legada.`);
        if (!depois[d.id]) depois[d.id] = { nome:d.nome, rank:d.rank, custo:d.custo, custoRank:d.rank, manutencao:d.manutencao,
          naturezas:d.naturezas, tipos:d.tipos, requestId, aprendidoEm:antes[d.id]?.aprendidoEm || new Date() };
        if (!antes[d.id]) receberam.push(snap.id);
      }
      if (Object.keys(antes).length || Object.keys(depois).length) t.update(snap.ref, { jutsus:depois });
    }
    if (aprovado) {
      if (ficha360) t.set(doc(db, "wiki_jutsu_360", d.id), ficha360);
      if (rankAntes !== d.rank) {
        const dados = admin.data() || {};
        const historico = doc(collection(rankRef, "history"));
        t.set(rankRef, { rank:d.rank, historyId:historico.id });
        t.set(historico, { before:rankAntes, after:d.rank, changedAt:serverTimestamp(), reason:d.motivo, adminUid:uid,
          adminName:dados.nick || dados.nome || auth.currentUser.email });
      }
      // Jutsu que já está na Wiki: a aprovação nunca mexe no texto dele; só grava se a ADM ajustou o gasto, a natureza ou o tipo.
      const gasto = { custo:d.custo, custoRank:d.rank, manutencao:d.manutencao, naturezas:d.naturezas, tipos:d.tipos };
      const autoria = { atualizadoEm:serverTimestamp(), atualizadoPor:uid };
      if (!wikiAntes) t.set(wikiRef, { nome:d.nome, ...gasto, novo:d.novo, descricao:d.descricao, ...autoria });
      else if (Object.keys(gasto).some(campo => JSON.stringify(gasto[campo]) !== JSON.stringify(wikiAntes[campo]))) t.update(wikiRef, { ...gasto, ...autoria });
    }
    t.update(requestRef, { jutsu:{ articleId:d.id || "", nome:d.nome, descricao:d.descricao || pedido.jutsu?.descricao || "",
      aprendizes:d.aprendizes, ...(pedido.jutsu?.fonte ? { fonte:pedido.jutsu.fonte, origem:pedido.jutsu.origem || "", treinos:pedido.jutsu.treinos || [] } : {}),
      status:d.status, motivo:d.motivo, avaliadoPor:uid, avaliadoEm:new Date(),
      ...(aprovado ? { rank:d.rank, custo:d.custo } : {}) }, ...(soJutsu(pedido) ? { status:"jutsu_done" } : {}), updatedAt:serverTimestamp() });
    const avisar = (receiverId, title, message) => t.set(doc(collection(db, "notifications")), {
      receiverId, requestId, type:"jutsu", title, message, details:{}, createdAt:serverTimestamp(), read:false });
    for (const id of receberam) avisar(id, "Jutsu aprendido", `${d.nome} (Rank ${d.rank}) entrou na sua ficha.`);
    if (!aprovado) avisar(pedido.requesterFichaId || pedido.requesterId, "Jutsu não aprovado", `${d.nome}: ${d.motivo}`);
  });
}
