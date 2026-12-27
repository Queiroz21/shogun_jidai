// Criar a própria ficha: cadastro, origem e kit, segunda ficha na mesma conta e conta secundária.
import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import { doc, updateDoc } from "firebase/firestore";
import { ate, ATRIBUTOS, comoConta, criarConta, encerrar, ficha, gravar, janela, ler, limpar, listar, SENHA } from "./base.mjs";

before(limpar);
after(encerrar);

async function preencher(pagina, { email, nick, cla, atributos }) {
  await pagina.waitForFunction(() => !document.getElementById("btnCriar").disabled && !document.getElementById("claSelect").disabled);
  if (email) { await pagina.fill("#email", email); await pagina.fill("#senha", SENHA); }
  await pagina.fill("#nick", nick);
  await pagina.fill("#idade", "16");
  await pagina.selectOption("#claSelect", cla);
  for (const [id, valor] of Object.entries(atributos ?? {})) await pagina.fill(`#base-${id}`, String(valor));
}
const porNick = async nick => (await listar("fichas")).find(f => f.nick === nick);

for (const [cla, skills, atributos] of [["Uzumaki", {}, ATRIBUTOS], ["Uchiha", { primeiro_tomoe:1 }, null], ["Hyuuga", { ativacao_inicial:1 }, ATRIBUTOS]]) {
  test(`cadastro cria a ficha (${cla}) com os valores iniciais`, async () => {
    const j = await janela();
    await j.abrir("cadastro.html");
    await preencher(j.pagina, { email:`novo-${cla}@teste.local`, nick:`Novo ${cla}`, cla, atributos });
    await j.pagina.click("#btnCriar");
    await j.pagina.waitForURL("**/arvore_habilidade.html");
    const f = await porNick(`Novo ${cla}`);
    assert.deepEqual([f.xp, f.nivel, f.pontos, f.cla, f.progressionStatus], [0, 1, 2, cla, "active"]);
    assert.deepEqual(f.skills, skills);
    if (atributos) assert.deepEqual(f.atributosBase, atributos);
    assert.deepEqual((await ler(`user_account_links/${f.id}`)).fichas, [f.id]);
    await j.fechar();
  });
}

test("ficha nova escolhe a origem e recebe o kit uma vez só", async () => {
  const uid = await criarConta("semorigem");
  const { origem, kitInicial, ryous, ...nova } = ficha(uid, { nick:"semorigem" });
  await gravar(`fichas/${uid}`, nova);
  const j = await janela("semorigem");
  await j.pagina.click('.origem-opcao[data-tipo="cla"]');
  await j.pagina.click(".origem-acoes button");
  const kit = j.pagina.locator('[aria-labelledby="kit-titulo"]');
  await kit.waitFor();
  for (const grupo of await kit.locator(".kit-grupo").all()) await grupo.locator(".kit-opcao").first().click();
  await kit.getByRole("button", { name:"Receber kit" }).click();
  await ate(async () => (await ler(`fichas/${uid}`)).kitInicial, "kit entregue");
  assert.equal((await ler(`fichas/${uid}`)).ryous, 10000);
  assert.equal((await ler(`fichas/${uid}`)).origem.tipo, "cla");
  const itens = await listar(`player_inventory/${uid}/items`);
  assert.ok(itens.length >= 15, `vieram ${itens.length} itens`);
  await j.fechar();
});

test("mesma conta cria outra ficha e joga com ela", async () => {
  const uid = await criarConta("duasfichas");
  const j = await janela("duasfichas");
  await j.abrir("cadastro.html?mode=additional");
  await preencher(j.pagina, { nick:"Segunda ficha", cla:"Uzumaki", atributos:ATRIBUTOS });
  await j.pagina.click("#btnCriar");
  await j.pagina.waitForURL("**/perfil.html");
  const f = await porNick("Segunda ficha");
  assert.equal(f.linkedTo, uid);
  assert.deepEqual((await ler(`user_account_links/${uid}`)).fichas, [uid, f.id]);
  await ate(async () => (await j.pagina.textContent("#perfil-nick")) === "Segunda ficha", "perfil da segunda ficha");
  await j.fechar();
});

test("conta secundária entra com o ID de vínculo do Perfil; sem o código, não", async () => {
  const uid = await criarConta("principal");
  const dona = await janela("principal");
  await dona.abrir("perfil.html");
  const id = await ate(async () => { const t = await dona.pagina.textContent("#profile-link-id"); return t.includes(".") && t; }, "ID de vínculo no Perfil");
  const cadastrar = async (nick, codigo) => {
    const j = await janela();
    await j.abrir("cadastro.html");
    await j.pagina.selectOption("#tipoCadastro", "secondary");
    await preencher(j.pagina, { email:`${nick}@teste.local`, nick, cla:"Uzumaki", atributos:ATRIBUTOS });
    await j.pagina.fill("#uidSecundario", codigo);
    await j.pagina.click("#btnCriar");
    await ate(() => j.avisos.length, "resposta do cadastro");
    return j;
  };
  for (const errado of [uid, `${uid}.${"0".repeat(32)}`]) {
    const intruso = await cadastrar("intruso", errado);
    assert.match(intruso.avisos[0], /❌|Erro/);
    assert.equal(await porNick("intruso"), undefined);
    await intruso.fechar();
  }
  const j = await cadastrar("secundaria", id);
  assert.match(j.avisos[0], /✅/);
  await j.pagina.waitForURL("**/arvore_habilidade.html");
  const f = await porNick("secundaria");
  assert.deepEqual((await ler(`user_account_links/${uid}`)).fichas, [uid, f.id]);
  await j.abrir("perfil.html");
  await ate(async () => (await j.pagina.textContent("#profile-link-id")) === id, "a secundária vê o mesmo ID");
  await j.fechar();
  await dona.fechar();
});

test("ficha com XP sobe de nível e distribui os pontos", async () => {
  const uid = await criarConta("subindo", { xp:320 });
  const j = await janela("subindo");
  await ate(async () => (await ler(`fichas/${uid}`)).nivel === 3, "nível 3");
  assert.equal((await ler(`fichas/${uid}`)).pontos, 6);
  await j.fechar();
});

test("ficha compra skill, troca a foto e registra o cão", async () => {
  const uid = await criarConta("evoluindo", { pontos:3, cla:"Inuzuka" });
  await gravar("skill_purchase_rules/treino", { max:3, requires:[{ type:"playerLevel", level:1 }] });
  const minha = doc(comoConta(uid), "fichas", uid);
  await updateDoc(minha, { skills:{ treino:1 }, pontos:2, skillPurchase:{ id:"treino", nonce:"abc" } });
  await updateDoc(minha, { avatar:"data:image/png;base64,AAAA" });
  await updateDoc(minha, { "caoInuzuka.nome":"Akamaru" });
  const f = await ler(`fichas/${uid}`);
  assert.deepEqual([f.skills.treino, f.pontos, f.avatar.length > 0, f.caoInuzuka.nome], [1, 2, true, "Akamaru"]);
});

test("Uchiha grava o sorteio de elemento uma vez só", async () => {
  const uid = await criarConta("sorteio", { cla:"Uchiha" });
  const minha = doc(comoConta(uid), "fichas", uid);
  await updateDoc(minha, { elementoCla:{ elemento:"Katon" } });
  await assert.rejects(updateDoc(minha, { elementoCla:{ elemento:"Raiton" } }));
});

test("Perfil usa a escala oficial de modificadores e dobra o Chakra só dos Uzumaki", async () => {
  const atributosBase = { for:0, agi:20, per:36, con:20, int:20, esp:40, ctr:20, pot:0 };
  for (const [nome, cla, chakra] of [["ruiva", "Uzumaki", "240"], ["neve", "Yuki", "120"]]) {
    await criarConta(nome, { cla, atributosBase, nivel:8, xp:2920 });
    const j = await janela(nome);
    await j.abrir("perfil.html");
    await ate(async () => (await j.pagina.locator("#new-attributes-resources dd").count()) > 0, "reservas no Perfil");
    const reservas = await j.pagina.locator("#new-attributes-resources dd:not(.resource-formula)").allTextContents();
    assert.deepEqual(reservas, ["60", chakra, "120", "56"]);
    assert.equal(await j.pagina.inputValue("#profile-combat-chakra"), chakra);
    // AGI, CTR, PER, INT, ESP, FOR, CON e POT, na ordem da tabela de disputas.
    const mods = await j.pagina.locator("#profile-combat-rows tr td:nth-child(3)").allTextContents();
    assert.deepEqual(mods, ["-3", "-3", "-3", "-3", "-2", "-4", "-3", "-4"]);
    const pontos = await j.pagina.locator("#new-attributes-values td").allTextContents();
    assert.deepEqual(pontos, ["0 (−4)", "20 (−3)", "36 (−3)", "20 (−3)", "20 (−3)", "40 (−2)", "20 (−3)", "0 (−4)"]);
    await j.fechar();
  }
});

test("a roleta abre com as fichas de exemplo", async () => {
  const j = await janela();
  await j.abrir("expedicoes.html");
  await ate(async () => (await j.pagina.locator("#encounter-catalog article").count()) === 4, "quatro fichas de exemplo");
  await j.fechar();
});
