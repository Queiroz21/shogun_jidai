// "O que vou levar": o jogador marca itens da bolsa (player_inventory), vê o peso total contra a carga normal
// e o "Copiar ficha em texto" sai com a lista e o peso. Seleção e peso corporal ficam neste navegador (localStorage).
// Peso oficial: armas e armaduras de data/oficios.json e itens comuns de data/kit-inicial.json (peso_kg), achados pelo nome. Bento: 0,6 kg por unidade.
// Os outros itens não têm peso oficial ainda: o jogador informa e o texto copiado avisa.
import { collection, getDocs } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

const fold = text => String(text ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
const kg = value => `${(Math.round(value * 10) / 10).toLocaleString("pt-BR")} kg`;
const PESO_BENTO = 0.6;

let cache = null;
function carregar(db, fichaId) {
  if (cache?.fichaId === fichaId) return cache.promise;
  const promise = Promise.all([
    getDocs(collection(db, "player_inventory", fichaId, "items")).then(snap => snap.docs.map(d => ({ id: d.id, ...d.data() }))).catch(() => []),
    fetch("data/oficios.json?v=travessias1").then(r => r.json()).catch(() => ({})),
    fetch("data/kit-inicial.json?v=travessias1").then(r => r.json()).catch(() => ({})),
    fetch("data/craft.json?v=consumiveis3").then(r => r.json()).catch(() => ({}))
  ]).then(([itens, oficios, kit, craft]) => {
    const pesos = new Map();
    const catalogo = new Map();
    const consumiveis = new Map((craft.itens || []).filter(item => item.tipo === "consumivel")
      .flatMap(item => [[fold(item.id), item], [fold(item.nome), item]]));
    // Itens comuns do kit inicial (kunai/shuriken comuns, bomba de fumaça, etiqueta, pomada, antídoto) também têm peso oficial.
    for (const e of [...(oficios.armas || []), ...(oficios.armaduras || []), ...(oficios.bentos || []), ...(oficios.pocoes || []), ...(oficios.pergaminhos || []), ...(kit.comum || []), ...(kit.extras || []).flatMap(x => x.itens || [])]) {
      for (const key of [e.nome, e.id, e.nome_planilha].filter(Boolean)) {
        catalogo.set(fold(key), e);
        if (e.peso_kg) pesos.set(fold(key), e.peso_kg);
      }
    }
    const grupos = new Map();
    for (const item of itens) {
      if (item.vendido || item.forSale || item.consumido) continue;
      const nome = item.nome || item.name || "Item";
      const g = grupos.get(nome) || { nome, qtd: 0, tipo: item.type || "", rank: item.ranking || item.rank || "", catalogId: item.catalogId || "", descricao: item.descricao || item.description || "", propriedade: item.propriedade || "", atk: item.atk, def: item.def };
      g.qtd += Math.max(1, Number(item.quantidade) || 1);
      grupos.set(nome, g);
    }
    for (const g of grupos.values()) {
      const entrada = catalogo.get(fold(g.catalogId)) ?? catalogo.get(fold(g.nome));
      const consumivel = consumiveis.get(fold(g.catalogId).replace(/^(basico-|oficio-)/, "")) ?? consumiveis.get(fold(g.nome));
      g.tipo ||= entrada?.type || (entrada?.atk != null ? "Arma" : entrada?.def != null ? "Armadura" : entrada?.porcoes != null ? "Bento" : "");
      g.rank ||= entrada?.rank || "";
      g.descricao ||= entrada?.descricao || "";
      if (entrada?.porcoes != null && entrada.alcance) g.descricao = entrada.alcance;
      if (consumivel) g.descricao = consumivel.funcao;
      g.propriedade ||= entrada?.propriedade || "";
      g.atk ??= entrada?.atk;
      g.def ??= entrada?.def;
      const oficial = pesos.get(fold(g.nome)) ?? pesos.get(fold(g.catalogId));
      if (oficial) { g.peso = oficial; g.oficial = true; }
      else if (fold(g.tipo) === "bento" || fold(g.nome).startsWith("bento")) { g.peso = PESO_BENTO; g.oficial = true; }
      else { g.peso = null; g.oficial = false; }
    }
    return [...grupos.values()].sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
  });
  cache = { fichaId, promise };
  return promise;
}

function lerEstado(fichaId) {
  try { return JSON.parse(localStorage.getItem(`carga:${fichaId}`)) || {}; } catch { return {}; }
}
function salvarEstado(fichaId, estado) {
  try { localStorage.setItem(`carga:${fichaId}`, JSON.stringify(estado)); } catch { /* navegador sem espaço: segue sem salvar */ }
}

export async function setupCarga({ db, fichaId, forca, sheet, anchor }) {
  let box = document.getElementById("profile-carga");
  if (!box) {
    box = document.createElement("details");
    box.id = "profile-carga";
    box.className = "attributes-section carga-box";
    box.open = true;
    anchor.before(box);
  }
  box.innerHTML = `<summary>O que vou levar</summary><p class="carga-ajuda">Carregando a bolsa…</p>`;
  const grupos = await carregar(db, fichaId);
  const estado = lerEstado(fichaId);
  estado.sel ??= {};
  estado.pesoInformado ??= {};

  const temFor = Number.isFinite(forca) && forca > 0;
  box.innerHTML = `<summary>O que vou levar</summary>
    <p class="carga-ajuda">Marque o que o personagem leva na cena para ver o peso. O "Copiar ficha em texto" sai com esta lista.
      Armas, armaduras e bentos já têm peso; nos outros itens, informe o peso de cada unidade.</p>
    <label class="carga-corpo">Peso corporal (kg)
      <input type="text" id="carga-peso-corporal" inputmode="numeric" pattern="[0-9]*" maxlength="3" value="${Number(estado.pesoCorporal) || ""}" placeholder="ex.: 70">
    </label>
    ${grupos.length ? `<div class="carga-scroll"><table class="carga-tabela">
      <thead><tr><th scope="col">Levar</th><th scope="col">Item</th><th scope="col">Qtd.</th><th scope="col">Peso un.</th><th scope="col">Subtotal</th></tr></thead>
      <tbody>${grupos.map((g, i) => `<tr data-i="${i}">
        <td><input type="checkbox" class="carga-levar" aria-label="Levar ${escapar(g.nome)}"></td>
        <td class="carga-item"><strong>${escapar(g.nome)}</strong>${detalheItem(g) ? `<small>${escapar(detalheItem(g))}</small>` : ""}</td>
        <td><input type="text" class="carga-qtd" inputmode="numeric" pattern="[0-9]*" maxlength="4" value="1" aria-label="Quantidade (de 1 a ${g.qtd})"> <small>de ${g.qtd}</small></td>
        <td>${g.oficial ? kg(g.peso) : `<input type="text" class="carga-peso" inputmode="decimal" maxlength="6" placeholder="kg" aria-label="Peso de uma unidade (kg)">`}</td>
        <td class="carga-sub">—</td></tr>`).join("")}</tbody></table></div>`
      : `<p>A bolsa está vazia. Itens comprados na loja ou dados pela ADM aparecem aqui.</p>`}
    <p class="carga-total" role="status"></p>`;

  const rows = [...box.querySelectorAll("tbody tr")];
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
    box.querySelector(".carga-total").innerHTML = `<b>Peso levado: ${kg(total)}</b>${semPeso ? ` · ${semPeso} item(ns) sem peso informado` : ""}<br>${escapar(linhaCarga)}`;

    sheet.cargaTexto = () => levados.length ? [
      "Itens levados",
      ...levados.map(l => `- ${l.nome} ×${l.qtd} de ${l.total} — ${l.peso === null ? "sem peso informado" : `${kg(l.peso * l.qtd)}${l.oficial ? "" : " (peso informado pelo jogador)"}`}`),
      `Peso total: ${kg(total)}${normal ? ` de ${kg(normal)} de carga normal (${pct}%)${total > normal ? " — acima da carga normal" : ""}` : ""}`
    ].join("\n") : "";
  };
  // Só números: quantidade e peso corporal aceitam dígitos; peso do item aceita dígitos e uma vírgula/ponto. Nada negativo.
  box.addEventListener("input", event => {
    const campo = event.target;
    if (campo.matches(".carga-qtd, #carga-peso-corporal")) campo.value = campo.value.replace(/\D/g, "");
    else if (campo.matches(".carga-peso")) campo.value = campo.value.replace(/[^\d.,]/g, "").replace(/([.,].*)[.,]/g, "$1");
    calcular();
  });
  box.addEventListener("change", event => {
    const campo = event.target;
    if (campo.matches(".carga-qtd")) {
      const g = grupos[campo.closest("tr").dataset.i];
      campo.value = String(Math.min(g.qtd, Math.max(1, Math.floor(Number(campo.value) || 1))));
    }
    calcular();
  });
  calcular();
}

function escapar(text) {
  return String(text ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" })[c]);
}

function detalheItem(item) {
  const partes = [item.tipo, item.rank && !item.nome.endsWith(` ${item.rank}`) ? `Rank ${item.rank}` : ""];
  if (Number.isFinite(Number(item.atk)) && item.atk !== undefined) partes.push(`ATK ${item.atk}`);
  if (Number.isFinite(Number(item.def)) && item.def !== undefined) partes.push(`DEF ${item.def}`);
  const efeito = efeitoDoRank(item.propriedade || item.descricao, item);
  if (efeito) partes.push(efeito.length > 105 ? `${efeito.slice(0, 102).trimEnd()}…` : efeito);
  return partes.filter(Boolean).join(" · ");
}

function efeitoDoRank(efeito, item) {
  if (!efeito || !/^etiqueta-explosiva-[edcbas]$/i.test(item.catalogId) && !/^Etiqueta Explosiva [EDCBAS]$/i.test(item.nome)) return efeito;
  const rank = String(item.rank || item.nome.match(/\b([EDCBAS])$/i)?.[1] || "").toUpperCase();
  const valores = Object.fromEntries([...efeito.matchAll(/\b([EDCBAS])\s+(\d+)\b/g)].map(([, r, dano]) => [r, dano]));
  if (!valores[rank]) return efeito;
  return efeito.replace(/Dano:\s*E\s+\d+\s*·\s*D\s+\d+\s*·\s*C\s+\d+\s*·\s*B\s+\d+\s*·\s*A\s+\d+\s*·\s*S\s+\d+/, `Dano: ${valores[rank]}`);
}
