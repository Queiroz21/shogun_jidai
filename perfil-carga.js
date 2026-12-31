// "O que vou levar": o jogador marca itens da bolsa (player_inventory), vê o peso total contra a carga normal
// e o "Copiar ficha em texto" sai com a lista e o peso. Seleção e peso corporal ficam neste navegador (localStorage).
// Peso oficial: armas e armaduras de data/oficios.json e itens comuns de data/kit-inicial.json (peso_kg), achados pelo nome. Bento: 0,6 kg por unidade.
// Os outros itens não têm peso oficial ainda: o jogador informa e o texto copiado avisa.
import { selarPeca } from "./selo-maldicao.js?v=1";
import { boxId, boxLeft } from "./caixas-bento.js?v=caixas1";
import { collection, getDocs } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

const fold = text => String(text ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
const kg = value => `${value.toLocaleString("pt-BR", { maximumFractionDigits: 2 })} kg`;
const PESO_BENTO = 0.6;

let cache = null;
// Também usada pela calculadora de combate, que lê "equip" (valores oficiais do catálogo).
async function lerItens(db, fichaId) {
  const ler = async () => (await getDocs(collection(db, "player_inventory", fichaId, "items"))).docs.map(d => ({ id: d.id, ...d.data() }));
  const itens = await ler(), semSelo = itens.filter(item => item.selavel && !item.sorte && !item.vendido);
  if (!semSelo.length) return itens;
  await Promise.all(semSelo.map(item => selarPeca(db, fichaId, item.id).catch(() => null)));
  return ler();
}

export function carregarBolsa(db, fichaId) {
  if (cache?.fichaId === fichaId) return cache.promise;
  const promise = Promise.all([
    lerItens(db, fichaId),
    fetch("data/oficios.json?v=revisao1").then(r => r.json()).catch(() => ({})),
    fetch("data/kit-inicial.json?v=revisao1").then(r => r.json()).catch(() => ({})),
    fetch("data/craft.json?v=revisao1").then(r => r.json()).catch(() => ({})),
    fetch("data/mercado-negro.json?v=maldicoes1").then(r => r.json()).catch(() => ({}))
  ]).then(([itens, oficios, kit, craft, negro]) => {
    const pesos = new Map();
    const catalogo = new Map();
    const consumiveis = new Map((craft.itens || []).filter(item => item.tipo === "consumivel" || (item.tipo === "erva-medicinal" && item.funcao))
      .flatMap(item => [[fold(item.id), item], [fold(item.nome), item]]));
    // Itens comuns do kit inicial (kunai/shuriken comuns, bomba de fumaça, etiqueta, pomada, antídoto) também têm peso oficial.
    for (const e of [...(negro.itens || []), ...(oficios.armas || []), ...(oficios.armaduras || []), ...(oficios.bentos || []), ...(oficios.pocoes || []), ...(oficios.pergaminhos || []), ...(kit.comum || []), ...(kit.extras || []).flatMap(x => x.itens || [])]) {
      for (const key of [e.nome, e.id, e.nome_planilha, e.id_antigo].filter(Boolean)) {
        // O kit repete itens do catálogo; a ficha do catálogo (família, efeito) prevalece.
        catalogo.set(fold(key), { ...e, ...catalogo.get(fold(key)) });
        if (e.peso_kg) pesos.set(fold(key), e.peso_kg);
      }
    }
    const grupos = new Map();
    const anunciados = new Map();
    for (const item of itens) {
      if (item.vendido || item.consumido) continue;
      const nome = item.nome || item.name || "Item";
      if (item.forSale) {
        const rank = item.ranking || item.rank || "";
        const key = `${nome}\n${rank}`;
        const anunciado = anunciados.get(key) || { nome, rank, qtd:0 };
        anunciado.qtd += Math.max(1, Number(item.quantidade ?? item.quantity) || 1);
        anunciados.set(key, anunciado);
        continue;
      }
      // Caixa de bento já usada fica em linha própria, porque aguenta menos usos.
      const chave = boxId(item) ? `${nome}\n${boxLeft(item)}` : nome;
      const g = grupos.get(chave) || { icone: item.icone, nome: boxId(item) ? `${nome} (${boxLeft(item)} uso${boxLeft(item) > 1 ? "s" : ""})` : nome, qtd: 0, tipo: item.type || "", rank: item.ranking || item.rank || "", catalogId: item.catalogId || "", descricao: item.descricao || item.description || "", propriedade: item.propriedade || "" };
      g.qtd += Math.max(1, Number(item.quantidade ?? item.quantity) || 1);
      grupos.set(chave, g);
    }
    for (const g of grupos.values()) {
      const catalogId = fold(g.catalogId).replace(/^(basico-|oficio-)/, "");
      const entrada = catalogo.get(catalogId) ?? catalogo.get(fold(g.nome));
      const consumivel = consumiveis.get(fold(g.catalogId).replace(/^(basico-|oficio-)/, "")) ?? consumiveis.get(fold(g.nome));
      const sprite = entrada?.sprite || entrada?.id || consumivel?.id;
      if (!g.icone && sprite && /^[a-z0-9-]+$/i.test(sprite)) g.icone = `assets/itens/${sprite}.png`;
      if (!/^assets\/itens\/[a-z0-9_-]+\.png$/i.test(g.icone)) g.icone = "";
      g.tipo ||= entrada?.type || (entrada?.dano_base != null ? "Arma" : entrada?.def != null ? "Armadura" : entrada?.porcoes != null ? "Bento" : "");
      g.rank ||= entrada?.rank || "";
      g.descricao ||= entrada?.descricao || "";
      if (entrada?.porcoes != null && entrada.alcance) g.descricao = entrada.alcance;
      if (consumivel) g.descricao = consumivel.funcao;
      if (["etiqueta-explosiva", "pergaminho-de-barreira"].includes(entrada?.familia)) g.descricao = entrada.efeito;
      // Arma e armadura valem pelo catálogo atual, mesmo que o item da bolsa guarde números ou texto antigos.
      g.propriedade = entrada?.propriedade || g.propriedade;
      if (entrada?.dano_base > 0 && entrada.classe) g.equip = { tipo:"arma", dano:entrada.dano_base, tecnica:entrada.bonus_tecnica, golpe:entrada.tipo_golpe, classe:fold(entrada.classe), rank:entrada.rank ?? entrada.ranking };
      else if (entrada?.def > 0 && entrada.slot) g.equip = { tipo:"armadura", def:entrada.def, slot:entrada.slot, rank:entrada.rank ?? entrada.ranking };
      const oficial = pesos.get(fold(g.nome)) ?? pesos.get(catalogId);
      if (oficial) { g.peso = oficial; g.oficial = true; }
      else if (fold(g.tipo) === "bento" || fold(g.nome).startsWith("bento")) { g.peso = PESO_BENTO; g.oficial = true; }
      else { g.peso = null; g.oficial = false; }
    }
    return { grupos:[...grupos.values()].sort((a,b) => a.nome.localeCompare(b.nome,"pt-BR")),
      anunciados:[...anunciados.values()].sort((a,b) => a.nome.localeCompare(b.nome,"pt-BR")) };
  });
  cache = { fichaId, promise };
  promise.catch(() => { if (cache?.promise === promise) cache = null; });
  return promise;
}

function lerEstado(fichaId) {
  try { return JSON.parse(localStorage.getItem(`carga:${fichaId}`)) || {}; } catch { return {}; }
}
function salvarEstado(fichaId, estado) {
  try {
    localStorage.setItem(`carga:${fichaId}`, JSON.stringify(estado));
    return true;
  } catch { return false; }
}

window.addEventListener("kit-entregue", () => { cache = null; });

export async function setupCarga({ db, fichaId, forca, sheet, anchor }) {
  let box = document.getElementById("profile-carga");
  if (!box) {
    box = document.createElement("details");
    box.id = "profile-carga";
    box.className = "attributes-section carga-box";
    box.open = true;
    anchor.before(box);
  }
  box.innerHTML = `<summary>Minha bolsa e carga</summary><p class="carga-ajuda" role="status">Carregando a bolsa…</p>`;
  box.oninput = null;
  box.onchange = null;
  const loadToken = Symbol();
  box.cargaLoad = loadToken;
  let grupos, anunciados;
  try {
    ({ grupos, anunciados } = await carregarBolsa(db, fichaId));
  } catch (error) {
    if (box.cargaLoad === loadToken) box.querySelector(".carga-ajuda").textContent = "Não foi possível carregar o inventário. Atualize a página para tentar novamente.";
    throw error;
  }
  if (box.cargaLoad !== loadToken) return;
  const estado = lerEstado(fichaId);
  estado.sel ??= {};
  estado.pesoInformado ??= {};

  const temFor = Number.isFinite(forca) && forca > 0;
  box.innerHTML = `<summary>Minha bolsa e carga</summary>
    <nav class="carga-links" aria-label="Acessos da bolsa"><a href="estoques.html#guild-stock">Estoque da vila</a><a href="loja.html">Abrir mercado</a></nav>
    <p class="carga-ajuda">Marque o que leva na cena. A cópia da ficha em texto inclui os itens e o peso.</p>
    <div class="carga-kits"></div>
    <div class="carga-layout"><div class="carga-lista">
    <div class="carga-busca"><label for="carga-busca">Buscar item na bolsa</label><input type="search" id="carga-busca" placeholder="Nome, tipo ou Rank" autocomplete="off"></div>
    ${grupos.length ? `<div class="carga-scroll"><table class="carga-tabela">
      <thead><tr><th scope="col">Levar</th><th scope="col">Item</th><th scope="col">Qtd.</th><th scope="col">Peso un.</th><th scope="col">Subtotal</th></tr></thead>
      <tbody>${grupos.map((g, i) => `<tr data-i="${i}">
        <td><input type="checkbox" class="carga-levar" aria-label="Levar ${escapar(g.nome)}"></td>
        <td class="carga-item">${g.icone ? `<img src="${escapar(g.icone)}" alt="" loading="lazy">` : ""}<strong>${escapar(g.nome)}</strong>${detalheItem(g) ? `<small>${escapar(detalheItem(g))}</small>` : ""}</td>
        <td><input type="text" class="carga-qtd" inputmode="numeric" pattern="[0-9]*" maxlength="4" value="1" aria-label="Quantidade (de 1 a ${g.qtd})"> <small>de ${g.qtd}</small></td>
        <td>${g.oficial ? kg(g.peso) : `<input type="text" class="carga-peso" inputmode="decimal" maxlength="6" placeholder="kg" aria-label="Peso de uma unidade (kg)">`}</td>
        <td class="carga-sub">—</td></tr>`).join("")}</tbody></table></div>`
      : `<p>Nenhum item disponível para levar.</p>`}
    </div><aside class="carga-resumo">
    <p class="carga-total" role="status"></p>
    <label class="carga-corpo">Peso corporal (kg)
      <input type="text" id="carga-peso-corporal" inputmode="numeric" pattern="[0-9]*" maxlength="3" value="${Number(estado.pesoCorporal) || ""}" placeholder="ex.: 70">
    </label>
    </aside></div>
    ${anunciados.length ? `<div class="carga-anuncios"><h3>Itens à venda</h3><div class="carga-scroll"><table class="carga-tabela"><thead><tr><th>Item</th><th>Rank</th><th>Quantidade</th></tr></thead><tbody>${anunciados.map((item,i) => `<tr data-sale="${i}"><td>${escapar(item.nome)}</td><td>${escapar(item.rank || "—")}</td><td>${item.qtd}</td></tr>`).join("")}</tbody></table></div><a href="loja.html">Gerenciar anúncios no mercado</a></div>` : ""}
    `;

  const rows = [...box.querySelectorAll("tr[data-i]")];
  rows.forEach(tr => {
    const g = grupos[tr.dataset.i];
    const s = estado.sel[g.nome];
    if (s) {
      tr.querySelector(".carga-levar").checked = true;
      tr.querySelector(".carga-qtd").value = Math.min(g.qtd, Math.max(1, Number(s) || 1));
    }
    const p = tr.querySelector(".carga-peso");
    if (p && estado.pesoInformado[g.nome] !== undefined) p.value = estado.pesoInformado[g.nome];
  });

  const calcular = () => {
    const levados = [];
    for (const tr of rows) {
      const g = grupos[tr.dataset.i];
      const marcado = tr.querySelector(".carga-levar").checked;
      const qtd = Math.min(g.qtd, Math.max(1, Math.floor(Number(tr.querySelector(".carga-qtd").value) || 1)));
      const campo = tr.querySelector(".carga-peso");
      const peso = g.oficial ? g.peso : (campo.value === "" ? null : Math.max(0, Number(campo.value.replace(",", ".")) || 0));
      if (campo) { if (campo.value === "") delete estado.pesoInformado[g.nome]; else estado.pesoInformado[g.nome] = peso; }
      if (marcado) { estado.sel[g.nome] = qtd; levados.push({ nome: g.nome, qtd, total: g.qtd, peso, oficial: g.oficial }); }
      else delete estado.sel[g.nome];
      tr.querySelector(".carga-sub").textContent = marcado ? (peso === null ? "sem peso" : kg(peso * qtd)) : "—";
    }
    const pesoCorporal = Number(box.querySelector("#carga-peso-corporal").value) || 0;
    estado.pesoCorporal = pesoCorporal || undefined;
    salvarEstado(fichaId, estado);

    const total = levados.reduce((soma, l) => soma + (l.peso ?? 0) * l.qtd, 0);
    const semPeso = levados.filter(l => l.peso === null).length;
    const normal = pesoCorporal && temFor ? pesoCorporal / 2 + Math.floor(forca / 2) : null;
    const pct = normal ? Math.round(total / normal * 100) : null;
    const linhaCarga = normal
      ? `Carga normal: ${kg(normal)} (metade de ${kg(pesoCorporal)} + 1 kg a cada 2 de FOR ${forca}) · usando ${pct}%${total > normal ? " · ACIMA da carga normal" : ""}`
      : temFor ? "Informe o peso corporal para ver a carga normal." : "A carga normal aparece quando a ficha tiver atributos-base.";
    box.querySelector(".carga-total").innerHTML = `Peso levado <b>${kg(total)}</b>${levados.reduce((soma, l) => soma + l.qtd, 0)} itens na cena${semPeso ? ` · ${semPeso} item(ns) sem peso informado` : ""}<br>${escapar(linhaCarga)}`;

    sheet.cargaTexto = () => levados.length ? [
      "Itens levados",
      ...levados.map(l => `- ${l.nome} ×${l.qtd} de ${l.total} — ${l.peso === null ? "sem peso informado" : `${kg(l.peso * l.qtd)}${l.oficial ? "" : " (peso informado pelo jogador)"}`}`),
      `Peso total: ${kg(total)}${normal ? ` de ${kg(normal)} de carga normal (${pct}%)${total > normal ? " — acima da carga normal" : ""}` : ""}`
    ].join("\n") : "";
  };
  // Só números: quantidade e peso corporal aceitam dígitos; peso do item aceita dígitos e uma vírgula/ponto. Nada negativo.
  box.oninput = event => {
    const campo = event.target;
    if (campo.id === "carga-kit-nome") return;
    if (campo.id === "carga-busca") {
      const termo = fold(campo.value);
      for (const tr of rows) {
        const item = grupos[tr.dataset.i];
        tr.hidden = !fold(`${item.nome} ${detalheItem(item)}`).includes(termo);
      }
      for (const tr of box.querySelectorAll("tr[data-sale]")) {
        const item = anunciados[tr.dataset.sale];
        tr.hidden = !fold(`${item.nome} Rank ${item.rank}`).includes(termo);
      }
      return;
    }
    if (campo.matches(".carga-qtd, #carga-peso-corporal")) campo.value = campo.value.replace(/\D/g, "");
    else if (campo.matches(".carga-peso")) campo.value = campo.value.replace(/[^\d.,]/g, "").replace(/([.,].*)[.,]/g, "$1");
    calcular();
  };
  box.onchange = event => {
    const campo = event.target;
    if (campo.id === "carga-kit-nome") return;
    if (campo.matches(".carga-qtd")) {
      const g = grupos[campo.closest("tr").dataset.i];
      campo.value = String(Math.min(g.qtd, Math.max(1, Math.floor(Number(campo.value) || 1))));
    }
    calcular();
  };
  calcular();
  montarKits(box, grupos, rows, estado, fichaId, calcular);
  const shortcut = document.querySelector('a[href="#profile-carga"]');
  if (shortcut) shortcut.onclick = () => { box.open = true; };
  if (location.hash === "#profile-carga") {
    box.open = true;
    requestAnimationFrame(() => box.scrollIntoView({ block:"start" }));
  }
}

// Cada atalho guarda a seleção da cena. O inventário continua sendo a fonte das quantidades disponíveis.
const kitsDeCena = [
  ["Expedição", ["bento", "kunai", "pomada", "antidoto"]],
  ["Evento", ["bento", "armadura", "pomada"]],
  ["Luta", ["arma", "armadura", "shuriken", "kunai", "etiqueta explosiva"]],
  ["Resgate", ["pomada", "antidoto", "bomba de fumaca", "bento"]],
  ["Personalizado 1", []],
  ["Personalizado 2", []]
];

function montarKits(box, grupos, rows, estado, fichaId, calcular) {
  const area = box.querySelector(".carga-kits");
  estado.kits ??= {};
  area.innerHTML = `<div class="carga-atalhos"></div>
    <div class="carga-editar"><label for="carga-kit-nome">Nome do kit</label>
    <input id="carga-kit-nome" maxlength="36" autocomplete="off">
    <button type="button" class="profile-action">Salvar seleção</button></div>
    <p role="status">Escolha um kit para marcar os itens. Salve sua seleção e o nome neste navegador.</p>`;
  const campo = area.querySelector("input");
  const aviso = area.querySelector("p");
  const salvar = area.querySelector(".carga-editar button");
  let ativo = 0;
  const botoes = kitsDeCena.map(([nome], indice) => {
    const botao = document.createElement("button");
    botao.type = "button";
    botao.className = "profile-action";
    botao.textContent = estado.kits[indice]?.nome || `Kit ${nome}`;
    botao.onclick = () => aplicar(indice);
    area.querySelector(".carga-atalhos").append(botao);
    return botao;
  });
  function selecionar(indice) {
    ativo = indice;
    campo.value = botoes[indice].textContent;
    botoes.forEach((b, i) => b.setAttribute("aria-pressed", String(i === ativo)));
  }
  function aplicar(indice) {
    const salvo = estado.kits[indice];
    const selecao = new Map(Object.entries(salvo?.itens || {}));
    if (!salvo) {
      for (const tipo of kitsDeCena[indice][1]) {
        const item = grupos.find(g => tipo === "arma" || tipo === "armadura"
          ? g.equip?.tipo === tipo : fold(g.nome).startsWith(tipo));
        if (item) selecao.set(item.nome, 1);
      }
    }
    if (!selecao.size) {
      selecionar(indice);
      aviso.textContent = "Marque os itens da bolsa e salve a seleção para este kit.";
      return;
    }
    const disponiveis = grupos.filter(g => selecao.has(g.nome));
    const faltam = selecao.size - disponiveis.length + disponiveis.filter(g => selecao.get(g.nome) > g.qtd).length;
    if (!disponiveis.length) {
      aviso.textContent = "Os itens deste kit estão indisponíveis na bolsa.";
      return;
    }
    selecionar(indice);
    for (const tr of rows) {
      const g = grupos[tr.dataset.i];
      tr.querySelector(".carga-levar").checked = selecao.has(g.nome);
      tr.querySelector(".carga-qtd").value = Math.min(g.qtd, selecao.get(g.nome) || 1);
      tr.hidden = false;
    }
    box.querySelector("#carga-busca").value = "";
    for (const tr of box.querySelectorAll("tr[data-sale]")) tr.hidden = false;
    calcular();
    aviso.textContent = faltam ? `Kit aplicado com o que há na bolsa. Confira ${faltam} item(ns) em falta ou com quantidade reduzida.`
      : salvo ? "Kit aplicado. Você pode ajustar as quantidades antes da cena."
      : "Sugestão aplicada. Ajuste os itens e salve sua seleção.";
  }
  salvar.onclick = () => {
    const nome = campo.value.trim();
    if (!nome) { aviso.textContent = "Digite um nome para o kit."; campo.focus(); return; }
    if (!Object.keys(estado.sel).length) { aviso.textContent = "Marque pelo menos um item da bolsa."; return; }
    const anterior = estado.kits[ativo];
    if (anterior && !confirm(`Substituir a seleção salva em “${anterior.nome}” pelos itens marcados agora?`)) return;
    estado.kits[ativo] = { nome, itens: { ...estado.sel } };
    if (!salvarEstado(fichaId, estado)) {
      estado.kits[ativo] = anterior;
      aviso.textContent = "Não foi possível salvar o kit neste navegador.";
      return;
    }
    botoes[ativo].textContent = nome;
    aviso.textContent = `${nome} salvo para esta ficha neste navegador.`;
  };
  selecionar(0);
}

function escapar(text) {
  return String(text ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" })[c]);
}

function detalheItem(item) {
  const partes = [item.tipo, item.rank && !item.nome.endsWith(` ${item.rank}`) ? `Rank ${item.rank}` : ""];
  if (item.equip?.tipo === "arma") partes.push(`dano ${item.equip.dano}, +${item.equip.tecnica} em técnica`, `${item.equip.classe} (${item.equip.golpe})`);
  if (item.equip?.tipo === "armadura") partes.push(`${item.equip.slot}, DEF ${item.equip.def}`);
  for (const texto of new Set([item.descricao,item.propriedade].filter(Boolean))) partes.push(efeitoDoRank(texto,item));
  return partes.filter(Boolean).join(" · ");
}

function efeitoDoRank(efeito, item) {
  if (!efeito || !/^etiqueta-explosiva-[edcbas]$/i.test(item.catalogId) && !/^Etiqueta Explosiva [EDCBAS]$/i.test(item.nome)) return efeito;
  const rank = String(item.rank || item.nome.match(/\b([EDCBAS])$/i)?.[1] || "").toUpperCase();
  const valores = Object.fromEntries([...efeito.matchAll(/\b([EDCBAS])\s+(\d+)\b/g)].map(([, r, dano]) => [r, dano]));
  if (!valores[rank]) return efeito;
  return efeito.replace(/Dano:\s*E\s+\d+\s*·\s*D\s+\d+\s*·\s*C\s+\d+\s*·\s*B\s+\d+\s*·\s*A\s+\d+\s*·\s*S\s+\d+/, `Dano: ${valores[rank]}`);
}
