// Enquadramento da foto: na ficha, na imagem baixada e no cadastro.
import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { criarConta, encerrar, janela, ler, limpar } from "./base.mjs";

let pagina, j, uid, retrato;
const PRINTS = process.env.PRINTS; // pasta para guardar as imagens, se quiser
const print = (nome, alvo = pagina) => PRINTS && alvo.screenshot({ path:`${PRINTS}/${nome}.png` });

// Personagem em pé, 600 x 1000: cabelo roxo e rosto no alto, faixa verde nos pés.
const desenhar = () => pagina.evaluate(() => {
  const c = Object.assign(document.createElement("canvas"), { width:600, height:1000 }), x = c.getContext("2d");
  const forma = (cor, ...elipses) => { x.fillStyle = cor; for (const e of elipses) { x.beginPath(); x.ellipse(...e, 0, 0, 7); x.fill(); } };
  x.fillStyle = "#8fb7c9"; x.fillRect(0, 0, 600, 1000);
  x.fillStyle = "#2f7d32"; x.fillRect(0, 900, 600, 100);
  forma("#33285c", [300, 760, 230, 330]);
  x.fillStyle = "#e0ac8a"; x.fillRect(255, 360, 90, 100);
  forma("#6a1fb0", [300, 210, 165, 175]);
  forma("#f0c3a2", [300, 250, 120, 150]);
  forma("#6a1fb0", [300, 125, 135, 65]);
  forma("#fff", [250, 245, 26, 15], [350, 245, 26, 15]);
  forma("#222", [250, 245, 11, 13], [350, 245, 11, 13]);
  forma("#b5485a", [300, 335, 32, 9]);
  return c.toDataURL("image/png").split(",")[1];
});
// Cor de um ponto da foto, em fração do lado.
const cor = (src, fx, fy) => pagina.evaluate(async ([src, fx, fy]) => {
  const i = new Image(); i.src = src; await i.decode();
  const c = Object.assign(document.createElement("canvas"), { width:i.width, height:i.height }), x = c.getContext("2d");
  x.drawImage(i, 0, 0);
  return [i.width, i.height, ...x.getImageData(fx * i.width, fy * i.height, 1, 1).data.slice(0, 3)];
}, [src, fx, fy]);
const parecida = (obtida, esperada) => assert.ok(esperada.every((v, i) => Math.abs(v - obtida[i + 2]) < 25), `${obtida} não parece ${esperada}`);
const escolher = (campo, buffer = retrato) => pagina.setInputFiles(campo, { name:"foto.png", mimeType:"image/png", buffer });
const quadro = () => pagina.locator(".enquadrar-foto canvas");
const salva = async () => (await ler(`fichas/${uid}`)).avatar;
const recado = texto => pagina.locator("#profile-avatar-feedback", { hasText:texto }).waitFor();

before(async () => {
  await limpar();
  uid = await criarConta("retratada");
  j = await janela("retratada"); pagina = j.pagina;
  await j.abrir("perfil.html");
  await pagina.locator("#profile-avatar-file:enabled").waitFor();
  retrato = Buffer.from(await desenhar(), "base64");
  if (PRINTS) fs.writeFileSync(`${PRINTS}/original.png`, retrato);
});
after(encerrar);

test("foto em pé: o quadro já começa no alto, com o rosto inteiro", async () => {
  await escolher("#profile-avatar-file");
  await quadro().waitFor();
  await print("janela-pc");
  await pagina.click(".enquadrar-foto button[value=usar]");
  await recado("Foto salva.");
  const foto = await salva();
  assert.deepEqual((await cor(foto, .5, .2)).slice(0, 2), [192, 192]);
  parecida(await cor(foto, .5, .02), [143, 183, 201]); // céu acima do cabelo
  parecida(await cor(foto, .5, .45), [240, 195, 162]); // rosto
  await print("ficha-tela", pagina.locator(".profile-avatar-control"));
});

test("a imagem baixada traz o mesmo enquadramento", async () => {
  const [download] = await Promise.all([pagina.waitForEvent("download"), pagina.click("#btnExportBaseImage")]);
  const dados = fs.readFileSync(await download.path());
  if (PRINTS) fs.writeFileSync(`${PRINTS}/ficha-baixada.png`, dados);
  const url = `data:image/png;base64,${dados.toString("base64")}`;
  const [largura, altura] = await cor(url, 0, 0);
  parecida(await cor(url, 914 / largura, 64 / altura), [143, 183, 201]);
  parecida(await cor(url, 914 / largura, 155 / altura), [240, 195, 162]);
});

test("arrastar, aproximar e setas mudam o quadro, sem sair da foto", async () => {
  await escolher("#profile-avatar-file");
  const caixa = await quadro().boundingBox();
  await pagina.mouse.move(caixa.x + 100, caixa.y + 200); await pagina.mouse.down();
  await pagina.mouse.move(caixa.x + 100, caixa.y - 900, { steps:5 }); await pagina.mouse.up();
  await pagina.click(".enquadrar-foto button[value=usar]");
  await pagina.locator(".enquadrar-foto").waitFor({ state:"detached" });
  await recado("Foto salva.");
  parecida(await cor(await salva(), .05, .95), [47, 125, 50]); // chegou aos pés e parou na borda

  await escolher("#profile-avatar-file");
  await pagina.locator(".enquadrar-foto input").fill("2");
  await quadro().focus();
  for (let i = 0; i < 40; i++) await pagina.keyboard.press("ArrowUp");
  for (let i = 0; i < 40; i++) await pagina.keyboard.press("ArrowLeft");
  await pagina.click(".enquadrar-foto button[value=usar]");
  await pagina.locator(".enquadrar-foto").waitFor({ state:"detached" });
  await recado("Foto salva.");
  parecida(await cor(await salva(), .05, .05), [143, 183, 201]);
  parecida(await cor(await salva(), .5, .7), [106, 31, 176]); // lado do cabelo, dobro do tamanho
});

test("subir e descer funcionam mesmo em foto deitada", async () => {
  // Foto 800 x 400: metade de cima vermelha, metade de baixo azul.
  const deitada = Buffer.from(await pagina.evaluate(() => {
    const c = Object.assign(document.createElement("canvas"), { width:800, height:400 }), x = c.getContext("2d");
    x.fillStyle = "#c02020"; x.fillRect(0, 0, 800, 200); x.fillStyle = "#2020c0"; x.fillRect(0, 200, 800, 200);
    return c.toDataURL("image/png").split(",")[1];
  }), "base64");
  const subir = async () => { for (let i = 0; i < 10; i++) await pagina.click(".enquadrar-foto [aria-label='Subir a foto']"); };
  const descer = async () => { for (let i = 0; i < 10; i++) await pagina.click(".enquadrar-foto [aria-label='Descer a foto']"); };
  const arrastar = async () => {
    const c = await quadro().boundingBox();
    await pagina.mouse.move(c.x + 100, c.y + 200); await pagina.mouse.down();
    await pagina.mouse.move(c.x + 100, c.y + 20, { steps:8 }); await pagina.mouse.up();
  };
  // Subir mostra mais da parte de baixo; a divisa sai do meio.
  for (const [mover, y, esperada] of [[subir, .42, [32, 32, 192]], [descer, .58, [192, 32, 32]], [arrastar, .42, [32, 32, 192]]]) {
    await escolher("#profile-avatar-file", deitada);
    await quadro().waitFor();
    await mover();
    await pagina.click(".enquadrar-foto button[value=usar]");
    await pagina.locator(".enquadrar-foto").waitFor({ state:"detached" });
    await recado("Foto salva.");
    parecida(await cor(await salva(), .5, y), esperada);
  }
});

test("cancelar (botão ou Esc) mantém a foto antiga; arquivo ruim avisa", async () => {
  const antes = await salva();
  for (const sair of [() => pagina.click(".enquadrar-foto-cancelar"), () => pagina.keyboard.press("Escape")]) {
    await escolher("#profile-avatar-file");
    await quadro().waitFor();
    await sair();
    await recado("Foto não alterada.");
  }
  await escolher("#profile-avatar-file", Buffer.from([137, 80, 78, 71, 13, 10, 26, 10, 1, 2]));
  await recado("Não foi possível abrir essa imagem");
  assert.equal(await salva(), antes);
});

test("no celular a janela cabe na tela", async () => {
  for (const [width, height] of [[360, 640], [640, 360]]) {
    await pagina.setViewportSize({ width, height });
    await escolher("#profile-avatar-file");
    await quadro().waitFor();
    await print(`janela-${width}`);
    const { x, y, width:w, height:h } = await pagina.locator(".enquadrar-foto").boundingBox();
    const usar = await pagina.locator(".enquadrar-foto button[value=usar]").boundingBox();
    assert.ok(usar.y + usar.height <= y + h, "o botão Usar foto precisa aparecer sem rolar");
    assert.ok(x >= 0 && y >= 0 && x + w <= width && y + h <= height, JSON.stringify([x, y, w, h]));
    await pagina.keyboard.press("Escape");
    await recado("Foto não alterada.");
  }
  await pagina.setViewportSize({ width:1280, height:900 });
});

test("cadastro: enquadra na escolha, mostra a prévia e grava na ficha nova", async () => {
  await j.abrir("cadastro.html?mode=additional");
  await pagina.locator("#btnCriar:enabled").waitFor();
  await escolher("#registration-avatar");
  await quadro().waitFor();
  await print("janela-cadastro");
  await pagina.click(".enquadrar-foto button[value=usar]");
  const previa = pagina.locator("#registration-avatar-preview");
  await previa.waitFor();
  await print("cadastro-previa");
  const foto = await previa.getAttribute("src");
  parecida(await cor(foto, .5, .45), [240, 195, 162]);
  await pagina.fill("#nick", "Segunda"); await pagina.fill("#idade", "18");
  await pagina.fill("#aniversario", "15/06");
  await pagina.selectOption("#claSelect", "Uzumaki");
  await pagina.click("#btnCriar");
  await pagina.waitForURL("**/perfil.html");
  const nova = await pagina.evaluate(() => localStorage.getItem("selectedFichaUID"));
  assert.notEqual(nova, uid);
  assert.equal((await ler(`fichas/${nova}`)).avatar, foto);
});

test("cão: a foto da fase passa pelo mesmo enquadramento", async () => {
  const dono = await criarConta("dono-do-cao", { cla:"Inuzuka", caoInuzuka:{ nome:"Kuro", desde:new Date() } });
  const outra = await janela("dono-do-cao");
  await outra.abrir("perfil.html");
  const campo = outra.pagina.locator("#caoInuzuka-f1");
  await campo.waitFor({ state:"attached" });
  await campo.setInputFiles({ name:"foto.png", mimeType:"image/png", buffer:retrato });
  await outra.pagina.click(".enquadrar-foto button[value=usar]");
  await outra.pagina.locator(".inuzuka-cao-status", { hasText:"salva." }).first().waitFor({ state:"attached" });
  parecida(await cor((await ler(`fichas/${dono}`)).caoInuzuka.fotos.f1, .5, .45), [240, 195, 162]);
});
