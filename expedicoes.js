import { ranks, encounterRanks, locais, areaRanks, hpRange, buildEnemy, reward, saleValue } from "./expedicoes-modelo.js?v=revisao1";
import { animalsFor, carnes, rollScene } from "./encontros-animais.js?v=revisao1";
import { observeSession, db } from "./oauth.js";
import { doc, getDoc, serverTimestamp, setDoc } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { missionPay, ryous } from "./economia-exploracao.js";

const form = document.getElementById("expedition-form");
const areaInput = document.getElementById("expedition-area");
const rankInput = document.getElementById("expedition-rank");
const objective = document.getElementById("expedition-objective");
const kindInput = document.getElementById("expedition-kind");
const party = document.getElementById("expedition-party");
const status = document.getElementById("expedition-status");
const result = document.getElementById("expedition-result");
const roll = document.getElementById("expedition-roll");
const login = document.getElementById("expedition-login");
const payment = document.getElementById("expedition-reward");
const escape = value => String(value).replace(/[&<>"']/g, char =>
  ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" })[char]);
const money = value => new Intl.NumberFormat("pt-BR").format(value);
const cooldown = 10 * 60 * 1000;
let session, nextRoll = 0, rolling = false;
const rollRef = uid => doc(db, "expedition_rolls", uid);
const encounterKey = uid => "shogun-jidai:ultimo-encontro:" + uid;

function saveEncounter(uid, encounter) {
  try {
    localStorage.setItem(encounterKey(uid), JSON.stringify(encounter));
    return true;
  } catch {
    return false;
  }
}
const quote = document.getElementById("sale-quote");
const conserved = document.getElementById("sale-conserved");
const demand = document.getElementById("sale-demand");
const saleTotal = document.getElementById("sale-total");
function updateSale() {
  if (!quote.validity.valid || !Number.isInteger(quote.valueAsNumber)) {
    saleTotal.textContent = "Informe uma cotação inteira para o lote.";
    return;
  }
  const sale = saleValue(quote.valueAsNumber, conserved.checked, demand.checked);
  saleTotal.textContent = `Venda estimada: ${money(sale.total)} ryous (+${sale.bonus}% sobre a cotação). Pagamento da missão calculado à parte.`;
}
for (const field of [quote, conserved, demand]) field.addEventListener("input", updateSale);
updateSale();
const objectives = {
  coleta:"Escolham o item e descrevam como o conseguiram. Na coleta direta, a ADM sorteia a quantidade por ninja dentro do limite do rank, mesmo em missão. Com um NPC, proponham o lote e a contrapartida para avaliação da ADM. Um recurso de rank maior encontrado no caminho pode ser coletado na mesma cena, com maior chance de falha. Registrem o lote e o transporte.",
  pesca:"Escolham o habitat e usem utensílios mundanos ou um Jutsu compatível. Registrem o ponto de pesca e o lote transportado.",
  caca:"Rastreiem uma presa do habitat local e registrem a captura, o rendimento e como foi conservado.",
  reconhecimento:"Declarem o Dōjutsu, a Skill ou o Jutsu usado na análise. Registrem o que descobriram e a evidência que conseguiram trazer."
};
function enemyCard(foe, index, track = false) {
  return `<article>
    <h3>${track ? `${index + 1}. ` : ""}${escape(foe.nome)}</h3>
    <p>Rank ${foe.rank} · Nível ${foe.nivel}</p>
    <p>${escape(foe.perfil)}</p>
    <p><strong>${Object.entries(foe.recursos).map(([name, value]) => `${name} ${value}`).join(" · ")}</strong></p>
    <p>${Object.entries(foe.atributos).map(([name, value]) => `${name.toUpperCase()} ${value}`).join(" · ")}</p>
    <p>${escape(foe.equipamento)} · Deslocamento de até ${foe.passo} casas. Guarda válida: reduz de 1 até ${foe.guarda} HP, com teto de metade do dano antes do mínimo.</p>
    <p>Ataque físico adjacente: ${foe.physical} HP · 3 VIG.</p>
    ${foe.jutsu ? `<p><strong>${escape(foe.jutsu.nome)}</strong> · ${escape(foe.jutsu.alcance)} ${foe.jutsu.dano} HP · ${foe.jutsu.chakra} CH.</p>` : ""}
    ${track ? trackFields(foe, index, ["HP", "Chakra", "Vigor"]) : ""}
  </article>`;
}
function trackFields(foe, index, resources) {
  return `<fieldset class="encounter-track">
      <legend>Recursos atuais do adversário ${index + 1}</legend>
      ${resources.map(resource => `<label>${resource}
        <input type="number" min="0" step="1" value="${foe.recursos[resource]}" data-resource="${resource}"${resource === "HP" && foe.perda ? ` data-perda="${foe.perda}"` : ""}>
      </label>`).join("")}
      ${foe.perda ? `<label class="expedition-check"><input type="checkbox" data-antidoto> Recebeu antídoto</label>` : ""}
      <p data-enemy-state role="status"></p>
    </fieldset>`;
}
const animalTile = id => `assets/oficios/tiles/${id}.png?v=${id.startsWith("caca-errante-") ? "fauna-errante1" : "oficios3"}`;
const itemLink = (id, name) => `<a href="craft.html#item/${encodeURIComponent(id)}">${escape(name)}</a>`;
function animalCard(beast, index) {
  const { problema, recursos, maximo } = beast;
  const amount = name => recursos[name] === maximo[name] ? `${name} ${maximo[name]}` : `${name} ${recursos[name]} de ${maximo[name]}`;
  return `<article class="encounter-animal">
    <h3><img src="${escape(animalTile(beast.animal.tile))}" width="34" height="34" alt="">${index + 1}. <a href="oficios.html#animal/${encodeURIComponent(beast.animal.id)}">${escape(beast.nome)}</a></h3>
    <p>Animal · Rank ${beast.rank} · Nível ${beast.nivel} · <strong class="encounter-problem">${escape(problema.nome)}</strong></p>
    <p>${escape(beast.animal.comportamento)}.</p>
    <p>${escape(beast.reacao)}</p>
    <p><strong>${amount("HP")} · ${amount("Vigor")}</strong></p>
    <p>${Object.entries(beast.atributos).map(([name, value]) => `${name.toUpperCase()} ${value}`).join(" · ")}</p>
    <p>${beast.passo ? `Deslocamento de até ${beast.passo} casas.` : "Preso: não sai do lugar."} ${beast.guarda ? `Guarda de até ${beast.guarda} HP.` : "Não se defende."}</p>
    <p>${escape(beast.golpe)} adjacente: ${beast.dano} HP · 3 VIG.${beast.veneno ? ` ${itemLink(beast.veneno.id, "Veneno")}: ${escape(beast.veneno.texto)}.` : ""}</p>
    ${beast.perda ? `<p>Perde ${beast.perda} HP a cada rodada até receber ${itemLink(...beast.antidoto)}.</p>` : ""}
    ${trackFields(beast, index, ["HP", "Vigor"])}
  </article>`;
}
function animalScene({ animal, problema, crias, animais }) {
  return `<div class="encounter-scene">
    <h3>${animais.length > 1 ? `${animais.length} animais` : "Um animal"}: ${escape(animal.nome)} · ${escape(problema.nome)}</h3>
    <p><strong>O que o grupo percebe:</strong> ${escape(problema.sinal)}${crias ? ` ${crias > 1 ? `São ${crias} crias, que não lutam` : "É uma cria, que não luta"}.` : ""}${animais.length > 1 && !problema.todos && problema.id !== "saudavel" ? " Só o primeiro animal está assim. O resto do bando está inteiro." : ""}</p>
    <p><strong>Saída sem matar:</strong> ${escape(problema.saida)}${animal.errante && problema.id !== "saudavel" ? " Em território errante, primeiro é preciso conter o animal." : ""}</p>
    <p><strong>Se for abatido:</strong> ${animal.comestivel ? carnes[problema.carne] : "Este animal não é comestível. As partes seguem como na página dele."} Nada entra na bolsa sem a cena aprovada.</p>
  </div>`;
}

const catalogRank = document.getElementById("encounter-catalog-rank");
const catalog = document.getElementById("encounter-catalog");
const catalogNote = document.getElementById("encounter-catalog-note");
catalogRank.append(...encounterRanks.map(rank => new Option(`Rank ${rank}`, rank)));
function renderEnemyCatalog() {
  const { nivel, niveis } = ranks[catalogRank.value];
  catalogNote.textContent = `Fichas de exemplo no nível ${nivel}. Na roleta, cada adversário sai com nível sorteado de ${niveis.join(" a ")}, e os atributos, o HP e o dano mudam junto.`;
  catalog.innerHTML = Array.from({ length:4 }, (_, index) => enemyCard(buildEnemy(catalogRank.value, index), index)).join("");
}
catalogRank.addEventListener("change", renderEnemyCatalog);
renderEnemyCatalog();
const getJson = async url => {
  const response = await fetch(url);
  if (!response.ok) throw new Error("Dados indisponíveis.");
  return response.json();
};

async function start() {
  const [world, gathering, trades] = await Promise.all([
    getJson("data/zonas-mundo.json"), getJson("data/coleta-mundo.json"), getJson("data/oficios.json")
  ]);
  const zones = new Map(world.areas.map(area => [area.id, area]));
  function updatePayment() {
    const selected = rankInput.value;
    if (!selected) {
      payment.textContent = "A área não tem rank definido para esta missão.";
      return;
    }
    const { piso, total, bonus } = reward(selected, form.querySelectorAll("[name=feito]:checked").length);
    if (piso == null) {
      payment.textContent = "Piso e recompensa: ?";
      return;
    }
    payment.textContent = `Piso do grupo: ${money(piso)} ryous. Com os feitos marcados: ${money(total)} (+${bonus}%). Sujeito à validação da mesa.`;
  }

  function updateArea() {
    const area = zones.get(areaInput.value);
    rankInput.replaceChildren(...areaRanks(area.id, gathering.faixas).map(rank => new Option(`Rank ${rank}`, rank)));
    const huntingUnavailable = area.id.startsWith("mar-");
    objective.querySelector('[value="caca"]').disabled = huntingUnavailable;
    if (huntingUnavailable && objective.value === "caca") objective.value = "reconhecimento";
    updateAvailability();
  }

  const poolOf = () => animalsFor(zones.get(areaInput.value), rankInput.value, trades.animais, objective.value);
  // Sem fauna cadastrada para a área e o rank (Grande Mar, por exemplo), só saem ninjas.
  function updateKinds() {
    const empty = !poolOf().length;
    for (const value of ["animais", "ambos"]) kindInput.querySelector(`[value="${value}"]`).disabled = empty;
    if (empty && ["animais", "ambos"].includes(kindInput.value)) kindInput.value = "surpresa";
  }

  function updateAvailability() {
    updateKinds();
    updateRollStatus();
    updatePayment();
  }

  function updateRollButton() {
    const left = Math.max(0, Math.ceil((nextRoll - Date.now()) / 1000));
    const eligible = encounterRanks.includes(rankInput.value);
    roll.disabled = !session || !eligible || rolling || left > 0;
    roll.textContent = left ? `Próximo sorteio em ${Math.floor(left / 60)}m ${left % 60}s` : "Sortear encontro";
  }
  function updateRollStatus() {
    updateRollButton();
    status.textContent = !encounterRanks.includes(rankInput.value) ? "Ranks A e S exigem um encontro preparado pela mesa."
      : !session ? "Entre na sua conta para sortear. As fichas podem ser consultadas abaixo."
      : kindInput.value !== "ninjas" && !poolOf().length ? "Sem fauna cadastrada para esta área e rank: saem só ninjas."
      : "Até cinco ninjas por jogador, com limite de 30 por encontro. Animais saem sozinhos ou em bando.";
  }
  function restoreEncounter(uid, raw, local) {
    try {
      const saved = JSON.parse(raw);
      if (!saved || !zones.has(saved.areaId) || !encounterRanks.includes(saved.rank)
          || !Object.hasOwn(objectives, saved.chosenObjective)) return null;
      if (local && local.rolledAt === saved.rolledAt) return local;
      renderEncounter(uid, saved);
      return saved;
    } catch {
      // Uma cópia inválida não deve impedir o próximo sorteio.
      result.replaceChildren();
      result.hidden = true;
      return null;
    }
  }

  let sessionRevision = 0;
  observeSession(async user => {
    const revision = ++sessionRevision;
    session = null;
    nextRoll = 0;
    result.hidden = true;
    result.replaceChildren();
    login.hidden = Boolean(user);
    updateRollStatus();
    if (!user) return;
    let local;
    try { local = restoreEncounter(user.uid, localStorage.getItem(encounterKey(user.uid))); } catch {}
    try {
      const saved = await getDoc(rollRef(user.uid));
      if (revision !== sessionRevision) return;
      session = user;
      const data = saved.data();
      nextRoll = (data?.rolledAt?.toMillis() ?? -cooldown) + cooldown;
      if (data?.encounter) {
        const remote = restoreEncounter(user.uid, data.encounter, local);
        if (remote && remote !== local) saveEncounter(user.uid, remote);
      }
      updateRollStatus();
    } catch (error) {
      console.error(error);
      if (revision === sessionRevision) status.textContent = "Não foi possível consultar o intervalo de sorteio.";
    }
  });
  setInterval(() => {
    if (session && nextRoll) updateRollButton();
  }, 1000);

  areaInput.append(...world.areas.map(area => new Option(area.nome, area.id)));
  const requested = new URLSearchParams(location.search).get("area");
  if (zones.has(requested)) areaInput.value = requested;
  areaInput.addEventListener("change", updateArea);
  rankInput.addEventListener("change", updateAvailability);
  form.addEventListener("change", event => {
    if (event.target.name === "feito") updatePayment();
    else if (event.target === objective || event.target === kindInput) updateAvailability();
  });

  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (roll.disabled || !form.reportValidity()) return;
    const area = zones.get(areaInput.value);
    const rank = rankInput.value;
    const scene = rollScene({ mode:kindInput.value, objective:objective.value, rank, party:party.valueAsNumber, pool:poolOf() });
    const player = session;
    const revision = sessionRevision;
    const chosenObjective = objective.value;
    const encounter = { rolledAt:Date.now(), areaId:area.id, rank, chosenObjective, scene, round:1 };
    const inputs = [areaInput, rankInput, party, objective, kindInput];
    inputs.forEach(input => { input.disabled = true; });
    rolling = true;
    updateRollStatus();
    try {
      await setDoc(rollRef(player.uid), { rolledAt:serverTimestamp(), encounter:JSON.stringify(encounter) });
      if (revision === sessionRevision) nextRoll = Date.now() + cooldown;
    } catch (error) {
      console.error(error);
      try {
        const saved = await getDoc(rollRef(player.uid));
        if (revision === sessionRevision) nextRoll = (saved.data()?.rolledAt?.toMillis() ?? -cooldown) + cooldown;
      } catch (readError) { console.error(readError); }
      if (revision === sessionRevision) status.textContent = "Não foi possível sortear. Confira o intervalo e tente depois.";
      return;
    } finally {
      rolling = false;
      inputs.forEach(input => { input.disabled = false; });
      updateRollButton();
    }
    if (revision !== sessionRevision) return;
    saveEncounter(player.uid, encounter);
    renderEncounter(player.uid, encounter);
    status.textContent = "Encontro salvo na sua conta. A rodada e os recursos atuais ficam neste navegador.";
  });

  function renderEncounter(uid, encounter) {
    const { areaId, rank, chosenObjective, scene } = encounter;
    const area = zones.get(areaId);
    const { foes, beasts, ligacao } = scene;
    const animals = beasts?.animais || [], total = foes.length + animals.length;
    const anchors = [...gathering.minas, ...gathering.locais_novos].filter(place => place.area === area.id);
    const targets = chosenObjective === "caca" ? trades.animais.filter(entry => entry.regiao === area.categoria && entry.rank === rank && (!entry.areas?.length || entry.areas.includes(area.id)))
      : chosenObjective === "pesca" ? trades.peixes.filter(entry =>
        entry.rank === rank && (entry.areas?.includes(area.id) ||
          (!area.id.startsWith("mar-") && !entry.areas?.length && entry.agua === "doce" && entry.regiao === area.categoria))) : [];
    const bento = trades.bentos.find(entry => entry.regiao === area.categoria && entry.rank === rank);
    result.innerHTML = `<p><strong>Último encontro da conta</strong></p>
      <h2 id="expedition-result-title">${escape(foes.length ? locais[area.id] : `Encontro com animais: ${area.nome}`)}</h2>
      <p>${escape(area.nome)} · Rank ${rank} · ${total} adversário(s)</p>
      <p>${escape(objectives[chosenObjective])}</p>
      ${beasts ? animalScene(beasts) : ""}
      ${ligacao ? `<p><strong>Ninjas e animais juntos:</strong> ${escape(ligacao)}</p>` : ""}
      ${targets.length ? `<p>Alvos no catálogo: ${targets.slice(0, 6).map(entry =>
        `<a href="oficios.html#${chosenObjective === "pesca" ? "peixe" : "animal"}/${encodeURIComponent(entry.id)}">${escape(entry.nome)}</a>`).join(", ")}.</p>` : ""}
      <p class="expedition-links"><a href="craft.html#zona/${encodeURIComponent(area.id)}">Consultar região e recursos</a>
        ${anchors.map(place => `<a href="craft.html#local/${encodeURIComponent(place.id)}">${escape(place.nome)}</a>`).join("")}
        <a href="oficios.html${bento ? "#bento/" + encodeURIComponent(bento.id) : "#bentos"}">Ver ${bento ? "bento regional de referência" : "opções de bento"}</a>
      </p>
      <p class="encounter-round"><strong id="encounter-round">Rodada 1</strong>
        <button type="button" id="encounter-next">Próxima rodada</button></p>
      <div class="encounter-enemies">${animals.map(animalCard).join("")}${foes.map((foe, index) => enemyCard(foe, animals.length + index, true)).join("")}</div>`;
    const fields = [...result.querySelectorAll("input")];
    const roundLabel = result.querySelector("#encounter-round");
    roundLabel.textContent = `Rodada ${encounter.round}`;
    fields.forEach((field, index) => {
      const value = encounter.values?.[index];
      if (value === undefined) return;
      if (field.type === "checkbox") field.checked = value === true;
      else field.value = value;
    });
    function saveProgress() {
      // Outra aba pode ter feito um novo sorteio desde que esta ficha foi aberta.
      try {
        const latest = JSON.parse(localStorage.getItem(encounterKey(uid)));
        if (latest?.rolledAt !== encounter.rolledAt) return;
      } catch {
        return;
      }
      encounter.values = fields.map(field => field.type === "checkbox" ? field.checked : field.value);
      if (!saveEncounter(uid, encounter)) status.textContent = "Não foi possível salvar o progresso neste navegador.";
    }
    result.querySelector("#encounter-next").addEventListener("click", () => {
      roundLabel.textContent = `Rodada ${++encounter.round}`;
      // Animal envenenado perde HP sozinho a cada rodada, até alguém marcar o antídoto.
      for (const hp of result.querySelectorAll("[data-perda]")) {
        if (hp.closest("fieldset").querySelector("[data-antidoto]").checked) continue;
        hp.value = Math.max(0, (hp.valueAsNumber || 0) - Number(hp.dataset.perda));
        hp.dispatchEvent(new Event("input"));
      }
      saveProgress();
    });
    for (const hp of result.querySelectorAll('[data-resource="HP"]')) {
      const updateState = () => {
        hp.closest("fieldset").querySelector("[data-enemy-state]").textContent = hp.valueAsNumber === 0 ? "Derrotado" : "";
      };
      hp.addEventListener("input", updateState);
      updateState();
    }
    fields.forEach(field => field.addEventListener("input", saveProgress));
    result.hidden = false;
  }

  document.getElementById("expedition-scale").innerHTML = `<table>
    <thead><tr><th>Rank</th><th>Nível típico</th><th>HP baixo / médio / alto</th><th>Piso do grupo</th></tr></thead>
    <tbody>${Object.entries(ranks).map(([rank, rule]) => `<tr><th scope="row">${rank}</th><td>${rule.nivel} (${rule.niveis.join("–")})</td><td>${hpRange(rule.nivel).join(" / ")}</td><td>${ryous(missionPay[rank]?.[0])}</td></tr>`).join("")}</tbody>
  </table>`;
  updateArea();
}

start().catch(error => {
  console.error(error);
  status.textContent = "Não foi possível carregar as regiões. Recarregue a página.";
});
