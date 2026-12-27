// Submundo: Fama, contratos com prêmio preso, prazos, traição, entrega de item e julgamento da ADM.
import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import { assertFails, assertSucceeds } from "@firebase/rules-unit-testing";
import { collection, deleteDoc, doc, getDoc, getDocs, limit, query, serverTimestamp, setDoc, updateDoc, where, writeBatch } from "firebase/firestore";
import { FAMA, faixaFama, proximaFaixa } from "../../fama-regras.js";
import { ate, comoConta, criarConta, encerrar, gravar, janela, ler, limpar, listar } from "./base.mjs";

const DIA = 24 * 60 * 60 * 1000, dias = n => new Date(Date.now() - n * DIA);
const id = letra => letra.repeat(20);
const foto = (j, nome) => process.env.FOTOS ? j.pagina.screenshot({ path:`${process.env.FOTOS}/${nome}.png`, fullPage:true }) : null;
let cliente, ninja, rival, adm;
const ryous = async uid => (await ler(`fichas/${uid}`)).ryous;
const fama = async uid => (await ler(`fama/${uid}`))?.pontos;
const VAZIO = { ninjaId:null, ninjaNick:"", ninjaAtivo:null, aceitoEm:null, entregueEm:null, cena:"", cancelar:"", acusacao:"", motivo:"", prova:"", voltaPara:"", fechadoEm:null, destino:"", movimentoId:"" };
const pedido = dados => ({ titulo:"Escolta secreta", resumo:"Levar uma caixa até o porto.", rank:"D", premio:5000, dias:7, clausulas:[], alvoTipo:"", alvoId:"", alvoNome:"", estado:"aberto", criadoEm:new Date(), ...VAZIO, ...dados });
const segredo = dados => ({ clienteId:cliente, clienteAtivo:cliente, clienteNick:"cliente", vilaId:"vila", vilaNome:"Vila do Cliente", instrucoes:"Procure o barqueiro cego.", ...dados });
const andamento = dados => ({ estado:"aceito", ninjaId:ninja, ninjaNick:"ryuga", ninjaAtivo:ninja, aceitoEm:dias(1), ...dados });
async function por(contratoId, dados, sigilo) { await gravar(`contratos_sigilo/${contratoId}`, segredo(sigilo)); await gravar(`contratos/${contratoId}`, pedido(dados)); }

before(async () => {
  await limpar();
  adm = await criarConta("chefe", { admin:true });
  cliente = await criarConta("cliente");
  ninja = await criarConta("ryuga", { origem:{ tipo:"errante", area:"x" } });
  rival = await criarConta("rival");
  await gravar("map_locations/vila", { type:"vila", name:"Vila do Cliente", scale:"povoado", x:50, y:50, creatorId:cliente, creatorNick:"cliente", color:"azul" });
  await gravar("vila_listas/vila", { members:[ninja, rival], memberNicks:["ryuga", "rival"], vices:[], convidados:[], convidadosNicks:[], convidadosPor:[], convidadosPorId:[] });
  await gravar("guild_stock/vila/items/compartimento-cabeca-de-martelo", { quantity:10, movementId:"x" });
  await gravar(`player_inventory/${ninja}/items/${id("p")}`, { nome:"Pérola", ranking:"D", type:"Material", quantidade:3 });
  await gravar(`player_inventory/${ninja}/items/${id("q")}`, { nome:"Pérola", ranking:"D", type:"Material" });
});
after(encerrar);

test("faixas: Marcado só em -100, e nada fica sem faixa", () => {
  assert.equal(faixaFama(-99).nome, "Malvisto");
  assert.equal(faixaFama(-100).nome, "Marcado");
  assert.equal(proximaFaixa(25).nome, "Conhecido nas ruas");
  assert.equal(proximaFaixa(401), undefined);
  for (let pontos = -300; pontos < 500; pontos++) assert.equal(FAMA.faixas.filter(({ de, ate }) => pontos >= de && pontos <= ate).length, 1, pontos);
});

test("na página: pedir, aceitar, entregar e pagar", async () => {
  const c = await janela("cliente"), n = await janela("ryuga");
  await c.abrir("submundo.html");
  await c.pagina.locator("#novo summary").click();
  await c.pagina.locator("#novo-vila option", { hasText:"Vila do Cliente" }).waitFor({ state:"attached" });
  await c.pagina.fill("#novo-titulo", "Escolta até o porto");
  await c.pagina.fill("#novo-resumo", "Levar uma caixa fechada até o porto, sem abrir.");
  await c.pagina.fill("#novo-instrucoes", "Procure o barqueiro cego.");
  await c.pagina.selectOption("#novo-rank", "D");
  await c.pagina.fill("#novo-premio", "5000");
  await c.pagina.selectOption("#novo-alvo-tipo", "ninja");
  await c.pagina.fill("#novo-alvo-ninja", "rival");
  for (const clausula of ["roubo", "contra", "sigilo"]) await c.pagina.check(`#novo-clausulas input[value=${clausula}]`);
  await c.pagina.selectOption("#novo-vila", "vila");
  await foto(c, "sub-1-pedir");
  await c.pagina.click("#novo-enviar");
  await c.pagina.click("#dialogo-sim");
  await c.pagina.locator("#lista-pedidos .contrato").waitFor();
  assert.equal(await ryous(cliente), 45000);
  const [contrato] = await listar("contratos");
  assert.ok(!JSON.stringify(contrato).includes(cliente), "o quadro não conta quem é o cliente");
  assert.ok(!JSON.stringify(await ler(`fichas/${cliente}`)).includes(contrato.id), "a ficha não conta qual contrato pediu");

  await n.abrir("submundo.html");
  await n.pagina.locator("#lista-quadro .contrato").waitFor();
  assert.match(await n.pagina.locator("#fama-total").textContent(), /^25 · Ninguém$/);
  await foto(n, "sub-2-quadro");
  await n.pagina.locator("#lista-quadro button", { hasText:"Aceitar" }).click();
  await n.pagina.locator("#sub-dialogo[open]").waitFor();
  if (process.env.FOTOS) await n.pagina.screenshot({ path:`${process.env.FOTOS}/sub-3-aceitar.png` });
  await n.pagina.click("#dialogo-sim");
  const meu = n.pagina.locator("#lista-aceitos .contrato");
  await meu.waitFor();
  assert.match(await meu.textContent(), /barqueiro cego.*cliente, de Vila do Cliente/s);
  await meu.locator("button", { hasText:"Entregar" }).click();
  await n.pagina.fill("#dialogo-corpo input", "https://www.facebook.com/groups/cena/1");
  await n.pagina.click("#dialogo-sim");
  await n.pagina.locator("#lista-aceitos .contrato[data-estado=entregue]").waitFor();

  await c.abrir("submundo.html");
  await c.pagina.locator("#lista-pedidos .contrato[data-estado=entregue]").waitFor();
  await c.pagina.locator("#lista-pedidos button", { hasText:"Confirmar e pagar" }).click();
  if (process.env.FOTOS) await c.pagina.screenshot({ path:`${process.env.FOTOS}/sub-4-pagar.png` });
  await c.pagina.click("#dialogo-sim");
  await c.pagina.locator("#lista-pedidos .contrato[data-estado=cumprido]").waitFor();
  assert.deepEqual([await ryous(cliente), await ryous(ninja), await fama(ninja)], [45000, 55000, 28]);
  await c.pagina.locator("#lista-pedidos button", { hasText:"Tirar da lista" }).click();
  await c.pagina.locator("#lista-pedidos", { hasText:"Você não pediu nenhum contrato." }).waitFor();
  await n.abrir("submundo.html");
  await n.pagina.locator("#lista-aceitos button", { hasText:"Tirar da lista" }).click();
  await n.pagina.locator("#lista-aceitos", { hasText:"Você não tem contratos" }).waitFor();
  await foto(n, "sub-5-ninja");
  await c.fechar(); await n.fechar();
});

test("na página: entregar item, prazo vencido e pagamento sozinho", async () => {
  await por(id("v"), andamento({ aceitoEm:dias(8) }));
  await por(id("w"), andamento({ rank:"E", estado:"entregue", cena:"https://a.b/c", aceitoEm:dias(5), entregueEm:dias(4) }));
  const n = await janela("ryuga"), antes = await fama(ninja), saldo = await ryous(cliente), meu = await ryous(ninja);
  await n.abrir("submundo.html");
  await n.pagina.locator("#lista-aceitos .contrato[data-estado=quebrado]").waitFor();
  await n.pagina.locator("#lista-aceitos .contrato[data-estado=cumprido]").waitFor();
  assert.deepEqual([await fama(ninja), await ryous(cliente), await ryous(ninja)], [antes - 3 + 1, saldo + 5000, meu + 5000]);
  await n.pagina.fill("#entrega-quantidade", "4");
  await n.pagina.locator("#entrega-form button").click();
  await n.pagina.click("#dialogo-sim");
  await n.pagina.locator("#sub-aviso", { hasText:"+20 de Fama" }).waitFor();
  assert.equal(await fama(ninja), antes + 18);
  assert.deepEqual(await listar(`player_inventory/${ninja}/items`), []);
  await n.pagina.locator("#entrega-semana", { hasText:": 0 de 4" }).waitFor();
  await n.abrir("perfil.html");
  await n.pagina.locator("#ficha-ap", { hasText:"Fama no submundo" }).waitFor();
  if (process.env.FOTOS) await n.pagina.locator(".ficha-header").screenshot({ path:`${process.env.FOTOS}/sub-6-ficha.png` });
  await n.pagina.setViewportSize({ width:390, height:844 });
  await n.abrir("submundo.html");
  await n.pagina.locator("#lista-aceitos .contrato").first().waitFor();
  assert.ok(await n.pagina.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  await foto(n, "sub-7-celular");
  await n.fechar();
});

test("na página: roubar a vila do cliente é traição, e o roubo rende Fama", async () => {
  await por(id("r"), andamento({ clausulas:["roubo"] }));
  const n = await janela("ryuga"), antes = await fama(ninja), saldo = await ryous(cliente);
  await n.abrir("estoques.html?vila=vila#guild-stock");
  await n.pagina.locator(".roubo-botao").first().click();
  await n.pagina.fill("#roubo-quantidade", "2");
  await n.pagina.click("#roubo-sim");
  await n.pagina.locator("#roubo-fama", { hasText:"É traição" }).waitFor();
  if (process.env.FOTOS) await n.pagina.screenshot({ path:`${process.env.FOTOS}/sub-8-roubo.png` });
  await n.pagina.click("#roubo-confirmar");
  await ate(async () => (await ler(`contratos/${id("r")}`)).estado === "traido", "traição registrada");
  assert.deepEqual([await fama(ninja), await ryous(cliente)], [antes + 2 - 50, saldo + 5000]);
  assert.ok(!(await ler("vila_listas/vila")).members.includes(ninja));
  await n.fechar();
});

test("na página: aceitar contrato contra o cliente é traição, com aviso antes", async () => {
  await por(id("m"), andamento({ clausulas:["contra"] }));
  await por(id("n"), { titulo:"Golpe no cliente", alvoTipo:"vila", alvoId:"vila", alvoNome:"Vila do Cliente" }, { clienteId:rival, clienteAtivo:rival, clienteNick:"rival", vilaId:"", vilaNome:"" });
  const n = await janela("ryuga"), antes = await fama(ninja);
  await n.abrir("submundo.html");
  await n.pagina.locator(`[data-contrato=${id("n")}] button`).click();
  await n.pagina.locator("#dialogo-sim", { hasText:"Aceitar e trair" }).click();
  await ate(async () => (await ler(`contratos/${id("m")}`)).estado === "traido", "traição registrada");
  assert.equal(await fama(ninja), antes - 50);
  assert.equal((await ler(`contratos/${id("n")}`)).estado, "aceito");
  await n.fechar();
});

test("ADM julga: traição e acusação sem prova", async () => {
  const disputa = { estado:"disputa", acusacao:"sigilo", motivo:"Contou meu nome nesta cena: https://a.b/c", clausulas:["sigilo"] };
  await por(id("j"), andamento({ ...disputa, voltaPara:"aceito" }));
  await por(id("k"), andamento({ ...disputa, titulo:"Vigia do moinho", estado:"disputa", voltaPara:"entregue", entregueEm:dias(1), cena:"https://a.b/d" }));
  const a = await janela("chefe"), antes = await fama(ninja) ?? 25;
  await a.abrir("admin.html");
  await ate(async () => {
    await a.pagina.click("[data-admin-group=cenas]");
    await a.pagina.locator('[data-tab="contratos"]').click({ timeout:1000 }).catch(() => {});
    return a.pagina.locator("#contratos-tab").isVisible();
  }, "aba Contratos");
  await a.pagina.locator("#julgamentos article").nth(1).waitFor();
  if (process.env.FOTOS) await a.pagina.waitForTimeout(800);
  await foto(a, "sub-9-adm");
  await a.pagina.locator("#julgamentos article", { hasText:"Escolta secreta" }).locator("button", { hasText:"Foi traição" }).click();
  await ate(async () => await fama(ninja) === antes - 50, "traição julgada");
  await a.pagina.locator("#julgamentos article", { hasText:"Vigia do moinho" }).locator("button", { hasText:"Sem prova" }).click();
  await ate(async () => (await ler(`contratos/${id("k")}`)).estado === "entregue", "contrato volta a valer");
  await a.fechar();
});

// ---------- O que o banco recusa ----------
const recibo = letra => `recibo-${id(letra)}`;
const lote = async (uid, montar) => { const db = comoConta(uid), b = writeBatch(db); montar(b, caminho => doc(db, caminho)); await b.commit(); };
const mudar = (uid, contratoId, dados) => updateDoc(doc(comoConta(uid), `contratos/${contratoId}`), dados);
const criar = (uid, contratoId, { dados, sigilo, pago = 5000, compra = recibo("A"), guardar = true } = {}) => lote(uid, (b, d) => {
  b.set(d(`contratos_sigilo/${contratoId}`), segredo({ recibo:recibo("A"), ...sigilo }));
  if (guardar) b.set(d(`contratos_recibos/${recibo("A")}`), { contratoId });
  b.set(d(`contratos/${contratoId}`), pedido({ criadoEm:serverTimestamp(), ...dados }));
  b.update(d(`fichas/${uid}`), { ryous:50000 - pago, ultimaCompra:compra });
});
const fechar = (uid, contratoId, estado, { recebe, premio = 5000, valor, tipo, de = ninja, contratos = 1, compra = contratoId }) => lote(uid, (b, d) => {
  const mov = id("z");
  b.update(d(`contratos/${contratoId}`), { estado, destino:estado === "cumprido" ? "ninja" : "cliente", movimentoId:mov, fechadoEm:serverTimestamp() });
  b.update(d(`fichas/${recebe}`), { ryous:50000 + premio, ultimaCompra:compra });
  if (valor === undefined) return;
  b.set(d(`fama/${de}`), { fichaId:de, nick:"ryuga", pontos:25 + valor, semana:0, entregas:0, movimentoId:mov });
  b.set(d(`fama/${de}/historico/${mov}`), { tipo, valor, antes:25, depois:25 + valor, motivo:"teste", autor:uid, criadoEm:serverTimestamp(), contratoId });
  if (estado === "cumprido") b.set(d(`fama_pares/${de}__${cliente}`), { semana:Math.floor((Date.now() - 356400000) / 604800000), contratos, contratoId });
});
async function zerar() {
  await limpar();
  for (const [uid, nick, extra] of [[adm, "chefe", { admin:true }], [cliente, "cliente"], [ninja, "ryuga", { origem:{ tipo:"errante" } }], [rival, "rival"]]) {
    await gravar(`fichas/${uid}`, { nick, cla:"Uzumaki", ryous:50000, progressionStatus:"active", linkedTo:uid, ...extra });
    await gravar(`user_account_links/${uid}`, { primaryUID:uid, fichas:[uid] });
  }
  await gravar("map_locations/vila", { type:"vila", name:"Vila", creatorId:cliente, creatorNick:"cliente" });
  await gravar("vila_listas/vila", { members:[], memberNicks:[], vices:[] });
}

test("banco: criar contrato exige prender o prêmio, na própria ficha e na própria vila", async () => {
  await zerar();
  await assertFails(criar(cliente, id("A"), { pago:1 }));
  await assertFails(criar(cliente, id("A"), { dados:{ premio:4999 }, pago:4999 }));
  await assertFails(criar(cliente, id("A"), { dados:{ clausulas:["qualquer coisa"] } }));
  await assertFails(criar(cliente, id("A"), { dados:andamento() }));
  await assertFails(criar(rival, id("A")));
  await assertFails(criar(rival, id("A"), { sigilo:{ clienteId:rival, clienteAtivo:rival, clienteNick:"rival" } }));
  await assertFails(criar(cliente, id("A"), { compra:id("A") }));
  await assertFails(criar(cliente, id("A"), { guardar:false }));
  await assertSucceeds(criar(cliente, id("A")));
});
test("banco: o recibo na ficha não leva ao contrato, não serve para dois e devolve o prêmio uma vez só", async () => {
  const lerRecibo = uid => getDoc(doc(comoConta(uid), `contratos_recibos/${recibo("A")}`));
  for (const uid of [rival, ninja, adm]) await assertFails(lerRecibo(uid));
  await gravar(`fichas/${cliente}`, { ...await ler(`fichas/${cliente}`), ryous:50000 });
  await assertFails(criar(cliente, id("F")));
  await assertFails(criar(cliente, id("F"), { guardar:false }));
  await assertFails(fechar(cliente, id("A"), "cancelado", { recebe:cliente }));
  await assertFails(fechar(cliente, id("A"), "cancelado", { recebe:cliente, compra:recibo("A"), premio:9000 }));
  await assertSucceeds(fechar(cliente, id("A"), "cancelado", { recebe:cliente, compra:recibo("A") }));
  await assertFails(updateDoc(doc(comoConta(cliente), `fichas/${cliente}`), { ryous:60000, ultimaCompra:recibo("A") }));
  // O ninja devolve o prêmio e perde a Fama sem depender do cliente.
  await gravar(`fichas/${cliente}`, { ...await ler(`fichas/${cliente}`), ryous:50000 });
  await gravar(`contratos_recibos/${recibo("G")}`, { contratoId:id("G") });
  await por(id("G"), andamento(), { recibo:recibo("G") });
  await assertSucceeds(fechar(ninja, id("G"), "quebrado", { recebe:cliente, valor:-3, tipo:"quebra", compra:recibo("G") }));
  await zerar();
  await criar(cliente, id("A"));
});
test("banco: só cliente, ninja e ADM leem o sigilo", async () => {
  const sigilo = uid => getDoc(doc(comoConta(uid), `contratos_sigilo/${id("A")}`));
  await assertFails(sigilo(ninja));
  await assertFails(getDocs(collection(comoConta(ninja), "contratos_sigilo")));
  await assertSucceeds(sigilo(adm));
  await assertSucceeds(getDocs(query(collection(comoConta(cliente), "contratos_sigilo"), where("clienteAtivo", "==", cliente), limit(20))));
  const aceite = uid => ({ estado:"aceito", ninjaId:uid, ninjaAtivo:uid, ninjaNick:uid === ninja ? "ryuga" : uid === cliente ? "cliente" : "rival", aceitoEm:serverTimestamp() });
  await assertFails(mudar(cliente, id("A"), aceite(cliente)));
  await assertFails(mudar(rival, id("A"), aceite(ninja)));
  await gravar(`fama/${rival}`, { fichaId:rival, nick:"rival", pontos:-100, semana:0, entregas:0, movimentoId:"x" });
  await assertFails(mudar(rival, id("A"), aceite(rival)));
  await por(id("C"), { rank:"C", premio:30000 });
  await assertFails(mudar(ninja, id("C"), aceite(ninja)));
  await assertSucceeds(mudar(ninja, id("A"), aceite(ninja)));
  await assertSucceeds(sigilo(ninja));
  await assertFails(sigilo(rival));
  await assertFails(mudar(rival, id("A"), aceite(rival)));
});
test("banco: prêmio e Fama só saem no momento certo e no valor certo", async () => {
  await zerar();
  await por(id("B"), andamento());
  const paga = { recebe:ninja, valor:3, tipo:"contrato" };
  await assertFails(fechar(ninja, id("B"), "cumprido", paga));
  await assertFails(mudar(ninja, id("B"), { estado:"entregue", cena:"javascript:alert(1)", entregueEm:serverTimestamp() }));
  await assertSucceeds(mudar(ninja, id("B"), { estado:"entregue", cena:"https://a.b/c", entregueEm:serverTimestamp() }));
  await assertFails(fechar(ninja, id("B"), "cumprido", paga));
  await assertFails(fechar(rival, id("B"), "cumprido", paga));
  await assertFails(fechar(cliente, id("B"), "cumprido", { ...paga, recebe:cliente }));
  await assertFails(fechar(cliente, id("B"), "cumprido", { ...paga, premio:9000 }));
  await assertFails(fechar(cliente, id("B"), "cumprido", { ...paga, valor:45 }));
  await assertFails(fechar(cliente, id("B"), "cumprido", { ...paga, valor:undefined }));
  await assertFails(fechar(cliente, id("B"), "quebrado", { recebe:cliente, valor:-3, tipo:"quebra" }));
  await assertFails(fechar(cliente, id("B"), "traido", { recebe:cliente, valor:-50, tipo:"traicao" }));
  await assertFails(updateDoc(doc(comoConta(ninja), `fichas/${ninja}`), { ryous:55000, ultimaCompra:id("B") }));
  await gravar(`fama_pares/${ninja}__${cliente}`, { semana:Math.floor((Date.now() - 356400000) / 604800000), contratos:2, contratoId:"x" });
  await assertFails(fechar(cliente, id("B"), "cumprido", { ...paga, contratos:3 }));
  await assertSucceeds(fechar(cliente, id("B"), "cumprido", { ...paga, contratos:3, valor:0 }));
  await assertFails(updateDoc(doc(comoConta(ninja), `fichas/${ninja}`), { ryous:60000, ultimaCompra:id("B") }));
});
test("banco: o cliente não quebra antes do prazo; o ninja não foge da perda; cancelar pede os dois", async () => {
  await zerar();
  await por(id("D"), andamento());
  const quebra = { recebe:cliente, valor:-3, tipo:"quebra" };
  await assertFails(fechar(cliente, id("D"), "quebrado", quebra));
  await assertFails(fechar(ninja, id("D"), "quebrado", { ...quebra, valor:undefined }));
  await assertFails(fechar(ninja, id("D"), "cancelado", { recebe:cliente }));
  await assertFails(mudar(ninja, id("D"), { cancelar:"cliente" }));
  await assertSucceeds(mudar(cliente, id("D"), { cancelar:"cliente" }));
  await assertFails(fechar(cliente, id("D"), "cancelado", { recebe:cliente }));
  await assertSucceeds(fechar(ninja, id("D"), "cancelado", { recebe:cliente }));
  await zerar();
  await por(id("E"), andamento({ clausulas:["sigilo"] }));
  await assertFails(mudar(cliente, id("E"), { estado:"disputa", voltaPara:"aceito", acusacao:"entrega", motivo:"não estava marcado" }));
  await assertSucceeds(mudar(cliente, id("E"), { estado:"disputa", voltaPara:"aceito", acusacao:"sigilo", motivo:"contou meu nome" }));
  await assertFails(fechar(cliente, id("E"), "traido", { recebe:cliente, valor:-50, tipo:"traicao" }));
  await assertSucceeds(fechar(adm, id("E"), "traido", { recebe:cliente, valor:-50, tipo:"traicao" }));
  await assertFails(deleteDoc(doc(comoConta(adm), `contratos/${id("E")}`)));
});
test("banco: Fama não se inventa", async () => {
  await zerar();
  const db = comoConta(ninja), sozinha = extra => lote(ninja, (b, d) => {
    b.set(d(`fama/${ninja}`), { fichaId:ninja, nick:"ryuga", pontos:75, semana:0, entregas:0, movimentoId:id("z") });
    b.set(d(`fama/${ninja}/historico/${id("z")}`), { valor:50, antes:25, depois:75, motivo:"teste", autor:ninja, criadoEm:serverTimestamp(), ...extra });
  });
  await assertFails(setDoc(doc(db, `fama/${ninja}`), { fichaId:ninja, nick:"ryuga", pontos:500, semana:0, entregas:0, movimentoId:id("z") }));
  await assertFails(sozinha({ tipo:"adm" }));
  await assertFails(sozinha({ tipo:"roubo", vilaId:"vila" }));
  await assertFails(sozinha({ tipo:"entrega", bolsaId:"x", unidades:1 }));
  await assertFails(getDocs(collection(comoConta(rival), `fama/${ninja}/historico`)));
});
