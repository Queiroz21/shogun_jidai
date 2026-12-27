// Rotas longas: bento por km, encontros marcados no caminho e a lista para a ADM.
import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import { ate, criarConta, encerrar, gravar, janela, limpar, listar } from "./base.mjs";
import { bentosNeeded, bentoWaiver, pickBentos } from "../../mapa-provisoes.js";

const PRINTS = process.env.PRINTS; // pasta para guardar as imagens, se quiser
let ana, J, A;
const D = quantidade => ({ ranking:"D", quantidade }), C = { ranking:"C" };
const ZIGUEZAGUE = [[22, 38], [42, 38], [22, 40], [42, 40], [37, 40]];

before(async () => {
  await limpar();
  ana = await criarConta("ana", { origem:{ tipo:"cla", area:"floresta-do-fogo" } });
  await criarConta("chefe", { admin:true });
  [J, A] = await Promise.all(["ana", "chefe"].map(janela));
});
after(encerrar);

async function tracar(p, pontos, campos = {}) {
  await p.goto(p.url().replace(/[^/]*$/, "mapa.html"));
  await p.locator(".map-clan-pin").first().waitFor({ state:"attached" });
  await p.waitForTimeout(1200);
  await p.click("#zoom-reset");
  await p.waitForTimeout(500);
  await p.click("#open-route");
  await p.fill("#route-name", "Rota de teste");
  await p.selectOption("#route-type", "trail");
  for (const [campo, valor] of Object.entries(campos)) await p.selectOption(campo, valor);
  await p.click("#route-form [type=submit]");
  for (const [x, y] of pontos) {
    // Clique direto no fundo do mapa: um ícone por perto puxaria o ponto para o lugar dele.
    await p.evaluate(([px, py]) => {
      const stage = document.getElementById("map-stage"), r = stage.getBoundingClientRect();
      stage.dispatchEvent(new MouseEvent("click", { bubbles:true, clientX:r.left + r.width * px / 100, clientY:r.top + r.height * py / 100 }));
    }, [x, y]);
  }
  await p.locator(".route-bento-need").first().waitFor();
}
const aviso = p => p.textContent("#route-help");

test("a conta dos bentos", () => {
  assert.deepEqual([150, 1000, 1001, 3900].map(km => bentosNeeded("D", km)), [1, 1, 2, 4]);
  assert.equal(pickBentos([D(3)], 3900).length, 0, "3 bentos D não cobrem 3.900 km");
  assert.equal(pickBentos([D(4)], 3900).length, 4);
  assert.deepEqual(pickBentos([D(1), C], 1400), [C], "o bento maior dispensa o menor");
  const casa = { mission:"caca", rank:"E", wholeDay:false, staysInHomeArea:true };
  assert.equal(bentoWaiver({ ...casa, distance:500 }), true);
  assert.equal(bentoWaiver({ ...casa, distance:501 }), false);
});

test("zigue-zague de 3.900 km pede 4 bentos D e salva com 4 encontros", async () => {
  const p = J.pagina;
  for (let i = 0; i < 3; i++) await gravar(`player_inventory/${ana}/items/${String(i).repeat(20)}`, { nome:"Bento de Trilha", type:"Bento", ranking:"D", quantidade:1 });
  await tracar(p, ZIGUEZAGUE);
  await ate(async () => /4 encontros garantidos/.test(await aviso(p)), "previsão de encontros");
  assert.match(await aviso(p), /4× Bento D/);
  if (PRINTS) await p.screenshot({ path:`${PRINTS}/aviso.png` });
  await p.click("#finish-route");
  await p.locator("#bento-dialog[open]").waitFor();
  assert.match(await p.textContent("#bento-status"), /não cobrem/);
  assert.equal((await listar("map_routes")).length, 0);
  await p.click("#close-bento");
  await gravar(`player_inventory/${ana}/items/${"4".repeat(20)}`, { nome:"Bento de Trilha", type:"Bento", ranking:"D", quantidade:1 });
  await p.click("#finish-route");
  const [rota] = await ate(async () => { const r = await listar("map_routes"); return r.length && r; }, "rota salva");
  assert.equal(rota.bentoQuantidade, 4);
  assert.equal(new Set(rota.bentoItens).size, 4);
  assert.equal(rota.bentoNome, "4× Bento de Trilha");
  await ate(async () => await p.locator(".route-encounter").count() === 4, "4 vilões no mapa");
  const lista = () => p.locator(".route-encounters li").allTextContents();
  const antes = await lista();
  assert.equal(antes.length, 4);
  assert.match(antes[3], /rank [BA]/);
  if (PRINTS) {
    for (let i = 0; i < 3; i++) { await p.click("#zoom-in"); await p.waitForTimeout(300); }
    await p.evaluate(() => { const v = document.getElementById("map-viewport"), s = document.getElementById("map-stage"); v.scrollLeft = s.offsetWidth * .32 - v.clientWidth / 2; v.scrollTop = s.offsetHeight * .39 - v.clientHeight / 2; });
    await p.waitForTimeout(400);
    await p.locator("#map-viewport").screenshot({ path:`${PRINTS}/viloes.png` });
    await p.locator(".route-encounters").first().screenshot({ path:`${PRINTS}/lista.png` }).catch(() => {});
  }
  await p.reload();
  await p.locator(".map-clan-pin").first().waitFor({ state:"attached" });
  await p.locator('[data-route-scope="mine"]').evaluate(botao => botao.click());
  await ate(async () => (await lista()).length === 4, "encontros depois de recarregar");
  assert.deepEqual(await lista(), antes, "o sorteio não muda");

  // A ADM vê os mesmos encontros ao lado da cena.
  await gravar("xp_requests/cena", { requesterId:ana, requesterFichaId:ana, requesterNick:"ana", sceneUrl:"https://www.facebook.com/x", summary:"Viagem longa", status:"pending",
    routeIds:[rota.id], participants:[{ id:ana, nick:"ana", status:"pending" }], createdAt:new Date() });
  await gravar(`map_routes/${rota.id}`, { ...rota, sceneId:"cena", sceneUrl:"https://www.facebook.com/x" });
  await A.abrir("admin.html");
  await A.pagina.locator("[data-xp-request]").first().waitFor({ state:"attached" });
  await ate(async () => { await A.pagina.locator('[data-tab="xp-requests"]').click(); return A.pagina.locator("#xp-requests-list").isVisible(); }, "aba Solicitações XP");
  assert.match(await A.pagina.textContent("[data-xp-request]"), /Usa 4× Bento de Trilha/);
  await A.pagina.locator("[data-rota-cena] summary").first().click();
  await A.pagina.locator(".rota-encontros").waitFor();
  assert.deepEqual(await A.pagina.locator(".rota-encontros li").allTextContents(), antes);
  if (PRINTS) await A.pagina.locator(".rota-cena").first().screenshot({ path:`${PRINTS}/adm.png` });
});

test("rota antiga, sem o dia do sorteio, continua sem encontros", async () => {
  await gravar("map_routes/antiga", { name:"Antiga", type:"trail", createdBy:ana, routeFichaId:ana, travelers:[ana], scenePending:true, sceneApproved:false, distanceKm:3900,
    start:{ x:22, y:38 }, end:{ x:37, y:40 }, points:ZIGUEZAGUE.map(([x, y]) => ({ x, y })) });
  await J.abrir("mapa.html");
  await J.pagina.locator('[data-route-scope="mine"]').evaluate(botao => botao.click());
  await ate(async () => await J.pagina.locator(".route-card").count() === 2, "duas rotas na lista");
  await ate(async () => await J.pagina.locator(".route-encounter").count() === 4, "só a rota nova tem vilões");
});

test("caçada perto de casa: dispensa até 500 km e exige bento acima disso", async () => {
  const p = J.pagina, caca = { "#route-mission":"caca", "#route-rank":"E", "#route-duration":"short" };
  await tracar(p, [[30, 40], [36, 40]], caca);
  assert.match(await aviso(p), /Bento dispensado[\s\S]*25% de chance/);
  await tracar(p, [[25, 40], [36, 40]], caca);
  assert.match(await aviso(p), /Bento D[\s\S]*1 encontro garantido/);
});

test("a rota comercial desenhada pela ADM não tem encontros", async () => {
  await tracar(A.pagina, ZIGUEZAGUE, { "#route-type":"commercial" });
  assert.doesNotMatch(await aviso(A.pagina), /encontro/);
});

test("a wiki mostra os limites e os encontros", async () => {
  await J.abrir("oficios.html#bentos");
  await J.pagina.getByText("Quantos bentos levar").waitFor();
  assert.match(await J.pagina.textContent("body"), /2\.500 km[\s\S]*Encontros na estrada/);
});
