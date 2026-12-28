// Minhas Armadilhas: cadastro no Perfil, marcação em Solicitar XP e aprovação da ADM, pelas páginas reais.
import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import { assertFails, assertSucceeds } from "@firebase/rules-unit-testing";
import { collection, deleteDoc, doc, getDocs, query, serverTimestamp, setDoc, updateDoc, where } from "firebase/firestore";
import { ate, comoConta, criarConta, encerrar, gravar, janela, ler, limpar, listar } from "./base.mjs";

let ana, bia, J, A;
const HISTORIA = "Ana amarrou o fio na ponte velha e prendeu a etiqueta debaixo da tábua solta.";
const CENA = "https://www.facebook.com/groups/teste/posts/9";
const foto = async (alvo, nome) => { if (process.env.FOTOS) await alvo.screenshot({ path:`${process.env.FOTOS}/${nome}.png` }); };
const bolsa = async () => (await listar(`player_inventory/${ana}/items`)).filter(i => !i.vendido);
const guardar = (id, nome, quantidade, extra = {}) => gravar(`player_inventory/${ana}/items/${id}`, { nome, quantidade, ranking:"E", ...extra });
const tem = async nome => (await bolsa()).filter(i => i.nome === nome).reduce((soma, i) => soma + (i.quantidade ?? 1), 0);
const FIO = "Fio de Aço (metro)", ETIQUETA = "Etiqueta Explosiva E";
const daAna = async nome => (await listar("armadilhas")).find(a => a.nome === nome);

before(async () => {
  await limpar();
  ana = await criarConta("ana", { skills:{ preparacao_armadilhas:3 } });
  bia = await criarConta("bia");
  await criarConta("chefe", { admin:true });
  [J, A] = await Promise.all(["ana", "chefe"].map(janela));
});
after(encerrar);

async function abrirAba() {
  await J.abrir("perfil.html");
  await J.pagina.locator("[data-nova]").waitFor({ state:"attached" });
  await J.pagina.click("#profile-tab-armadilhas");
}
async function preencher(nome, { link = "", historia = HISTORIA } = {}) {
  const p = J.pagina;
  await p.click("[data-nova]");
  await p.fill("[name=nome]", nome);
  await p.selectOption("[name=gatilho]", "passagem");
  await p.selectOption("[name=efeito]", "dano");
  await p.fill("#armadilha-busca", "etiqueta explosiva e");
  await p.locator(".armadilha-achados button", { hasText:/^Etiqueta Explosiva E/ }).first().click();
  await p.fill("#armadilha-busca", "fio de aço");
  await p.locator(".armadilha-achados button", { hasText:FIO }).click();
  await p.getByLabel(`Quantidade de ${FIO}`).fill("3");
  await p.fill("#armadilha-busca", "Tábua solta");
  await p.locator(".armadilha-achados button", { hasText:"Não está na lista" }).click();
  await p.fill("[name=dano]", "20");
  await p.selectOption("[name=area]", "item");
  await p.selectOption("[name=preparo]", "antes");
  await p.fill("[name=historia]", historia);
  await p.fill("[name=link]", link);
}
const recado = texto => ate(async () => texto.test(await J.pagina.textContent(".armadilha-recado")), `recado ${texto}`);
async function abrirPedidos() {
  await A.abrir("admin.html");
  await ate(async () => { await A.pagina.locator('[data-tab="xp-requests"]').click(); return A.pagina.locator("#armadilhas-lista").isVisible(); }, "fila de armadilhas");
}

test("a jogadora cadastra a armadilha na ficha", async () => {
  const p = J.pagina;
  await abrirAba();
  assert.match(await p.textContent("[data-skill]"), /nível 3: até 2 armadas/);
  await preencher("Fio da ponte");
  assert.equal(await p.isVisible("[data-nova]"), false);
  assert.match(await p.textContent(".armadilha-itens"), /Etiqueta Explosiva E.*dano 20.*Fora da lista/s);
  await foto(p.locator("#perfil-armadilhas"), "arm-form");
  await p.fill("[name=historia]", "Curto demais, mas com muitos espaços" + " ".repeat(20));
  await p.click("form.armadilha-form [type=submit]");
  await recado(/pelo menos 40 letras/);
  await p.fill("[name=historia]", HISTORIA);
  await p.click("form.armadilha-form [type=submit]");
  await recado(/enviada/);
  const a = await daAna("Fio da ponte");
  assert.deepEqual([a.fichaId, a.status, a.dano, a.gatilho, a.itens], [ana, "pendente", 20, "passagem",
    [{ id:"etiqueta-explosiva-e", nome:"Etiqueta Explosiva E", qtd:1 }, { id:"fio-de-aco", nome:FIO, qtd:3 }, { id:"", nome:"Tábua solta", qtd:1 }]]);
  await foto(p.locator("#perfil-armadilhas"), "arm-lista");
});

test("a ADM pede ajuste, a jogadora corrige e a ADM aprova pela fila, com outro dano", async () => {
  await abrirPedidos();
  const caixa = A.pagina.locator("#armadilhas-lista .armadilha");
  await ate(async () => /nível 3 na ficha\. Na ficha dos itens: Etiqueta Explosiva E: dano 20/.test(await caixa.textContent()), "conferência");
  await foto(A.pagina.locator("#armadilhas-secao"), "arm-fila");
  await caixa.locator("button", { hasText:"Pedir ajuste" }).click();
  await ate(async () => /precisa ajustar\./.test(await caixa.textContent()), "exige o motivo");
  await caixa.getByLabel("O que ajustar").fill("Explique onde fica o fio.");
  await caixa.locator("button", { hasText:"Pedir ajuste" }).click();
  await ate(async () => (await daAna("Fio da ponte")).status === "ajustar", "pedido de ajuste");
  await abrirAba();
  const p = J.pagina;
  await ate(async () => /Explique onde fica o fio/.test(await p.textContent(".armadilha-lista")), "motivo na ficha");
  await p.locator(".armadilha button", { hasText:"Corrigir" }).click();
  assert.equal(await p.inputValue("[name=historia]"), HISTORIA);
  await p.fill("[name=dano]", "90");
  await p.click("form.armadilha-form [type=submit]");
  await recado(/enviada/);
  await abrirPedidos();
  await caixa.waitFor();
  await caixa.locator(".armadilha-dano input").fill("25");
  await guardar("fio1", FIO, 2, { catalogId:"basico-fio-de-aco" });
  await caixa.locator("button", { hasText:"Aprovar" }).click();
  await ate(async () => /falta na bolsa do jogador 1× Etiqueta Explosiva E, 1× Fio de Aço/.test(await caixa.textContent()), "falta de itens");
  assert.equal((await daAna("Fio da ponte")).status, "pendente");
  assert.equal(await tem(FIO), 2, "nada sai pela metade");
  await guardar("fio2", FIO, 9, { catalogId:"fio-de-aco" });
  await guardar("etiquetas", ETIQUETA, 4, { catalogId:"oficio-etiqueta-explosiva-e" });
  await guardar("anunciada", ETIQUETA, 5, { forSale:true });
  await caixa.locator("button", { hasText:"Aprovar" }).click();
  const a = await ate(async () => { const d = await daAna("Fio da ponte"); return d.status === "aprovada" && d; }, "aprovação");
  assert.equal(a.dano, 25);
  assert.equal(a.motivo, undefined);
  assert.deepEqual([await tem(FIO), await tem(ETIQUETA)], [8, 8], "3 metros e 1 etiqueta saem; o que está anunciado fica");
  assert.deepEqual(a.gastos.map(i => [i.nome, i.qtd]), [[ETIQUETA, 1], [FIO, 3]]);
  assert.match(JSON.stringify(await listar("notifications")), /Saiu da sua bolsa: 1× Etiqueta Explosiva E, 3× Fio de Aço/);
  assert.equal((await listar("notifications")).filter(n => n.receiverId === ana && n.type === "armadilha").length, 2);
});

test("armadilha marcada na cena: a ADM aprova junto com o XP, e a outra continua na fila", async () => {
  await abrirAba();
  for (const nome of ["Laço da mata", "Placa falsa"]) { await preencher(nome); await J.pagina.click("form.armadilha-form [type=submit]"); await recado(/enviada/); }
  await J.abrir("solicitar_xp.html");
  const p = J.pagina;
  await p.locator("#trap-list input").first().waitFor();
  assert.equal(await p.locator("#trap-list input").count(), 2, "a aprovada não aparece");
  await p.fill("#scene-url", CENA);
  await p.fill("#scene-summary", "Ana montou uma armadilha na mata para proteger o acampamento.");
  await p.locator("#trap-list label", { hasText:"Laço da mata" }).locator("input").check();
  await foto(p.locator("#request-form"), "arm-pedido");
  await p.click("#request-form button[type=submit]");
  await ate(async () => /enviada/.test(await p.textContent("#request-message")), "envio");
  await ate(async () => await p.locator("#trap-list input").count() === 1, "a marcada sai da lista");
  await abrirPedidos();
  const q = A.pagina;
  assert.match(await q.textContent("#xp-requests-list"), /Armadilha criada nesta cena: Laço da mata/);
  await q.locator(".btn-evaluate-xp:not([disabled])").click();
  const linha = nome => q.locator("#xp-request-armadilhas .armadilha", { hasText:nome });
  await linha("Laço da mata").waitFor();
  assert.ok(await linha("Laço da mata").getByLabel(/Sim, fez a armadilha/).isChecked());
  assert.equal(await linha("Placa falsa").getByLabel(/Sim, fez a armadilha/).isChecked(), false);
  assert.match(await linha("Laço da mata").textContent(), /Na bolsa do jogador: 1× Etiqueta Explosiva E, 3× Fio de Aço.*confira à mão: 1× Tábua solta/s);
  // "Gastou Item?" no mesmo maço soma com a armadilha, sem gastar duas vezes a mesma unidade.
  await q.locator("#xp-gastou-item").check();
  await q.locator("#xp-item-remove-select option", { hasText:FIO }).waitFor({ state:"attached" });
  await q.selectOption("#xp-item-remove-select", "fio2");
  await q.fill("#xp-item-remove-qty", "2");
  await q.click("#item-remove-section .btn-submit");
  await foto(q.locator("#xp-form"), "arm-avaliacao");
  await q.fill("#xp-amount", "10");
  await q.locator("#xp-submit:not([disabled])").click();
  const a = await ate(async () => { const d = await daAna("Laço da mata"); return d.status === "aprovada" && d; }, "aprovação com o XP");
  assert.equal(a.link, CENA, "o link vem da cena");
  assert.equal((await ler(`fichas/${ana}`)).xp, 10);
  assert.equal((await daAna("Placa falsa")).status, "pendente");
  const [registro] = await listar("xp_logs");
  assert.deepEqual(registro.armadilhas, [{ id:a.id, nome:"Laço da mata" }]);
  assert.deepEqual([await tem(FIO), await tem(ETIQUETA)], [3, 7]);
  assert.deepEqual(registro.itemsRemoved.map(i => [i.name, i.quantidade]).sort(), [[ETIQUETA, 1], [FIO, 5]]);
});

test("a ficha copiada leva só as aprovadas, e a pendente pode ser apagada", async () => {
  await abrirAba();
  const p = J.pagina;
  await p.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  await p.click("#profile-tab-ficha");
  await p.click("#btnCopyBaseSheet");
  const texto = await ate(async () => { const t = await p.evaluate(() => navigator.clipboard.readText()); return /Armadilhas\n/.test(t) && t; }, "ficha copiada");
  assert.match(texto, /- Laço da mata: dano 20; gatilho passagem/);
  assert.doesNotMatch(texto, /Placa falsa/);
  await p.click("#profile-tab-armadilhas");
  await p.locator(".armadilha", { hasText:"Placa falsa" }).locator("button", { hasText:"Apagar" }).click();
  await ate(async () => !(await daAna("Placa falsa")), "apagada");
  assert.equal(await p.locator(".armadilha button").count(), 0, "aprovada não se altera");
  await p.setViewportSize({ width:390, height:844 });
  assert.ok(await p.evaluate(() => document.querySelector("#perfil-armadilhas").scrollWidth <= document.querySelector("#perfil-armadilhas").clientWidth), "cabe no celular");
  await p.click("[data-nova]");
  await foto(p, "arm-celular");
});

test("o banco recusa o que não é do jogador", async () => {
  const deAna = comoConta(ana), deBia = comoConta(bia);
  const boa = { fichaId:bia, nome:"Teste", gatilho:"contato", efeito:"dano", area:"uma", preparo:"antes", dano:10, itens:[{ id:"", nome:"Kunai", qtd:1 }],
    historia:HISTORIA, link:"", status:"pendente", criadaEm:serverTimestamp(), atualizadaEm:serverTimestamp() };
  const lugar = doc(deBia, "armadilhas/teste");
  await assertFails(setDoc(doc(deAna, "armadilhas/outra"), boa));
  for (const ruim of [{ status:"aprovada" }, { dano:1000 }, { dano:-1 }, { historia:"curta" }, { link:"javascript:alert(1)" }, { itens:[] }, { gatilho:"magia" },
    { itens:[{ id:"", nome:"Kunai", qtd:0 }] }, { extra:1 }]) await assertFails(setDoc(lugar, { ...boa, ...ruim }));
  await assertSucceeds(setDoc(lugar, { ...boa, itens:Array.from({ length:8 }, (_, i) => ({ id:"", nome:`Item ${i}`, qtd:99 })) }));
  await assertFails(updateDoc(lugar, { status:"aprovada" }));
  await assertFails(getDocs(query(collection(deAna, "armadilhas"), where("fichaId", "==", bia))));
  await assertFails(getDocs(collection(deBia, "armadilhas")));
  await assertSucceeds(getDocs(query(collection(deBia, "armadilhas"), where("fichaId", "==", bia))));
  await gravar("armadilhas/teste", { ...await ler("armadilhas/teste"), status:"aprovada" });
  await assertFails(updateDoc(lugar, { dano:500, status:"pendente", atualizadaEm:serverTimestamp() }));
  await assertFails(deleteDoc(lugar));
});
