// Pintura nítida do mapa mundi: só baixa o que está na tela, no computador e no celular.
import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import { criarConta, encerrar, janela, limpar } from "./base.mjs";

let pagina, j, baixados = [];
const PRINTS = process.env.PRINTS;
const foto = nome => PRINTS && pagina.screenshot({ path:`${PRINTS}/${nome}.png` });
before(async () => {
  await limpar(); await criarConta("viajante"); j = await janela("viajante"); pagina = j.pagina;
  pagina.on("response", r => { if (r.url().includes("assets/mapa-mundi/") || r.url().includes("ninja-world-map")) baixados.push([r.url().split("/").at(-1), r.status()]); });
});
after(encerrar);
async function abrir(width, height) {
  baixados = [];
  await pagina.setViewportSize({ width, height }); await j.abrir("mapa.html");
  await pagina.locator(".map-clan-pin").first().waitFor({ state:"attached" }); await pagina.waitForTimeout(1200);
}
const estado = () => pagina.evaluate(() => {
  const v = document.getElementById("map-viewport").getBoundingClientRect(), imgs = [...document.querySelectorAll("#map-nitido img")];
  const r = imgs.map(i => i.getBoundingClientRect()), pontos = [];
  for (const fx of [.02, .5, .98]) for (const fy of [.02, .5, .98]) pontos.push([v.left + v.width * fx, v.top + v.height * fy]);
  return { total:imgs.length, niveis:[...new Set(imgs.map(i => i.src.split("/").at(-1)[0]))], prontos:imgs.every(i => i.complete && i.naturalWidth && i.classList.contains("pronto")),
    cobre:pontos.every(([x, y]) => r.some(b => x >= b.left && x <= b.right && y >= b.top && y <= b.bottom)) };
});

for (const [nome, w, h] of [["pc", 1366, 768], ["celular", 390, 844]]) test(`${nome}: de perto usa o nível mais nítido e cobre a tela; de longe não baixa pedaços`, async () => {
  await abrir(w, h);
  assert.ok(!baixados.some(([n]) => n.startsWith("ninja-world-map")), "a pintura antiga (3 MB) não é mais baixada");
  let botao = 0; while (botao++ < 25 && await pagina.locator("#zoom-label").textContent() !== "320%") await pagina.evaluate(() => document.getElementById("zoom-in").click());
  await pagina.waitForTimeout(1500);
  const perto = await estado(); await foto(`${nome}-perto`);
  assert.deepEqual(perto.niveis, ["4"]); assert.ok(perto.prontos && perto.cobre, JSON.stringify(perto)); assert.ok(perto.total <= 30, String(perto.total));
  await pagina.evaluate(() => { const v = document.getElementById("map-viewport"); v.scrollTo((v.scrollWidth - v.clientWidth) / 2, (v.scrollHeight - v.clientHeight) / 2); }); await pagina.waitForTimeout(1500);
  await foto(`${nome}-emenda`); // o meio do mapa é o encontro de quatro pedaços
  await pagina.evaluate(() => document.getElementById("map-viewport").scrollBy(-1500, 900)); await pagina.waitForTimeout(1500);
  const outro = await estado(); assert.ok(outro.prontos && outro.cobre && outro.total <= 30, JSON.stringify(outro));
  await pagina.evaluate(() => document.getElementById("zoom-reset").click()); await pagina.waitForTimeout(1500);
  await foto(`${nome}-longe`);
  if (w * 1.5 <= 1700) assert.equal((await estado()).total, 0);
  assert.ok(baixados.every(([, s]) => s === 200 || s === 304), JSON.stringify(baixados.filter(([, s]) => s !== 200)));
});

test("a foto do mapa sai com a pintura nítida", async () => {
  await abrir(1366, 768);
  const [arquivo] = await Promise.all([pagina.waitForEvent("download"), pagina.click("#export-world-map")]);
  await arquivo.saveAs(`${PRINTS || "/tmp"}/foto-do-mapa.png`);
  assert.equal(new Set(baixados.map(([n]) => n).filter(n => n.startsWith("2-"))).size, 24);
});
