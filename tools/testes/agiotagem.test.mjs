// Agiotagem: pedir ao Top 5, ofertas com dinheiro preso, taxa e item, garantia, atraso, calote e o que o banco recusa.
import test, { after, before, beforeEach } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { assertFails, assertSucceeds } from "@firebase/rules-unit-testing";
import { deleteDoc, doc, getDoc, serverTimestamp, updateDoc, writeBatch } from "firebase/firestore";
import { devido, diasAtrasado, multa, tetoDe, topAgiotas } from "../../agiotagem-regras.js";
import { ate, comoConta, criarConta, encerrar, ficha, gravar, janela, ler, limpar, listar } from "./base.mjs";

const DIA = 24 * 60 * 60 * 1000, ha = dias => new Date(Date.now() - dias * DIA);
const id = letra => letra.repeat(20);
const tempo = data => ({ toMillis:() => data.getTime() });
const foto = (j, nome, alvo) => process.env.FOTOS ? (alvo ? j.pagina.locator(alvo) : j.pagina).screenshot({ path:`${process.env.FOTOS}/${nome}.png` }) : null;
let pobre, rico, rica, pobre2;
const ryous = async uid => (await ler(`fichas/${uid}`)).ryous;
const bolsa = async uid => (await listar(`player_inventory/${uid}/items`)).filter(item => !item.vendido);
const VAZIO = { credorId:"", credorNick:"", juros:0, item:null, inicioEm:null, garantia:null, garantiaPara:"", garantiaSaiu:"", itemPago:null, itemSaiu:"", divida:0, pago:0, fechadoEm:null, movimentoId:"", famaId:"", cacada:null, cacadorId:"", cacadorNick:"", paraCacador:0, sacado:0 };
const pedido = dados => ({ devedorId:pobre, devedorNick:"pobre", valor:10000, dias:7, motivo:"Comprar uma armadura.", garantiaOferta:null, interessados:[pobre, rico, rica], estado:"aberto", criadoEm:new Date(), ...VAZIO, ...dados });
const divida = dados => pedido({ estado:"ativo", credorId:rico, credorNick:"rico", juros:3000, inicioEm:ha(1), criadoEm:ha(1), ...dados });
const FERRO = { nome:"Barra D", ranking:"D", type:"Material" }, ITEM = { nome:"Barra D", rank:"D", valor:2000 };
const por = async (letra, dados) => { await gravar(`emprestimos/${id(letra)}`, dados); await gravar(`emprestimos_devedores/${pobre}`, { emprestimoId:id(letra), semana:0 }); };
// Os avisos só consultam o banco a cada 15 minutos por ficha.
const passarTempo = j => j.pagina.evaluate(() => Object.keys(localStorage).filter(k => k.includes("avisos-agiotagem")).forEach(k => localStorage.removeItem(k)));
const marca = letra => `emprestimo-${id(letra)}`;

before(async () => {
  await limpar();
  pobre = await criarConta("pobre", { ryous:500 });
  rico = await criarConta("rico", { ryous:900000 });
  rica = await criarConta("rica", { ryous:800000 });
  pobre2 = await criarConta("vizinho", { ryous:10 });
  for (const [nome, saldo] of [["ouro", 700000], ["prata", 600000], ["bronze", 500000], ["sexto", 400000]]) await gravar(`fichas/${nome}`, ficha(nome, { ryous:saldo }));
  await gravar("fichas/adm", ficha("adm", { ryous:9e6, admin:true }));
});
// Cada teste começa com o mesmo dinheiro e sem empréstimo.
beforeEach(async () => {
  for (const antigo of await listar("emprestimos")) await gravar(`emprestimos/${antigo.id}`, { ...antigo, interessados:[] });
  for (const [uid, nome, saldo] of [[pobre, "pobre", 500], [rico, "rico", 900000], [rica, "rica", 800000]]) await gravar(`fichas/${uid}`, ficha(uid, { nick:nome, ryous:saldo }));
  await gravar(`player_inventory/${pobre}/items/${id("f")}`, { ...FERRO, quantidade:3 });
  await gravar(`player_inventory/${pobre}/items/${id("g")}`, { nome:"Espada Velha", ranking:"C", type:"Arma" });
  await gravar(`emprestimos_devedores/${pobre}`, { emprestimoId:"", semana:0 });
  await gravar(`fama/${pobre}`, { fichaId:pobre, nick:"pobre", pontos:0, semana:0, entregas:0, movimentoId:"" });
});
after(encerrar);

test("contas: teto pela Fama, atraso, dívida e Top 5", () => {
  assert.deepEqual([-100, -99, 0, 45, 121, 201, 401].map(tetoDe), [0, 5000, 30000, 80000, 150000, 1000000, 1000000]);
  const e = dias => ({ estado:"ativo", valor:10000, juros:3000, item:ITEM, dias:7, inicioEm:tempo(ha(7 + dias)) });
  assert.deepEqual([-1, 0.5, 1.5, 4.9, 9].map(dias => diasAtrasado(e(dias))), [0, 1, 2, 5, 5]);
  assert.equal(devido(e(-1)), 15000);
  assert.equal(devido(e(1.5), true), 15000);
  assert.equal(multa(1234, 1), 123);
  const fichas = [1, 2, 3, 4, 5, 6, 7].map(n => ({ id:`f${n}`, nick:`n${n}`, ryous:n * 10 }));
  assert.deepEqual(topAgiotas([...fichas, { id:"adm", nick:"adm", ryous:999, admin:true }], ["f7"]).map(({ id }) => id), ["f6", "f5", "f4", "f3", "f2"]);
});

test("chefões: um por território, cada um com valores próprios", () => {
  const ler = arquivo => JSON.parse(fs.readFileSync(new URL(`../../data/${arquivo}`, import.meta.url)));
  const chefoes = ler("chefoes-agiotas.json"), lugares = ler("territorios.json");
  assert.deepEqual(chefoes.map(c => [c.territorioId, c.nome]).sort(), lugares.map(l => [l.id, l.chefe.nome]).sort());
  assert.equal(new Set(chefoes.map(c => [c.taxa, c.teto, c.dias, c.garantia].join())).size, chefoes.length);
});

test("na página: pedir, receber duas ofertas, aceitar com garantia, pagar com item", async () => {
  const p = await janela("pobre"), r = await janela("rico"), s = await janela("rica");
  await p.abrir("submundo.html");
  await p.pagina.locator("#agi-gangues summary").click();
  await p.pagina.locator(".chefao").first().waitFor();
  assert.equal(await p.pagina.locator(".chefao").count(), 18);
  await foto(p, "agi-0-chefoes", "#agi-gangues");
  await p.pagina.locator("#agi-gangues summary").click();
  await p.pagina.locator("#agi-pedir summary").click();
  assert.deepEqual(await p.pagina.locator("#agi-top strong").allTextContents(), ["rico", "rica", "ouro", "prata", "bronze"]);
  await p.pagina.fill("#agi-valor", "10000");
  await p.pagina.selectOption("#agi-garantia", { label:"Espada Velha · rank C" });
  await p.pagina.fill("#agi-motivo", "Comprar uma armadura.");
  await foto(p, "agi-1-pedir", "#agiotagem");
  await p.pagina.click("#agi-enviar");
  await p.pagina.click("#dialogo-sim");
  await p.pagina.locator("#agi-meu .contrato[data-estado=aberto]").waitFor();

  // O agiota é avisado em qualquer página do site.
  await passarTempo(r);
  await r.abrir("perfil.html#profile-panel-notificacoes");
  await r.pagina.locator("#perfil-avisos", { hasText:"pobre quer 10.000 ryous por 7 dias" }).waitFor();
  await foto(r, "agi-2-aviso");
  await r.abrir("submundo.html");
  await r.pagina.locator("#agi-emprestar button", { hasText:"Fazer oferta" }).click();
  await r.pagina.locator("#dialogo-corpo input[type=number]").first().fill("30");
  await r.pagina.fill("#dialogo-corpo input[list]", "Barra D");
  await r.pagina.locator("#dialogo-corpo label", { hasText:"Quanto vale" }).locator("input").fill("2000");
  await r.pagina.check("#dialogo-corpo input[type=checkbox]");
  await foto(r, "agi-3-oferta", "#sub-dialogo");
  await r.pagina.click("#dialogo-sim");
  await r.pagina.locator("#agi-emprestar button", { hasText:"Retirar a oferta" }).waitFor();
  assert.equal(await ryous(rico), 890000);
  await s.abrir("submundo.html");
  await s.pagina.locator("#agi-emprestar button", { hasText:"Fazer oferta" }).click();
  await s.pagina.locator("#dialogo-corpo input[type=number]").first().fill("80");
  await s.pagina.click("#dialogo-sim");
  await s.pagina.locator("#agi-emprestar button", { hasText:"Retirar a oferta" }).waitFor();

  await p.abrir("submundo.html");
  await p.pagina.locator(".ofertas li").nth(1).waitFor();
  assert.deepEqual(await p.pagina.locator(".ofertas strong").allTextContents(), ["rico", "rica"], "a mais barata primeiro");
  await foto(p, "agi-4-ofertas", "#agi-meu");
  await p.pagina.locator(".ofertas button").first().click();
  await p.pagina.locator("#sub-dialogo[open]").waitFor();
  await foto(p, "agi-5-aceitar", "#sub-dialogo");
  await p.pagina.click("#dialogo-sim");
  await p.pagina.locator("#agi-meu .contrato[data-estado=ativo]").waitFor();
  await foto(p, "agi-6-divida", "#agi-meu");
  assert.equal(await ryous(pobre), 10500);
  assert.ok(!(await bolsa(pobre)).some(({ nome }) => nome === "Espada Velha"));

  // Quem perdeu recebe de volta sozinho, só de abrir o site.
  await passarTempo(s);
  await s.abrir("regras.html");
  await ate(async () => await ryous(rica) === 800000, "dinheiro da oferta recusada de volta");

  await gravar(`fichas/${pobre}`, { ...await ler(`fichas/${pobre}`), ryous:20000 });
  await p.abrir("submundo.html");
  await p.pagina.locator("#agi-meu button", { hasText:"Pagar com o item" }).click();
  await p.pagina.click("#dialogo-sim");
  await p.pagina.locator("#agi-meu .contrato[data-estado=quitado]").waitFor();
  await p.abrir("submundo.html");
  await ate(async () => (await bolsa(pobre)).some(({ nome }) => nome === "Espada Velha"), "garantia de volta");
  await ate(async () => (await ler(`fama/${pobre}`)).pontos === 3, "Fama por pagar em dia");
  assert.deepEqual([await ryous(pobre), await ryous(rico)], [7000, 903000]);
  assert.equal((await bolsa(pobre)).find(({ nome }) => nome === "Barra D").quantidade, 2);
  await r.abrir("submundo.html");
  await ate(async () => (await bolsa(rico)).some(({ nome }) => nome === "Barra D"), "item dos juros com o agiota");
  await r.pagina.locator("#agi-emprestar button", { hasText:"Tirar da lista" }).click();
  await r.pagina.locator("#agi-emprestar", { hasText:"Ninguém pediu dinheiro" }).waitFor();
  await p.pagina.setViewportSize({ width:390, height:844 });
  await p.abrir("submundo.html");
  await p.pagina.locator("#agi-meu .contrato").first().waitFor();
  assert.ok(await p.pagina.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  await p.fechar(); await r.fechar(); await s.fechar();
});

test("na página: calote passa a garantia, tira Fama e desconta a ficha até quitar", async () => {
  await gravar(`fichas/${pobre}`, ficha(pobre, { nick:"pobre", ryous:4000 }));
  await por("c", divida({ inicioEm:ha(12.5), item:ITEM, garantia:{ nome:"Katana", ranking:"C", type:"Arma", quantidade:1, daBolsa:id("k") } }));
  const r = await janela("rico");
  await r.abrir("submundo.html");
  await r.pagina.locator("#agi-emprestar .contrato[data-estado=calote]").waitFor();
  await ate(async () => (await bolsa(rico)).some(({ nome }) => nome === "Katana"), "garantia com o agiota");
  await foto(r, "agi-7-calote", "#agi-emprestar");
  assert.deepEqual([await ryous(pobre), await ryous(rico), (await ler(`fama/${pobre}`)).pontos], [0, 904000, -25]);
  assert.equal((await ler(`emprestimos/${id("c")}`)).divida, 10000 + 3000 + 2000 + 5000);
  await gravar(`fichas/${pobre}`, ficha(pobre, { nick:"pobre", ryous:50000 }));
  await r.abrir("submundo.html");
  await r.pagina.locator("#agi-emprestar .contrato[data-estado=calote_pago]").waitFor();
  assert.deepEqual([await ryous(pobre), await ryous(rico)], [34000, 920000]);
  assert.equal((await ler(`emprestimos_devedores/${pobre}`)).emprestimoId, "");
  await r.fechar();
});

test("na página: atraso, mais prazo e perdão", async () => {
  await por("d", divida({ inicioEm:ha(8.5) }));
  const r = await janela("rico");
  await r.abrir("submundo.html");
  const card = r.pagina.locator("#agi-emprestar .contrato");
  assert.match(await card.textContent(), /Total hoje15\.000 ryous.*Atrasado há 2 dias/s);
  await card.locator("button", { hasText:"Dar mais prazo" }).click();
  await r.pagina.click("#dialogo-sim");
  await r.pagina.locator("#agi-emprestar", { hasText:"Total hoje13.000 ryous" }).waitFor();
  await r.pagina.locator("#agi-emprestar button", { hasText:"Perdoar" }).click();
  await r.pagina.click("#dialogo-sim");
  await r.pagina.locator("#agi-emprestar .contrato[data-estado=perdoado]").waitFor();
  assert.equal((await ler(`emprestimos_devedores/${pobre}`)).emprestimoId, "");
  await r.fechar();
});

test("na página: a prêmio, o caçador captura e recebe a parte dele antes do agiota", async () => {
  await gravar(`fichas/${pobre}`, ficha(pobre, { nick:"pobre", ryous:0 }));
  await gravar(`fichas/${pobre2}`, ficha(pobre2, { nick:"vizinho", ryous:10 }));
  await por("p", divida({ estado:"calote", inicioEm:ha(13), divida:18000 }));
  const r = await janela("rico"), c = await janela("vizinho"), p = await janela("pobre");
  await r.abrir("submundo.html");
  await r.pagina.locator("#agi-emprestar button", { hasText:"Colocar a prêmio" }).click();
  await r.pagina.locator("#sub-dialogo[open]").waitFor();
  assert.equal(await r.pagina.locator("#dialogo-corpo label", { hasText:"Parte da dívida" }).locator("input").inputValue(), "9000");
  await foto(r, "agi-8-premio", "#sub-dialogo");
  await r.pagina.click("#dialogo-sim");
  await r.pagina.locator("#agi-emprestar", { hasText:"Calote, a prêmio" }).waitFor();
  assert.equal(await ryous(rico), 899000);
  assert.equal(await r.pagina.locator("#agi-emprestar button", { hasText:"Colocar a prêmio" }).count(), 0, "um contrato de captura por vez");

  await passarTempo(p);
  await p.abrir("perfil.html#profile-panel-notificacoes");
  await p.pagina.locator("#perfil-avisos", { hasText:"Você está a prêmio" }).waitFor();

  await c.abrir("submundo.html");
  const cartaz = c.pagina.locator("#lista-quadro .contrato", { hasText:"A PRÊMIO: pobre" });
  assert.match(await cartaz.textContent(), /até 9\.000 ryous da dívida/);
  await foto(c, "agi-9-quadro", "#lista-quadro");
  await cartaz.locator("button").click();
  await c.pagina.click("#dialogo-sim");
  await c.pagina.locator("#lista-aceitos button", { hasText:"Entregar" }).click();
  await c.pagina.fill("#dialogo-corpo input", "https://www.facebook.com/groups/cena/9");
  await c.pagina.click("#dialogo-sim");
  await c.pagina.locator("#lista-aceitos .contrato[data-estado=entregue]").waitFor();

  await r.abrir("submundo.html");
  await r.pagina.locator("#lista-pedidos button", { hasText:"Confirmar e pagar" }).click();
  await r.pagina.click("#dialogo-sim");
  await r.pagina.locator("#agi-emprestar", { hasText:"0 ryous de 9.000 ryous para vizinho" }).waitFor();
  assert.equal(await r.pagina.locator("#agi-emprestar button", { hasText:"Perdoar" }).count(), 0);
  // 12.000 caem na ficha de quem deve: 9.000 são do caçador, 3.000 do agiota.
  await gravar(`fichas/${pobre}`, ficha(pobre, { nick:"pobre", ryous:12000 }));
  await r.abrir("submundo.html");
  await r.pagina.locator("#agi-emprestar", { hasText:"12.000 ryous pagos de 18.000" }).waitFor();
  assert.deepEqual([await ryous(pobre), await ryous(rico), await ryous(pobre2)], [0, 902000, 1010]);
  await c.abrir("submundo.html");
  await ate(async () => await ryous(pobre2) === 10010, "parte do caçador");
  await r.pagina.locator("#agi-emprestar button", { hasText:"Perdoar" }).waitFor();
  await gravar(`fichas/${pobre}`, ficha(pobre, { nick:"pobre", ryous:7000 }));
  await r.abrir("submundo.html");
  await r.pagina.locator("#agi-emprestar .contrato[data-estado=calote_pago]").waitFor();
  assert.deepEqual([await ryous(pobre), await ryous(rico), await ryous(pobre2)], [1000, 908000, 10010]);
  await c.abrir("submundo.html");
  await c.pagina.locator("#agi-emprestar button", { hasText:"Tirar da lista" }).click();
  await c.pagina.locator("#agi-emprestar", { hasText:"Ninguém pediu dinheiro" }).waitFor();
  await r.fechar(); await c.fechar(); await p.fechar();
});

// ---------- O que o banco recusa ----------
const gravacao = (uid, ...passos) => { const db = comoConta(uid), lote = writeBatch(db); for (const [caminho, dados, novo] of passos) dados === null ? lote.delete(doc(db, caminho)) : novo ? lote.set(doc(db, caminho), dados) : lote.update(doc(db, caminho), dados); return lote.commit(); };
const novoPedido = (letra, dados = {}, uid = pobre) => gravacao(uid, [`emprestimos/${id(letra)}`, pedido({ criadoEm:serverTimestamp(), ...dados }), true], [`emprestimos_devedores/${pobre}`, { emprestimoId:id(letra), semana:0 }, true]);
test("banco: pedido só no limite da Fama, um por vez e em nome próprio", async () => {
  await assertFails(novoPedido("h", { valor:30001 }));
  await assertFails(novoPedido("h", { valor:999 }));
  await assertFails(novoPedido("h", { dias:31 }));
  await assertFails(novoPedido("h", { pago:5000 }));
  await assertFails(novoPedido("h", {}, rico));
  await assertFails(gravacao(pobre, [`emprestimos/${id("h")}`, pedido({ criadoEm:serverTimestamp() }), true]));
  await assertSucceeds(novoPedido("h", { valor:30000 }));
  await assertFails(novoPedido("i"));
  await assertFails(updateDoc(doc(comoConta(pobre), `emprestimos_devedores/${pobre}`), { emprestimoId:"" }));
});

const oferta = dados => ({ credorId:rico, credorNick:"rico", valor:10000, taxa:30, juros:3000, item:null, garantia:false, criadoEm:serverTimestamp(), ...dados });
const ofertar = (letra, dados = {}, saldo = 890000, uid = rico) => gravacao(uid, [`emprestimos/${id(letra)}/ofertas/${uid}`, oferta(dados), true], [`fichas/${uid}`, { ryous:saldo, ultimaCompra:marca(letra) }]);
test("banco: oferta só de convidado, com o dinheiro saindo de verdade", async () => {
  await por("j", pedido());
  await assertFails(ofertar("j", {}, 895000));
  await assertFails(ofertar("j", { juros:9000 }));
  await assertFails(ofertar("j", { garantia:true }));
  await assertFails(ofertar("j", { credorId:pobre2, credorNick:"vizinho" }, 10, pobre2));
  await assertSucceeds(ofertar("j"));
  await assertFails(getDoc(doc(comoConta(rica), `emprestimos/${id("j")}/ofertas/${rico}`)));
  await assertSucceeds(getDoc(doc(comoConta(pobre), `emprestimos/${id("j")}/ofertas/${rico}`)));
  await assertFails(deleteDoc(doc(comoConta(rico), `emprestimos/${id("j")}/ofertas/${rico}`)));
  await assertFails(updateDoc(doc(comoConta(rico), `fichas/${rico}`), { ryous:900000, ultimaCompra:marca("j") }));
  await assertFails(gravacao(rico, [`emprestimos/${id("j")}/ofertas/${rico}`, null], [`fichas/${rico}`, { ryous:999999, ultimaCompra:marca("j") }]));
  await assertSucceeds(gravacao(rico, [`emprestimos/${id("j")}/ofertas/${rico}`, null], [`fichas/${rico}`, { ryous:900000, ultimaCompra:marca("j") }]));
  await por("k", pedido({ criadoEm:ha(4) }));
  await assertFails(ofertar("k"));
});
test("banco: a mesma conta não empresta a si mesma", async () => {
  await gravar(`user_account_links/${rico}`, { primaryUID:rico, fichas:[rico, pobre] });
  await por("l", pedido());
  await assertFails(ofertar("l"));
  await gravar(`user_account_links/${rico}`, { primaryUID:rico, fichas:[rico] });
});

const aceite = dados => ({ estado:"ativo", credorId:rico, credorNick:"rico", juros:3000, item:null, garantia:null, inicioEm:serverTimestamp(), ...dados });
test("banco: aceitar vale o que o agiota escreveu, e a garantia é a prometida", async () => {
  const comGarantia = { garantiaOferta:{ bolsaId:id("g"), nome:"Espada Velha", rank:"C" } };
  await por("m", pedido(comGarantia));
  await gravar(`emprestimos/${id("m")}/ofertas/${rico}`, { ...oferta({ garantia:true }), criadoEm:new Date() });
  const dinheiro = [`fichas/${pobre}`, { ryous:10500, ultimaCompra:marca("m") }], sai = [`player_inventory/${pobre}/items/${id("g")}`, { vendido:true, vendidoEm:serverTimestamp(), usadoEm:marca("m") }];
  const copia = { nome:"Espada Velha", ranking:"C", type:"Arma", quantidade:1, daBolsa:id("g") };
  const tentar = (dados, ...passos) => gravacao(pobre, [`emprestimos/${id("m")}`, aceite(dados)], ...passos);
  await assertFails(tentar({}, dinheiro));
  await assertFails(tentar({ garantia:copia }, dinheiro));
  await assertFails(tentar({ garantia:copia, juros:0 }, dinheiro, sai));
  await assertFails(tentar({ garantia:copia }, [`fichas/${pobre}`, { ryous:99999, ultimaCompra:marca("m") }], sai));
  await assertSucceeds(tentar({ garantia:copia }, dinheiro, sai));
  await assertFails(gravacao(rico, [`emprestimos/${id("m")}/ofertas/${rico}`, null], [`fichas/${rico}`, { ryous:910000, ultimaCompra:marca("m") }]), "oferta aceita não volta");
  // Prometer uma peça e apontar outra.
  await por("n", pedido({ garantiaOferta:{ bolsaId:id("f"), nome:"Katana Lendária", rank:"S" } }));
  await gravar(`emprestimos/${id("n")}/ofertas/${rico}`, { ...oferta({ garantia:true }), criadoEm:new Date() });
  await assertFails(gravacao(pobre, [`emprestimos/${id("n")}`, aceite({ garantia:{ ...FERRO, quantidade:1, daBolsa:id("f") } })],
    [`fichas/${pobre}`, { ryous:20500, ultimaCompra:marca("n") }], [`player_inventory/${pobre}/items/${id("f")}`, { quantidade:2, usadoEm:marca("n") }]));
});

test("banco: pagar menos, inventar dinheiro ou recolher o que é do outro não passa", async () => {
  await gravar(`fichas/${pobre}`, ficha(pobre, { nick:"pobre", ryous:20000 }));
  const presa = { nome:"Katana", ranking:"C", type:"Arma", quantidade:1, daBolsa:id("k") };
  await por("o", divida({ garantia:presa }));
  const pagar = (pago, uid = pobre, tira = pago, entra = pago) => gravacao(uid, [`emprestimos/${id("o")}`, { estado:"quitado", pago, itemPago:null, garantiaPara:"devedor", fechadoEm:serverTimestamp() }],
    [`emprestimos_devedores/${pobre}`, { emprestimoId:"" }], [`fichas/${pobre}`, { ryous:20000 - tira, ultimaCompra:marca("o") }], [`fichas/${rico}`, { ryous:900000 + entra, ultimaCompra:marca("o") }]);
  const recolher = (uid, letra) => gravacao(uid, [`player_inventory/${uid}/items/${id(letra)}`, { ...presa, emprestimoId:id("o") }, true], [`emprestimos/${id("o")}`, { garantiaSaiu:id(letra) }]);
  await assertFails(pagar(10000));
  await assertFails(pagar(13000, pobre, 13000, 50000));
  await assertFails(pagar(13000, pobre, 1, 13000));
  await assertFails(pagar(13000, rico));
  await assertFails(updateDoc(doc(comoConta(rico), `fichas/${pobre}`), { ryous:0, ultimaCompra:marca("o") }));
  await assertFails(updateDoc(doc(comoConta(rico), `fichas/${rico}`), { ryous:913000, ultimaCompra:marca("o") }));
  await assertFails(recolher(rico, "r"));
  await assertFails(recolher(pobre, "r"));
  await assertSucceeds(pagar(13000));
  await assertFails(recolher(rico, "r"));
  await assertSucceeds(recolher(pobre, "r"));
  await assertFails(recolher(pobre, "s"));
  await assertFails(gravacao(pobre, [`player_inventory/${pobre}/items/${id("t")}`, { ...presa, emprestimoId:id("o") }, true]));
});

test("banco: calote antes da hora não existe, e ninguém se livra da lista devendo", async () => {
  await por("u", divida({ inicioEm:ha(11) }));
  await assertFails(gravacao(rico, [`emprestimos/${id("u")}`, { estado:"calote", divida:18000, garantiaPara:"credor", movimentoId:id("x") }],
    [`fama/${pobre}`, { pontos:-25, movimentoId:id("x") }], [`fama/${pobre}/historico/${id("x")}`, { tipo:"calote", valor:-25, antes:0, depois:-25, motivo:"Deu calote", autor:rico, criadoEm:serverTimestamp(), emprestimoId:id("u") }, true]));
  await assertFails(updateDoc(doc(comoConta(pobre), `emprestimos/${id("u")}`), { interessados:[rico, rica] }));
  await assertFails(updateDoc(doc(comoConta(pobre), `emprestimos/${id("u")}`), { interessados:[pobre, rica] }));
  await assertFails(updateDoc(doc(comoConta(pobre), `emprestimos/${id("u")}`), { dias:30 }));
  await assertSucceeds(updateDoc(doc(comoConta(rica), `emprestimos/${id("u")}`), { interessados:[pobre, rico] }));
  await assertFails(gravacao(pobre, [`emprestimos/${id("u")}`, { estado:"perdoado", fechadoEm:serverTimestamp(), garantiaPara:"devedor" }], [`emprestimos_devedores/${pobre}`, { emprestimoId:"" }]));
});

test("banco: a parte do caçador não some, não se inventa e não vai para outro", async () => {
  const caca = { cacada:{ contratoId:id("z"), parte:9000 } }, contrato = { estado:"cumprido", ninjaId:pobre2, ninjaNick:"vizinho", alvoId:pobre };
  await gravar(`fichas/${pobre}`, ficha(pobre, { nick:"pobre", ryous:5000 }));
  await gravar(`contratos/${id("z")}`, contrato);
  await por("q", divida({ estado:"calote", inicioEm:ha(13), divida:18000, ...caca }));
  const cobrar = (paraCacador, entra) => gravacao(rico, [`emprestimos/${id("q")}`, { pago:5000, paraCacador }], [`fichas/${pobre}`, { ryous:0, ultimaCompra:marca("q") }],
    ...(entra ? [[`fichas/${rico}`, { ryous:900000 + entra, ultimaCompra:marca("q") }]] : []));
  const ligar = (uid, quem, nick) => updateDoc(doc(comoConta(uid), `emprestimos/${id("q")}`), { cacadorId:quem, cacadorNick:nick, interessados:[pobre, rico, rica, ...(quem === rica ? [] : [quem])] });
  await assertFails(cobrar(0, 5000), "a captura precisa ser registrada antes");
  await assertFails(gravacao(rico, [`emprestimos/${id("q")}`, { estado:"perdoado", fechadoEm:serverTimestamp(), garantiaPara:"credor" }], [`emprestimos_devedores/${pobre}`, { emprestimoId:"" }]));
  await assertFails(ligar(rico, rica, "rica"));
  await assertSucceeds(ligar(rico, pobre2, "vizinho"));
  await assertFails(cobrar(0, 5000));
  await assertFails(cobrar(5000, 5000));
  await assertSucceeds(cobrar(5000, 0));
  const saldo = await ryous(pobre2), sacar = (uid, entra) => gravacao(uid, [`emprestimos/${id("q")}`, { sacado:5000 }], [`fichas/${uid}`, { ryous:(uid === rico ? 900000 : saldo) + entra, ultimaCompra:marca("q") }]);
  await assertFails(sacar(rico, 5000));
  await assertFails(sacar(pobre2, 9000));
  await assertSucceeds(sacar(pobre2, 5000));
  await assertFails(sacar(pobre2, 10000));
  // Antes do vencimento ninguém vai a prêmio.
  await por("y", divida());
  await assertFails(updateDoc(doc(comoConta(rico), `emprestimos/${id("y")}`), { cacada:{ contratoId:id("z"), parte:100 } }));
});
