// Camadas extras do mapa mundi: as 22 regiões (data/zonas-mundo.json) e os locais de coleta (data/craft.json).
// Arquivo separado do mapa.js: só desenha por cima do #map-stage e liga dois botões na barra do mapa.
(() => {
  const ZONES_URL = "data/zonas-mundo.json?v=zonas1";
  const CRAFT_URL = "data/craft.json?v=craft1";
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

  // Botões liga/desliga (lembrados neste navegador).
  const saved = key => localStorage.getItem(`mapa-camada-${key}`) !== "0";
  function makeToggle(key, label) {
    const button = document.createElement("button");
    button.type = "button"; button.className = "map-layer-toggle"; button.textContent = label;
    button.setAttribute("aria-pressed", String(saved(key)));
    button.addEventListener("click", () => {
      const on = button.getAttribute("aria-pressed") !== "true";
      button.setAttribute("aria-pressed", String(on));
      localStorage.setItem(`mapa-camada-${key}`, on ? "1" : "0");
      layer.classList.toggle(`sem-${key}`, !on);
      if (!on) card.hidden = true;
    });
    layer.classList.toggle(`sem-${key}`, !saved(key));
    tools.append(button);
  }
  makeToggle("regioes", "🗺 Regiões");
  makeToggle("coleta", "🌿 Coleta");

  const insideRing = (x, y, ring) => {
    let inside = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [xi, yi] = ring[i], [xj, yj] = ring[j];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  };
  const insideArea = (x, y, area) => area.poligonos.some(ring => insideRing(x, y, ring));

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
    card.hidden = false;
  }
  card.addEventListener("click", event => { if (event.target.closest(".map-zone-card-close")) card.hidden = true; event.stopPropagation(); });
  // Fora de modo de rota/posicionamento, tocar no vazio fecha o cartão.
  const busy = () => !document.getElementById("placement-help")?.hidden || !document.getElementById("route-help")?.hidden;
  stage.addEventListener("click", event => { if (!event.target.closest("#map-zones button, #map-zone-card")) card.hidden = true; });

  Promise.all([ZONES_URL, CRAFT_URL].map(url => fetch(url).then(r => { if (!r.ok) throw new Error(url); return r.json(); })))
    .then(([zones, craft]) => {
      const category = new Map(zones.categorias.map(c => [c.id, c]));
      const areaById = new Map(zones.areas.map(a => [a.id, a]));
      const items = new Map(craft.itens.map(i => [i.id, i]));
      const color = id => category.get(id)?.cor || "#ccc";
      const svg = `<svg class="map-zones-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${zones.areas.map(area =>
        `<path class="map-zone${area.categoria === "errante" ? " errante" : ""}" style="--zone:${color(area.categoria)}" d="${area.poligonos.map(r => "M" + r.map(([x, y]) => `${x} ${y}`).join("L") + "Z").join("")}"/>`).join("")}</svg>`;
      const labels = zones.areas.map(area => `<button type="button" class="map-zone-label${area.categoria === "errante" ? " errante" : ""}" data-zone="${esc(area.id)}"
        style="left:${area.rotulo.x}%;top:${area.rotulo.y}%;--zone:${color(area.categoria)}">${area.categoria === "errante" ? "◇ " : ""}${esc(area.nome)}</button>`).join("");
      const pins = craft.locais.map(place => {
        const pos = placePosition(place, craft.locais, zones.areas);
        if (!pos) return "";
        return `<button type="button" class="map-collect-pin${pos.provisoria ? " provisoria" : ""}" data-collect="${esc(place.id)}" style="left:${pos.x}%;top:${pos.y}%;--zone:${color(place.regiao)}" title="${esc(place.nome)}">🌿<span>${esc(place.nome)}</span></button>`;
      }).join("");
      layer.innerHTML = svg + `<div class="map-zone-labels">${labels}</div><div class="map-collect-pins">${pins}</div>`;

      layer.addEventListener("click", event => {
        const button = event.target.closest("button");
        if (!button || busy()) return;
        event.stopPropagation();
        if (button.dataset.zone) {
          const area = areaById.get(button.dataset.zone), cat = category.get(area.categoria);
          const neighbors = area.vizinhas.map(id => areaById.get(id)?.nome).filter(Boolean).join(", ");
          showCard(`<p class="map-zone-card-cat" style="--zone:${cat.cor}">${esc(cat.nome)}</p><h3>${area.categoria === "errante" ? "◇ " : ""}${esc(area.nome)}</h3>
            <p>${esc(area.descricao)}</p><p class="map-zone-card-small">Faz divisa com: ${esc(neighbors)}</p>
            <a href="craft.html#zona/${encodeURIComponent(area.id)}">Ver na wiki</a>`, area.rotulo.x, area.rotulo.y);
        } else if (button.dataset.collect) {
          const place = craft.locais.find(p => p.id === button.dataset.collect), cat = category.get(place.regiao);
          const pos = placePosition(place, craft.locais, zones.areas);
          const resources = place.recursos.map(r => `<li><b>${esc(r.rank || "")}</b> ${esc(items.get(r.item)?.nome || r.item)}${r.chance ? ` <small>(${esc(r.chance)})</small>` : ""}</li>`).join("");
          showCard(`<p class="map-zone-card-cat" style="--zone:${cat?.cor || "#ccc"}">Local de coleta · ${esc(cat?.nome || place.regiao)}</p><h3>🌿 ${esc(place.nome)}</h3>
            ${place.perigo ? `<p>Perigo: ${esc(place.perigo)}</p>` : ""}${resources ? `<ul>${resources}</ul>` : ""}
            ${pos.provisoria ? `<p class="map-zone-card-small">Posição provisória dentro da região.</p>` : ""}
            <a href="craft.html#local/${encodeURIComponent(place.id)}">Ver na wiki</a>`, pos.x, pos.y);
        }
      });
    })
    .catch(error => console.warn("Camada de regiões do mapa não carregou:", error));
})();
