// Solicitar XP e avaliação pela ADM, pelas páginas reais: solicitar_xp.html e admin.html.
import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import { ate, criarConta, encerrar, gravar, janela, ler, limpar, listar } from "./base.mjs";

let ana, bia, J, A;
const CENA = "https://www.facebook.com/groups/teste/posts/1";
const RESUMO = "Ana e Bia protegeram a caravana na estrada do norte durante a noite.";
const bolsa = async uid => (await listar(`player_inventory/${uid}/items`)).filter(i => !i.vendido);
const pedido = async status => (await listar("xp_requests")).find(p => p.status === status);

before(async () => {
  await limpar();
  ana = await criarConta("ana", { missaoParada:{ aberta:{ id:"tigela-do-tronco-2", titulo:"Placa nova", texto:"x", objetivo:"Pintar a placa", rank:"E",
    paradaId:"base-parada-tigela-do-tronco", parada:"Tigela do Tronco", bento:"Bento de Patrulha da Floresta", bentoId:"bento-de-patrulha-fogo", aceitaEm:Date.now() }, feitas:[], livreEm:0 } });
  bia = await criarConta("bia");
  await criarConta("chefe", { admin:true });
  await gravar(`player_inventory/${ana}/items/${"a".repeat(20)}`, { nome:"Kunai", ranking:"E", type:"Arma", quantidade:5 });
  // Bento feito numa caixa simples (2º uso), bento comprado, bento na última caixa e bento B, que vai em pergaminho.
  const bento = (id, dados) => gravar(`player_inventory/${ana}/items/${id.repeat(20)}`, { nome:"Bento", type:"Bento", quantidade:1, ...dados });
  await bento("b", { ranking:"E", caixa:{ id:"caixa-de-bento-simples", usados:2 } });
  await bento("c", { ranking:"D" });
  await bento("d", { ranking:"E", caixa:{ id:"caixa-de-bento-simples", usados:3 } });
  await bento("e", { ranking:"B" });
  await gravar("map_routes/rota", { name:"Rota do norte", createdBy:ana, routeFichaId:ana, travelers:[ana], scenePending:true, sceneApproved:false,
    type:"trail", distanceKm:200, start:{ x:30, y:40 }, end:{ x:35, y:45 }, points:[{ x:30, y:40 }, { x:35, y:45 }] });
  [J, A] = await Promise.all(["ana", "chefe"].map(janela));
});
after(encerrar);

async function pedir({ comBia = false, comMissao = false, comRota = false, url = CENA } = {}) {
  await J.abrir("solicitar_xp.html");
  const p = J.pagina;
  await p.locator("#request-form").waitFor();
  await p.locator(`#participants-list input[value="${bia}"]`).waitFor({ state:"attached" });
  await p.fill("#scene-url", url);
  await p.fill("#scene-summary", RESUMO);
  if (comBia) await p.locator(`#participants-list input[value="${bia}"]`).check();
  if (comMissao) await p.locator("#stop-mission-field input").check();
  if (comRota) await p.locator('[data-pending-route][value="rota"]').check();
  await p.click("#request-form button[type=submit]");
  await ate(async () => /enviada|Erro/.test(await p.textContent("#request-message")), "envio do pedido");
  assert.match(await p.textContent("#request-message"), /enviada/);
}
async function abrirPedidos() {
  await A.abrir("admin.html");
  await A.pagina.locator("[data-xp-request]").first().waitFor({ state:"attached" });
  // As abas só respondem depois que o painel termina de carregar.
  await ate(async () => { await A.pagina.locator('[data-tab="xp-requests"]').click(); return A.pagina.locator("#xp-requests-list").isVisible(); }, "aba Solicitações XP");
}
async function abrirAvaliacao(uid) {
  await abrirPedidos();
  await A.pagina.locator(`.btn-evaluate-xp[data-player-id="${uid}"]:not([disabled])`).click();
  assert.equal(await A.pagina.inputValue("#xp-player"), uid);
}
async function confirmar() {
  await A.pagina.locator("#xp-submit:not([disabled])").click();
  await ate(async () => (await A.pagina.textContent("#xp-message")).trim() || (await A.pagina.textContent("#xp-error")).trim() || A.avisos.length, "resposta da avaliação");
  assert.equal((await A.pagina.textContent("#xp-error")).trim(), "");
}

test("jogadora pede XP com outra participante, missão e rota", async () => {
  await pedir({ comBia:true, comMissao:true, comRota:true });
  const p = await pedido("pending");
  assert.deepEqual(p.participants.map(x => x.id), [ana, bia]);
  assert.equal(p.missao.id, "tigela-do-tronco-2");
  assert.equal((await ler("map_routes/rota")).sceneId, p.id);
});

test("ADM aprova: XP, ryous, nível, itens recebidos e gastos, bento da missão", async () => {
  // Ela já voltou à casa: a missão enviada espera a ADM.
  const antes = await ler(`fichas/${ana}`), { aberta } = antes.missaoParada;
  await gravar(`fichas/${ana}`, { ...antes, missaoParada:{ aberta:null, esperando:{ [aberta.id]:{ ...aberta, cenaId:"x" } }, voltam:{}, feitas:[], livreEm:0 } });
  await abrirAvaliacao(ana);
  const p = A.pagina;
  assert.equal(await p.getAttribute("#xp-request-context-link", "href"), CENA);
  // Rolar a página ou apertar as setas com o campo selecionado não pode mudar o valor digitado.
  for (const [campo, valor] of [["#xp-amount", "320"], ["#xp-ryous", "700"]]) {
    await p.fill(campo, valor);
    await p.hover(campo);
    for (let i = 0; i < 3; i++) await p.mouse.wheel(0, 100);
    await p.waitForTimeout(300);
    await p.press(campo, "ArrowDown");
    assert.equal(await p.inputValue(campo), valor, `${campo} mudou sozinho`);
  }
  await p.locator("#xp-conseguiu-item").check();
  await p.fill("#xp-item-search", "Medalha da caravana");
  await p.selectOption("#xp-item-select", { index:await p.locator("#xp-item-select option").count() - 1 });
  await p.fill("#xp-item-qty", "2");
  await p.locator("#xp-gastou-item").check();
  await p.locator(`#xp-item-remove-select option[value="${"a".repeat(20)}"]`).waitFor({ state:"attached" });
  await p.selectOption("#xp-item-remove-select", "a".repeat(20));
  await p.fill("#xp-item-remove-qty", "3");
  await p.evaluate(() => window.removerItemDoFormXP());
  for (const id of ["b", "c", "d", "e"]) {
    await p.selectOption("#xp-item-remove-select", id.repeat(20));
    await p.evaluate(() => window.removerItemDoFormXP());
  }
  await p.locator("#xp-mission-done").check();
  await confirmar();
  const f = await ate(async () => { const d = await ler(`fichas/${ana}`); return d.xp === 320 && d; }, "XP na ficha");
  assert.deepEqual([f.ryous, f.nivel, f.pontos], [51700, 3, 6], "700 da avaliação e 1.000 da missão E");
  assert.deepEqual([f.missaoParada.aberta, f.missaoParada.esperando], [null, {}]);
  assert.ok(f.missaoParada.voltam["tigela-do-tronco-2"] > Date.now() + 29 * 864e5, "volta em 30 dias");
  const itens = await bolsa(ana);
  assert.equal(itens.find(i => i.nome === "Kunai").quantidade, 2);
  assert.equal(itens.find(i => i.nome === "Medalha da caravana").quantidade, 2);
  assert.equal(itens.filter(i => i.type === "Bento").length, 1);
  assert.deepEqual(itens.filter(i => /^Caixa/.test(i.nome)).map(i => [i.nome, i.usados, i.quantidade]).sort(),
    [["Caixa de Bento Laqueada", 1, 1], ["Caixa de Bento Simples", 2, 1]], "a caixa volta vazia até acabar os usos");
  assert.ok(await pedido("in_review"), "falta avaliar a outra participante");
  assert.equal((await ler("map_routes/rota")).sceneApproved, false);
});

test("ADM avalia a última participante: pedido concluído e rota liberada", async () => {
  await abrirAvaliacao(bia);
  await A.pagina.fill("#xp-amount", "100");
  await confirmar();
  await ate(() => pedido("completed"), "pedido concluído");
  assert.equal((await ler(`fichas/${bia}`)).xp, 100);
  assert.equal((await ler("map_routes/rota")).sceneApproved, true);
  assert.deepEqual((await listar("xp_logs")).map(l => l.xpAmount).sort(), [100, 320]);
  await ate(async () => (await listar("notifications")).filter(n => [ana, bia].includes(n.receiverId)).length >= 2, "avisos às duas");
});

test("a jogadora vê o resultado e o bento não é entregue de novo", async () => {
  await J.abrir("solicitar_xp.html");
  await ate(async () => /320/.test(await J.pagina.textContent("#notifications-list")), "aviso com o XP");
  assert.equal((await bolsa(ana)).filter(i => i.type === "Bento").length, 1);
});

test("ADM cancela um pedido: ninguém recebe XP", async () => {
  await pedir();
  await abrirPedidos();
  await A.pagina.locator(".btn-cancel-xp").first().click();
  const motivo = "Indique no post quem protegeu a caravana.";
  const campo = A.pagina.locator("#cancelar-xp-motivo");
  await campo.fill("   ");
  await A.pagina.getByRole("button", { name:"Cancelar e avisar" }).click();
  assert.ok(await campo.isVisible());
  await campo.fill(motivo);
  await A.pagina.getByRole("button", { name:"Cancelar e avisar" }).click();
  const cancelado = await ate(() => pedido("cancelled"), "pedido cancelado");
  assert.equal(cancelado.cancelReason, motivo);
  const avisos = (await listar("notifications")).filter(n => n.requestId === cancelado.id);
  assert.equal(avisos.length, 1);
  assert.equal(avisos[0].receiverId, ana);
  assert.ok(avisos[0].message.includes(motivo));
  await J.abrir(avisos[0].link);
  const item = J.pagina.locator(`#pedido-${cancelado.id}`);
  await item.waitFor();
  assert.ok((await item.innerText()).includes(motivo));
  assert.equal(await item.locator("a").getAttribute("href"), CENA);
  assert.equal((await ler(`fichas/${ana}`)).xp, 320);
});

test("AP e Fama junto com o XP: a ADM escolhe a vila, e a escolha se repete na próxima participante", async () => {
  await gravar("map_locations/mel", { type:"vila", name:"Vila do Mel", creatorId:"x" });
  await gravar(`ap_vilas/mel__${bia}`, { vilaId:"mel", vilaNome:"Vila do Mel", fichaId:bia, nick:"bia", pontos:-1, semana:0, doacoes:0, roubos:1, movimentoId:"x", banido:true });
  await pedir({ comBia:true });
  await abrirAvaliacao(ana);
  const p = A.pagina;
  await p.fill("#xp-amount", "10");
  await p.check("#xp-valeu-ap");
  await p.locator("#xp-submit:not([disabled])").click();
  await ate(async () => /qual vila/.test(await p.textContent("#xp-error")), "pede a vila");
  await p.selectOption("#xp-ap-vila", "mel");
  await p.selectOption("#xp-ap-ato", { label:"Missão pela vila, rank C" });
  assert.equal(await p.inputValue("#xp-ap-valor"), "8");
  await p.check("#xp-valeu-fama");
  await p.fill("#xp-fama-valor", "12");
  if (process.env.FOTOS) await p.locator("#xp-form").screenshot({ path:`${process.env.FOTOS}/xp-ap.png` });
  await p.locator("#xp-submit").click();
  await ate(async () => (await ler(`ap_vilas/mel__${ana}`))?.pontos === 8, "AP da Ana");
  assert.equal((await ler(`fama/${ana}`)).pontos, 12);
  assert.equal((await ler(`fichas/${ana}`)).xp, 330);
  await ate(async () => (await listar("notifications")).some(n => /AP em Vila do Mel: \+8/.test(n.details?.reputacao)), "aviso com a AP");
  await abrirPedidos();
  assert.match(await p.textContent("#xp-requests-list"), /AP em Vila do Mel: \+8/);
  await p.locator(`.btn-evaluate-xp[data-player-id="${bia}"]:not([disabled])`).click();
  await p.check("#xp-valeu-ap");
  await p.selectOption("#xp-ap-vila", "mel");
  await p.selectOption("#xp-ap-ato", { label:"Outro motivo (digite o valor)" });
  await p.fill("#xp-ap-valor", "3");
  await p.check("#xp-ap-perdoar");
  await p.fill("#xp-amount", "0");
  await p.locator("#xp-submit:not([disabled])").click();
  const ap = await ate(async () => { const d = await ler(`ap_vilas/mel__${bia}`); return d.pontos === 2 && d; }, "AP da Bia, com XP 0");
  assert.equal(ap.banido, false);
  await ate(async () => (await listar("xp_requests")).some(r => r.status === "completed" && r.participants.length === 2), "pedido concluído");
});

test("link que não é de página não abre no painel, e o pedido pode ser avaliado", async () => {
  await pedir({ url:"javascript:alert(1)" });
  await abrirAvaliacao(ana);
  assert.equal(await A.pagina.getAttribute("#xp-request-context-link", "href"), "#");
  await A.pagina.fill("#xp-amount", "10");
  await confirmar();
  await ate(async () => (await ler(`fichas/${ana}`)).xp === 340, "XP somado");
});

test("jutsu aprendido: o pedido leva a fonte e os fillers, a ADM vê a conta e a ficha recebe", async () => {
  await gravar("wiki_jutsu_ranks/chicote-de-agua", { rank:"D" });
  // Descrição longa, posta pela manutenção: não pode travar a aprovação.
  const descricao = "x".repeat(6200);
  await gravar("wiki_jutsu_fichas/chicote-de-agua", { nome:"Chicote", custo:15, custoRank:"D", manutencao:0, naturezas:["Água"], tipos:[], novo:false, descricao });
  await J.abrir("solicitar_xp.html");
  const p = J.pagina;
  await p.locator(`#participants-list input[value="${bia}"]`).waitFor({ state:"attached" });
  await p.fill("#scene-url", `${CENA}2`);
  await p.fill("#scene-summary", RESUMO);
  await p.check("#jutsu-aprendido");
  await p.fill("#jutsu-busca input", "chicote de agua");
  await p.locator(".jutsu-resultados button", { hasText:/^Chicote do Fluxo de Água/ }).first().click();
  await p.selectOption("#jutsu-fonte", "sozinho");
  await ate(async () => /Total: 2 fillers, incluindo a prova final. Links informados: 1 de 2/.test(await p.textContent("#jutsu-conta")), "conta dos fillers");
  await p.selectOption("#jutsu-fonte", "mestre");
  await p.click("#request-form button[type=submit]");
  await ate(async () => /nick do mestre/.test(await p.textContent("#request-message")), "recusa sem o mestre");
  await p.fill("#jutsu-origem", "Bia");
  await p.fill("#jutsu-treinos", CENA);
  await p.click("#request-form button[type=submit]");
  await ate(async () => /enviada/.test(await p.textContent("#request-message")), "envio do pedido");
  const enviado = await ate(() => pedido("pending"), "pedido gravado");
  assert.deepEqual([enviado.jutsu.fonte, enviado.jutsu.origem, enviado.jutsu.treinos], ["mestre", "Bia", [CENA]]);
  await abrirPedidos();
  await A.pagina.locator(`[data-jutsu-request="${enviado.id}"]`).click();
  await ate(async () => /Fillers: 2 de 2 ✓/.test(await A.pagina.locator("[data-quem]").textContent()), "conta na avaliação");
  await A.pagina.click("[data-aprovar]");
  await ate(async () => (await ler(`fichas/${ana}`)).jutsus?.["chicote-de-agua"], "jutsu na ficha");
  const jutsu = (await ler(`xp_requests/${enviado.id}`)).jutsu;
  assert.deepEqual([jutsu.status, jutsu.fonte, jutsu.treinos], ["approved", "mestre", [CENA]]);
  // Nada foi ajustado: a página da Wiki fica intocada. Mudar o gasto grava só o gasto, sem mexer no nome nem no texto.
  const naWiki = await ler("wiki_jutsu_fichas/chicote-de-agua");
  assert.deepEqual([naWiki.descricao, naWiki.nome, naWiki.atualizadoPor], [descricao, "Chicote", undefined]);
  await A.pagina.locator(`[data-jutsu-request="${enviado.id}"]`).click();
  await A.pagina.locator("[data-ajustar] summary").click();
  await A.pagina.fill("[data-custo]", "17");
  await A.pagina.click("[data-aprovar]");
  const ajustado = await ate(async () => { const w = await ler("wiki_jutsu_fichas/chicote-de-agua"); return w.custo === 17 && w; }, "gasto ajustado na Wiki");
  assert.deepEqual([ajustado.descricao, ajustado.nome, Boolean(ajustado.atualizadoPor)], [descricao, "Chicote", true]);
});

test("invocação usada: a ADM vê só as da ficha, e o contrato novo fica à parte", async () => {
  const comContrato = async (uid, dados) => gravar(`fichas/${uid}`, { ...await ler(`fichas/${uid}`), ...dados });
  await comContrato(ana, { Familia_Invocação:{ Terra:[{ id:"morcego", name:"Morcego", afinidade:40, papel:"lider" }] } });
  await comContrato(bia, { Familia_Invocação:{ Errante:[{ id:"cobra", name:"Cobra", afinidade:1 }], Outra:[{ id:"sapo", name:"Sapo", afinidade:5 }] } });
  // Sobra de outro teste: um pedido só na tela.
  for (const { id, ...resto } of (await listar("xp_requests")).filter(r => r.status === "pending")) await gravar(`xp_requests/${id}`, { ...resto, status:"cancelled" });
  await pedir({ comBia:true });
  await abrirAvaliacao(ana);
  const p = A.pagina;
  const nomes = () => p.locator("#xp-invocation-list input").evaluateAll(caixas => caixas.map(c => c.value));
  await p.check("#xp-used-invocation");
  assert.deepEqual(await nomes(), ["morcego"]);
  assert.ok(await p.isChecked('#xp-invocation-list input[data-forma="Noir"]'), "com uma só, já vem marcada");
  assert.match(await p.textContent("#xp-invocation-list"), /afinidade 40/);
  if (process.env.FOTOS) await p.locator("#xp-form").screenshot({ path:`${process.env.FOTOS}/xp-invocacao.png` });

  // Trocar de jogador troca a lista. No limite de contratos, não há contrato novo a firmar.
  await p.locator(`.btn-evaluate-xp[data-player-id="${bia}"]`).evaluate(botao => botao.click());
  await ate(async () => await p.inputValue("#xp-player") === bia, "avaliação da Bia");
  await p.locator("#xp-used-invocation").setChecked(true);
  assert.deepEqual((await nomes()).sort(), ["cobra", "sapo"]);
  assert.equal(await p.isVisible("#xp-invocation-nova"), false);
  assert.match(await p.textContent("#xp-invocation-limite"), /2 contratos/);
  if (process.env.FOTOS) await p.locator("#invocation-selector").screenshot({ path:`${process.env.FOTOS}/xp-invocacao-duas.png` });

  // Sem marcar nenhuma, a avaliação não segue.
  await p.fill("#xp-amount", "100");
  await p.locator("#xp-submit:not([disabled])").click();
  await ate(async () => /Marque qual invocação/.test(await p.textContent("#xp-error")), "pede a invocação");
  await p.check('#xp-invocation-list input[value="sapo"]');
  await p.locator("#xp-submit:not([disabled])").click();
  const daBia = await ate(async () => { const f = (await ler(`fichas/${bia}`)).Familia_Invocação; return f.Outra[0].afinidade === 55 && f; }, "afinidade do Sapo");
  assert.equal(daBia.Errante[0].afinidade, 1);
  assert.ok(!daBia.Fogo?.length, "o contrato não foi duplicado em outra família");

  // Contrato novo firmado na cena.
  await ate(async () => (await p.textContent("#xp-message")).trim(), "XP da Bia");
  await abrirAvaliacao(ana);
  await p.check("#xp-used-invocation");
  await p.click("#xp-invocation-nova summary");
  const novas = await p.locator("#xp-invocation-new option").evaluateAll(o => o.map(x => x.value));
  assert.ok(novas.includes("cobra") && !novas.includes("morcego") && !novas.includes("abeille-royale"));
  await p.selectOption("#xp-invocation-new", "cobra");
  if (process.env.FOTOS) await p.locator("#invocation-selector").screenshot({ path:`${process.env.FOTOS}/xp-invocacao-nova.png` });
  await p.fill("#xp-amount", "100");
  await p.locator("#xp-submit:not([disabled])").click();
  const daAna = await ate(async () => { const f = (await ler(`fichas/${ana}`)).Familia_Invocação; return f.Errante?.length && f; }, "contrato novo da Ana");
  assert.equal(daAna.Terra[0].afinidade, 65);
  assert.deepEqual([daAna.Errante[0].id, daAna.Errante[0].afinidade], ["cobra", 25]);
  await ate(async () => (await listar("notifications")).some(n => n.details?.invocations?.some(i => i.name === "Morcego (Noir, rank E)")), "aviso diz qual morcego");

  // Dois morcegos: Noir (rank E) e Muur (rank C), que a afinidade ainda não libera.
  const avaliarMorcegos = async () => { await pedir(); await abrirAvaliacao(ana); await p.check("#xp-used-invocation"); };
  const formas = () => p.locator("#xp-invocation-list input").evaluateAll(caixas => caixas.map(c => c.dataset.forma));
  await avaliarMorcegos();
  assert.deepEqual((await formas()).sort(), ["Noir", "Serpin"]);
  const morcego = p.locator(".xp-familia", { hasText:"Morcego" });
  await morcego.locator("summary").click();
  await morcego.locator("select").selectOption("Muur");
  if (process.env.FOTOS) await p.locator("#invocation-selector").screenshot({ path:`${process.env.FOTOS}/xp-forma-liberar.png` });
  await p.fill("#xp-amount", "100");
  await p.locator("#xp-submit:not([disabled])").click();
  await ate(async () => (await ler(`fichas/${ana}`)).Familia_Invocação.Terra[0].formas?.includes("Muur"), "Muur liberado");
  await ate(async () => (await listar("xp_requests")).every(r => r.status !== "pending"), "pedido fechado");
  await avaliarMorcegos();
  assert.deepEqual((await formas()).sort(), ["Muur", "Noir", "Serpin"]);
  if (process.env.FOTOS) await p.locator("#invocation-selector").screenshot({ path:`${process.env.FOTOS}/xp-formas.png` });
  await p.check('[data-forma="Noir"]');
  await p.check('[data-forma="Muur"]');
  const antes = (await ler(`fichas/${ana}`)).Familia_Invocação.Terra[0].afinidade;
  await p.fill("#xp-amount", "100");
  await p.locator("#xp-submit:not([disabled])").click();
  await ate(async () => (await ler(`fichas/${ana}`)).Familia_Invocação.Terra[0].afinidade === antes + 50, "a família ganha uma vez só, com os dois");
  assert.ok((await listar("xp_logs")).some(l => l.invocationForms?.map(f => f.nome).join() === "Noir,Muur"));

  // A jogadora vê Muur na árvore; as outras do rank C continuam ocultas.
  await J.abrir("invocacoes.html");
  await J.pagina.locator(".inv-aba", { hasText:"Terra" }).click();
  await J.pagina.locator(".inv-card", { hasText:"Morcego" }).click();
  const arvore = await J.pagina.textContent("#inv-pergaminho");
  assert.ok(/Noir/.test(arvore) && /Muur/.test(arvore) && !/Umbresp/.test(arvore));
  assert.match(arvore, /1 de 6 acesas no rank E: subrank E, e o animal continua rank E/);
});
