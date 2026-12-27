// Clãs globais: escolher a região dá casa no bairro neutro dela, no mapa, na ficha e na Wiki.
import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { filiacaoDaFicha } from "../../perfil-ficha.js";
import { ate, criarConta, encerrar, gravar, janela, ler, limpar } from "./base.mjs";

const json = nome => JSON.parse(fs.readFileSync(new URL(`../../data/${nome}`, import.meta.url)));
const zonas = json("zonas-mundo.json"), bairros = json("bairros-globais.json");
const foto = (j, nome) => process.env.FOTOS ? j.pagina.screenshot({ path:`${process.env.FOTOS}/${nome}.png` }) : null;
let shiva;
before(async () => {
  await limpar();
  await gravar("clas/Haruno", { nome:"Haruno", regiao:"Globais", status:"Disponível" });
  shiva = await criarConta("shiva", { cla:"Haruno" });
  const { origem, ...semOrigem } = await ler(`fichas/${shiva}`);   // ainda não escolheu onde nasce
  await gravar(`fichas/${shiva}`, semOrigem);
  await criarConta("antigo", { cla:"Houki", origem:{ tipo:"cla", area:"ilha-das-cerejeiras" } });
  await criarConta("uchiha", { cla:"Uchiha", origem:{ tipo:"cla", area:"ilhas-rubras" } });
});
after(encerrar);

test("dados: um bairro em cada região de clã, dentro dela, com nome próprio", () => {
  const terras = zonas.areas.filter(area => !["errante", "mar"].includes(area.categoria));
  assert.deepEqual(bairros.map(item => item.area).sort(), terras.map(area => area.id).sort());
  assert.equal(new Set(bairros.map(item => item.name)).size, terras.length);
  const noAnel = (x, y, anel) => anel.reduce((dentro, [xi, yi], i) => { const [xj, yj] = anel.at(i - 1);
    return (yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi ? !dentro : dentro; }, false);
  for (const { x, y, area, name } of bairros) assert.equal(terras.find(item => item.id === area).poligonos.filter(anel => noAnel(x, y, anel)).length % 2, 1, name);
});

test("ficha: global mostra o bairro; clã com base e clã errante seguem como antes", () => {
  const lugar = (cla, tipo, area) => filiacaoDaFicha({ cla, origem:{ tipo, area } }, zonas, json("assentamentos-errantes.json"), bairros);
  assert.equal(lugar("Haruno", "cla", "ilha-das-cerejeiras"), "Bairro das Pétalas");
  assert.equal(lugar("Uchiha", "cla", "ilhas-rubras"), "Templo do Leque");
  assert.equal(lugar("Haruno", "errante", "savana-dos-sem-cla"), "Errante - Vila da Poeira");
});

test("ficha nova: a região já diz qual será a casa, e o mapa abre nela", async () => {
  const j = await janela("shiva");
  await j.abrir("mapa.html");
  await j.pagina.locator("#origem-area").waitFor();
  assert.match(await j.pagina.locator(".origem-caixa").textContent(), /bairro neutro para os clãs globais/);
  await j.pagina.selectOption("#origem-area", "ilha-das-cerejeiras");
  assert.match(await j.pagina.locator(".origem-caixa").textContent(), /Sua casa: Bairro das Pétalas/);
  await foto(j, "bairros-1-escolha");
  await j.pagina.locator(".origem-acoes button").click();
  await ate(async () => (await ler(`fichas/${shiva}`)).origem?.area === "ilha-das-cerejeiras", "origem gravada");
  await j.fechar();
});

test("quem já joga ganha a casa sozinho e vê os vizinhos globais", async () => {
  const j = await janela("antigo");
  await j.abrir("mapa.html");
  const casa = j.pagina.locator('.map-marker[data-id="base-global-ilha-das-cerejeiras"]');
  await casa.waitFor({ state:"attached" });
  await j.pagina.locator("#map-here", { hasText:"Seu bairro: Bairro das Pétalas" }).waitFor();
  assert.equal(await j.pagina.locator("#go-clan").textContent(), "Casa");
  await foto(j, "bairros-2-mapa");
  await casa.evaluate(item => item.click());
  await j.pagina.locator("#region-members", { hasText:"antigo · Houki" }).waitFor({ state:"attached" });
  assert.match(await j.pagina.locator("#region-members").textContent(), /shiva · Haruno/);
  assert.match(await j.pagina.locator("#region-territory").textContent(), /Lugar neutro/);
  await j.pagina.waitForTimeout(500);
  await foto(j, "bairros-3-dentro");
  if (process.env.FOTOS) fs.writeFileSync(`${process.env.FOTOS}/bairros-4-local.png`, Buffer.from((await j.pagina.evaluate(() => document.querySelector("canvas.region-base").toDataURL())).split(",")[1], "base64"));
  await j.fechar();
});

test("Wiki: clã global aponta para os bairros", async () => {
  const j = await janela();
  await j.abrir("clas.html#haruno");
  await j.pagina.locator("#haruno a", { hasText:"bairro neutro" }).click();
  await j.pagina.locator("#bairros-globais li", { hasText:"Bairro das Pétalas" }).waitFor();
  await foto(j, "bairros-5-wiki");
  await j.fechar();
});
