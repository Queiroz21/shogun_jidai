// Wiki de caça, pesca, bentos, poções, armas, armaduras e pergaminhos (data/oficios.json).
// Gerado por tools/craft/gerar-oficios.py a partir da planilha do bestiário + Guia 3 + propostas.
import { BENTO_KM } from "./mapa-provisoes.js?v=rotas1";
import { itemReferencePrice, ryous } from "./economia-exploracao.js";
import { buildRecipeBook, describePuppetMaterials, describePuppetRecipe } from "./guia-receitas.js?v=marionetes1";
import { bonusTecnicaArma, baseDaArma, defesaPeca, defesaTorax } from "./combate-calculos.js?v=revisao1";
import { puppetClans, puppetFrames, puppetModules, puppetRecipes } from "./receitas-marionetes.js?v=1";

const DATA_URL = "data/oficios.json?v=revisao1";
const CRAFT_URL = "data/craft.json?v=revisao1";
const TILE = id => `assets/oficios/tiles/${id}.png?v=${id.startsWith("caca-errante-") ? "fauna-errante1" : "oficios3"}`;
const SPRITE = id => `assets/itens/${id}.png?v=oficios3`;
const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#039;" })[c]);
const fold = value => String(value ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const RANKS = ["E", "D", "C", "B", "A", "S", "SS"];
const REGIOES = { fogo:"Fogo", agua:"Água", ventos:"Vento", relampago:"Relâmpago", pedra:"Pedra", errante:"Errante" };
const STATUS = { planilha:["planilha", "veio da sua planilha"], guia:["Guia 3", "veio do Guia 3"], proposta:["proposta", "sugerido, aguarda ok"], cena:["criação em cena", "receita validada por uma criação de personagem"] };

const article = document.getElementById("article");
const list = document.getElementById("list");
const status = document.getElementById("search-status");
const search = document.getElementById("search");
const regionFilter = document.getElementById("region-filter");
const clanFilter = document.getElementById("clan-filter");
const rankFilter = document.getElementById("rank-filter");
const puppetsById = new Map(puppetRecipes.map(recipe => [recipe.id, recipe]));
const regionFields = document.querySelectorAll('label[for="region-filter"], #region-filter');
const clanFields = document.querySelectorAll('label[for="clan-filter"], #clan-filter');
let data, craft, puppetBook, byId = new Map(), craftItem = new Map();

const rankTag = rank => rank ? `<span class="rank r-${esc(rank)}">${esc(rank)}</span>` : "";
const pill = (text, cls = "") => `<span class="pill ${cls}">${esc(text)}</span>`;
const statusPill = s => { const st = STATUS[String(s || "").split(" ")[0]]; return st ? `<span class="pill status-${esc(String(s).split(" ")[0])}" title="${esc(st[1])}">${esc(st[0])}</span>` : ""; };
const img = (src, cls, alt = "") => `<img class="${cls}" src="${esc(src)}" alt="${esc(alt)}" loading="lazy" onerror="this.hidden=true">`;
const regionName = id => REGIOES[id] || id || "—";
const territoryName = e => e?.errante ? (data.errantes?.nomes || {})[(e.areas || [])[0]] || "" : "";
function facts(rows) {
  return `<aside class="facts"><dl>${rows.filter(([, v]) => v !== undefined && v !== null && v !== "").map(([k, v]) => `<dt>${esc(k)}</dt><dd>${v}</dd>`).join("")}</dl></aside>`;
}

// Tudo que tem página: animais, peixes, materiais, bentos, armas, armaduras, pergaminhos, materiais de ofício, barras.
const KIND = {
  animal:{ tab:"caca", label:"Animal de caça", pic:e => TILE(e.tile), tile:true },
  peixe:{ tab:"pesca", label:"Peixe", pic:e => e.sprite ? SPRITE(e.sprite) : TILE(e.tile), tile:false },
  bento:{ tab:"bentos", label:"Bento", pic:e => SPRITE(e.sprite) },
  arma:{ tab:"armas", label:"Arma", pic:e => SPRITE(e.sprite) },
  armadura:{ tab:"armaduras", label:"Armadura", pic:e => SPRITE(`armadura-${e.id}`) },
  pergaminho:{ tab:"pergaminhos", label:"Pergaminho", pic:e => SPRITE(e.sprite) },
  material:{ tab:"materiais", label:"Material", pic:e => { if (e.sprite) return SPRITE(e.sprite); const o = byId.get(e.origem); return o ? KIND[o.kind].pic(o) : SPRITE(e.id); }, tile:true },
  oficio:{ tab:"materiais", label:"Material de ofício", pic:e => SPRITE(e.sprite || e.id) },
};
const link = id => {
  const e = byId.get(id);
  if (e) return `<a href="#${e.kind}/${encodeURIComponent(id)}">${img(KIND[e.kind].pic(e), "mini")} ${esc(e.nome)}</a>`;
  const c = craftItem.get(id);
  if (c) return `<a href="craft.html#item/${encodeURIComponent(id)}">${img(SPRITE(id), "mini")} ${esc(c.nome)}</a>`;
  return id ? `<code>${esc(id)}</code>` : "—";
};
const CATEG = { minerio:"minério", madeira:"madeira", "erva-medicinal":"erva medicinal", proteina:"carne ou peixe", vegetal:"vegetal" };
function ingrediente(i) {
  const q = i.qtd ? `${i.qtd}× ` : "";
  if (i.item) return `${q}${link(i.item)}${i.papel ? ` <small class="papel">${esc(i.papel)}</small>` : ""}${i.nota ? ` <small>(${esc(i.nota)})</small>` : ""}`;
  if (i.novo) return `${q}${link(i.novo)}`;
  if (i.categoria) return `${q}${esc(CATEG[i.categoria] || i.categoria)} ${rankTag(i.rank || i.rank_min)}${i.nota ? ` <small>(${esc(i.nota)})</small>` : ""}`;
  return esc(i.nome || "");
}
const usosDe = id => [
  ...data.armaduras.filter(a => a.ingredientes.some(i => i.item === id)),
  ...data.armas.filter(a => a.ingredientes.some(i => i.item === id)),
  ...data.pergaminhos.filter(p => p.ingredientes.some(i => i.item === id)),
  ...data.materiais_oficio.filter(m => (m.receita || []).some(i => i.item === id)),
  ...data.bentos.filter(b => b.receita.some(r => (r.itens || []).some(x => (x.item || x.novo || x) === id))),
];

// ---------------- páginas ----------------
function animalPage(a) {
  const peixe = a.kind === "peixe";
  const b = a.bento || {};
  const mats = a.materiais.map(id => byId.get(id)).filter(Boolean);
  const bentosUsa = b.proteina ? data.bentos.filter(x => x.regiao === a.regiao && RANKS.indexOf(x.rank) <= RANKS.indexOf(a.rank) && RANKS.indexOf(x.rank) >= Math.max(0, RANKS.indexOf(a.rank) - 1)) : [];
  const cap = peixe ? a.pesca : a.caca;
  return `<p class="category">${peixe ? `Pesca · água ${a.agua === "doce" ? "doce" : "salgada (oceano)"}` : `Caça · ${esc(a.grupo)}`} ${statusPill(a.status)}</p>
    <div class="item-art">${peixe && a.sprite ? img(SPRITE(a.sprite), "sprite", a.nome) : ""}<span class="item-tile">${img(TILE(a.tile), "tile big", a.nome)}<small>tile no mapa local</small></span></div>
    <h1>${esc(a.nome)} ${rankTag(a.rank)}</h1>
    <p class="intro">${esc(a.descricao || `${a.comportamento}. ${a.carne}.`)}</p>
    <div class="content"><div>
      <h2>${peixe ? "Como pescar" : "Como caçar"}</h2>
      <ul class="props">
        ${peixe ? `<li><b>Onde:</b> ${esc(a.habitat || a.bioma)}</li><li><b>Como:</b> use utensílios mundanos ou um Jutsu adequado. Varas e iscas não são exigidas no inventário.</li>`
          : `<li><b>Comportamento:</b> ${esc(a.comportamento)}</li><li><b>Método:</b> ${esc(cap.metodo)}</li>`}
        <li><b>Período:</b> ${esc(cap.periodo)}</li><li><b>Perigo:</b> ${esc(cap.perigo)}</li>
        <li><b>Grupo mínimo:</b> ${cap.grupo_minimo} pessoa${cap.grupo_minimo > 1 ? "s" : ""}</li>
        <li><b>Custo:</b> ${cap.evento ? "só em evento da ADM" : `${cap.expedicoes} expedi${cap.expedicoes > 1 ? "ções" : "ção"}`}</li>
      </ul>
      <h2>Carne e bento</h2>
      ${b.proteina ? `<p>${esc(a.carne)}.</p><ul class="props">
        <li><b>Serve em bento até o rank</b> ${rankTag(b.rank_max)} (proteína de rank igual ou maior que o bento)</li>
        <li><b>Perfil da carne:</b> ${esc(b.perfil)} — ${esc(b.bonus_perfil)}</li>
        <li><b>Bônus da região:</b> ${esc(b.bonus_regiao)}</li>
        <li><b>Rende:</b> ${b.porcoes} porç${b.porcoes > 1 ? "ões" : "ão"} · <b>crua dura</b> ${b.conserva_dias} dias</li>
        ${b.aviso ? `<li class="veneno"><b>Atenção:</b> ${esc(b.aviso)}</li>` : ""}
      </ul>${bentosUsa.length ? `<p><b>Melhores bentos da região com esta carne:</b> ${bentosUsa.map(x => link(x.id)).join(", ")}</p>` : ""}`
        : `<p>${pill("não comestível")} ${esc(b.motivo || "")}</p>`}
      <h2>Alquimia e materiais</h2>
      ${a.uso_alquimico ? `<p><b>Uso alquímico:</b> ${esc(a.uso_alquimico)}</p>` : ""}
      ${mats.filter(m => m.toxina).map(m => `<h3>Toxina do ferrão · Rank ${esc(m.rank)}</h3><p>${esc(m.toxina)}</p>`).join("")}
      <ul class="chain">${mats.map(m => `<li>${link(m.id)} <small>· ${esc(m.uso)}</small></li>`).join("")}</ul>
      ${(a.armaduras || []).length ? `<h2>Armaduras feitas com ele</h2><p>${a.armaduras.map(link).join(", ")}</p>` : ""}
      ${(a.armas || []).length ? `<h2>Armas feitas com ele</h2><p>${a.armas.map(link).join(", ")}</p>` : ""}
    </div>${facts([["Id", `<code>${esc(a.id)}</code>`], ["Rank", rankTag(a.rank)], ["Região", esc(regionName(a.regiao))],
      ["Território", a.errante ? `<a href="craft.html#zona/${encodeURIComponent(a.areas[0])}">◇ ${esc(territoryName(a))}</a>` : ""],
      ["Bioma", esc(a.bioma || a.habitat)], ["Tamanho", esc(a.tamanho)], ["Comestível", b.proteina ? "sim" : "não"],
      ["Também pesca?", a.pesca === true ? "sim (aquático do bestiário)" : ""], ["Tile", `<code>${esc(a.tile)}</code>`]])}</div>`;
}

function bentoPage(b) {
  return `<p class="category">Bento · culinária ${statusPill(b.status)}</p>
    <div class="item-art">${img(SPRITE(b.sprite), "sprite", b.nome)}</div>
    <h1>${esc(b.nome)} ${rankTag(b.rank)}</h1>
    <p class="intro"><b>Libera:</b> ${esc(b.alcance)}</p>
    ${ADM_WARNING}
    <div class="content"><div>
      <h2>Quando o mapa pede este bento</h2>
      <p>${esc(BENTO_GUIDE[b.rank][1])}</p><p><b>Exemplo:</b> ${esc(BENTO_GUIDE[b.rank][2])} <a href="#bentos">Ver como o rank é calculado</a></p>
      <h2>Receita (1 por viajante)</h2>
      <ul class="chain bento-slots">${b.receita.map(r => `<li><b>${esc(r.papel)}</b>: ${r.categoria ? `${r.qtd}× ${esc(CATEG[r.categoria])} ${rankTag(r.rank_min)} ou maior` : (r.itens || []).map(x => typeof x === "string" ? link(x) : ingrediente(x)).join(" + ")}
        ${r.nota ? `<br><small>${esc(r.nota)}</small>` : ""}
        ${(r.exemplos || []).length ? `<br><small>Da região:</small> ${r.exemplos.map(link).join(", ")}` : ""}</li>`).join("")}</ul>
      <h2>O que ele faz na viagem</h2>
      <ul class="props"><li><b>Sustento:</b> ${days(b.duracao_dias)} de viagem para 1 viajante.</li><li><b>Do rank:</b> ${esc(b.propriedade)}</li><li><b>Da região:</b> ${esc(b.bonus_regiao)}</li>
        <li><b>Da carne:</b> soma o perfil da proteína usada:<ul>${Object.values(data.perfis_carne).map(text => `<li>${esc(text)}</li>`).join("")}</ul></li></ul>
      <h2>Onde se faz</h2><p>${esc(b.onde)}. Pode ser produzido na mesma cena em que será usado, com os ingredientes e as condições da receita.</p>
    </div>${facts([["Id", `<code>${esc(b.id)}</code>`], ["Rank", rankTag(b.rank)], ["Região", esc(regionName(b.regiao))],
      ["Duração da viagem", `${b.duracao_dias} dia${b.duracao_dias > 1 ? "s" : ""}`], ["Validade", `${b.validade_dias} dias`], ["Ofício", "Culinária"]])}</div>`;
}

function equipPage(e) {
  const kind = byId.get(e.id).kind;
  const pic = KIND[kind].pic(e);
  const equip = kind === "arma" || kind === "armadura";
  const intro = equip && e.descricao ? e.descricao : (e.efeito || e.acabamento || e.propriedade || "");
  return `<p class="category">${esc(KIND[kind].label)}${e.slot ? ` · ${esc(e.slot)}` : ""}${e.tipo && kind === "arma" ? ` · ${esc(e.tipo_desc || e.tipo)}` : ""} ${statusPill(e.status)}</p>
    <div class="item-art">${img(pic, "sprite", e.nome)}</div>
    <h1>${esc(e.nome)} ${rankTag(e.rank)}</h1>
    ${intro ? `<p class="intro">${esc(intro)}</p>` : ""}
    ${equip && e.propriedade ? `<p class="efeito-equip"><b>${esc(e.propriedade.split(":")[0])}</b>${esc(e.propriedade.slice(e.propriedade.split(":")[0].length))}</p>` : ""}
    <div class="content"><div>
      <h2>Receita</h2><ul class="chain">${(e.ingredientes || e.receita || []).map(i => `<li>${ingrediente(i)}</li>`).join("")}</ul>
      ${e.onde ? `<h2>Onde se faz</h2><p>${esc(e.onde)}</p>` : ""}
      ${e.requisito ? `<h2>Requisito</h2><p>${esc(e.requisito)}</p>` : ""}
      ${e.criador ? `<h2>Origem da criação</h2><p>${esc(e.criador)}${e.local_criacao ? ` — ${esc(e.local_criacao)}` : ""}${e.fonte_cena?.startsWith("https://www.facebook.com/") ? ` · <a href="${esc(e.fonte_cena)}" target="_blank" rel="noopener noreferrer">Cena de criação ↗</a>` : ""}</p>` : ""}
      ${(e.animais || []).length ? `<h2>Criaturas usadas</h2><p>${e.animais.map(link).join(", ")}</p>` : ""}
      ${kind === "armadura" && e.acabamento ? `<h2>Acabamento (planilha)</h2><p>${esc(e.acabamento)}</p>` : ""}
      ${kind === "oficio" ? usoLista(e.id) : ""}
    </div>${facts([["Id", `<code>${esc(e.id)}</code>`], ["Rank", rankTag(e.rank)], ["Região", e.regiao ? esc(regionName(e.regiao)) : ""],
      ["Peça", e.peca ? esc(e.peca) : ""], ["DEF", e.def === undefined ? "" : `${e.def} por golpe físico`], ["Dano do golpe comum", e.dano_base ? `${e.dano_base} + atributo ÷ 10` : ""], ["Bônus em técnica", e.bonus_tecnica ? `+${e.bonus_tecnica}` : ""], ["Atributo do dano", e.atributo_dano ? esc(e.atributo_dano) : ""], ["Tipo de golpe", e.tipo_golpe ? esc(e.tipo_golpe) : ""], ["Classe", e.classe ? esc(e.classe) : ""], ["Peso", e.peso_kg ? `${String(e.peso_kg).replace(".", ",")} kg` : ""], ["Alcance", e.alcance ? esc(e.alcance) : ""], ["Rende", e.rende ? `${e.rende} unidades por fabricação` : ""], ["Elemento", e.elemento ? esc(e.elemento) : ""],
      ["Usa barra", e.usa_barra === undefined ? "" : e.usa_barra ? "sim" : "não"], ["Categoria", esc(e.categoria)],
      ["Nome na planilha", e.nome_planilha ? esc(e.nome_planilha) : ""], ["Id antigo", e.id_antigo ? `<code>${esc(e.id_antigo)}</code>` : ""],
      ["Família", e.familia ? esc(e.familia) : ""]])}</div>`;
}
function usoLista(id) {
  const usos = usosDe(id);
  return usos.length ? `<h2>Usado em</h2><p>${usos.map(u => link(u.id)).join(", ")}</p>` : "";
}
function materialPage(m) {
  const o = byId.get(m.origem);
  return `<p class="category">Material · ${esc(m.tipo)} ${statusPill(m.status)}</p>
    <div class="item-art"><span class="item-tile">${img(KIND.material.pic(m), m.sprite ? "sprite" : "tile big", m.nome)}<small>${o && !m.sprite ? "vem de" : ""}</small></span></div>
    <h1>${esc(m.nome)} ${rankTag(m.rank)}</h1><p class="intro">${esc(m.uso)}</p>
    <div class="content"><div>
      ${o ? `<h2>De onde vem</h2><p>${link(o.id)} (${o.kind === "peixe" ? "pesca" : "caça"}, ${esc(regionName(o.regiao))})</p>` : "<h2>De onde vem</h2><p>Genérico (loja ou costura).</p>"}
      ${m.perfil ? `<h2>No bento</h2><p>Perfil <b>${esc(m.perfil)}</b>: ${esc(data.perfis_carne[m.perfil])}</p>` : ""}
      ${m.toxina ? `<h2>Toxina · Rank ${esc(m.rank)}</h2><p>${esc(m.toxina)}</p>` : ""}
      ${usoLista(m.id)}
    </div>${facts([["Id", `<code>${esc(m.id)}</code>`], ["Rank", rankTag(m.rank)], ["Região", (m.regioes || []).map(regionName).join(", ")]])}</div>`;
}

const PAGE = { animal:animalPage, peixe:animalPage, bento:bentoPage, arma:equipPage, armadura:equipPage, pergaminho:equipPage, oficio:equipPage, material:materialPage };

// ---------------- visões gerais ----------------
function catCard(c) {
  const tab = { caca:"caca", pesca:"pesca", recursos:"recursos", bento:"bentos", pocao:"pocoes", armas:"armas", armaduras:"armaduras", pergaminhos:"pergaminhos" }[c.id];
  const icon = { caca:"arco", pesca:"peixe", recursos:"folha", bento:"bento", pocao:"receita", armas:"katana", armaduras:"armadura", pergaminhos:"pergaminho" }[c.id];  // oficios-menu.css
  const summary = c.id === "bento" ? "Provisões de viagem que podem ser preparadas na própria cena." : c.resumo;
  return `<a class="cat-card" href="#${tab}"><i class="px px-${icon}" aria-hidden="true"></i><strong>${esc(c.nome)}</strong><small>${esc(summary)}</small></a>`;
}
function howTo(id) {
  const c = data.categorias.find(x => x.id === id);
  const confirmed = {
    caca: [
      "Escolha uma presa da região, respeite seu grupo mínimo e combine o rendimento na cena.",
      "Uma caçada simples na região onde o grupo vive, até rank C, só exige bento se durar um dia inteiro ou mais.",
      "Animais não comestíveis fornecem partes para alquimia e equipamento.",
      "Nos territórios errantes todo animal é extremamente hostil: ataca quem entra, mesmo sem provocação, do rank E ao S."
    ],
    pesca: [
      "Pesque em um habitat compatível com o peixe: rios, lagos, oásis ou grutas para água doce, mares e costa para oceano.",
      "Presuma utensílios mundanos de pesca ou descreva um Jutsu compatível. Varas e iscas não precisam constar do inventário.",
      "Peixes SS aparecem apenas em eventos da ADM. Peixes e outros animais aquáticos podem fornecer proteína e materiais."
    ],
    bento: [
      "O bento pode ser feito na cena em que será usado. Separe proteína, vegetal, complemento e os extras da receita.",
      "Caçada ou expedição simples na região onde o grupo vive, até rank C, só exige bento se durar um dia inteiro ou mais.",
      "Quando houver exigência, cada viajante usa seu próprio bento, ou o grupo divide o bento de um cozinheiro. O tipo da viagem e a receita indicam o rank e os bônus."
    ],
    recursos: [
      "Escolha o item que procura. Combine com um NPC uma troca, compra, favor, ajuda ou missão por uma quantidade acordada.",
      "Use os locais da Wiki para encontrar os recursos e NPCs da região. A coleta direta pode ser narrada quando o local e as condições permitirem.",
      "Na coleta direta, a ADM sorteia a quantidade por ninja, por item e por cena. Os máximos são 6 unidades de E, 5 de D, 4 de C, 3 de B, 2 de A e 1 de S. Para um lote negociado, informe a troca e o transporte à ADM.",
      "Vegetais servem para bentos. Outros recursos entram em receitas, podem abastecer o estoque ou ser negociados."
    ]
  };
  const steps = confirmed[id] ?? c?.como_funciona;
  return steps ? `<div class="howto"><h2>Como funciona</h2><ul>${steps.map(t => `<li>${esc(t)}</li>`).join("")}</ul></div>` : "";
}
const kg = v => `${String(v).replace(".", ",")} kg`;
const RANKS_EQ = ["E", "D", "C", "B", "A", "S"];
const barrasDe = a => a.ingredientes.find(i => i.papel === "metal")?.qtd ?? 0;
function armasTabela() {
  const lista = data.armas.filter(passes);
  return `<h2>Dano das armas</h2>
    <p>Golpe comum: <b>dano da arma + atributo ÷ 10</b>. Técnica com arma: <b>golpe do rank + atributo ÷ 8 + bônus da arma</b>. Leve usa AGI, média usa o maior entre FOR e AGI, pesada usa FOR. Arma leve bate 2 a menos que a média e a pesada 4 a mais; a pesada em acerto pleno deixa 2 marcas na armadura. Cada golpe comum gasta 3 de Vigor com arma leve, 4 com média e 5 com pesada. <a href="regras.html#equipamentos">Regra completa</a>.</p>
    <table class="craft"><thead><tr><th>Rank</th><th>Leve</th><th>Média</th><th>Pesada</th><th>Bônus em técnica</th></tr></thead><tbody>
    ${RANKS_EQ.map(r => `<tr><td>${rankTag(r)}</td><td>${baseDaArma(r, "leve")}</td><td>${baseDaArma(r, "media")}</td><td>${baseDaArma(r, "pesada")}</td><td>+${bonusTecnicaArma[r]}</td></tr>`).join("")}</tbody></table>
    <p><small>Leves: kunai, shuriken, senbon, fukiya, tantō, sai, kama, jitte, kakute, tekko-kagi, makibishi. Médias: katana, wakizashi, tessen, hankyū, yumi, fūma shuriken, kusari-fundo, kusarigama, machado de mão, espada longa, nabarashi. Pesadas: mori, yari, nodachi, naginata, kanabō, ōtsuchi, maça com espinhos, besta, foice de lâmina dupla, espada pesada, machado gigante, espada colossal, canhão naval.</small></p>
    <h2>Todas as armas</h2>
    <div class="table-scroll"><table class="craft"><thead><tr><th>Arma</th><th>Tipo</th><th>Rank</th><th>Classe</th><th>Dano</th><th>Em técnica</th><th>Golpe</th><th>Barras</th><th>Peso</th><th>Alcance</th><th>Efeito</th></tr></thead><tbody>
    ${lista.map(a => `<tr><td>${link(a.id)}</td><td>${esc(a.tipo)}</td><td>${rankTag(a.rank)}</td><td>${esc(a.classe)}</td><td>${a.dano_base || "o do arco"}</td><td>${a.bonus_tecnica ? `+${a.bonus_tecnica}` : "—"}</td><td>${esc(a.tipo_golpe)}</td><td>${barrasDe(a)}</td><td>${kg(a.peso_kg)}</td><td>${esc(a.alcance)}</td><td>${esc(a.propriedade)}</td></tr>`).join("")}
    </tbody></table></div>`;
}
function armadurasTabela() {
  const lista = data.armaduras.filter(passes);
  return `<h2>Defesa das armaduras (DEF)</h2>
    <p>Cada golpe físico recebido perde a DEF do conjunto: o tórax e as 3 outras peças de maior DEF. As seis peças vestidas continuam dando os efeitos delas. Armadura e guarda juntas nunca tiram mais da metade do golpe. Não vale contra jutsu, a não ser que o efeito da peça diga. <a href="regras.html#equipamentos">Regra completa</a>.</p>
    <table class="craft"><thead><tr><th>Rank</th><th>Por peça</th><th>Tórax</th><th>Conjunto (tórax + 3)</th></tr></thead><tbody>
    ${RANKS_EQ.map(r => `<tr><td>${rankTag(r)}</td><td>${defesaPeca[r]}</td><td>${defesaTorax[r]}</td><td>${defesaTorax[r] + 3 * defesaPeca[r]}</td></tr>`).join("")}</tbody></table>
    <h3>Desgaste e reparo</h3>
    <p>O conjunto guarda até 4 marcas de desgaste. Com 0 ou 1, está <b>Intacto</b> e usa a DEF inteira. Com 2 ou 3, está <b>Avariado</b> e usa metade. Com 4, está <b>Rompido</b> e não protege. O reparo é feito depois da cena por quem tem <a href="index.html#tecer-e-costurar">Tecer e Costurar</a>, <a href="index.html#reparo-e-reaproveitamento">Reparo e Reaproveitamento</a> ou <a href="index.html#tratamento-termico">Tratamento Térmico</a>, conforme o material. <a href="regras.html#desgaste">Como as marcas aparecem</a>.</p>
    <h2>Todas as armaduras</h2>
    <div class="table-scroll"><table class="craft"><thead><tr><th>Peça</th><th>Lugar</th><th>Rank</th><th>DEF</th><th>Peso</th><th>Efeito</th></tr></thead><tbody>
    ${lista.map(a => `<tr><td>${link(a.id)}</td><td>${esc(a.slot)}</td><td>${rankTag(a.rank)}</td><td>${a.def}</td><td>${kg(a.peso_kg)}</td><td>${esc(a.propriedade)}</td></tr>`).join("")}
    </tbody></table></div>`;
}
// Guia da aba Caça. Grupo, custo e porções vêm dos animais; o XP é o da tabela de expedições (exploracao.html).
const HUNT_XP = { E:[300, 150], D:[500, 250], C:[750, 375], B:[1000, 500], A:[2000, 1000], S:[3000, 1500] };
const HUNT_DANGER = { E:"baixo", D:"moderado", C:"alto", B:"perigoso", A:"muito perigoso", S:"letal" };
function huntGuide() {
  const rows = Object.keys(HUNT_XP).map(rank => {
    const animals = data.animais.filter(a => a.rank === rank), { grupo_minimo:group, expedicoes:trips } = animals[0].caca;
    const portions = animals.find(a => a.bento.proteina)?.bento.porcoes;
    return `<tr><td>${rankTag(rank)}</td><td>${HUNT_DANGER[rank]}</td><td>${group === 1 ? "pode ir sozinho" : `${group} pessoas`}</td><td>${trips}</td><td>${portions}</td><td>${HUNT_XP[rank].map(xp => xp.toLocaleString("pt-BR")).join(" / ")}</td></tr>`;
  }).join("");
  const byTrap = data.animais.filter(a => a.caca.metodo === "armadilha");
  return `<h2>Passo a passo da caçada</h2>
    <ol>
      <li><b>Escolha a presa.</b> Use a busca e os filtros desta página. Para começar, prefira um animal E da sua região. A página dele mostra período, perigo, método e o que rende.</li>
      <li><b>Monte o grupo.</b> Animais C ou maiores pedem companhia. Veja o mínimo na tabela abaixo.</li>
      <li><b>Trace a rota.</b> No <a href="mapa.html">mapa</a>, marque a atividade Caçada, o rank e a duração. O mapa avisa se a viagem exige <a href="#bentos">bento</a>.</li>
      <li><b>Siga o rastro.</b> Conte como seu ninja encontra pegadas, pelos ou restos de comida. Chuva, água corrente e chão duro atrapalham a pista.</li>
      <li><b>Chegue perto.</b> Use cobertura, fique contra o vento ou prepare uma armadilha no caminho da presa.</li>
      <li><b>Abata ou capture.</b> Prender não encerra a caçada: a presa ainda pode reagir. Para levá-la viva, conte como ela foi segura e transportada.</li>
      <li><b>Peça a avaliação.</b> Em <a href="solicitar_xp.html">Solicitar XP</a>, cole o link, marque a rota e diga o que conseguiu. Carne e partes aprovadas vão para a sua bolsa.</li>
    </ol>
    <h2>O que muda em cada rank</h2>
    <div class="table-scroll"><table class="craft"><thead><tr><th>Rank</th><th>Perigo</th><th>Grupo mínimo</th><th>Gasta expedições</th><th>Porções de carne</th><th>XP: conseguiu / falhou</th></tr></thead><tbody>${rows}</tbody></table></div>
    <p>O XP é por ninja, e as porções valem para animais comestíveis. Nos territórios errantes, todos atacam quem entra, em qualquer rank. Sozinho, são até 4 expedições por semana. Em grupo, não há limite. <a href="exploracao.html#expedicoes">Ver as regras de expedição</a></p>
    <details class="howto" open><summary>Caçar com armadilha</summary><ul>
      <li><b>Junte os itens.</b> O ${link("fio-de-aco")} é vendido por metro na <a href="loja.html">Loja</a>. A armadilha não cria dano: ele vem dos itens, como a etiqueta explosiva.</li>
      <li><b>Tenha a skill.</b> <a href="index.html#preparacao-armadilhas">Preparação de Armadilhas</a> diz quantas você mantém armadas. <a href="index.html#fios-ativacao">Fios de Ativação</a> liga o gatilho ao fio, e <a href="index.html#armadilhas-terrestres-basicas">Armadilhas Terrestres Básicas</a> prepara laços e buracos.</li>
      <li><b>A presa percebe?</b> PER dela contra o seu TEC. Se perceber, pode dar a volta.</li>
      <li><b>O gatilho disparou.</b> AGI dela contra o seu TEC para escapar a tempo.</li>
      <li><b>Ficou presa.</b> Do fio de aço, ela sai com AGI ou FOR contra o seu TEC. De laço ou rede, com FOR contra a resistência do equipamento. A <a href="regras.html#armadilhas">tabela de armadilhas</a> traz o dano e a resistência por rank. Tentar escapar gasta a ação dela.</li>
      <li><b>Cadastre.</b> Coloque a armadilha em <a href="perfil.html#profile-panel-armadilhas">Minhas Armadilhas</a> e marque-a ao pedir o XP. Na aprovação, os itens saem da bolsa.</li>
      <li><b>Animais em que a ficha já sugere armadilha:</b> ${byTrap.map(a => `${link(a.id)} ${rankTag(a.rank)}`).join(", ")}.</li>
    </ul></details>
    <details class="howto"><summary>Skills que ajudam a caçar</summary><ul>
      <li><a href="index.html#cacador-amador">Caçador Amador</a>: lê pegadas, porte e para onde a presa deve fugir.</li>
      <li><a href="index.html#leitura-vestigios-naturais">Leitura de Vestígios Naturais</a>: segue galhos, pelos e sangue e retoma a trilha depois de um riacho.</li>
      <li><a href="index.html#leitura-olfativa">Leitura Olfativa</a>: separa e acompanha cheiros conhecidos.</li>
      <li><a href="index.html#passos-de-cacador">Passos de Caçador</a>: aproximação silenciosa, com até +1 na AGI da aproximação.</li>
      <li>Quer ver o caminho completo? Abra <a href="caca-sensoriamento.html">Caça e sensoriamento</a>.</li>
    </ul></details>
    <h2>O que fazer com a caça</h2>
    <ul>
      <li><b>Carne:</b> vira a proteína do <a href="#bentos">bento</a>. O rank dela precisa ser igual ou maior que o do bento.</li>
      <li><b>Couro, ossos e presas:</b> entram em <a href="#armas">armas</a> e <a href="#armaduras">armaduras</a>.</li>
      <li><b>Partes alquímicas:</b> cada animal mostra o uso dele na alquimia.</li>
      <li><b>Sobrou?</b> Anuncie para outros jogadores na <a href="loja.html">Loja</a> ou doe à <a href="estoques.html#guild-stock">vila</a>, que rende AP. O mercador não compra matéria-prima.</li>
    </ul>`;
}
// As quatro características de cada animal, lado a lado, por região (fechadas até alguém filtrar ou abrir).
function caracteristicas(rows) {
  const animals = rows.map(r => byId.get(decodeURIComponent(r.href.split("/")[1]))).filter(Boolean);
  if (!animals.length) return "";
  const order = ["E", "D", "C", "B", "A", "S", "SS"];
  const group = a => a.errante ? `◇ ${territoryName(a)}` : a.neve ? "❄ Neve" : regionName(a.regiao);
  const groups = new Map();
  for (const a of animals) groups.set(group(a), [...(groups.get(group(a)) || []), a]);
  const open = animals.length < data.animais.length;
  return `<h2>Características dos animais</h2><p>Carne, jeito de caçar, uso alquímico e o que sobra para fabricar. Abra uma região ou use a busca e os filtros.</p>
    ${[...groups].map(([name, list]) => `<details class="howto"${open ? " open" : ""}><summary>${esc(name)} (${list.length})</summary>
      ${list[0].errante ? "<p><b>Extremamente hostis:</b> atacam quem entra no território, mesmo sem provocação.</p>" : ""}
      <div class="table-scroll"><table class="craft"><thead><tr><th>Animal</th><th>Rank</th><th>Carne</th><th>Jeito de caçar</th><th>Uso alquímico</th><th>Partes</th></tr></thead><tbody>
      ${list.sort((a, b) => order.indexOf(a.rank) - order.indexOf(b.rank)).map(a => `<tr><td>${link(a.id)}</td><td>${rankTag(a.rank)}</td><td>${a.comestivel ? esc(a.carne) : "Não comestível"}</td><td>${esc(a.comportamento)}</td><td>${esc(a.uso_alquimico)}</td><td>${esc(a.recursos)}</td></tr>`).join("")}
      </tbody></table></div></details>`).join("")}`;
}
function gallery(rows) {
  return `<div class="item-gallery">${rows.map(r => `<a href="${r.href}" class="item-card">${img(r.pic, r.tile ? "tile mid" : "sprite")}<strong>${esc(r.label)}</strong><small>${esc(r.sub)}</small></a>`).join("") || "<p>Nada encontrado.</p>"}</div>`;
}
// Exemplos conferidos com a regra do mapa (mapa-provisoes.js), sempre em linha reta a partir da Floresta do Fogo.
const BENTO_GUIDE = {
  E:["Passeio curto perto de casa", "O caminho fica todo dentro da área de partida e tem até 150 km.", "Andar 120 km sem sair da Floresta do Fogo."],
  D:["Viagem longa dentro da própria área", "O caminho fica todo dentro da área de partida, mas passa de 150 km.", "Andar 300 km sem sair da Floresta do Fogo."],
  C:["Cruzar uma fronteira", "O caminho entra em 1 área além da de partida.", "Floresta do Fogo até o Planalto Central. Ir e voltar por essa mesma fronteira continua C."],
  B:["Atravessar duas áreas", "O caminho entra em 2 áreas além da de partida.", "Floresta do Fogo até o Deserto dos Ventos, passando pelo Planalto Central."],
  A:["Expedição longa ou em mar aberto", "O caminho entra em 3 ou mais áreas, começa ou termina no Grande Mar, ou é uma travessia marítima acima de 3.000 km.", "Floresta do Fogo até o Manguezal do Leste, passando pelo Planalto Central e pela Savana dos Sem-Clã."],
  S:["Excursão fora do país com volta", "O caminho sai do país, entra em 2 ou mais áreas e termina na área onde começou. Qualquer rota acima de 4.000 km também é S.", "Floresta do Fogo, Refúgio do Degelo, Planalto Central e de volta à Floresta do Fogo."]
};
const ADM_WARNING = `<div class="adm-warning" role="note"><strong>⚠️ A administração é avisada da viagem.</strong> O bento exigido aparece para a ADM junto com a rota. Se os recursos da receita não existirem, a cena pode ser recusada ou bloqueada.</div>`;
const days = value => `${value} dia${value > 1 ? "s" : ""}`;
function bentoGuide() {
  return `<h2>O que cada bento faz</h2>
    <p>O rank diz até onde o bento sustenta o viajante. Um bento de rank maior também serve para viagens menores.</p>
    <div class="bento-guide">${Object.entries(BENTO_GUIDE).map(([rank, [title, when, example]]) => {
      const b = data.bentos.find(x => x.rank === rank);
      return `<section>${img(SPRITE(b.sprite), "sprite", "")}<div><h3>${rankTag(rank)} ${esc(title)}</h3>
        <p><b>O mapa pede quando:</b> ${esc(when)}</p>
        <p><b>Exemplo:</b> ${esc(example)}</p>
        <p><b>O que faz:</b> sustenta ${days(b.duracao_dias)} de viagem. ${esc(b.propriedade)}</p>
        <p><b>Onde se faz:</b> ${esc(b.onde)}. <b>Validade:</b> ${days(b.validade_dias)}.</p></div></section>`;
    }).join("")}</div>
    <h2>Como o mapa calcula o rank</h2>
    <ol class="bento-metric">
      <li><b>Áreas.</b> O mapa tem 18 áreas em terra. Ele conta em quantas o caminho entra, sem contar a de partida. Passar duas vezes pela mesma área conta uma vez só. Territórios errantes contam como área.</li>
      <li><b>Distância.</b> Soma todos os trechos marcados, inclusive a volta.</li>
      <li><b>Mar.</b> O Grande Mar não conta como área. Começar ou terminar nele já exige rank A.</li>
      <li><b>País e volta.</b> País é o conjunto de áreas da mesma região: a Floresta do Fogo e as Ilhas Rubras são do mesmo país. Sair dele, passar por 2 ou mais áreas e voltar à área de partida exige rank S. Entrar só em território errante não conta como sair do país.</li>
      <li><b>Vale o maior.</b> Se a rota cumpre mais de uma condição, o mapa pede o rank mais alto.</li>
    </ol>
    <h2>Quantos bentos levar</h2>
    <p>O caminho define o rank, e a distância define a quantidade. Cada bento sustenta um limite de km por viajante:</p>
    <table class="craft"><thead><tr><th>Bento</th><th>Sustenta até</th></tr></thead><tbody>${["E", "D", "C", "B", "A", "S"].map(rank => `<tr><td>${rankTag(rank)}</td><td>${BENTO_KM[rank].toLocaleString("pt-BR")} km</td></tr>`).join("")}</tbody></table>
    <p>Exemplo: 3.900 km sem sair da Floresta do Fogo pedem 4 bentos D. Bentos maiores também contam, cada um com o próprio limite. A dispensa para caçada ou expedição simples perto de casa vale até 500 km.</p>
    <h2>Encontros na estrada</h2>
    <ul class="props">
      <li>Até 150 km, a estrada é tranquila.</li>
      <li>De 151 a 500 km, há 25% de chance de um encontro.</li>
      <li>Acima de 500 km, há 1 encontro garantido a cada 1.000 km iniciados.</li>
      <li>Uma rota tem no máximo 7.500 km. Para ir além, trace outra rota.</li>
      <li>O 1º segue o rank da região. O 2º é no mínimo D, o 3º no mínimo C, e do 4º em diante, no mínimo B. Do 3º em diante, há 5% de chance de aparecer um rank A.</li>
    </ul>
    <p>Os inimigos aparecem marcados no caminho assim que a rota é salva. Você pode lutar, fugir ou negociar, mas cada encontro precisa estar na cena. Refazer a rota no mesmo dia não muda a sorte.</p>
    <h2>De onde vêm os bônus</h2>
    <p>Cada bento soma três partes: o efeito do <b>rank</b> (acima), o bônus da <b>região</b> (cada receita regional tem o seu) e o perfil da <b>carne ou peixe</b> usado:</p>
    <ul class="props">${Object.values(data.perfis_carne).map(text => `<li>${esc(text)}</li>`).join("")}</ul>
    <h2>A receita e a caixa</h2>
    <p>Cada bento só pede material do rank dele ou menor. Quando o bento é gasto, a caixa vazia volta para a sua bolsa: ${link("caixa-de-bento-simples")} aguenta 3 usos, ${link("caixa-de-bento-laqueada")} 5 e ${link("caixa-termica-de-chakra")} 10. Vale também para o bento comprado pronto. Os bentos B e S vão em pergaminho, que é gasto.</p>
    <h2>Um bento serve para o grupo?</h2>
    <p>O bento comum alimenta 1 viajante. Com um cozinheiro, um preparo serve mais gente:</p>
    <ul class="props"><li><a href="index.html#cozinheiro-aprendiz">Cozinheiro Aprendiz</a> 3: serve 2 pessoas.</li><li><a href="index.html#mestre-dos-temperos">Mestre dos Temperos</a> 3: serve 3 pessoas, o limite atual.</li></ul>
    <p>A primeira pessoa paga a receita inteira. Cada pessoa a mais paga metade da proteína e do vegetal, com o total arredondado para cima. O complemento e o requisito extra são gastos uma vez só. O cozinheiro pode vender o bento na cena ou na loja, mas precisa estar no mesmo lugar que o grupo na hora da partida.</p>`;
}
function rulesTable() {
  const v = data.regras_viagem;
  return `<h2>Rank do bento quando a viagem exige provisões</h2>
    <p>Travessias costeiras entre ilhas e continentes seguem a mesma progressão das viagens terrestres. O Grande Mar não conta como uma área adicional. Partir ou terminar em mar aberto exige rank A ou maior. A regra de dispensa de bento para caçadas e expedições simples de menos de um dia vale também para travessias dentro da região onde o grupo vive.</p>
    <table class="craft"><thead><tr><th>Bento</th><th>Libera</th><th>Referência da rota</th><th>Dias</th><th>Requisito extra</th></tr></thead><tbody>
    ${v.faixas.map(f => { const b = data.bentos.find(x => x.rank === f.rank); const extra = b.receita.find(r => r.papel === "requisito extra").itens;
      return `<tr><td>${rankTag(f.rank)}</td><td>${esc(b.alcance)}</td><td>${esc(f.regra)}</td><td>${b.duracao_dias}</td><td>${extra.map(x => link(x.item || x.novo)).join(" + ")}</td></tr>`; }).join("")}
    </tbody></table>
    <div class="howto"><h2>Registro da cena</h2><ul>
      <li>Registre o preparo e o consumo na cena. ${esc(v.consumo)}</li>
      <li>No mapa, informe atividade, rank e duração. Para cozinhar durante a viagem, vincule a cena e marque “Preparar bento na cena vinculada”.</li>
    </ul></div>`;
}
function advanceTable() {
  return `<h2>Avanço dos bentos por região ${statusPill("proposta")}</h2>
    <p>Cada região cozinha com o que caça, pesca e colhe. A proteína leva o bônus da região de origem. Nos territórios errantes dá para caçar (cada um tem a própria fauna, e a carne leva o bônus do território), mas não há bento regional: leve os vegetais e complementos que não encontrará lá.</p>
    <table class="craft"><thead><tr><th>Região</th>${["E", "D", "C", "B", "A", "S"].map(r => `<th>${rankTag(r)}</th>`).join("")}<th>Bônus da região</th></tr></thead><tbody>
    ${data.avanco_bentos.map(l => `<tr><td><b>${esc(l.nome)}</b></td>${l.ranks.map(r => `<td title="carnes · peixes · vegetais"><a href="#bento/${data.bentos.find(b => b.rank === r.rank && b.regiao === l.regiao).id}">🍖${r.carnes} 🐟${r.peixes} 🥬${r.vegetais}</a></td>`).join("")}<td><small>${esc(l.bonus)}</small></td></tr>`).join("")}
    </tbody></table>
    <p><small>Números = quantas carnes, peixes e vegetais daquele rank a região tem. Avançar de rank pede o prédio da vila: E fogueira · D Loja de Suprimentos/Pousada · C Restaurante e Casa de Chá · B Mercado Central + Sala de Fuinjutsu · A Laboratório Científico · S Sala do Chakra Central.</small></p>`;
}
function puppetPage(recipe) {
  const { materialRows, steps } = describePuppetRecipe(recipe, puppetBook);
  return `<p class="category"><a href="#marionetes">Marionetes</a> · ${esc(recipe.clan.name)} · Rank ${rankTag(recipe.rank)}</p>
    <h1>${esc(recipe.name)}</h1><p class="intro">${esc(recipe.use)}</p>
    <h2>Materiais e onde conseguir</h2><ul class="chain puppet-materials">${materialRows.map(row => `<li>
      <strong>${esc(row.label)}</strong>${row.detail ? `<small>${esc(row.detail)}</small>` : ""}
      ${row.sources.map(([label, url]) => `<a href="${esc(url)}">${esc(label)}</a>`).join(" · ")}
    </li>`).join("")}</ul>
    <h2>Como montar e usar</h2><ol>${steps.map(step => `<li>${esc(step)}</li>`).join("")}</ol>`;
}

function puppetOverview(rows) {
  const materials = entries => describePuppetMaterials(entries, puppetBook).map(row => esc(row.label)).join(" + ");
  return `<p class="category">Caça, bentos e ofícios</p><h1>Marionetes</h1>
    <p class="intro">Escolha um clã e um rank para ver a montagem, o total de materiais e onde conseguir cada um.</p>
    ${rows.length ? puppetClans.map(clan => {
      const recipes = rows.filter(row => row.clan === clan.id);
      if (!recipes.length) return "";
      return `<section><h2>${esc(clan.name)}</h2><p>${esc(clan.rule)}</p><div class="cat-grid puppet-recipes">
        ${recipes.map(row => `<a class="cat-card" href="${esc(row.href)}">${rankTag(row.rank)}<strong>${esc(row.label)}</strong><small>${esc(row.use)}</small></a>`).join("")}
      </div></section>`;
    }).join("") : "<p>Nenhuma receita combina com esses filtros.</p>"}
    <details class="howto"><summary>Receitas dos corpos e módulos</summary>
      <h2>Corpos artesanais</h2>
      <p>Chikamatsu e Shirogane usam a tabela abaixo. Ryuudoin trabalha com peças de encaixe invocadas.</p>
      <ul>${puppetFrames.map(frame => `<li>Rank ${rankTag(frame.rank)} · ${frame.slots} ${frame.slots === 1 ? "espaço" : "espaços"} para módulos · ${materials(frame.materials)}</li>`).join("")}</ul>
      <h2>Módulos</h2><p>Some os materiais do módulo à receita do corpo. Cada módulo ocupa um espaço.</p>
      <ul>${puppetModules.map(module => `<li><strong>${esc(module.name)}</strong> · corpo ${rankTag(module.rank)} ou superior · ${materials(module.materials)}${module.cost ? `<br><small>${esc(module.cost)}</small>` : ""}</li>`).join("")}</ul>
    </details>`;
}

function overview(tab) {
  const rows = entries(tab).filter(passes);
  const head = (t, i) => `<p class="category">Caça, bentos e ofícios</p><h1>${esc(t)}</h1><p class="intro">${i}</p>`;
  if (tab === "como") return head("Como funciona", "Tudo que se caça, pesca, colhe, cozinha, forja, costura e escreve no Shōgun Jidai. Itens marcados <span class=\"pill status-proposta\">proposta</span> ainda aguardam aprovação.")
    + `<div class="cat-grid">${data.categorias.map(catCard).join("")}<a class="cat-card" href="#marionetes"><i class="px px-marionete" aria-hidden="true"></i><strong>Marionetes</strong><small>Receitas por clã e rank</small></a></div>
      <h2>Ofícios</h2><p>Cada item é feito por um ofício. Novas listas de criação, artesanato e confecção entram aqui sem mudar a página.</p>
      <table class="craft"><thead><tr><th>Ofício</th><th>Faz</th><th>Prédios</th><th>Status</th></tr></thead><tbody>
      ${data.oficios.map(o => `<tr><td><b>${esc(o.nome)}</b></td><td>${o.faz.map(esc).join(", ") || "—"}</td><td>${o.predios.map(esc).join(", ") || "—"}</td><td>${esc(o.status)}</td></tr>`).join("")}</tbody></table>`;
  if (tab === "caca") return head("Caça", `${data.animais.length} animais da planilha do bestiário.`) + howTo("caca") + (rows.length === data.animais.length ? huntGuide() : "") + caracteristicas(rows) + "<h2>Todos os animais</h2>" + gallery(rows);
  if (tab === "pesca") return head("Pesca", `${data.peixes.length} peixes (água doce e oceano, E–SS) + ${data.animais.filter(a => a.pesca).length} aquáticos do bestiário.`) + howTo("pesca") + gallery(rows);
  if (tab === "bentos") return head("Bentos", "Provisões que podem ser preparadas na própria cena da viagem.") + ADM_WARNING + howTo("bento") + bentoGuide() + rulesTable() + advanceTable() + "<h2>Todos os bentos</h2>" + gallery(rows);
  if (tab === "pocoes") return head("Poções", `${data.pocoes.length} itens criados do Guia 3 (pomadas, pílulas, antídotos, venenos e elixires).`) + howTo("pocao")
    + `<table class="craft"><thead><tr><th>Item</th><th>Rank</th><th>Tipo</th><th>Efeito</th></tr></thead><tbody>${data.pocoes.filter(passes).map(p => `<tr><td>${link(p.id)}</td><td>${rankTag(p.rank)}</td><td>${esc(p.subtipo)}</td><td>${esc(p.funcao)}</td></tr>`).join("")}</tbody></table>
      <p><small>As páginas das poções ficam em Craft e coleta (receita, cadeia de coleta e ervas).</small></p>`;
  if (tab === "armas") return head("Armas", `${data.armas.length} armas: cada região com seu estilo de luta.`) + howTo("armas") + armasTabela() + `<h2>Barras de metal</h2><p>${data.barras.map(b => link(b.id)).join(" · ")}</p>` + gallery(rows);
  if (tab === "armaduras") return head("Armaduras", `${data.armaduras.length} peças da planilha, com nome, história e efeito próprio.`) + howTo("armaduras") + armadurasTabela() + gallery(rows);
  if (tab === "pergaminhos") return head("Pergaminhos", `${data.pergaminhos.length} pergaminhos em ${new Set(data.pergaminhos.map(p => p.familia)).size} famílias.`) + howTo("pergaminhos")
    + `<h2>Papel, tinta e pincel</h2><p>${data.materiais_oficio.filter(m => ["papel", "tinta", "pincel"].includes(m.tipo)).map(m => link(m.id)).join(" · ")}</p>`
    + `<h2>No mapa local</h2><p>Pergaminhos perdidos aparecem em ruínas e santuários: ${["e", "d", "c", "b", "a", "s"].map(r => img(TILE(`pergaminho-perdido-${r}`), "tile mid")).join("")}</p>` + gallery(rows);
  if (tab === "marionetes") return puppetOverview(rows);
  if (tab === "materiais") return head("Materiais", `${data.materiais.length} partes de animais e peixes + materiais de ofício. Busque pelo nome.`) + gallery(rows.slice(0, 240));
  if (tab === "recursos") return head("Recursos", "Medicinal, veneno e minério (Guia 3).") + howTo("recursos")
    + `<div class="cat-grid">${[["ervas", "🌿", "Ervas medicinais e venenosas", `${data.recursos.medicinal.length} medicinais · ${data.recursos.veneno.length} venenosas`],
      ["minerios", "⛏", "Minérios", `${data.recursos.minerio.length} minérios E–S`], ["recursos", "🍄", "Vegetais e recursos naturais", `${data.recursos.vegetal.length} vegetais para bento`],
      ["madeiras", "🪵", "Madeiras", `${data.recursos.madeira.length} madeiras (papel e cabos)`]].map(([g, i, t, s]) => `<a class="cat-card" href="craft.html#itens/${g}"><span class="cat-icon">${i}</span><strong>${esc(t)}</strong><small>${esc(s)}</small></a>`).join("")}</div>`;
  return "";
}

// ---------------- lista lateral ----------------
const row = (e, sub) => ({ href:`#${e.kind}/${encodeURIComponent(e.id)}`, label:e.nome, sub, rank:e.rank, region:e.regiao || (e.regioes || [])[0], pic:KIND[e.kind].pic(e), tile:KIND[e.kind].tile, text:[e.nome, e.nome_planilha, e.descricao, e.propriedade, e.grupo, e.habitat, e.tipo, e.slot, e.neve ? "neve gelo frio" : "", e.errante ? `errante ${territoryName(e)}` : ""].join(" ") });
function entries(tab) {
  if (tab === "caca") return data.animais.map(e => row(e, `${e.errante ? `◇ ${territoryName(e)}` : regionName(e.regiao)}${e.neve ? " ❄ neve" : ""} · ${e.rank}${e.comestivel ? "" : " · não comestível"}`));
  if (tab === "pesca") return [...data.peixes.map(e => row(e, `${e.agua === "doce" ? "água doce" : "oceano"} · ${regionName(e.regiao)}${e.neve ? " ❄ neve" : ""} · ${e.rank}`)),
    ...data.animais.filter(a => a.pesca).map(e => row(e, `oceano · bestiário · ${e.rank}`))];
  if (tab === "bentos") return data.bentos.map(e => row(e, `${regionName(e.regiao)} · ${e.rank}`));
  if (tab === "armas") return data.armas.map(e => row(e, `${e.tipo} (${e.classe}) · ${regionName(e.regiao)}${e.dano_base ? ` · dano ${e.dano_base}` : ""}`));
  if (tab === "armaduras") return data.armaduras.map(e => row(e, `${e.slot} · ${regionName(e.regiao)} · DEF ${e.def}`));
  if (tab === "pergaminhos") return data.pergaminhos.map(e => row(e, `rank ${e.rank}`));
  if (tab === "marionetes") return puppetRecipes.map(e => ({ href:`#marionete/${e.id}`, label:e.name, clan:e.clan.id,
    sub:`${e.clan.name} · Rank ${e.rank}`, rank:e.rank, use:e.use, text:`${e.clan.name} rank ${e.rank} ${e.use}` }));
  if (tab === "materiais") return [...data.materiais_oficio, ...data.barras].map(e => row(e, `${e.tipo} · ofício`)).concat(data.materiais.map(e => row(e, `${e.tipo} · ${regionName((e.regioes || [])[0])}`)));
  if (tab === "pocoes") return data.pocoes.map(e => ({ href:`craft.html#item/${e.id}`, label:e.nome, sub:`${e.subtipo} · ${e.rank}`, rank:e.rank, pic:SPRITE(e.id), text:e.nome + " " + e.funcao }));
  return data.categorias.map(c => ({ href:`#${{ caca:"caca", pesca:"pesca", recursos:"recursos", bento:"bentos", pocao:"pocoes", armas:"armas", armaduras:"armaduras", pergaminhos:"pergaminhos" }[c.id]}`, label:`${c.icone} ${c.nome}`, sub:c.resumo.slice(0, 60), text:c.nome }));
}
function passes(r) {
  const q = fold(search.value).trim();
  return (!q || fold(`${r.label} ${r.text || ""} ${r.nome || ""}`).includes(q)) && (!regionFilter.value || (r.region || r.regiao) === regionFilter.value)
    && (!clanFilter.value || r.clan === clanFilter.value) && (!rankFilter.value || r.rank === rankFilter.value);
}
let currentTab = "como";
function renderList() {
  const rows = entries(currentTab).filter(passes);
  status.textContent = `${rows.length} resultado${rows.length === 1 ? "" : "s"}`;
  list.innerHTML = rows.slice(0, 400).map(r => `<a href="${r.href}"${location.hash === r.href ? ' aria-current="page"' : ""}>${r.pic ? img(r.pic, "thumb") : ""}${esc(r.label)}<small>${esc(r.sub)}</small></a>`).join("");
}
function route(keep) {
  const [kind, raw] = location.hash.slice(1).split("/");
  const id = decodeURIComponent(raw || "");
  const prev = currentTab;
  const entry = byId.get(id);
  const puppet = kind === "marionete" ? puppetsById.get(id) : null;
  if (kind === "marionete") currentTab = "marionetes";
  else if (KIND[kind] && entry) currentTab = KIND[entry.kind].tab;
  else if (["como", "caca", "pesca", "bentos", "pocoes", "armas", "armaduras", "pergaminhos", "marionetes", "materiais", "recursos"].includes(kind)) currentTab = kind;
  if (prev !== currentTab) { search.value = ""; regionFilter.value = ""; rankFilter.value = ""; clanFilter.value = ""; }
  regionFields.forEach(field => { field.hidden = currentTab === "marionetes"; });
  clanFields.forEach(field => { field.hidden = currentTab !== "marionetes"; });
  rankFilter.querySelector('option[value="SS"]').hidden = currentTab === "marionetes";
  document.body.classList.toggle("craft-detail", Boolean(puppet || KIND[kind] && entry));
  article.innerHTML = puppet ? puppetPage(puppet) : KIND[kind] && entry ? PAGE[entry.kind](entry) : overview(currentTab);
  if (KIND[kind] && entry?.rank && entry.kind !== "animal") {
    if (entry.tipo !== "recipiente") article.insertAdjacentHTML("beforeend", `<p><strong>Preço de referência:</strong> ${ryous(itemReferencePrice(entry.rank))} · <a href="exploracao.html#exploration-pay">Ver cálculo</a></p>`);
  }
  renderList();
  if (raw && keep !== true) window.scrollTo({ top:0 });
}
function rerender() {
  if (currentTab === "marionetes" && location.hash.includes("/")) history.replaceState(null, "", "#marionetes");
  renderList();
  if (!location.hash.includes("/")) article.innerHTML = overview(currentTab);
}

const getJson = url => fetch(url).then(r => { if (!r.ok) throw new Error(`${url}: ${r.status}`); return r.json(); });
Promise.all([getJson(DATA_URL), getJson(CRAFT_URL).catch(() => ({ itens:[] })),
  getJson("data/coleta-mundo.json").catch(() => null), getJson("data/zonas-mundo.json").catch(() => null)
]).then(([json, craftJson, gathering, zones]) => {
  data = json; craft = craftJson;
  puppetBook = buildRecipeBook(craft, gathering, data, zones);
  craftItem = new Map(craft.itens.map(e => [e.id, e]));
  const put = (arr, kind) => arr.forEach(e => { e.kind = kind; byId.set(e.id, e); });
  put(data.materiais, "material"); put(data.barras, "oficio"); put(data.materiais_oficio, "oficio");
  put(data.animais, "animal"); put(data.peixes, "peixe"); put(data.bentos, "bento"); put(data.armas, "arma");
  put(data.armaduras, "armadura"); put(data.pergaminhos, "pergaminho");
  data.armas.forEach(w => { if (w.id_antigo && !byId.has(w.id_antigo)) byId.set(w.id_antigo, w); });  // links antigos (v1) abrem a arma nova
  regionFilter.innerHTML = `<option value="">Todas</option>` + Object.entries(REGIOES).map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join("");
  clanFilter.innerHTML = `<option value="">Todos</option>` + puppetClans.map(clan => `<option value="${clan.id}">${esc(clan.name)}</option>`).join("");
  rankFilter.innerHTML = `<option value="">Todos</option>` + RANKS.map(r => `<option value="${r}">${r}</option>`).join("");
  [search, regionFilter, clanFilter, rankFilter].forEach(el => el.addEventListener("input", rerender));
  document.getElementById("craft-search").addEventListener("submit", ev => { ev.preventDefault(); list.querySelector("a")?.click(); });
  window.addEventListener("hashchange", route);
  route();
}).catch(error => { article.innerHTML = `<p role="alert">Não foi possível carregar os dados (${esc(error.message)}).</p>`; });
