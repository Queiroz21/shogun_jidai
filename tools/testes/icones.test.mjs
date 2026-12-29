// Ícones do mapa mundi: cada local com o desenho certo, solto no mapa, no computador e no celular.
import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { iconeDoLocal } from "../../mapa-icones.js";
import { criarConta, encerrar, gravar, janela, limpar } from "./base.mjs";

const PASTA = new URL("../../assets/map-icons/locais/", import.meta.url);
const LOCAIS = [["ponto", "Encontro Destinado", 53.95, 26.22, "encontro"], ["evento", "Acampamento de Caca", 49.34, 62.31, "acampamento"], ["territorio", "Fazenda Haward", 53.75, 61.94, "fazenda-1"],
  ["ponto", "Entreposto Comercial", 50.38, 61.39, "entreposto"], ["ponto", "Região de Coleta de Ervas Medicinais da Floresta do Fogo", 27, 46.99, "ervas"], ["fogueira", "Cena com os guri", 63.25, 30.86, "fogueira"],
  ["ponto", "Fazenda Casalberto", 54.82, 64.46, "fazenda-2"], ["ponto", "Fazenda Hernandes", 53.63, 60.84, "fazenda-3"], ["fogueira", "Encontro Aburame x Inuzuka", 47, 70.44, "fogueira"],
  ["ponto", "Região de Coleta de Vegetais na Floresta do Fogo", 22.69, 45.48, "horta"], ["ponto", "Região de encontro com os Mercadores Idosos", 33.96, 59.98, "mercadores"],
  ["ponto", "Pedra do Vento", 80, 50, "ponto"], ["evento", "Festival", 82, 55, "evento"], ["dojo", "Dojo do Norte", 60, 20, "dojo"]];
const RUINAS = [["Hattori", 47.48, 15.91], ["Hoshi", 19, 57.85], ["Juugo", 33.28, 56.5], ["Kaguya", 59.65, 63.31], ["Morino", 43.14, 29.8], ["Shimura", 42.25, 34], ["Uzumaki", 64.82, 57.31]];
const foto = (j, nome) => process.env.FOTOS ? j.pagina.screenshot({ path:`${process.env.FOTOS}/${nome}.png` }) : null;

before(async () => {
  await limpar();
  await criarConta("chefia", { admin:true });
  await criarConta("ryuga");
  for (const [i, [type, name, x, y]] of LOCAIS.entries()) await gravar(`map_locations/local${i}`, { type, name, x, y, description:"", creatorId:"x", creatorNick:"Teste" });
  for (const [cla, x, y] of RUINAS) await gravar(`map_secret_locations/ruina-${cla.toLowerCase()}`, { name:`Ruínas: ${cla}`, description:"", type:"adm", placeType:"vila", ruinaDoCla:cla, area:"refugio-do-degelo", x, y, visible:false });
  await gravar("map_secret_locations/covil", { name:"Toca", description:"", type:"adm", placeType:"covil", x:70, y:40, visible:false });
});
after(encerrar);

test("todo nome de ícone tem arquivo", () => {
  const padroes = new Set(JSON.parse(fs.readFileSync(new URL("../../data/territorios.json", import.meta.url))).map(lugar => lugar.padrao));
  const nomes = [...LOCAIS.map(([tipo, name]) => iconeDoLocal(tipo, { name })), ...[...padroes].map(padrao => iconeDoLocal("bandidos", { territorio:{ padrao } })), ...RUINAS.map(([ruinaDoCla]) => iconeDoLocal("vila", { ruinaDoCla })),
    ...["dojo", "covil", "esconderijo", "ruinas", "santuario", "adm", "bijuu", "bandidos", "tipo-que-nao-existe"].map(tipo => iconeDoLocal(tipo))];
  assert.deepEqual(nomes.filter(nome => !fs.existsSync(new URL(`${nome}.png`, PASTA))), []);
  assert.equal(new Set([...padroes].map(padrao => iconeDoLocal("bandidos", { territorio:{ padrao } }))).size, padroes.size);
});

test("o mapa mostra o desenho de cada local, sem moldura", async () => {
  const j = await janela("chefia");
  await j.abrir("mapa.html");
  await j.pagina.locator('.map-marker[data-id="secret-ruina-kaguya"]').waitFor({ state:"attached" });
  const vistos = await j.pagina.locator(".map-marker").evaluateAll(marcas => Object.fromEntries(marcas.map(m => [m.dataset.id, m.querySelector("img")?.getAttribute("src").match(/([^/]+)\.png/)[1]])));
  LOCAIS.forEach(([, nome, , , icone], i) => assert.equal(vistos[`local${i}`], icone, nome));
  RUINAS.forEach(([cla]) => assert.equal(vistos[`secret-ruina-${cla.toLowerCase()}`], `ruina-${cla.toLowerCase()}`));
  assert.equal(vistos["secret-covil"], "covil");
  await j.pagina.waitForFunction(() => [...document.querySelectorAll(".map-marker img")].every(img => img.complete));
  assert.deepEqual(await j.pagina.locator(".map-marker img").evaluateAll(imgs => imgs.filter(img => !img.naturalWidth).map(img => img.src)), []);
  const icone = j.pagina.locator('.map-marker[data-id="local2"] .map-location-icon');
  assert.deepEqual(await icone.evaluate(el => [getComputedStyle(el).backgroundColor, getComputedStyle(el).boxShadow, getComputedStyle(el, "::after").display]), ["rgba(0, 0, 0, 0)", "none", "none"]);
  await j.pagina.locator('.map-marker[data-id="local2"]').scrollIntoViewIfNeeded();
  await foto(j, "computador");
  await j.pagina.setViewportSize({ width:390, height:800 });
  await j.pagina.locator('.map-marker[data-id="local2"]').scrollIntoViewIfNeeded();
  await foto(j, "celular");
  await j.fechar();
});

test("jogador comum não vê as ruínas secretas", async () => {
  const j = await janela("ryuga");
  await j.abrir("mapa.html");
  await j.pagina.locator('.map-marker[data-id="local2"]').waitFor({ state:"attached" });
  assert.equal(await j.pagina.locator('.map-marker[data-id^="secret-"]').count(), 0);
  await j.fechar();
});
