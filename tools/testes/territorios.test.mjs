// Territórios de bandidos: espionar, atacar, texto da cena, posse, colheita da semana, limpeza e avisos.
import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { assertFails, assertSucceeds } from "@firebase/rules-unit-testing";
import { collection, deleteField, doc, increment, serverTimestamp, setDoc, updateDoc, writeBatch } from "firebase/firestore";
import { semanaAtual } from "../../ap-regras.js";
import { guardasDaCena, limiteDePosse, passaEmSilencio, PADROES, rendimento, textoDaCena, vigilanciaDe } from "../../territorios-regras.js";
import { mapaDoTerritorio } from "../../territorios-mapa.js";
import { ATRIBUTOS, ate, comoConta, criarConta, encerrar, gravar, janela, ler, limpar, listar } from "./base.mjs";

const DIA = 24 * 60 * 60 * 1000, daqui = dias => new Date(Date.now() + dias * DIA), id = letra => letra.repeat(20);
const LUGARES = JSON.parse(fs.readFileSync(new URL("../../data/territorios.json", import.meta.url))), lugarDe = area => LUGARES.find(lugar => lugar.area === area);
const VALE = lugarDe("vale-dos-foragidos"), CAMPOS = lugarDe("campos-dos-rios"), PLANALTO = lugarDe("planalto-central");
const PERKS = { mm_3906613667:3, passos_de_cacador:3, camuflagem_de_caca:3 };
const foto = (j, nome, alvo = j.pagina) => process.env.FOTOS ? alvo.screenshot({ path:`${process.env.FOTOS}/${nome}.png` }) : null;
let ninja, amigo, rival, longe, adm;
const estado = async () => await ler("territorios/estado") ?? {};
const fama = async uid => (await ler(`fama/${uid}`))?.pontos;
const famaCom = pontos => ({ fichaId:ninja, nick:"ryuga", pontos, movimentoId:id("z"), semana:0, entregas:0 });
const posse = (lugar, uid, dados = {}) => ({ fichaId:uid, nick:"ryuga", nome:lugar.nome, cor:"vermelho", melhorias:[], rank:lugar.rank, rende:rendimento(lugar),
  desde:daqui(-20), protegidoAte:daqui(-1), colheita:semanaAtual(Date.now() - 7 * DIA), colheitaItem:"", ...dados });
const rota = (nome, uid, lugar, dados = {}) => gravar(`map_routes/${nome}`, { name:nome, type:"trail", createdBy:uid, routeFichaId:uid, travelers:[uid], start:{ x:lugar.x - 2, y:lugar.y }, end:{ x:lugar.x, y:lugar.y },
  points:[{ x:lugar.x - 2, y:lugar.y }, { x:lugar.x, y:lugar.y }], distanceKm:100, scenePending:false, sceneApproved:true, sceneId:"c", ...dados });
const ataque = (lugar, uid, nick, dados = {}) => ({ territorioId:lugar.id, aberto:true, estado:"aberto", uid, fichaId:uid, nick, grupo:[{ id:uid, nick }], rotaId:"vale", entrada:"forca", silencioso:false,
  semente:id("s"), donoId:null, cena:"", criadoEm:serverTimestamp(), ...dados });
const atacar = (lugar, uid, nick, dados) => setDoc(doc(comoConta(uid), `territorio_ataques/${lugar.id}`), ataque(lugar, uid, nick, dados));
const janelaDo = j => j.pagina.locator("#territory-dialog[open]");
async function noMapa(j, lugar) {
  await j.abrir("mapa.html");
  const marca = j.pagina.locator(`.map-marker[data-territory][data-id="${lugar.id}"]`);
  await marca.waitFor({ state:"attached" });
  await marca.dispatchEvent("click");
  await janelaDo(j).locator("dl").waitFor();
  return janelaDo(j);
}

async function naADM(j) {
  await j.abrir("admin.html");
  await j.pagina.locator("#territorios-count", { hasText:"(1)" }).waitFor();
  const aba = j.pagina.locator('[data-tab="territorios"]');
  await ate(async () => { await aba.click(); return j.pagina.locator("#territorios-tab.active").count(); }, "aba dos territórios");
  // O painel volta para a primeira aba ao terminar de carregar.
  await new Promise(resolve => setTimeout(resolve, 1000));
  await aba.click();
}

before(async () => {
  await limpar();
  adm = await criarConta("chefe", { admin:true });
  ninja = await criarConta("ryuga", { skills:PERKS, atributosBase:{ ...ATRIBUTOS, per:200 } });
  amigo = await criarConta("amigo");
  rival = await criarConta("rival");
  longe = await criarConta("longe");
  await gravar("map_locations/vila", { type:"vila", name:"Vila do Amigo", scale:"povoado", x:50, y:50, creatorId:longe, creatorNick:"longe", color:"azul", cla:"Uzumaki", visible:true, description:"Vila de teste." });
  await rota("vale", ninja, VALE, { travelers:[ninja, amigo] });
  await rota("vale-rival", rival, VALE);
  await rota("campos", ninja, CAMPOS);
});
after(encerrar);

test("dados: 18 lugares, 8 padrões e o desenho de cada um cabe no mapa", () => {
  assert.equal(LUGARES.length, 18);
  assert.equal(new Set(LUGARES.map(({ area }) => area)).size, 18);
  assert.deepEqual([...new Set(LUGARES.map(({ padrao }) => padrao))].sort(), Object.keys(PADROES).sort());
  const manifest = JSON.parse(fs.readFileSync(new URL("../../assets/map-tiles/manifest.json", import.meta.url)));
  for (const lugar of LUGARES) for (const registro of [undefined, posse(lugar, "x", { melhorias:["cerca", "alojamento"] }), posse(lugar, "x", { melhorias:["torre", "deposito"] })]) {
    const mapa = mapaDoTerritorio(lugar, manifest, registro);
    assert.equal(mapa.terrain.length, 50);
    assert.equal(mapa.guardas.some(({ chefe }) => chefe), !registro, `${lugar.id}: chefe só sem dono`);
    for (const { x, y, tile } of mapa.guardas) assert.ok(manifest.tiles[tile] && x >= 0 && y >= 0 && x < 50 && y < 50 && !"wo".includes(mapa.terrain[y][x]), `${lugar.id}: guarda em ${x},${y}`);
  }
});
test("contas: guardas, silêncio, limite de posse e texto igual para todos", () => {
  const base = { semente:"abc", grupo:[1, 2, 3, 4].map(n => ({ id:`${n}`, nick:`n${n}` })), entrada:"forca", silencioso:false, criadoEm:new Date(), donoId:null };
  const conta = (lugar, registro, dados) => { const g = guardasDaCena(lugar, registro, { ...base, ...dados }); return [g.portao.length, g.comChefe.length]; };
  assert.deepEqual(conta(CAMPOS), [4, 2]);
  assert.deepEqual(conta(PLANALTO), [5, 2]);
  assert.deepEqual(conta(CAMPOS, posse(CAMPOS, "x", { melhorias:["cerca", "alojamento"] })), [6, 4]);
  assert.deepEqual(conta(CAMPOS, null, { entrada:"desafio" }), [0, 0]);
  assert.deepEqual(conta(CAMPOS, null, { entrada:"silencio", silencioso:true }), [0, 2]);
  assert.deepEqual(conta(CAMPOS, null, { entrada:"silencio" }), [4, 2]);
  assert.ok(guardasDaCena(PLANALTO, null, base).portao.every(({ rank }) => rank === "D"));
  assert.equal(guardasDaCena(PLANALTO, null, base).chefe.rank, "C");
  for (const lugar of LUGARES) for (let i = 0; i < 40; i++) {
    const { portao, comChefe, chefe } = guardasDaCena(lugar, null, { ...base, semente:`s${i}` });
    for (const guarda of [...portao, ...comChefe]) assert.ok(chefe.nivel >= guarda.nivel && chefe.recursos.HP > guarda.recursos.HP, `${lugar.id}: chefe mais forte`);
  }
  assert.equal(textoDaCena(CAMPOS, null, base), textoDaCena(CAMPOS, null, base));
  for (const lugar of LUGARES) assert.ok(!/undefined|NaN|null/.test(textoDaCena(lugar, null, base)), lugar.id);
  assert.deepEqual([0, 120, 121, 400, 401].map(limiteDePosse), [1, 1, 2, 2, 3]);
  assert.equal(vigilanciaDe(CAMPOS, posse(CAMPOS, "x", { melhorias:["torre"] })), 2);
  assert.equal(passaEmSilencio([{ atributosBase:ATRIBUTOS, skills:{} }], 3), false);
});
test("banco: ataque só de quem chegou, na própria ficha e sem escolher o fim", async () => {
  await assertFails(atacar(VALE, longe, "longe"));
  await assertFails(atacar(VALE, ninja, "outro nome"));
  await assertFails(atacar(VALE, ninja, "ryuga", { estado:"tomado" }));
  await assertFails(atacar(VALE, ninja, "ryuga", { pagar:{ [ninja]:{ fama:45 } } }));
  await assertFails(atacar(VALE, ninja, "ryuga", { donoId:rival }));
  await assertFails(atacar(VALE, ninja, "ryuga", { entrada:"desafio" }));
  await assertFails(atacar(VALE, ninja, "ryuga", { grupo:Array(7).fill({ id:ninja, nick:"ryuga" }) }));
  await assertFails(atacar(CAMPOS, ninja, "ryuga", { territorioId:VALE.id }));
  await gravar(`fama/${ninja}`, famaCom(45));
  await assertSucceeds(atacar(VALE, ninja, "ryuga", { entrada:"desafio" }));
  await assertFails(atacar(VALE, rival, "rival", { rotaId:"vale-rival" }));
  const meu = doc(comoConta(ninja), `territorio_ataques/${VALE.id}`);
  await assertFails(updateDoc(meu, { estado:"tomado" }));
  await assertFails(updateDoc(meu, { cena:"https://golpe.exemplo/facebook.com/" }));
  await assertFails(updateDoc(doc(comoConta(rival), `territorio_ataques/${VALE.id}`), { aberto:false, estado:"cancelado" }));
  await assertFails(setDoc(doc(comoConta(ninja), "territorios/estado"), { [VALE.id]:posse(VALE, ninja), ultimo:VALE.id }));
  await assertSucceeds(updateDoc(meu, { aberto:false, estado:"cancelado" }));
  await gravar(`fama/${ninja}`, famaCom(0));
});

test("na página: de longe, espionar, atacar, ADM entrega, dono recolhe e adapta", async () => {
  const l = await janela("longe"), n = await janela("ryuga"), a = await janela("chefe");
  let tela = await noMapa(n, VALE);
  assert.match(await tela.textContent(), /Parece fraca/);
  assert.equal(await tela.getByRole("button", { name:"Ver por dentro" }).count(), 0);
  await tela.locator('[data-metodo="longe"]').click();
  await tela.getByRole("button", { name:"Ver por dentro" }).waitFor();
  assert.match(await tela.textContent(), /Vigilância.*Perigo/s);
  await foto(n, "ter-1-espiado");
  await tela.getByRole("button", { name:"Ver por dentro" }).click();
  await n.pagina.locator("#region-dialog[open], dialog[open] canvas").first().waitFor();
  await new Promise(resolve => setTimeout(resolve, 2500));
  await foto(n, "ter-2-por-dentro");
  tela = await noMapa(n, VALE);
  await tela.locator(".territory-party li", { hasText:"amigo" }).waitFor();
  await foto(n, "ter-3-atacar");
  await tela.getByRole("button", { name:"Atacar", exact:true }).click();
  await tela.locator("textarea").waitFor();
  assert.match(await tela.locator("textarea").inputValue(), /ATAQUE A TERRITÓRIO.*ryuga, amigo.*ETAPA 1.*ETAPA 2/s);
  await tela.locator('input[type="url"]').fill("https://www.facebook.com/groups/cena/1");
  await tela.getByRole("button", { name:"Guardar o link" }).click();
  await tela.getByRole("link", { name:"Ver a cena no Facebook" }).waitFor();
  await foto(n, "ter-4-cena");

  await naADM(a);
  const cartao = a.pagina.locator("#territorios-ataques article");
  await cartao.waitFor();
  await cartao.locator("summary").click();
  await foto(a, "ter-5-adm");
  await cartao.getByRole("button", { name:/^Tomou o lugar/ }).click();
  await a.pagina.locator("#territorios-ataques", { hasText:"Nenhum ataque para decidir." }).waitFor();
  assert.deepEqual([(await estado())[VALE.id].fichaId, await fama(ninja), await fama(amigo)], [ninja, 10, 10]);
  assert.equal((await listar("notifications")).filter(({ title }) => title === "Território tomado").length, 2);

  tela = await noMapa(l, VALE);
  assert.match(await tela.textContent(), /Quem mandaryuga/);
  assert.doesNotMatch(await tela.textContent(), /Força/);
  await foto(l, "ter-6-de-longe");

  tela = await noMapa(n, VALE);
  assert.match(await tela.textContent(), /A semana já foi recolhida/);
  await gravar("territorios/estado", { ...await estado(), [VALE.id]:posse(VALE, ninja) });
  tela = await noMapa(n, VALE);
  await tela.getByRole("button", { name:"Recolher" }).click();
  await tela.locator(".territory-status", { hasText:"+1 de Fama, 8×" }).waitFor();
  assert.equal(await fama(ninja), 11);
  const [item] = await listar(`player_inventory/${ninja}/items`);
  assert.deepEqual([item.quantidade, item.ranking, item.preco], [8, VALE.rank, 0]);
  await tela.getByLabel("Nome do lugar").fill("Covil do Ryuga");
  await tela.getByLabel("Cor da bandeira").selectOption("azul");
  await tela.locator('input[value="torre"]').check();
  await tela.locator('input[value="deposito"]').check();
  await tela.getByRole("button", { name:"Salvar" }).click();
  await tela.locator("h2", { hasText:"Covil do Ryuga" }).waitFor();
  assert.deepEqual((await estado())[VALE.id].melhorias, ["torre", "deposito"]);
  assert.doesNotMatch(await tela.textContent(), /null|undefined|false/);
  await foto(n, "ter-7-dono");
  await n.pagina.setViewportSize({ width:390, height:844 });
  tela = await noMapa(n, VALE);
  assert.ok(await tela.evaluate(no => no.scrollWidth <= no.clientWidth + 1), "cabe no celular");
  await foto(n, "ter-8-celular");
  await l.fechar(); await n.fechar(); await a.fechar();
});

test("banco: colheita falsa, repetida ou de outro é recusada", async () => {
  await gravar("territorios/estado", { [VALE.id]:posse(VALE, ninja), [CAMPOS.id]:posse(CAMPOS, ninja, { melhorias:["deposito"] }), ultimo:VALE.id });
  const saldo = (await ler(`fichas/${ninja}`)).ryous, [catalogo, dado] = Object.entries(VALE.itens)[0];
  const colher = (uid, lugar, { item, ryous, semana = semanaAtual() } = {}) => {
    const db = comoConta(uid), b = writeBatch(db);
    b.update(doc(db, "territorios/estado"), { [`${lugar.id}.colheita`]:semana, [`${lugar.id}.colheitaItem`]:id("i"), ultimo:lugar.id });
    if (item) b.set(doc(db, `player_inventory/${uid}/items/${id("i")}`), { nome:dado.nome, descricao:"x", icone:"assets/itens/x.png", preco:0, ranking:lugar.rank, type:dado.tipo, catalogId:catalogo, quantidade:8, territorioId:lugar.id, adquiridoEm:serverTimestamp(), ...item });
    if (ryous) b.update(doc(db, `fichas/${uid}`), { ryous:increment(ryous), ultimaCompra:lugar.id });
    return b.commit();
  };
  await assertFails(colher(ninja, VALE, { item:{ quantidade:80 } }));
  await assertFails(colher(ninja, VALE, { item:{ ranking:"S" } }));
  await assertFails(colher(ninja, VALE, { item:{ nome:"Espada" } }));
  await assertFails(colher(rival, VALE, { item:{} }));
  await assertFails(colher(ninja, VALE, { ryous:500 }));
  await assertFails(colher(ninja, VALE, { item:{}, semana:"9999-01-01" }));
  await assertSucceeds(colher(ninja, VALE, { item:{} }));
  await assertFails(colher(ninja, VALE, { item:{} }));
  await assertFails(colher(ninja, CAMPOS, { ryous:3751 }));
  await assertSucceeds(colher(ninja, CAMPOS, { ryous:3750 }));
  await assertFails(colher(ninja, CAMPOS, { ryous:3750 }));
  await assertFails(updateDoc(doc(comoConta(ninja), `fichas/${ninja}`), { ryous:increment(3750), ultimaCompra:CAMPOS.id }));
  assert.equal((await ler(`fichas/${ninja}`)).ryous, saldo + 3750);
  const meu = doc(comoConta(ninja), "territorios/estado");
  await assertFails(updateDoc(meu, { [`${VALE.id}.melhorias`]:["cerca", "torre", "deposito"], ultimo:VALE.id }));
  await assertFails(updateDoc(meu, { [`${VALE.id}.protegidoAte`]:daqui(99), ultimo:VALE.id }));
  await assertFails(updateDoc(meu, { [`${VALE.id}.rank`]:"A", ultimo:VALE.id }));
  await assertFails(updateDoc(meu, { [`${VALE.id}.nome`]:"Outro", recuos:{}, ultimo:VALE.id }));
  await assertFails(updateDoc(doc(comoConta(rival), "territorios/estado"), { [`${VALE.id}.nome`]:"Do rival", ultimo:VALE.id }));
  // A Fama da semana não entra sozinha, sem a colheita.
  const db = comoConta(ninja), b = writeBatch(db), antes = await ler(`fama/${ninja}`);
  b.set(doc(db, `fama/${ninja}`), { ...antes, pontos:antes.pontos + 1, movimentoId:id("m") });
  b.set(doc(collection(db, `fama/${ninja}/historico`), id("m")), { tipo:"territorio", valor:1, antes:antes.pontos, depois:antes.pontos + 1, motivo:"falso", autor:ninja, criadoEm:serverTimestamp(), territorioId:VALE.id });
  await assertFails(b.commit());
});

test("lugar com dono: proteção, aviso, melhorias travadas, derrota e recuo", async () => {
  await gravar(`territorio_ataques/${VALE.id}`, { aberto:false });
  await gravar("territorios/estado", { [VALE.id]:posse(VALE, ninja, { protegidoAte:daqui(1) }), ultimo:VALE.id });
  const dados = { rotaId:"vale-rival", donoId:ninja };
  await assertFails(atacar(VALE, rival, "rival", dados));
  await gravar("territorios/estado", { [VALE.id]:posse(VALE, ninja), ultimo:VALE.id });
  await assertFails(atacar(VALE, ninja, "ryuga", { donoId:ninja }));
  await assertSucceeds(atacar(VALE, rival, "rival", dados));
  const meu = doc(comoConta(ninja), "territorios/estado");
  await assertFails(updateDoc(meu, { [`${VALE.id}.melhorias`]:["cerca"], ultimo:VALE.id }));
  await assertFails(updateDoc(meu, { [VALE.id]:deleteField(), ultimo:VALE.id }));
  await assertSucceeds(updateDoc(meu, { [`${VALE.id}.nome`]:"Forte", ultimo:VALE.id }));
  const n = await janela("ryuga"), a = await janela("chefe");
  await n.abrir("perfil.html");
  await n.pagina.getByText("Seu território está sob ataque").first().waitFor({ state:"attached" });
  await naADM(a);
  await a.pagina.locator("#territorios-ataques").getByRole("button", { name:"Perdeu ou recuou" }).click();
  await a.pagina.locator("#territorios-ataques", { hasText:"Nenhum ataque para decidir." }).waitFor();
  const depois = await estado();
  assert.equal(depois[VALE.id].fichaId, ninja);
  assert.ok(depois[VALE.id].protegidoAte.toMillis() > Date.now() + 4 * DIA);
  assert.ok(depois.recuos[VALE.id][rival].toMillis() > Date.now() + 2 * DIA);
  await gravar("territorios/estado", { ...depois, [VALE.id]:posse(VALE, ninja) });
  await assertFails(atacar(VALE, rival, "rival", dados));
  await assertSucceeds(updateDoc(meu, { [VALE.id]:deleteField(), ultimo:VALE.id }));
  await n.fechar(); await a.fechar();
});

test("limpar: AP na vila escolhida, sem Fama, e o lugar fica vazio", async () => {
  await gravar(`territorio_ataques/${VALE.id}`, { aberto:false });
  await gravar("territorios/estado", { ultimo:VALE.id });
  await assertSucceeds(atacar(VALE, ninja, "ryuga", { grupo:[{ id:ninja, nick:"ryuga" }, { id:amigo, nick:"amigo" }] }));
  const antes = await fama(ninja), a = await janela("chefe");
  await naADM(a);
  await a.pagina.locator("#territorios-ataques").getByRole("button", { name:/^Limpou o lugar/ }).click();
  const vilas = a.pagina.locator("#territorios-ataques select[data-ficha]");
  await vilas.first().waitFor();
  await foto(a, "ter-9-limpar");
  await vilas.nth(0).selectOption("vila");
  await vilas.nth(1).selectOption("");
  await a.pagina.getByRole("button", { name:"Confirmar limpeza" }).click();
  await a.pagina.locator("#territorios-ataques", { hasText:"Nenhum ataque para decidir." }).waitFor();
  const [ap] = (await listar("ap_vilas")).filter(({ fichaId }) => fichaId === ninja);
  assert.ok(ap.pontos > 0);
  assert.equal((await listar("ap_vilas")).some(({ fichaId }) => fichaId === amigo), false);
  assert.equal(await fama(ninja), antes);
  assert.ok((await estado())[VALE.id].limpoAte.toMillis() > Date.now() + 13 * DIA);
  await assertFails(atacar(VALE, ninja, "ryuga"));
  await a.fechar();
});
test("limite de posse e Fama de tomada só na primeira vez", async () => {
  await gravar(`territorio_ataques/${VALE.id}`, { aberto:false });
  await gravar("territorios/estado", { [CAMPOS.id]:posse(CAMPOS, ninja), tomadas:{ [VALE.id]:[amigo] }, ultimo:VALE.id });
  await assertSucceeds(atacar(VALE, ninja, "ryuga", { grupo:[{ id:ninja, nick:"ryuga" }, { id:amigo, nick:"amigo" }] }));
  const a = await janela("chefe"), antes = [await fama(ninja), await fama(amigo)];
  await naADM(a);
  const cartao = a.pagina.locator("#territorios-ataques article"), tomar = cartao.getByRole("button", { name:/^Tomou/ });
  await tomar.click();
  await a.pagina.locator("#territorios-status", { hasText:"já segura 1" }).waitFor();
  await cartao.getByLabel("Quem fica com o lugar").selectOption(amigo);
  await tomar.click();
  await a.pagina.locator("#territorios-ataques", { hasText:"Nenhum ataque para decidir." }).waitFor();
  assert.deepEqual([await fama(ninja), await fama(amigo)], [antes[0] + 10, antes[1]]);
  assert.equal((await estado())[VALE.id].fichaId, amigo);
  await a.fechar();
});
