// Nome de tudo que aparece nos mapas locais: vilas, lotes, territórios, bairros, paradas e ruínas, no computador e no celular.
import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { CLAS, clanVillage } from "../../mapa-clas.js";
import { generateLotMap, ZONES } from "../../mapa-tiles.js";
import { ate, criarConta, encerrar, gravar, janela, limpar } from "./base.mjs";

const json = arquivo => JSON.parse(fs.readFileSync(new URL(`../../${arquivo}`, import.meta.url)));
const manifest = json("assets/map-tiles/manifest.json"), pontos = json("data/zonas-mundo.json").clas_pontos, territorios = json("data/territorios.json");
const clas = pontos.filter(ponto => CLAS[ponto.cla] && ponto.categoria !== "errante");
const slug = nome => nome.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
const sizes = { t:manifest.buildings };
for (const m of fs.readFileSync(new URL("../../mapa.js", import.meta.url), "utf8").matchAll(/\{ id:"([a-z0-9-]+)", nome:"[^"]+", fase:\d, w:(\d+), h:(\d+)/g)) sizes[m[1]] = { cols:Math.ceil(m[2] / 34), rows:Math.ceil(m[3] / 34) };
const foto = (j, nome) => process.env.FOTOS ? j.pagina.screenshot({ path:`${process.env.FOTOS}/${nome}.png` }) : null;
const lote = (id, dx, dy, zone) => ({ locationId:id, dx, dy, ...generateLotMap({ id, x:50, y:50 }, manifest, { dx, dy, zone }), pathRow:zone.pathRow, pieces:[{ x:3, y:3, type:"path-1-0" }, { x:4, y:3, type:"t:barril" }, { x:10, y:10, type:"v:academia-ninja" }], mine:null });
let adm;

before(async () => {
  await limpar();
  adm = await criarConta("chefe", { admin:true });
  const vila = { type:"vila", scale:"reino", scaleLocked:true, color:"azul", visible:true, creatorId:adm, creatorNick:"chefe", description:"Vila de teste." };
  await Promise.all(clas.flatMap(ponto => {
    const id = `cla-${slug(ponto.cla)}`;
    return [gravar(`map_locations/${id}`, { ...vila, scale:"povoado", name:`Povoado ${ponto.nome_local}`, x:ponto.x, y:ponto.y, cla:ponto.cla, area:ponto.area, categoria:ponto.categoria }),
      gravar(`map_region_designs/${id}`, { locationId:id, ownerId:adm, pieces:clanVillage(ponto, sizes).pieces })];
  }));
  const errante = pontos.find(ponto => ponto.cla === "Uzumaki") || { x:62, y:53, area:"savana-dos-sem-cla" };
  await gravar("map_locations/ruina", { ...vila, type:"ruinas", name:"Ruína de teste", x:errante.x, y:errante.y, area:"savana-dos-sem-cla", ruinaDoCla:"Uzumaki" });
  await gravar("map_locations/vila", { ...vila, name:"Vila dos Lotes", x:50, y:50 });
  await gravar("map_place_labels/vila", { locationId:"vila", ownerId:adm, labels:[{ x:0, y:0, w:20, h:20, name:"Bairro do norte" }], shareClan:false, sharedWith:[], sharedNicks:[] });
  for (const [indice, zone] of ZONES.entries()) await gravar(`map_village_lots/vila_${indice + 1}_0`, lote("vila", indice + 1, 0, zone));
});
after(encerrar);

// Passa o mouse nos 2.500 quadrados do mapa aberto e junta os nomes; quadrado sem nome volta em "vazios".
const passarOMouse = j => j.pagina.evaluate(() => {
  const nomes = {}, vazios = [], dica = document.getElementById("region-label-tip"), linha = document.getElementById("region-tile-info");
  for (const quadrado of document.querySelectorAll("#region-grid .region-tile")) {
    quadrado.dispatchEvent(new PointerEvent("pointermove", { bubbles:true, pointerType:"mouse" }));
    const nome = dica.hidden ? "" : dica.dataset.name;
    if (!nome || !linha.querySelector("strong")) vazios.push(`${quadrado.dataset.x},${quadrado.dataset.y}`);
    nomes[nome] = (nomes[nome] || 0) + 1;
  }
  return { nomes, vazios };
});
const aberto = async (j, titulo) => {
  await j.pagina.locator("#region-dialog[open] #region-title", { hasText:titulo }).waitFor();
  await j.pagina.locator("#region-grid canvas.region-base").waitFor({ state:"attached" });
};
const todos = {};
async function conferir(j, onde) {
  const { nomes, vazios } = await passarOMouse(j);
  assert.deepEqual(vazios, [], `${onde}: quadrados sem nome`);
  for (const nome of Object.keys(nomes)) {
    assert.doesNotMatch(nome, /undefined|null|\b(peça|[a-z]+-\d)/, `${onde}: nome estranho "${nome}"`);
    (todos[nome] ||= new Set()).add(onde);
  }
}
const fechar = j => j.pagina.evaluate(() => document.querySelectorAll("dialog[open]").forEach(item => item.close()));

test("todas as vilas, bairros, paradas e a ruína têm nome em cada quadrado", { timeout:400000 }, async () => {
  const vistos = [], abas = await Promise.all([0, 1, 2].map(() => janela("chefe")));
  await Promise.all(abas.map(async (j, vez) => {
    await j.abrir("mapa.html");
    await j.pagina.locator('.map-marker[data-id="vila"]').waitFor({ state:"attached" });
    await j.pagina.locator("[data-clan]").first().waitFor({ state:"attached" });
    // Vila de clã abre pelo pino do clã; os outros lugares, pelo marcador deles.
    const alvos = await j.pagina.evaluate(() => [...new Set([...document.querySelectorAll(".map-marker[data-id]:not([data-territory])")].map(item => `.map-marker[data-id="${item.dataset.id}"]`)),
      ...[...document.querySelectorAll("[data-clan]")].map(item => `[data-clan="${item.dataset.clan}"]`)]);
    for (const alvo of alvos.filter((_, indice) => indice % 3 === vez)) {
      await j.pagina.locator(alvo).first().evaluate(item => item.click());
      const abriu = await j.pagina.locator("#region-dialog[open]").waitFor({ timeout:4000 }).then(() => true, () => false);
      if (abriu) { const titulo = await j.pagina.locator("#region-title").textContent(); await conferir(j, titulo); vistos.push(titulo); }
      await fechar(j);
    }
    await j.fechar();
  }));
  for (const ponto of clas) assert.ok(vistos.includes(`Povoado ${ponto.nome_local}`), `vila de ${ponto.cla} conferida`);
  for (const nome of ["Vila dos Lotes", "Ruína de teste"]) assert.ok(vistos.includes(nome), nome);
  for (const nome of ["Residência do Líder", "Paliçada (troncos)", "Portão", "Torre de vigia"]) assert.ok(todos[nome], `${nome} aparece nas vilas de clã`);
  if (process.env.FOTOS) console.log(`${JSON.stringify(Object.keys(todos))} ${vistos.length} lugares conferidos`);
});

test("lotes expandidos das 10 paisagens, com a legenda do dono junto do objeto", { timeout:200000 }, async () => {
  const j = await janela("chefe");
  await j.abrir("mapa.html");
  await j.pagina.locator('.map-marker[data-id="vila"]').evaluate(item => item.click());
  await aberto(j, "Vila dos Lotes");
  await conferir(j, "vila");
  assert.ok(Object.keys(todos).some(nome => /^Bairro do norte · \S/.test(nome)), "diz o lugar e o objeto");
  for (let indice = 1; indice <= ZONES.length; indice++) {
    await j.pagina.locator(`#village-lots [data-lot="${indice},0"]`).first().evaluate(item => item.click());
    await j.pagina.waitForFunction(alvo => document.querySelector(`#village-lots [data-lot="${alvo},0"].current`) && document.querySelector("canvas.region-base"), indice);
    await j.pagina.waitForTimeout(300);
    await conferir(j, `lote de ${ZONES[indice - 1].id}`);
    assert.ok(todos["Academia Ninja"] && todos["Barril"] && todos["Estrada de pedra"]);
  }
  await j.fechar();
});

test("os 18 territórios têm nome em cada quadrado, e no celular o toque mostra", { timeout:300000 }, async () => {
  const j = await janela("chefe");
  await j.abrir("mapa.html");
  const entrar = async lugar => {
    const marca = j.pagina.locator(`.map-marker[data-territory][data-id="${lugar.id}"]`);
    await marca.waitFor({ state:"attached" });
    await marca.dispatchEvent("click");
    await j.pagina.locator("#territory-dialog[open]").getByRole("button", { name:/Ver por dentro/ }).click();
    await aberto(j, lugar.nome);
    await j.pagina.locator("canvas.region-collect-layer").waitFor({ state:"attached" });
  };
  for (const lugar of territorios) { await entrar(lugar); await conferir(j, lugar.id); await fechar(j); }
  assert.ok(Object.keys(todos).some(nome => nome.includes("Bandido")), "os guardas têm nome");
  await entrar(territorios.find(lugar => lugar.nome === "Ancoradouro das Velas Rubras") || territorios[0]);
  const apontar = async (nome, arquivo, acao) => {
    const alvo = await j.pagina.evaluate(procurado => {
      const dica = document.getElementById("region-label-tip"), visao = document.getElementById("region-viewport").getBoundingClientRect();
      for (const item of document.querySelectorAll("#region-grid .region-tile")) {
        const r = item.getBoundingClientRect();
        if (r.left < visao.left + 8 || r.right > visao.right - 8 || r.top < visao.top + 8 || r.bottom > visao.bottom - 8) continue;
        item.dispatchEvent(new PointerEvent("pointermove", { bubbles:true, pointerType:"mouse" }));
        if (!dica.hidden && dica.dataset.name.includes(procurado)) return { x:r.x + r.width / 2, y:r.y + r.height / 2 };
      }
      return null;
    }, nome);
    if (!alvo) return false;
    await j.pagina.mouse.move(5, 5);
    await acao(alvo);
    await ate(() => j.pagina.locator("#region-label-tip").evaluate((item, procurado) => !item.hidden && item.dataset.name.includes(procurado), nome), `dica de ${nome}`);
    assert.match(await j.pagina.locator("#region-tile-info").textContent(), new RegExp(nome));
    await foto(j, arquivo);
    return true;
  };
  const passar = alvo => j.pagina.mouse.move(alvo.x, alvo.y), clicar = alvo => j.pagina.mouse.click(alvo.x, alvo.y);
  await j.pagina.evaluate(() => { const v = document.getElementById("region-viewport"); v.scrollLeft = (v.scrollWidth - v.clientWidth) / 2; v.scrollTop = (v.scrollHeight - v.clientHeight) / 2; });
  assert.ok(await apontar("Armazém", "leg-1-armazem", passar));
  for (const [nome, arquivo] of [["Arbusto", "leg-2-arbusto"], ["Bandido", "leg-3-guarda"], ["Muro", "leg-4-muro"], ["Areia", "leg-5-chao"]]) await apontar(nome, arquivo, passar);
  await j.pagina.setViewportSize({ width:390, height:780 });
  await j.pagina.waitForTimeout(400);
  assert.ok(await apontar("Armazém", "leg-6-celular", clicar) || await apontar("Arbusto", "leg-6-celular", clicar) || await apontar("Flores", "leg-6-celular", clicar));
  if (process.env.FOTOS) fs.writeFileSync(`${process.env.FOTOS}/nomes.json`, JSON.stringify(Object.fromEntries(Object.entries(todos).map(([nome, onde]) => [nome, onde.size])), null, 1));
  await j.fechar();
});
