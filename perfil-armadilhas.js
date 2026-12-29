// Aba "Minhas Armadilhas" do Perfil: cadastro, correção e lista das armadilhas da ficha.
import { collection, deleteDoc, doc, serverTimestamp, setDoc } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { AREAS, EFEITOS, GATILHOS, LIMITES, PREPAROS, SIMULTANEAS, STATUS, armadilhasDaFicha, buscarItens, carregarItens, dadosDaArmadilha, el,
  linhaDaArmadilha, linkValido, nivelDaSkill } from "./armadilhas.js?v=revisao1";

const opcoes = lista => `<option value="">Escolha</option>${Object.entries(lista).map(([id, nome]) => `<option value="${id}">${nome}</option>`).join("")}`;

// Só lê o banco quando a aba abre ou quando a ficha é copiada. Devolve { paraCopiar }.
export function setupArmadilhas({ db, fichaId, ficha, congelada }) {
  const painel = document.getElementById("profile-panel-armadilhas"), raiz = document.getElementById("perfil-armadilhas");
  let leitura = null, editando = null, itens = [], catalogo = new Map();
  const ler = () => leitura ??= armadilhasDaFicha(db, fichaId).catch(erro => { leitura = null; throw erro; });

  const nivel = nivelDaSkill(ficha, "preparacao_armadilhas");
  raiz.innerHTML = `<div class="profile-tab-heading"><h2>Minhas Armadilhas</h2><button type="button" class="profile-action" data-nova>Cadastrar armadilha</button></div>
    <p class="armadilha-ajuda" data-skill></p>
    <form class="armadilha-form" hidden>
      <h3 data-titulo>Nova armadilha</h3>
      <label class="larga">Nome *<input name="nome" required maxlength="${LIMITES.nome}" autocomplete="off" placeholder="Ex.: Fio da ponte velha"></label>
      <label>O que ativa? *<select name="gatilho" required>${opcoes(GATILHOS)}</select></label>
      <label>O que faz com quem cai? *<select name="efeito" required>${opcoes(EFEITOS)}</select></label>
      <div class="larga"><label for="armadilha-busca">Itens que ela gasta *</label>
        <input type="search" id="armadilha-busca" maxlength="60" autocomplete="off" placeholder="Ex.: fio de aço, etiqueta explosiva, kunai">
        <small>Quando a ADM aprovar, eles saem da sua bolsa. O fio de aço conta em metros.</small>
        <div class="armadilha-achados" role="group" aria-label="Itens encontrados"></div>
        <ul class="armadilha-itens"></ul></div>
      <label>Dano *<input name="dano" required inputmode="numeric" pattern="[0-9]{1,3}" maxlength="3" autocomplete="off" placeholder="0 se não machuca">
        <small>O dano vem dos itens. A ADM confere.</small></label>
      <label>Área *<select name="area" required>${opcoes(AREAS)}</select></label>
      <label class="larga">Quando ela é montada? *<select name="preparo" required>${opcoes(PREPAROS)}</select></label>
      <label class="larga">Como você criou? *<textarea name="historia" required minlength="${LIMITES.historiaMinima}" maxlength="${LIMITES.historia}" rows="4" placeholder="Conte em poucas palavras como seu personagem montou a armadilha."></textarea>
        <small data-conta></small></label>
      <label class="larga">Link da cena<input name="link" type="url" maxlength="500" placeholder="https://…">
        <small>De preferência, o post em que ela foi criada. Se a cena ainda vai para avaliação, marque a armadilha também em Solicitar XP.</small></label>
      <div class="larga armadilha-acoes"><button type="submit" class="profile-action">Enviar para a ADM</button><button type="button" class="profile-action" data-cancelar>Cancelar</button></div>
    </form>
    <p class="armadilha-recado" role="status"></p>
    <div class="armadilha-lista"></div>`;
  const achar = seletor => raiz.querySelector(seletor);
  const form = achar("form"), recado = achar(".armadilha-recado"), lista = achar(".armadilha-lista"), busca = achar("#armadilha-busca"), achados = achar(".armadilha-achados");
  const regra = Object.assign(el("a", "Ver a skill na Wiki"), { href:"index.html#preparacao-armadilhas" });
  achar("[data-skill]").append(nivel
    ? `Preparação de Armadilhas nível ${nivel}: até ${SIMULTANEAS[Math.min(nivel, 5)]} armada${SIMULTANEAS[Math.min(nivel, 5)] > 1 ? "s" : ""} ao mesmo tempo. `
    : "Sua ficha ainda não tem a skill Preparação de Armadilhas. Você pode cadastrar, e a ADM confere antes de aprovar. ", regra);
  achar("[data-nova]").hidden = congelada;

  function mostrarItens() {
    achar(".armadilha-itens").replaceChildren(...itens.map((item, indice) => {
      const linha = el("li"), nome = el("span", item.nome), quantidade = el("input"), tirar = el("button", "Tirar");
      const registro = item.id ? catalogo.get(item.id)?.registro : "Fora da lista: a ADM confere";
      if (registro) nome.append(el("small", registro));
      Object.assign(quantidade, { value:item.qtd, inputMode:"numeric", maxLength:2 });
      quantidade.setAttribute("aria-label", `Quantidade de ${item.nome}`);
      quantidade.addEventListener("input", () => { item.qtd = quantidade.value; });
      Object.assign(tirar, { type:"button", className:"profile-action" });
      tirar.setAttribute("aria-label", `Tirar ${item.nome}`);
      tirar.addEventListener("click", () => { itens.splice(indice, 1); mostrarItens(); });
      linha.append(quantidade, nome, tirar);
      return linha;
    }));
  }
  function porItem(item) {
    busca.value = "";
    achados.replaceChildren();
    if (itens.length >= LIMITES.itens) { recado.textContent = `Use até ${LIMITES.itens} itens diferentes.`; return; }
    if (!itens.some(outro => outro.nome === item.nome)) itens.push({ id:item.id, nome:item.nome, qtd:1 });
    mostrarItens();
    busca.focus();
  }
  const botaoItem = (nome, detalhe, item) => {
    const botao = Object.assign(el("button", nome), { type:"button" });
    if (detalhe) botao.append(el("small", detalhe));
    botao.addEventListener("click", () => porItem(item));
    return botao;
  };
  function procurar() {
    const texto = busca.value.trim();
    achados.replaceChildren(...(texto.length < 2 ? [] : [
      ...buscarItens(catalogo, texto).map(item => botaoItem(item.nome, [item.rank && `Rank ${item.rank}`, item.registro].filter(Boolean).join(" · "), item)),
      botaoItem(`+ Não está na lista: usar "${texto}"`, "", { id:"", nome:texto })]));
  }
  busca.addEventListener("input", procurar);
  busca.addEventListener("keydown", evento => { if (evento.key === "Enter") { evento.preventDefault(); achados.querySelector("button")?.click(); } });
  const contar = () => {
    const tamanho = form.historia.value.trim().length;
    achar("[data-conta]").textContent = tamanho < LIMITES.historiaMinima ? `${tamanho} de ${LIMITES.historiaMinima} letras, no mínimo` : `${tamanho} de ${LIMITES.historia} letras`;
  };
  form.historia.addEventListener("input", contar);

  function abrirForm(armadilha = null) {
    editando = armadilha;
    form.reset();
    recado.textContent = "";
    itens = (armadilha?.itens || []).map(item => ({ ...item }));
    if (armadilha) for (const campo of ["nome", "gatilho", "efeito", "dano", "area", "preparo", "historia", "link"]) form[campo].value = armadilha[campo] ?? "";
    achar("[data-titulo]").textContent = armadilha ? `Corrigir ${armadilha.nome}` : "Nova armadilha";
    achados.replaceChildren();
    mostrarItens();
    contar();
    form.hidden = false;
    achar("[data-nova]").hidden = true;
    form.scrollIntoView({ block:"start" });
    form.nome.focus({ preventScroll:true });
    carregarItens().then(novo => { catalogo = novo; mostrarItens(); procurar(); })
      .catch(() => { recado.textContent = "A lista de itens não abriu. Você ainda pode digitar o nome do item."; });
  }
  function fecharForm() {
    form.hidden = true;
    editando = null;
    achar("[data-nova]").hidden = congelada;
  }
  achar("[data-nova]").addEventListener("click", () => abrirForm());
  achar("[data-cancelar]").addEventListener("click", () => { recado.textContent = ""; fecharForm(); });

  function lerForm() {
    const campo = nome => form[nome].value.trim();
    const dano = Number(campo("dano"));
    if (!campo("nome")) throw new RangeError("Dê um nome à armadilha.");
    if (!itens.length) throw new RangeError("Escolha pelo menos um item.");
    const prontos = itens.map(item => ({ id:item.id, nome:item.nome, qtd:Number(item.qtd) }));
    if (!prontos.every(item => Number.isInteger(item.qtd) && item.qtd >= 1 && item.qtd <= LIMITES.quantidade)) throw new RangeError(`A quantidade de cada item vai de 1 a ${LIMITES.quantidade}.`);
    if (!Number.isInteger(dano) || dano < 0 || dano > LIMITES.dano) throw new RangeError(`O dano vai de 0 a ${LIMITES.dano}.`);
    if (campo("efeito") === "dano" && !dano) throw new RangeError("Uma armadilha de “Só dano” precisa de dano maior que 0.");
    if (campo("historia").length < LIMITES.historiaMinima) throw new RangeError(`Conte como criou a armadilha com pelo menos ${LIMITES.historiaMinima} letras.`);
    if (campo("link") && !linkValido(campo("link"))) throw new RangeError("O link da cena precisa começar com http.");
    return { fichaId, nome:campo("nome"), gatilho:campo("gatilho"), efeito:campo("efeito"), area:campo("area"), preparo:campo("preparo"), dano, itens:prontos,
      historia:campo("historia"), link:campo("link"), status:"pendente" };
  }
  form.addEventListener("submit", async evento => {
    evento.preventDefault();
    const botao = achar("form [type=submit]");
    botao.disabled = true;
    try {
      const dados = lerForm();
      recado.textContent = "Enviando…";
      const lugar = editando ? doc(db, "armadilhas", editando.id) : doc(collection(db, "armadilhas"));
      await setDoc(lugar, { ...dados, criadaEm:editando?.criadaEm ?? serverTimestamp(), atualizadaEm:serverTimestamp() });
      leitura = null;
      fecharForm();
      await mostrar();
      recado.textContent = "Armadilha enviada. A ADM vai conferir.";
    } catch (erro) {
      if (!(erro instanceof RangeError)) console.error("Falha ao salvar a armadilha", erro);
      recado.textContent = erro instanceof RangeError ? erro.message : "Não foi possível salvar. Recarregue a página: a ADM pode ter acabado de avaliar esta armadilha.";
    } finally { botao.disabled = false; }
  });

  function cartao(armadilha) {
    const caixa = el("article", "", "armadilha"), topo = el("div", "", "armadilha-topo");
    topo.append(el("h3", armadilha.nome), el("span", STATUS[armadilha.status], `armadilha-status ${armadilha.status}`));
    caixa.append(topo);
    if (armadilha.status === "ajustar") caixa.append(el("p", `Recado da ADM: ${armadilha.motivo}`, "armadilha-motivo"));
    caixa.append(dadosDaArmadilha(armadilha), el("p", "Perceber: PER contra o seu TEC. Reagir ao gatilho: AGI contra o seu TEC. Desarmar: uma ação, TEC contra o seu TEC.", "armadilha-ajuda"));
    if (armadilha.status !== "aprovada" && !congelada) {
      const acoes = el("div", "", "armadilha-acoes");
      const corrigir = Object.assign(el("button", "Corrigir", "profile-action"), { type:"button" }), apagar = Object.assign(el("button", "Apagar", "profile-action"), { type:"button" });
      corrigir.addEventListener("click", () => abrirForm(armadilha));
      apagar.addEventListener("click", async () => {
        if (!confirm(`Apagar a armadilha “${armadilha.nome}”?`)) return;
        apagar.disabled = true;
        try {
          await deleteDoc(doc(db, "armadilhas", armadilha.id));
          if (editando?.id === armadilha.id) fecharForm();
          leitura = null;
          await mostrar();
          recado.textContent = "Armadilha apagada.";
        } catch (erro) {
          console.error("Falha ao apagar a armadilha", erro);
          apagar.disabled = false;
          recado.textContent = "Não foi possível apagar. Recarregue a página e tente de novo.";
        }
      });
      acoes.append(corrigir, apagar);
      caixa.append(acoes);
    }
    return caixa;
  }
  async function mostrar() {
    if (!lista.children.length) lista.textContent = "Carregando armadilhas…";
    try {
      const todas = await ler();
      lista.replaceChildren(...(todas.length ? todas.map(cartao) : [el("p", "Nenhuma armadilha cadastrada nesta ficha.")]));
    } catch (erro) {
      console.error("Falha ao carregar as armadilhas", erro);
      lista.textContent = "Não foi possível carregar as armadilhas. Atualize a página.";
    }
  }
  const aoAbrir = () => { if (!painel.hidden && !leitura) mostrar(); };
  new MutationObserver(aoAbrir).observe(painel, { attributes:true, attributeFilter:["hidden"] });
  aoAbrir();
  return { paraCopiar:async () => (await ler().catch(() => [])).filter(a => a.status === "aprovada").map(linhaDaArmadilha) };
}
