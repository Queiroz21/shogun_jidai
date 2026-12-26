// Mercadores do mapa mundi: andam pelas rotas, abrem a banca do dia e vendem pelo estoque da loja.
import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { deleteDoc, doc, serverTimestamp, setDoc, writeBatch } from "firebase/firestore";
import { assertFails, assertSucceeds } from "@firebase/rules-unit-testing";
import { ate, banco, comoConta, criarConta, encerrar, gravar, janela, ler, limpar, listar } from "./base.mjs";

let uid, j;
const ROTAS = JSON.parse(fs.readFileSync(new URL("../../data/mercadores.json", import.meta.url), "utf8"));
const NEGRO = JSON.parse(fs.readFileSync(new URL("../../data/mercado-negro.json", import.meta.url), "utf8")).itens;
const CICLO = String(Math.floor((Date.now() + 7200000) / 172800000));
const limparVendas = () => banco.withSecurityRulesDisabled(async contexto => {
  const db = contexto.firestore();
  for (const { id } of NEGRO) for (const venda of ["unico", CICLO]) await deleteDoc(doc(db, `mercado_negro/${venda}/itens/${id}`));
});
const passarPor = (id, pontos) => gravar(`map_routes/${id}`, { name:id, type:"trail", createdBy:uid, routeFichaId:uid, travelers:[uid], sceneId:"cena", sceneApproved:true,
  points:pontos.map(([x, y]) => ({ x, y })) });
// O mercado negro só vem dois dias por semana. A página do teste recebe a visita forçada ("hoje" ou "nunca");
// a regra de verdade é conferida à parte, no módulo sem troca.
const SORTEIO = "if (!pairs[hash(`semana:${week}`) % pairs.length].includes(weekday)) return null;";
const FONTE = fs.readFileSync(new URL("../../mercadores.js", import.meta.url), "utf8");
let visita = "hoje";
const forcarVisita = pagina => pagina.route("**/mercadores.js?v=*", rota => rota.fulfill({ contentType:"text/javascript", body:FONTE.replace(SORTEIO, visita === "hoje" ? "" : "return null;") }));
const nova = () => j.abrir("mapa.html").then(() => j.pagina.locator(".merchant-pin").first().waitFor({ state:"attached" })).then(() => j.pagina.waitForTimeout(500));
async function visitar(id) {
  await j.pagina.locator(".merchant-card").nth(ROTAS.findIndex(rota => rota.id === id)).click();
  await j.pagina.waitForTimeout(900);
  await j.pagina.click(`[data-merchant=${id}]`);
  const linhas = j.pagina.locator("#merchant-dialog li");
  await linhas.first().waitFor();
  return linhas;
}
before(async () => {
  await limpar();
  uid = await criarConta("viajante", { ryous:5000000 });
  assert.ok(FONTE.includes(SORTEIO));
  j = await janela("viajante");
  await forcarVisita(j.pagina);
  await nova();
});
after(encerrar);

test("sem rota por perto não há mercador nem rumor; rota longe dele dá só parte do nome", async () => {
  assert.equal(await j.pagina.locator(".merchant-pin:not([hidden])").count(), 0);
  assert.equal(await j.pagina.locator(".merchant-card:not([hidden])").count(), 0);
  // Cruza a Rota da Neve num ponto só; o relógio é ajustado para o mercador estar longe e depois em cima dela.
  await passarPor("cruza-neve", [[41.4, 19.5], [41.4, 17.5]]);
  await nova();
  const estado = quando => j.pagina.evaluate(async alvo => {
    const { journeyAt } = await import("./mercadores.js?v=mercadores5");
    const rota = (await (await fetch("data/mercadores.json")).json()).find(r => r.id === "neve"), km = document.querySelectorAll("#merchant-routes path")[3].getTotalLength() * 40, real = Date.now.bind(Date), agora = real();
    let salto = 0;
    while (Math.abs(journeyAt(rota, km, agora + salto).fraction - alvo) > .01) salto += 2000;
    Date.now = () => real() + salto;
    await new Promise(ok => setTimeout(ok, 600));
    Date.now = real;
    const pino = document.querySelector("[data-merchant=neve]"), cartao = document.querySelectorAll(".merchant-card")[3];
    return { visto:!pino.hidden, posicao:pino.style.left, texto:cartao.textContent, some:cartao.hidden, trava:cartao.disabled };
  }, quando);
  const longe = await estado(.95);
  assert.deepEqual([longe.visto, longe.posicao, longe.some, longe.trava], [false, "", false, true]);
  assert.match(longe.texto, /Rota da N…/);
  assert.doesNotMatch(longe.texto, /Neve|Yukio|Fogareiro/);
  await nova();
  const perto = await estado(.52);
  assert.ok(perto.visto && !perto.trava && /Yukio/.test(perto.texto), JSON.stringify(perto));
});

test("cinco mercadores e, no dia dele, o do mercado negro: andam, param nas pontas e voltam", async () => {
  for (const rota of ROTAS.filter(rota => rota.pontos)) await passarPor(rota.id, rota.pontos);
  await nova();
  assert.equal(await j.pagina.locator(".merchant-pin:not([hidden])").count(), 6);
  const viagem = await j.pagina.evaluate(async () => {
    const { journeyAt } = await import("./mercadores.js?v=mercadores5");
    const inicio = Date.now(), minutos = Array.from({ length:180 }, (_, m) => journeyAt({ id:"mata" }, 1000, inicio + m * 60000));
    return { paradas:minutos.filter(m => m.resting).length, idas:minutos.filter(m => !m.back).length, foraDaRota:minutos.some(m => m.fraction < 0 || m.fraction > 1),
      salto:Math.max(...minutos.slice(1).map((m, i) => Math.abs(m.fraction - minutos[i].fraction))) };
  });
  assert.ok(viagem.paradas > 0 && viagem.idas > 0 && viagem.idas < 180 && !viagem.foraDaRota);
  assert.ok(viagem.salto < .16, `a carroça não pula: ${viagem.salto}`);
});

test("todo dia cada mercador tem uma banca diferente, dentro das faixas de preço", async () => {
  const dias = await j.pagina.evaluate(async () => {
    const m = await import("./mercadores.js?v=mercadores5"), loja = await import("./loja-comum.js?v=mercadores1");
    const { priceBand } = await import("./economia-exploracao.js?v=caixas1");
    const rotas = await (await fetch("data/mercadores.json")).json(), comuns = rotas.filter(rota => !rota.negro);
    const catalogo = [...(await loja.readCatalogs).staples, ...await loja.readKitStaples, ...(await loja.readCatalogs).crafted];
    return Array.from({ length:40 }, (_, d) => comuns.map(rota => {
      const banca = m.stallFor(rotas, rota, 20800 + d), itens = m.goodsFor(rota, banca, catalogo, 20800 + d, 10400 + Math.floor(d / 2));
      return { banca:banca.nome, itens:itens.map(i => i.id), deJogador:itens.some(i => i.criador), ranks:itens.map(i => i.ranking),
        preco:itens.every(i => { const [min, max] = priceBand(i.ranking); return Number.isInteger(i.preco) && i.preco >= min && i.preco <= max; }) };
    }));
  });
  for (const dia of dias) {
    assert.equal(new Set(dia.map(b => b.banca)).size, 5);
    for (const b of dia) {
      assert.ok(b.preco && b.itens.length >= 4 && new Set(b.itens).size === b.itens.length, JSON.stringify(b));
      assert.ok(b.ranks.every(r => "EDCB".includes(r)) && !b.deJogador);
    }
  }
  const raros = dias.flat().filter(b => b.ranks.includes("B")).length;
  assert.ok(raros > 15 && raros < 65, `rank B em ${raros} de 200 bancas`);
  assert.ok(new Set(dias.map(dia => dia[0].banca)).size === 5, "as bancas rodam entre os mercadores");
});

test("tocar no mercador abre a banca e a compra cai na bolsa", async () => {
  for (const nome of ["planalto", "ilhas"]) {
    const linhas = await visitar(nome);
    for (let i = 0; i < await linhas.count(); i++) {
      const antes = (await ler(`fichas/${uid}`)).ryous, itens = (await listar(`player_inventory/${uid}/items`)).length;
      const botao = linhas.nth(i).getByRole("button");
      await botao.click();
      assert.equal(await botao.textContent(), "Confirmar compra");
      assert.equal((await ler(`fichas/${uid}`)).ryous, antes, "o primeiro toque não gasta");
      await botao.click();
      await ate(async () => (await listar(`player_inventory/${uid}/items`)).length === itens + 1, `compra de ${await linhas.nth(i).textContent()}: ${await j.pagina.locator(".merchant-message").textContent()}`);
      assert.ok((await ler(`fichas/${uid}`)).ryous < antes);
    }
    await j.pagina.click(".merchant-close");
  }
});

test("sem ryous não compra, e o filtro esconde os mercadores", async () => {
  await gravar(`fichas/${uid}`, { ...await ler(`fichas/${uid}`), ryous:10 });
  await visitar("planalto");
  assert.equal(await j.pagina.locator("#merchant-dialog li button:enabled").count(), 0);
  for (const texto of await j.pagina.locator("#merchant-dialog li button").allTextContents()) assert.match(texto, /^[\d.]+ ryous$/, "sem saldo, o botão só mostra o preço");
  await j.pagina.click(".merchant-close");
  await j.pagina.click("#map-legend [data-layer=mercadores]");
  assert.equal(await j.pagina.locator(".merchant-pin:visible").count(), 0);
  await j.pagina.click("#map-legend [data-layer=mercadores]");
  assert.equal(await j.pagina.locator(".merchant-pin:visible").count(), 6);
});

test("ficha legada vê a loja, não compra e lê o motivo sem rolar a lista", async () => {
  const antes = await ler(`fichas/${uid}`);
  await gravar(`fichas/${uid}`, { ...antes, ryous:900000, progressionStatus:"legacy_frozen" });
  await visitar("planalto");
  assert.equal(await j.pagina.locator("#merchant-dialog li button:enabled").count(), 0);
  const aviso = j.pagina.locator("#merchant-dialog .merchant-message");
  assert.match(await aviso.textContent(), /antiga e está congelada.*Jogando como/);
  const [caixa, janelaDaLoja] = await Promise.all([aviso.boundingBox(), j.pagina.locator("#merchant-dialog").boundingBox()]);
  assert.ok(caixa.y + caixa.height <= janelaDaLoja.y + janelaDaLoja.height + 1, "o aviso fica dentro da parte visível");
  await j.pagina.click(".merchant-close");
  await gravar(`fichas/${uid}`, antes);
});

test("o mercado negro vem dois dias por semana, em dias e estradas sorteados, e fora disso some do mapa", async () => {
  const semanas = await j.pagina.evaluate(async rotas => {
    const { blackVisit } = await import("./mercadores.js?original");
    const domingo = 7 * 2975 + 4;  // dia que começa num domingo, 19h
    return Array.from({ length:80 }, (_, s) => Array.from({ length:7 }, (_, d) => blackVisit(rotas, domingo + s * 7 + d)?.id || null));
  }, ROTAS);
  for (const semana of semanas) assert.equal(semana.filter(Boolean).length, 2, JSON.stringify(semana));
  assert.ok(semanas.every(semana => semana.every((dia, i) => !dia || !semana[i + 1])), "nunca em dias seguidos da mesma semana");
  assert.equal(new Date((7 * 2975 + 4) * 86400000 - 7200000).toISOString().slice(10), "T22:00:00.000Z");
  assert.equal(new Date((7 * 2975 + 4) * 86400000 - 7200000).getUTCDay(), 0);
  assert.deepEqual([...new Set(semanas.flat().filter(Boolean))].sort(), ["areia", "mata", "neve", "planalto"]);
  assert.ok([0, 1, 2, 3, 4, 5, 6].every(d => semanas.some(semana => semana[d])), "qualquer dia da semana serve");
  visita = "nunca";
  await nova();
  assert.equal(await j.pagina.locator(".merchant-pin:not([hidden])").count(), 5);
  assert.equal(await j.pagina.locator(".merchant-card:not([hidden])").count(), 5);
  assert.ok(await j.pagina.locator("[data-merchant=lua]").isHidden());
  visita = "hoje";
  await nova();
});

test("mercado negro: peça única some para todos, e o Sharingan se vende uma vez só", async () => {
  await gravar(`fichas/${uid}`, { ...await ler(`fichas/${uid}`), ryous:30000000 });
  const linhas = await visitar("lua");
  const marcadas = await j.pagina.locator("#merchant-dialog li.marcada").count(), total = await linhas.count();
  assert.ok(marcadas >= 6 && total - marcadas >= 4 && total - marcadas <= 5, `${marcadas} peças dele e ${total - marcadas} comuns`);
  assert.equal(await j.pagina.locator("#merchant-dialog li.marcada .merchant-effect").count(), marcadas);
  assert.equal(await j.pagina.locator("#merchant-dialog li:not(.marcada) .merchant-effect").count(), 0);
  assert.match(await linhas.last().textContent(), /Par de Sharingan.*8\.340\.000/);
  for (let i = 0; i < total; i++) {
    const antes = (await ler(`fichas/${uid}`)).ryous, tinha = new Set((await listar(`player_inventory/${uid}/items`)).map(item => item.id));
    const nome = await linhas.nth(i).locator("strong").textContent(), marcada = await linhas.nth(i).evaluate(linha => linha.classList.contains("marcada"));
    const botao = linhas.nth(i).getByRole("button");
    await botao.click(); await botao.click();
    const peca = await ate(async () => (await listar(`player_inventory/${uid}/items`)).find(item => !tinha.has(item.id)), `compra de ${nome}: ${await j.pagina.locator(".merchant-message").textContent()}`);
    const gasto = antes - (await ler(`fichas/${uid}`)).ryous;
    if (!marcada) { assert.ok(gasto > 0 && !peca.mercadoNegro, nome); continue; }
    const catalogo = NEGRO.find(item => item.nome === nome);
    assert.equal(gasto, catalogo.preco);
    assert.ok(peca.descricao.includes(catalogo.maldicao) && /aura esverdeada/.test(peca.descricao));
  }
  await j.pagina.click(".merchant-close");
  await visitar("lua");
  assert.equal(await j.pagina.locator("#merchant-dialog li.marcada button:enabled").count(), 0);
  assert.equal((await listar("mercado_negro/unico/itens")).length, 1);
  await j.pagina.click(".merchant-close");
});

test("o banco recusa preço, rank e repetição falsos no mercado negro, e aceita todas as peças do catálogo", async () => {
  const ladrao = await criarConta("ladrao", { ryous:50000000 }), db = comoConta(ladrao);
  let numero = 0;
  const comprar = async (id, preco, { venda = CICLO, rank = id.split("-")[1].toUpperCase(), pago = preco } = {}) => {
    const lote = writeBatch(db), item = `${"x".repeat(16)}${String(++numero).padStart(4, "0")}`, saldo = (await ler(`fichas/${ladrao}`)).ryous;
    lote.update(doc(db, `fichas/${ladrao}`), { ryous:saldo - pago, ultimaCompra:item });
    lote.set(doc(db, `mercado_negro/${venda}/itens/${id}`), { fichaId:ladrao, purchaseId:item, price:preco, soldAt:serverTimestamp() });
    lote.set(doc(db, `player_inventory/${ladrao}/items/${item}`), { nome:id, ranking:rank, preco, type:"x", catalogId:id, mercadoNegro:venda, adquiridoEm:serverTimestamp() });
    return lote.commit();
  };
  const sharingan = "maldito-s-par-de-sharingan", caro = 8340000;
  await gravar(`mercado_negro/unico/itens/${sharingan}`, { fichaId:uid });
  await assertFails(comprar(sharingan, caro, { venda:"unico" }));  // já vendido
  await assertFails(comprar(sharingan, caro));                     // não existe um por ciclo
  await limparVendas();
  await assertFails(comprar(sharingan, 1, { venda:"unico" }));
  await assertFails(comprar(sharingan, caro, { venda:"unico", pago:1 }));
  await assertFails(comprar("maldito-e-kunai-do-setimo-dono", 150, { rank:"S" }));
  await assertFails(comprar("maldito-e-inventado", 1));
  await assertFails(comprar("maldito-e-kunai-do-setimo-dono", 150, { venda:"1" }));
  await assertFails(setDoc(doc(db, `player_inventory/${ladrao}/items/${"z".repeat(20)}`), { nome:"x", ranking:"S", preco:0, type:"x", catalogId:sharingan, mercadoNegro:"unico" }));
  for (const item of NEGRO) await assertSucceeds(comprar(item.id, item.preco, item.unico ? { venda:"unico" } : {}));
  await assertFails(comprar("maldito-e-kunai-do-setimo-dono", 150));
});

test("a carga do mercado negro muda a cada ciclo e só a ADM vê tudo sem rota", async () => {
  const cargas = await j.pagina.evaluate(async pecas => {
    const { blackGoodsFor } = await import("./mercadores.js?v=mercadores5");
    return Array.from({ length:60 }, (_, c) => blackGoodsFor(pecas, 10400 + c).map(item => item.id));
  }, NEGRO);
  assert.ok(cargas.every(c => new Set(c).size === c.length && c.at(-1).endsWith("sharingan") && c.length >= 6 && c.length <= 7));
  assert.equal(new Set(cargas.flat()).size, NEGRO.length, "todas as peças aparecem um dia");
  await criarConta("chefe", { admin:true });
  const adm = await janela("chefe");
  visita = "nunca";
  await adm.pagina.route("**/mercadores.js?v=*", rota => rota.fulfill({ contentType:"text/javascript", body:FONTE.replace("function blackVisit(routes, day = merchantDay()) {", "$& if (day === merchantDay()) return null;") }));
  await adm.abrir("mapa.html");
  await adm.pagina.locator(".merchant-card:not([hidden])").first().waitFor();
  assert.equal(await adm.pagina.locator(".merchant-pin:not([hidden])").count(), 5);
  assert.match(await adm.pagina.locator(".merchant-card").nth(5).textContent(), /Fora do mapa.*Volta \S+, \d\d\/\d\d, às 19h\. Estrada: /);
  await adm.fechar();
});

test("arma e armadura amaldiçoadas são mais fortes que as comuns do mesmo rank, sem passar do teto do rank seguinte", () => {
  const { armas, armaduras } = JSON.parse(fs.readFileSync(new URL("../../data/oficios.json", import.meta.url), "utf8"));
  const maior = (lista, campo, filtro) => Math.max(...lista.filter(filtro).map(peca => peca[campo])), ranks = "EDCBAS";
  for (const peca of NEGRO.filter(item => item.atk || item.def)) {
    const [lista, campo, igual] = peca.atk ? [armas, "atk", "classe"] : [armaduras, "def", "slot"];
    const seguinte = ranks[Math.min(5, ranks.indexOf(peca.ranking) + 1)];
    assert.ok(peca[campo] > maior(lista, campo, p => p.rank === peca.ranking && p[igual] === peca[igual]), `${peca.nome} vale a maldição`);
    assert.ok(peca[campo] <= maior(lista, campo, p => p.rank === seguinte), `${peca.nome} não exagera`);
  }
});
