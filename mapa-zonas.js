// Camadas extras do mapa mundi: as 22 regiões (data/zonas-mundo.json), locais de coleta (data/craft.json)
// e minas/locais novos (data/coleta-mundo.json), com um painel simples de filtros.
// Arquivo separado do mapa.js: só desenha por cima do #map-stage e liga dois botões na barra do mapa.
(() => {
  const ZONES_URL = "data/zonas-mundo.json?v=errantes1";
  const CRAFT_URL = "data/craft.json?v=revisao1";
  const COLETA_URL = "data/coleta-mundo.json?v=origem1";
  const RANKS = ["E", "D", "C", "B", "A", "S", "SS"];
  // No mapa mundi as regiões ficam neutras (cor de pergaminho) para não confundir com as 8 cores dos territórios das vilas;
  // a categoria aparece pelo símbolo no nome.
  const CAT_ICON = { fogo:"🔥", agua:"💧", ventos:"🌪", relampago:"⚡", pedra:"🪨", terra:"🌱", errante:"◇", mar:"🌊" };
  const KIND = { ervas:{ icon:"🌿", label:"Ervas" }, mina:{ icon:"⛏", label:"Minas" }, novo:{ icon:"◆", label:"Locais novos" },
    vegetais:{ icon:"🍄", label:"Vegetais e recursos" }, madeira:{ icon:"🪵", label:"Madeiras" } };
  const LAYERS = ["regioes", "clas", "paradas", "mercadores", "bandidos", ...Object.keys(KIND)];
  const allLayers = () => Object.fromEntries(LAYERS.map(key => [key, true]));
  const claSlug = value => String(value ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#039;" })[c]);
  const stage = document.getElementById("map-stage");
  const tools = document.querySelector(".map-tools");
  if (!stage || !tools) return;

  const layer = document.createElement("div");
  layer.id = "map-zones";
  stage.prepend(layer);
  const card = document.createElement("div");
  card.id = "map-zone-card"; card.hidden = true;
  stage.append(card);

  // Filtros (lembrados neste navegador): camadas, categoria e rank.
  const filters = Object.assign({ ...allLayers(), categoria:"", rank:"" },
    JSON.parse(localStorage.getItem("mapa-filtros") || "{}"));
  const filterButton = document.createElement("button");
  filterButton.type = "button"; filterButton.className = "map-layer-toggle"; filterButton.textContent = "🔎 Filtros";
  filterButton.setAttribute("aria-expanded", "false");
  const panel = document.createElement("div");
  panel.id = "map-filter-panel"; panel.hidden = true;
  tools.append(filterButton, panel);
  const filterNotice = document.createElement("div");
  filterNotice.id = "map-filter-notice";
  filterNotice.hidden = true;
  const filterNoticeText = document.createElement("span");
  filterNoticeText.setAttribute("role", "status");
  const clearCategory = document.createElement("button");
  clearCategory.type = "button";
  clearCategory.textContent = "Limpar";
  clearCategory.setAttribute("aria-label", "Limpar filtro de categoria");
  filterNotice.append(filterNoticeText, clearCategory);
  tools.closest(".map-toolbar").after(filterNotice);
  // Legenda sempre à vista: cada símbolo do mapa, e tocar nele mostra ou esconde a camada.
  const legend = document.createElement("div");
  legend.id = "map-legend";
  legend.setAttribute("role", "group"); legend.setAttribute("aria-label", "Legenda do mapa");
  filterNotice.after(legend);
  clearCategory.addEventListener("click", () => {
    filters.categoria = "";
    panel.querySelector('[data-f="categoria"]').value = "";
    saveFilters();
  });
  filterButton.addEventListener("click", () => { panel.hidden = !panel.hidden; filterButton.setAttribute("aria-expanded", String(!panel.hidden)); });
  let applyFilters = () => {};
  function saveFilters() { localStorage.setItem("mapa-filtros", JSON.stringify(filters)); applyFilters(); }

  const insideRing = (x, y, ring) => {
    let inside = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [xi, yi] = ring[i], [xj, yj] = ring[j];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  };
  // Par-ou-ímpar entre todos os anéis: o Grande Mar tem furos onde fica a terra.
  const insideArea = (x, y, area) => area.poligonos.filter(ring => insideRing(x, y, ring)).length % 2 === 1;

  // Mesma regra da página Craft e coleta: X-Y do JSON, ou anel provisório dentro da 1ª área da categoria.
  function placePosition(place, places, areas) {
    if (place.posicao) return { ...place.posicao, provisoria:false };
    const siblings = places.filter(other => other.regiao === place.regiao && !other.posicao);
    const home = areas.find(area => area.categoria === place.regiao);
    if (!home) return null;
    const index = siblings.indexOf(place), anchor = home.rotulo;
    const angle = (index / siblings.length) * Math.PI * 2 - Math.PI / 2;
    for (let scale = 1; scale > 0.1; scale -= 0.1) {
      const x = anchor.x + Math.cos(angle) * 6.5 * scale, y = anchor.y + Math.sin(angle) * 9.5 * scale;
      if (insideArea(x, y, home)) return { x, y, provisoria:true };
    }
    return { x:anchor.x, y:anchor.y, provisoria:true };
  }

  function showCard(html, x, y) {
    card.innerHTML = `<button type="button" class="map-zone-card-close" aria-label="Fechar">×</button>${html}`;
    card.style.left = `${x}%`; card.style.top = `${y}%`;
    card.classList.toggle("abre-esquerda", x > 70);
    card.classList.toggle("abre-baixo", y < 20); card.classList.toggle("abre-cima", y > 80);
    card.hidden = false;
  }
  card.addEventListener("click", event => { if (event.target.closest(".map-zone-card-close")) card.hidden = true; event.stopPropagation(); });
  // Fora de modo de rota/posicionamento, tocar no vazio fecha o cartão.
  const busy = () => ["placement-help", "route-help", "fog-help"].some(id => document.getElementById(id)?.hidden === false);
  stage.addEventListener("click", event => { if (!event.target.closest("#map-zones button, #map-zone-card")) card.hidden = true; });

  Promise.all([import("./coleta-regioes.js?v=5"), ...[ZONES_URL, CRAFT_URL, COLETA_URL].map(url => fetch(url).then(r => { if (!r.ok) throw new Error(url); return r.json(); }))])
    .then(([regional, zones, craft, coleta]) => {
      const category = new Map(zones.categorias.map(c => [c.id, c]));
      // Descartar filtros salvos que deixaram de existir no catálogo atual.
      const validCategory = category.has(filters.categoria) ? filters.categoria : "";
      const validRank = RANKS.includes(filters.rank) ? filters.rank : "";
      if (filters.categoria !== validCategory || filters.rank !== validRank) {
        filters.categoria = validCategory;
        filters.rank = validRank;
        saveFilters();
      }
      const areaById = new Map(zones.areas.map(a => [a.id, a]));
      const items = new Map([...coleta.minerios, ...craft.itens].map(i => [i.id, i]));
      const color = () => "#f1e4c3";
      const svg = `<svg class="map-zones-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${zones.areas.map(area =>
        `<path class="map-zone${area.categoria === "errante" ? " errante" : ""}${area.categoria === "mar" ? " mar" : ""}" fill-rule="evenodd" d="${area.poligonos.map(r => "M" + r.map(([x, y]) => `${x} ${y}`).join("L") + "Z").join("")}"/>`).join("")}</svg>`;
      const labels = zones.areas.map(area => `<button type="button" class="map-zone-label${area.categoria === "errante" ? " errante" : ""}" data-zone="${esc(area.id)}"
        style="left:${area.rotulo.x}%;top:${area.rotulo.y}%" title="${esc(category.get(area.categoria).nome)}">${CAT_ICON[area.categoria] || ""} ${esc(area.nome)}</button>`).join("");
      // Todos os pontos: locais de ervas do guia (posição fixa de coleta-mundo), minas e locais novos.
      const points = [
        ...craft.locais.map(place => ({ ...place, kind:"ervas", categoria:place.regiao, ...(coleta.locais_guia[place.id] || {}) })),
        ...coleta.minas.map(m => ({ ...m, kind:"mina" })),
        ...coleta.locais_novos.map(n => ({ ...n, kind:"novo" })),
        ...regional.regionPoints(zones.areas, craft.itens, coleta.faixas)
      ].map(point => ({ ...point, pos:point.posicao ? { ...point.posicao, provisoria:false } : placePosition(point, craft.locais, zones.areas) })).filter(point => point.pos);
      const pointById = new Map(points.map(point => [point.id, point]));
      // Para o mapa.js barrar construção em cima de ponto de coleta (regra dos 10 km).
      // Vegetais e madeira existem na região toda: o pino é só a legenda dela e não barra construção.
      window.SHOGUN_COLETA_PONTOS = points.filter(point => !regional.COLLECT_KINDS[point.kind]).map(point => ({ id:point.id, nome:point.nome, x:point.pos.x, y:point.pos.y, kind:point.kind }));
      const pins = points.map(point => `<button type="button" class="map-collect-pin kind-${point.kind}" data-collect="${esc(point.id)}" style="left:${point.pos.x}%;top:${point.pos.y}%" title="${esc(point.nome)}">${regional.COLLECT_KINDS[point.kind] ? `<i>${KIND[point.kind].icon}</i>` : KIND[point.kind].icon}<span>${esc(point.nome)}</span></button>`).join("");
      // Um ponto por clã regional (data/zonas-mundo.json → clas_pontos); clãs globais não têm ponto.
      const clans = zones.clas_pontos || [];
      // Cada ponto é a base do clã, na escala Povoado (ícone de escala), com nome próprio.
      const clanPins = clans.map((clan, index) => `<button type="button" class="map-clan-pin${clan.bloqueado ? " bloqueado" : ""}" data-clan="${index}" style="left:${clan.x}%;top:${clan.y}%" title="${esc(clan.nome_local || "Clã " + clan.cla)}"><img src="assets/map-icons/vilas/${esc(clan.escala || "povoado")}-vermelho.png" alt=""><span>${esc(clan.nome_local || clan.cla)} · ${esc(clan.cla)}</span></button>`).join("");
      layer.innerHTML = svg + `<div class="map-zone-labels">${labels}</div><div class="map-clan-pins">${clanPins}</div><div class="map-collect-pins">${pins}</div>`;

      panel.innerHTML = `<p class="map-filter-title">Mostrar no mapa</p>
        <label><input type="checkbox" data-f="regioes"> 🗺 Regiões</label>
        <label><input type="checkbox" data-f="clas"> ● Clãs</label>
        <label><input type="checkbox" data-f="paradas"> 🍜 Restaurantes e casas de chá</label>
        <label><input type="checkbox" data-f="mercadores"> 🐂 Mercadores</label>
        <label><input type="checkbox" data-f="bandidos"> ⚔ Territórios de bandidos</label>
        ${Object.entries(KIND).map(([key, k]) => `<label><input type="checkbox" data-f="${key}"> ${k.icon} ${k.label}</label>`).join("")}
        <label>Categoria <select data-f="categoria"><option value="">Todas</option>${zones.categorias.map(c => `<option value="${c.id}">${CAT_ICON[c.id] || ""} ${esc(c.nome)}</option>`).join("")}</select></label>
        <label>Rank <select data-f="rank"><option value="">Todos</option>${RANKS.map(r => `<option>${r}</option>`).join("")}</select></label>
        <button type="button" data-f-reset>Limpar filtros</button>`;
      panel.querySelectorAll("[data-f]").forEach(input => {
        if (input.type === "checkbox") input.checked = filters[input.dataset.f]; else input.value = filters[input.dataset.f];
        input.addEventListener("change", () => { filters[input.dataset.f] = input.type === "checkbox" ? input.checked : input.value; saveFilters(); });
      });
      panel.querySelector("[data-f-reset]").addEventListener("click", () => {
        Object.assign(filters, { ...allLayers(), categoria:"", rank:"" });
        panel.querySelectorAll("[data-f]").forEach(input => { if (input.type === "checkbox") input.checked = true; else input.value = ""; });
        saveFilters();
      });
      const legendCount = kind => points.filter(point => point.kind === kind).length;
      legend.innerHTML = `<strong>Legenda</strong>${[["regioes", "🗺", "Regiões"], ["clas", "🏯", "Clãs"], ["paradas", "🍜", "Restaurantes e casas de chá"], ["mercadores", "🐂", "Mercadores"], ["bandidos", "⚔", "Territórios de bandidos"], ...Object.entries(KIND).map(([key, k]) => [key, k.icon, `${k.label} (${legendCount(key)})`])]
        .map(([key, icon, label]) => `<button type="button" data-layer="${key}" title="Mostrar ou esconder no mapa"><i class="map-legend-icon kind-${key}">${icon}</i>${label}</button>`).join("")}`;
      legend.addEventListener("click", event => {
        const button = event.target.closest("[data-layer]");
        if (!button) return;
        const key = button.dataset.layer;
        filters[key] = !filters[key];
        panel.querySelector(`[data-f="${key}"]`).checked = filters[key];
        saveFilters();
      });
      applyFilters = () => {
        legend.querySelectorAll("[data-layer]").forEach(button => button.setAttribute("aria-pressed", String(filters[button.dataset.layer])));
        const mapView = window.SHOGUN_MAP_VIEW;
        const canSee = point => !mapView || mapView.canSee(point);
        layer.classList.toggle("sem-regioes", !filters.regioes);
        layer.querySelectorAll(".map-zone-label").forEach(label => {
          const a = areaById.get(label.dataset.zone);
          label.classList.toggle("apagada", !!filters.categoria && a.categoria !== filters.categoria);
          label.hidden = !canSee(a.rotulo);
        });
        layer.querySelectorAll(".map-zone").forEach((path, index) => {
          path.classList.toggle("apagada", !!filters.categoria && zones.areas[index].categoria !== filters.categoria);
        });
        layer.querySelectorAll(".map-collect-pin").forEach(pin => {
          const point = pointById.get(pin.dataset.collect);
          pin.hidden = !filters[point.kind] || (filters.categoria && point.categoria !== filters.categoria)
            || (filters.rank && !point.recursos.some(r => r.rank === filters.rank)) || !canSee(point.pos);
        });
        layer.querySelectorAll(".map-clan-pin").forEach(pin => {
          const clan = clans[pin.dataset.clan];
          pin.hidden = !filters.clas || (filters.categoria && clan.categoria !== filters.categoria) || !canSee(clan);
          const own = Boolean(mapView?.ownClan(clan.cla));
          pin.classList.toggle("own-clan", own);
          pin.querySelector("span").textContent = `${own ? "Seu clã · " : ""}${clan.nome_local || clan.cla} · ${clan.cla}`;
        });
        // Restaurantes e casas de chá são marcadores do mapa.js, fora desta camada.
        stage.querySelectorAll('.map-marker[data-type="restaurante"], .map-marker[data-type="casa-de-cha"]').forEach(marker => {
          const area = areaById.get(marker.dataset.area);
          marker.hidden = !filters.paradas || Boolean(filters.categoria && area && area.categoria !== filters.categoria);
        });
        stage.querySelectorAll(".map-marker[data-territory]").forEach(marker => {
          const area = areaById.get(marker.dataset.area);
          marker.hidden = !filters.bandidos || Boolean(filters.categoria && area.categoria !== filters.categoria);
        });
        // Mercadores andam numa camada própria (mercadores.js).
        for (const id of ["map-merchants", "merchant-routes"]) document.getElementById(id)?.classList.toggle("oculto", !filters.mercadores);
        const active = LAYERS.some(key => !filters[key]) || filters.categoria || filters.rank;
        filterButton.classList.toggle("ativo", !!active);
        layer.classList.toggle("com-filtro", !!filters.categoria);
        filterNotice.hidden = !filters.categoria;
        filterNoticeText.textContent = filters.categoria ? `Filtro: ${category.get(filters.categoria).nome}` : "";
        card.hidden = true;
      };
      applyFilters();
      window.addEventListener("map-knowledge-changed", applyFilters);
      window.addEventListener("map-focus-clan", event => {
        if (filters.categoria && filters.categoria !== event.detail.categoria) {
          filters.categoria = "";
          panel.querySelector('[data-f="categoria"]').value = "";
        }
        filters.clas = true;
        panel.querySelector('[data-f="clas"]').checked = true;
        saveFilters();
      });

      layer.addEventListener("click", event => {
        const button = event.target.closest("button");
        if (!button || busy()) return;
        event.stopPropagation();
        if (button.dataset.zone) {
          const area = areaById.get(button.dataset.zone), cat = category.get(area.categoria);
          const neighbors = area.vizinhas.map(id => areaById.get(id)?.nome).filter(Boolean).join(", ");
          showCard(`<p class="map-zone-card-cat">${CAT_ICON[area.categoria] || ""} ${esc(cat.nome)}</p><h3>${esc(area.nome)}</h3>
            <p>${esc(area.descricao)}</p><p class="map-zone-card-small">Faz divisa com: ${esc(neighbors)}</p>
            <a href="craft.html#zona/${encodeURIComponent(area.id)}">Ver na wiki</a>`, area.rotulo.x, area.rotulo.y);
        } else if (button.dataset.clan) {
          const clan = clans[button.dataset.clan], cat = category.get(clan.categoria);
          if (window.SHOGUN_MAP_VIEW) {
            window.SHOGUN_MAP_VIEW.openClan(clan.cla);
            return;
          }
          const leader = clan.lider;
          showCard(`<p class="map-zone-card-cat">Base do clã ${esc(clan.cla)} · Povoado · ${CAT_ICON[clan.categoria] || ""} ${esc(areaById.get(clan.area)?.nome || cat?.nome || "")}</p><h3>${esc(clan.nome_local || clan.cla)}</h3>
            ${clan.descricao ? `<p>${esc(clan.descricao)}</p>` : ""}
            ${clan.bloqueado ? `<p class="map-zone-card-small">Clã bloqueado por enquanto: ainda não dá para criar ficha nele.</p>` : ""}
            ${leader ? `<p><b>Líder (NPC):</b> ${esc(leader.nome)} · nível ${esc(leader.nivel)}<br>${esc(leader.especializacao)}<br><small>${esc(leader.jeito)}</small></p>` : ""}
            <a href="clas.html#${claSlug(clan.cla)}">Ver o clã na wiki</a>`, clan.x, clan.y);
        } else if (button.dataset.collect) {
          const place = pointById.get(button.dataset.collect), cat = category.get(place.categoria), pos = place.pos;
          const kindInfo = regional.COLLECT_KINDS[place.kind];
          if (kindInfo) {
            const found = place.recursos.map(r => items.get(r.item));
            const ranks = regional.RANK_ORDER.map(rank => [rank, found.filter(entry => entry.rank === rank)]).filter(([, rows]) => rows.length);
            showCard(`<p class="map-zone-card-cat">${KIND[place.kind].icon} ${esc(kindInfo.label)} · ${CAT_ICON[place.categoria] || ""} ${esc(cat?.nome || "")}</p><h3>${esc(areaById.get(place.area).nome)}</h3>
              <p class="map-zone-card-small">${found.length} tipos na região; cada mapa dela sorteia alguns (ou nenhum).${place.kind === "vegetais" ? " 🍱 = serve de vegetal no bento." : ""}</p>
              <div class="map-zone-card-list">${ranks.map(([rank, rows]) => `<p><b>Rank ${rank}</b></p><ul>${rows.map(entry => `<li><img src="${esc(entry.loja?.icone || `assets/itens/${entry.id}.png`)}" alt="" loading="lazy"><a href="craft.html#item/${encodeURIComponent(entry.id)}">${esc(entry.nome)}</a>${regional.isBentoVegetable(entry) ? " 🍱" : ""}</li>`).join("")}</ul>`).join("")}</div>
              <a href="craft.html#zona/${encodeURIComponent(place.area)}">Ver a região na wiki</a>`, pos.x, pos.y);
            return;
          }
          const resources = place.recursos.map(r => `<li><b>${esc(r.rank || "")}</b> ${esc(items.get(r.item)?.nome || r.item)}${r.chance ? ` <small>(${esc(r.chance)})</small>` : ""}</li>`).join("");
          showCard(`<p class="map-zone-card-cat">${place.kind === "mina" ? "Mina" : "Local de coleta"} · ${esc(cat?.nome || place.categoria)}${place.area ? ` · ${esc(areaById.get(place.area)?.nome || "")}` : ""}</p><h3>${KIND[place.kind].icon} ${esc(place.nome)}</h3>
            ${place.kind !== "ervas" && place.descricao ? `<p>${esc(place.descricao)}</p>` : ""}
            ${place.perigo ? `<p>Perigo: ${esc(place.perigo)}</p>` : ""}${resources ? `<ul>${resources}</ul>` : ""}
            ${pos.provisoria ? `<p class="map-zone-card-small">Posição provisória dentro da região.</p>` : ""}${place.kind === "novo" ? `<p class="map-zone-card-small">Local novo, proposto para as ervas que o guia deixou sem lugar.</p>` : ""}
            <a href="craft.html#local/${encodeURIComponent(place.id)}">Ver na wiki</a>`, pos.x, pos.y);
        }
      });
    })
    .catch(error => console.warn("Camada de regiões do mapa não carregou:", error));
})();
