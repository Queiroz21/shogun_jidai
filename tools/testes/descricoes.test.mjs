// Ficha 360° da Wiki: o resumo que a planilha cortou em 300 letras aparece inteiro.
import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import { encerrar, gravar, janela, limpar } from "./base.mjs";

const CORTADA = "acervo-armadura-do-ataque-relampago", SEM_TEXTO = "acervo-abelha-perfurante";
const ficha360 = resumo => ({ rank:"D", revisar:false, identity:["Nome · x"], activation:["Chakra de conjuração · 10 CH", "Manutenção · 4 CH/turno"],
  combat:["Alcance registrado · Curto", `Resumo importado · ${resumo}`], resolution:["Defesa · x"], stages:[] });

before(async () => {
  await limpar();
  for (const [id, resumo] of [[CORTADA, "A Armadura do Ataque Relâmpago permite que seu usuário acumule chakra, co..."], [SEM_TEXTO, "Texto sem versão completa..."]]) {
    await gravar(`wiki_jutsu_ranks/${id}`, { rank:"D", historyId:"a".repeat(20) });
    await gravar(`wiki_jutsu_360/${id}`, ficha360(resumo));
    await gravar(`wiki_jutsu_peic/${id}`, { ...ficha360(resumo), version:"5", points:"8", notes:["P1 (2)"], importId:"JUTSU_1" });
  }
});
after(encerrar);

async function resumos(pagina, id) {
  await pagina.goto("about:blank");
  await pagina.goto(`http://localhost:5600/index.html#${id}`);
  await pagina.getByRole("heading", { name:"Ficha 360°" }).waitFor();
  return pagina.locator("li", { hasText:"Resumo importado" }).allTextContents();
}

test("a descrição cortada aparece inteira, e sem texto completo fica a do banco", async () => {
  const { pagina } = await janela();
  const [linha] = await resumos(pagina, CORTADA);
  assert.match(linha, /como correntes, shuriken.*Rock Lee\.$/);
  if (process.env.FOTO) await pagina.locator("li", { hasText:"Resumo importado" }).locator("xpath=../..").screenshot({ path:process.env.FOTO });
  assert.deepEqual(await resumos(pagina, SEM_TEXTO), ["Resumo importado · Texto sem versão completa..."]);
});
