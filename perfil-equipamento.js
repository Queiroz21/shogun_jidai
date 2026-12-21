// Equipamento levado pela ficha: escolhe armas e armaduras do catálogo de ofícios
// (ou itens livres), soma o peso e gera o trecho usado em "Copiar ficha em texto".
// A lista fica salva no navegador, por ficha.

const kg = value => `${(Math.round(value * 100) / 100).toLocaleString("pt-BR")} kg`;

let items = [];
let storageKey = null;
let catalog = null;
let catalogPromise = null;

function save() {
  if (!storageKey) return;
  try { localStorage.setItem(storageKey, JSON.stringify(items)); } catch { /* armazenamento indisponível */ }
}

function load(fichaId) {
  storageKey = `shogun-equipamento-${fichaId}`;
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "[]");
    items = Array.isArray(saved) ? saved.filter(item => item && typeof item.nome === "string") : [];
  } catch {
    items = [];
  }
}

function describe(entry) {
  if (entry.tipo === "arma") return `${entry.tipo_desc || "Arma"} · rank ${entry.rank} · ${entry.classe} · ATK +${entry.atk}`;
  return `${entry.peca || "Armadura"} (${entry.slot || "peça"}) · rank ${entry.rank} · DEF ${entry.def}`;
}

function loadCatalog() {
  catalogPromise ??= fetch("data/oficios.json")
    .then(response => {
      if (!response.ok) throw new Error(String(response.status));
      return response.json();
    })
    .then(data => {
      const toEntry = tipo => item => ({ ...item, tipo, label: `${item.nome} — ${tipo === "arma" ? "arma" : "armadura"} ${item.rank}` });
      catalog = [
        ...(data.armas || []).map(toEntry("arma")),
        ...(data.armaduras || []).map(toEntry("armadura"))
      ].filter(entry => Number.isFinite(Number(entry.peso_kg)));
      return catalog;
    });
  return catalogPromise;
}

export function totalWeight() {
  return items.reduce((sum, item) => sum + (Number(item.peso_kg) || 0) * (Number(item.qtd) || 1), 0);
}

export function equipmentText() {
  if (!items.length) return "";
  return [
    "",
    "Equipamento levado",
    ...items.map(item => {
      const qtd = Number(item.qtd) || 1;
      const detail = item.detalhe ? ` (${item.detalhe})` : "";
      return `- ${item.nome}${detail}${qtd > 1 ? ` ×${qtd}` : ""}: ${kg((Number(item.peso_kg) || 0) * qtd)}`;
    }),
    `Peso total: ${kg(totalWeight())}`
  ].join("\n");
}

export function setupEquipment(fichaId) {
  load(fichaId);
  const panel = document.getElementById("profile-equipment");
  const search = document.getElementById("equipment-search");
  const options = document.getElementById("equipment-options");
  const qty = document.getElementById("equipment-qty");
  const addButton = document.getElementById("equipment-add");
  const customName = document.getElementById("equipment-custom-name");
  const customWeight = document.getElementById("equipment-custom-weight");
  const customButton = document.getElementById("equipment-custom-add");
  const rows = document.getElementById("equipment-rows");
  const total = document.getElementById("equipment-total");
  const feedback = document.getElementById("equipment-feedback");
  if (!panel) return;

  const render = () => {
    rows.replaceChildren();
    for (const [index, item] of items.entries()) {
      const row = rows.insertRow();
      const name = row.insertCell();
      const strong = document.createElement("strong");
      strong.textContent = item.nome;
      name.append(strong);
      if (item.detalhe) {
        const small = document.createElement("small");
        small.textContent = item.detalhe;
        name.append(document.createElement("br"), small);
      }
      const qtyCell = row.insertCell();
      const qtyInput = document.createElement("input");
      qtyInput.type = "number";
      qtyInput.min = "1";
      qtyInput.step = "1";
      qtyInput.value = item.qtd || 1;
      qtyInput.setAttribute("aria-label", `Quantidade de ${item.nome}`);
      qtyInput.onchange = () => {
        item.qtd = Math.max(1, Math.floor(Number(qtyInput.value) || 1));
        save();
        render();
      };
      qtyCell.append(qtyInput);
      row.insertCell().textContent = kg((Number(item.peso_kg) || 0) * (Number(item.qtd) || 1));
      const removeCell = row.insertCell();
      const remove = document.createElement("button");
      remove.type = "button";
      remove.textContent = "Tirar";
      remove.setAttribute("aria-label", `Tirar ${item.nome}`);
      remove.onclick = () => {
        items.splice(index, 1);
        save();
        render();
      };
      removeCell.append(remove);
    }
    rows.closest("table").hidden = !items.length;
    total.textContent = items.length
      ? `Peso total levado: ${kg(totalWeight())}`
      : "Nenhum item escolhido ainda.";
  };

  const fillOptions = () => loadCatalog().then(list => {
    options.replaceChildren(...list.map(entry => {
      const option = document.createElement("option");
      option.value = entry.label;
      return option;
    }));
  }).catch(() => {
    feedback.textContent = "Não foi possível carregar o catálogo de armas e armaduras. Use o item livre.";
  });

  panel.addEventListener("toggle", () => { if (panel.open) fillOptions(); });
  search.addEventListener("focus", fillOptions, { once: true });

  addButton.onclick = async () => {
    feedback.textContent = "";
    const list = catalog ?? await loadCatalog().catch(() => null);
    const typed = search.value.trim().toLowerCase();
    const entry = list?.find(item => item.label.toLowerCase() === typed)
      ?? list?.find(item => item.nome.toLowerCase() === typed);
    if (!entry) {
      feedback.textContent = "Escolha um item da lista de sugestões.";
      return;
    }
    const amount = Math.max(1, Math.floor(Number(qty.value) || 1));
    const existing = items.find(item => item.id === entry.id);
    if (existing) existing.qtd = (Number(existing.qtd) || 1) + amount;
    else items.push({ id: entry.id, nome: entry.nome, detalhe: describe(entry), peso_kg: Number(entry.peso_kg), qtd: amount });
    search.value = "";
    qty.value = "1";
    save();
    render();
  };

  customButton.onclick = () => {
    feedback.textContent = "";
    const nome = customName.value.trim();
    const peso = Number(String(customWeight.value).replace(",", "."));
    if (!nome || !Number.isFinite(peso) || peso < 0) {
      feedback.textContent = "Dê um nome e um peso em kg (pode ser 0) para o item livre.";
      return;
    }
    items.push({ id: null, nome: nome.slice(0, 80), detalhe: "item livre", peso_kg: peso, qtd: 1 });
    customName.value = "";
    customWeight.value = "";
    save();
    render();
  };

  render();
}
