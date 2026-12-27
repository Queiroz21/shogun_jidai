// Clãs errantes: sem líder nem base, conselheiros nos assentamentos, e a casa perdida que volta como ruína.
import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { CLAS, clanRuins, clanVillage } from "../../mapa-clas.js";
import { criarConta, encerrar, gravar, janela, ler, limpar, listar } from "./base.mjs";

const json = nome => JSON.parse(fs.readFileSync(new URL(`../../data/${nome}`, import.meta.url)));
const zonas = json("zonas-mundo.json");
const foto = (j, nome) => process.env.FOTOS ? j.pagina.screenshot({ path:`${process.env.FOTOS}/${nome}.png` }) : null;
// O mapa local inteiro, sem a moldura da janela.
const fotoDoMapa = async (j, nome) => { if (process.env.FOTOS) fs.writeFileSync(`${process.env.FOTOS}/${nome}.png`,
  Buffer.from((await j.pagina.evaluate(() => document.querySelector("canvas.region-base").toDataURL())).split(",")[1], "base64")); };
let guardia;
before(async () => {
  await limpar();
  await criarConta("chefe", { admin:true });
  guardia = await criarConta("sayuri", { origem:{ tipo:"errante", area:"savana-dos-sem-cla" } });
  await criarConta("uchiha", { cla:"Uchiha" });
  await gravar("map_locations/cla-uzumaki", { type:"vila", cla:"Uzumaki", name:"Redemoinho Rubro", scale:"povoado", scaleLocked:true, x:62.1, y:53.7, area:"savana-dos-sem-cla", categoria:"errante", creatorId:"x", creatorNick:"Administração" });
  await gravar("map_secret_locations/ruina", { type:"adm", placeType:"vila", name:"Ruínas do Redemoinho Rubro", description:"Muros em espiral quebrados.", ruinaDoCla:"Uzumaki", area:"savana-dos-sem-cla", x:60, y:52, visible:false, createdBy:"x" });
});
after(encerrar);

test("dados: nenhum clã errante tem ponto no mapa, todos têm conselheiro e nenhuma posição vaza", () => {
  assert.equal(zonas.clas_pontos.filter(clan => clan.categoria === "errante").length, 0);
  assert.equal(zonas.clas_pontos.filter(clan => !clan.bloqueado).length, 31);
  assert.equal(zonas.clas_errantes.length, 8);
  const refugios = json("assentamentos-errantes.json").map(item => item.area);
  for (const clan of zonas.clas_errantes) {
    assert.ok(refugios.includes(clan.area), clan.cla);
    assert.ok(!("x" in clan) && !("y" in clan), clan.cla);
    if (!clan.bloqueado) assert.ok(clan.conselheiro.nome, clan.cla);
  }
});

test("ruína: cada limpeza tira destroços e só usa peças que existem", () => {
  const sizes = { t:JSON.parse(fs.readFileSync(new URL("../../assets/map-tiles/manifest.json", import.meta.url))).buildings };
  for (const m of fs.readFileSync(new URL("../../mapa.js", import.meta.url), "utf8").matchAll(/\{ id:"([a-z0-9-]+)", nome:"[^"]+", fase:\d, w:(\d+), h:(\d+)/g)) sizes[m[1]] = { cols:Math.ceil(m[2] / 34), rows:Math.ceil(m[3] / 34) };
  const { pos } = JSON.parse(fs.readFileSync(new URL("../../assets/map-tiles/manifest.json", import.meta.url)));
  for (const { cla, area, bloqueado } of zonas.clas_errantes) {
    if (bloqueado) continue;
    assert.ok(CLAS[cla], cla);
    const total = [0, 1, 2, 3].map(etapa => {
      const ruina = clanRuins({ cla, area, categoria:"errante" }, sizes, etapa);
      assert.equal(ruina.buildings.length + ruina.pieces.length, 0);
      for (const nome of Object.values(ruina.objects)) assert.ok(nome in pos, `${cla}: ${nome}`);
      return Object.keys(ruina.objects).length;
    });
    assert.ok(total[0] > total[1] && total[1] > total[2] && total[2] > total[3], `${cla}: ${total}`);
    assert.equal(clanVillage({ cla, area, categoria:"errante" }, sizes).pieces.length, 4);
  }
});

test("wiki do clã: conselheiro e casa perdida no lugar de base e líder", async () => {
  const j = await janela();
  await j.abrir("clas.html#uzumaki");
  const vive = await j.pagina.locator("#uzumaki .clan-base").innerText();
  assert.match(vive, /não tem líder nem base/);
  assert.match(vive, /Vila da Poeira/);
  assert.match(vive, /Conselheiro \(NPC\): Uzumaki Akane/);
  assert.match(vive, /Casa perdida: Redemoinho Rubro/);
  assert.doesNotMatch(vive, /Líder \(NPC\)|Povoado/);
  await foto(j, "errantes-1-cla");
  await j.pagina.click("#uzumaki .clan-base a[href^='#perguntas/']");
  await j.pagina.getByText("São três cenas de limpeza").first().waitFor();
  await foto(j, "errantes-2-pergunta");
  await j.abrir("historia.html#casas-perdidas");
  await j.pagina.getByText("Hoje ninguém sabe dizer onde ficam as ruínas.").waitFor();
  await j.abrir("historia.html#base-errante-vila-da-poeira");
  await j.pagina.getByText("Uzumaki Akane").waitFor();
  await foto(j, "errantes-3-poeira");
  await j.fechar();
});

test("mapa: a base antiga some e os conselheiros aparecem no assentamento", async () => {
  const j = await janela("sayuri");
  await j.abrir("mapa.html");
  const poeira = j.pagina.locator('.map-marker[data-id="base-errante-vila-da-poeira"]');
  await poeira.waitFor({ state:"attached" });
  assert.equal(await j.pagina.locator('.map-marker[data-id="cla-uzumaki"]').count(), 0);
  assert.equal(await j.pagina.locator('.map-clan-pin[title*="Redemoinho"]').count(), 0);
  await poeira.evaluate(item => item.click());
  await j.pagina.locator("#region-members", { hasText:"Uzumaki Akane" }).waitFor({ state:"attached" });
  assert.match(await j.pagina.locator("#region-members").textContent(), /Kaguya Hakuren/);
  assert.match(await j.pagina.locator("#region-territory").textContent(), /Sem líder/);
  await foto(j, "errantes-4-assentamento");
  await j.fechar();
});

test("ruína: ADM revela, registra as três limpezas e só um ninja do clã vira guardião", async () => {
  const j = await janela("chefe");
  await j.abrir("mapa.html");
  await j.pagina.locator('[data-publish-secret="ruina"]').evaluate(botao => botao.click(), undefined, { timeout:15000 });
  let ruina;
  for (let n = 0; n < 100 && !ruina; n++) { ruina = (await listar("map_locations")).find(item => item.ruinaDoCla); await new Promise(r => setTimeout(r, 100)); }
  assert.equal(ruina.limpeza, 0);
  const marcador = j.pagina.locator(`.map-marker[data-id="${ruina.id}"]`);
  await marcador.waitFor({ state:"attached" });
  await marcador.evaluate(item => item.click());
  for (const [n, parte] of ["a entrada", "as casas"].entries()) {
    await j.pagina.locator("#ruin-clean", { hasText:parte }).waitFor({ state:"attached" });
    await j.pagina.waitForTimeout(500);
    await foto(j, `errantes-5-limpeza-${n}`);
    await fotoDoMapa(j, `errantes-ruina-${n}`);
    await j.pagina.locator("#ruin-clean").evaluate(botao => botao.click());
  }
  await j.pagina.locator("#ruin-guardian").waitFor({ state:"attached" });
  await foto(j, "errantes-5-limpeza-2");
  const registrar = async nick => j.pagina.evaluate(valor => { document.getElementById("ruin-guardian").value = valor; document.getElementById("ruin-clean").click(); }, nick);
  await registrar("uchiha");
  await j.pagina.locator("#ruin-status", { hasText:"não é do clã Uzumaki" }).waitFor({ state:"attached" });
  await registrar("sayuri");
  await j.pagina.locator("#region-scale-label", { hasText:"Assentamento" }).waitFor({ state:"attached" });
  await j.pagina.waitForTimeout(500);
  await foto(j, "errantes-6-reaberto");
  await fotoDoMapa(j, "errantes-ruina-3");
  const pronta = await ler(`map_locations/${ruina.id}`);
  assert.deepEqual([pronta.name, pronta.limpeza, pronta.creatorId, pronta.creatorNick, pronta.scale], ["Redemoinho Rubro", 3, guardia, "sayuri", "assentamento"]);
  await j.fechar();
});
