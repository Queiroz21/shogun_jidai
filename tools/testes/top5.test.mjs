// Top 5 da ficha: o clã aparece com o nome "Clã X" e o sobrenome igual ao clã não se repete no nome.
import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import { criarConta, encerrar, ficha, gravar, janela, limpar } from "./base.mjs";

const RICOS = [["Gregor Aburame", "Aburame"], ["Hozuki Sayuri", "Hōzuki"], ["Renji Uchiha", "Inuzuka"], ["Aburame", "Aburame"], ["Isana Nishikiyama", "Sem Clã"]];
before(async () => {
  await limpar();
  await criarConta("morador");
  await Promise.all(RICOS.map(([nick, cla], i) => gravar(`fichas/rico${i}`, ficha(nick, { nick, cla, ryous:900000 - i * 1000 }))));
});
after(encerrar);

test("o Top 5 separa o nome do clã", async () => {
  const j = await janela("morador");
  await j.abrir("perfil.html");
  const linhas = j.pagina.locator("#leaderboard li");
  await linhas.nth(4).waitFor();
  assert.deepEqual(await linhas.locator("> span:first-child").allTextContents(), ["1ºGregor", "2ºSayuri", "3ºRenji Uchiha", "4ºAburame", "5ºIsana Nishikiyama"]);
  assert.deepEqual(await linhas.locator(".leaderboard-clan").allTextContents(), ["Clã Aburame", "Clã Hōzuki", "Clã Inuzuka", "Clã Aburame", "Sem clã"]);
  if (process.env.FOTO) await j.pagina.locator("#ranking-container").screenshot({ path:process.env.FOTO });
  await j.fechar();
});
