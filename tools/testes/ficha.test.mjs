// Criar a própria ficha: cadastro, origem e kit, segunda ficha na mesma conta e conta secundária.
import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import { doc, serverTimestamp, updateDoc } from "firebase/firestore";
import { assertFails, assertSucceeds } from "@firebase/rules-unit-testing";
import { ate, ATRIBUTOS, comoConta, criarConta, encerrar, ficha, gravar, janela, ler, limpar, listar, SENHA } from "./base.mjs";

before(limpar);
after(encerrar);

async function preencher(pagina, { email, nick, cla, atributos }) {
  await pagina.waitForFunction(() => !document.getElementById("btnCriar").disabled && !document.getElementById("claSelect").disabled);
  if (email) { await pagina.fill("#email", email); await pagina.fill("#senha", SENHA); }
  await pagina.fill("#nick", nick);
  await pagina.fill("#idade", "16");
  await pagina.fill("#aniversario", "29/02");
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
    assert.deepEqual(await ler(`fichas_privadas/${f.id}`), { idade:16, aniversario:"02-29" });
    assert.ok(!("idade" in f) && !("aniversario" in f));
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
  await j.abrir("perfil.html");
  await j.pagina.getByRole("link", { name:"Criar outra ficha" }).click();
  await j.pagina.waitForURL("**/cadastro.html?mode=additional");
  await preencher(j.pagina, { nick:"Segunda ficha", cla:"Uzumaki", atributos:ATRIBUTOS });
  await j.pagina.click("#btnCriar");
  await j.pagina.waitForURL("**/perfil.html");
  const f = await porNick("Segunda ficha");
  assert.equal(f.linkedTo, uid);
  assert.deepEqual((await ler(`user_account_links/${uid}`)).fichas, [uid, f.id]);
  await ate(async () => (await j.pagina.textContent("#perfil-nick")) === "Segunda ficha", "perfil da segunda ficha");
  await j.fechar();
});

test("conta secundária usa convite sem expor o código no Perfil", async () => {
  const uid = await criarConta("principal");
  const codigo = "a".repeat(32);
  const id = `${uid}.${codigo}`;
  await gravar(`account_invites/${uid}`, { codigo });
  const dona = await janela("principal");
  await dona.abrir("perfil.html");
  await dona.pagina.waitForSelector(".ficha-acoes a");
  assert.equal(await dona.pagina.locator("#profile-link-id, #btnCopyLinkId").count(), 0);
  assert.ok(!(await dona.pagina.locator("body").innerText()).includes(id));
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
  await j.pagina.waitForSelector(".ficha-acoes a");
  assert.ok(!(await j.pagina.locator("body").innerText()).includes(id));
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
  for (const [nome, cla, chakra] of [["ruiva", "Uzumaki", "280"], ["neve", "Yuki", "140"]]) {
    await criarConta(nome, { cla, atributosBase, nivel:8, xp:2920 });
    const j = await janela(nome);
    await j.abrir("perfil.html");
    await ate(async () => (await j.pagina.locator("#new-attributes-resources dd").count()) > 0, "reservas no Perfil");
    const reservas = await j.pagina.locator("#new-attributes-resources dd:not(.resource-formula)").allTextContents();
    assert.deepEqual(reservas, ["132", chakra, "120", "56"]);
    assert.equal(await j.pagina.inputValue("#profile-combat-chakra"), chakra);
    // TEC (duas linhas), AGI, PER, AGI, AGI, FOR, CTR, ESP, CON, INT e POT, na ordem da tabela de disputas.
    const mods = await j.pagina.locator("#profile-combat-rows tr td:nth-child(3)").allTextContents();
    assert.deepEqual(mods, ["-3", "-3", "-3", "-3", "-3", "-3", "-4", "-3", "-2", "-3", "-3", "-4"]);
    const pontos = await j.pagina.locator("#new-attributes-values td").allTextContents();
    assert.deepEqual(pontos, ["0 (−4)", "20 (−3)", "36 (−3)", "20 (−3)", "20 (−3)", "40 (−2)", "20 (−3)", "0 (−4)"]);
    await j.fechar();
  }
});

test("calculadora usa o dano novo, arma e armadura da bolsa, desgaste e stacks", async () => {
  const uid = await criarConta("espadachim", { cla:"Uchiha", nivel:30, atributosBase:{ ...ATRIBUTOS, for:130, agi:180, con:50 }, skills:{ socos_pesados:3, resistencia_corporal:1 } });
  await gravar(`player_inventory/${uid}/items/${"k".repeat(20)}`, { nome:"Katana Comando-do-Alfa", quantidade:1, ranking:"C" });
  await gravar(`player_inventory/${uid}/items/${"d".repeat(20)}`, { nome:"Dō Sono-de-Inverno", quantidade:1, ranking:"C" });
  const j = await janela("espadachim"), p = j.pagina;
  await j.abrir("perfil.html");
  await p.locator("#profile-combat-bag-status", { hasText:"2 arma(s) e armadura(s)" }).waitFor({ state:"attached" });
  const escolher = (id, trecho) => p.locator(id).evaluate((lista, texto) => {
    lista.value = [...lista.options].find(o => o.textContent.includes(texto)).value;
    lista.dispatchEvent(new Event("input", { bubbles:true }));
  }, trecho);
  const linha = async nome => (await p.locator("#profile-combat-damage tr", { hasText:nome }).first().locator("td").nth(1).textContent());
  await escolher("#profile-combat-weapon", "Katana Comando-do-Alfa");
  assert.match(await linha("Soco comum"), /^26 HP \(10 \+ 13 de FOR \+ 3 de Punho Básico\)\. Custa 3 VIG/);
  assert.match(await linha("Técnica corporal padrão"), /^56 HP \(40 do rank \+ 16 de FOR\)/);
  assert.match(await linha("Golpe comum com Katana"), /^38 HP \(20 da arma \+ 18 de AGI\)\. Custa 4 VIG/);
  assert.match(await linha("Técnica padrão com Katana"), /^68 HP \(40 do rank \+ 22 de AGI \+ 6 da arma\)/);
  await escolher("#profile-combat-weapon", "Arma pesada");
  assert.match(await linha("Golpe comum com arma pesada"), /^37 HP \(24 da arma \+ 13 de FOR\)\. Custa 5 VIG/);
  await p.locator("#profile-combat-armor label", { hasText:"Tórax" }).locator("select").evaluate(lista => {
    lista.value = [...lista.options].find(o => o.textContent.includes("Sono-de-Inverno")).value;
    lista.dispatchEvent(new Event("input", { bubbles:true }));
  });
  assert.match(await linha("Sua proteção"), /^8 por golpe \(DEF 6 \+ 2 de Resistência Corporal\)/);
  // Com a arma pesada escolhida acima, a técnica de comparação é 40 + 16 + 6.
  assert.match(await linha("Golpe físico de 62 HP em você"), /^Perde 54 HP/);
  await p.locator("#profile-combat-wear").evaluate(campo => { campo.value = 2; campo.dispatchEvent(new Event("input", { bubbles:true })); });
  assert.match(await linha("Sua proteção"), /^5 por golpe \(DEF 3 \+ 2/);
  await p.locator("#profile-combat-exaustao").evaluate(campo => { campo.value = 1; campo.dispatchEvent(new Event("input", { bubbles:true })); });
  assert.match(await linha("Golpe comum com arma pesada"), /Custa 6 VIG/);
  await p.locator("#profile-combat-wear-save").evaluate(botao => botao.click());
  await ate(async () => (await ler(`fichas/${uid}`)).desgaste === 2, "marcas gravadas na ficha");
  if (process.env.FOTO) { await p.locator("#profile-combat").evaluate(d => { d.open = true; }); await p.locator("#profile-combat").screenshot({ path:process.env.FOTO }); }
  await j.fechar();
});

test("desgaste: o dono só acrescenta marcas, e a ADM retira", async () => {
  const uid = await criarConta("blindado"), outro = await criarConta("curioso"), adm = await criarConta("ferreira-adm", { admin:true });
  const marcar = (quem, desgaste, mais = {}) => updateDoc(doc(comoConta(quem), `fichas/${uid}`), { desgaste, ...mais });
  await assertSucceeds(marcar(uid, 1));
  await assertSucceeds(marcar(uid, 3));
  for (const valor of [2, 0, 7, 3.5, "4"]) await assertFails(marcar(uid, valor));
  await assertFails(marcar(uid, 4, { xp:9999 }));
  await assertFails(marcar(outro, 4));
  await assertSucceeds(marcar(adm, 0));
});

test("a roleta abre com as fichas de exemplo", async () => {
  const j = await janela();
  await j.abrir("expedicoes.html");
  await ate(async () => (await j.pagina.locator("#encounter-catalog article").count()) === 4, "quatro fichas de exemplo");
  await j.fechar();
});

test("reset: atributos e Perks voltam uma vez só, pelo botão da ficha, e o banco não deixa inventar pontos", async () => {
  const uid = await criarConta("reseteiro", { cla:"Uchiha", elementoCla:{ elemento:"Katon" }, doujutsus:["sharingan"], nivel:10, pontos:1, atributosBase:{ ...ATRIBUTOS, for:130, agi:42 }, skills:{ primeiro_tomoe:3, socos_pesados:4 } });
  const j = await janela("reseteiro"), p = j.pagina;
  await j.abrir("perfil.html");
  await p.locator("#reset-atributos:not([disabled])").waitFor({ state:"attached" });
  await p.locator("#anuncio-reset a", { hasText:"Ler as novas regras" }).waitFor();
  const ficha = doc(comoConta(uid), `fichas/${uid}`);
  await assertFails(updateDoc(ficha, { skills:{ primeiro_tomoe:1 }, pontos:99, resetPerks:serverTimestamp() }));
  await assertFails(updateDoc(ficha, { skills:{ primeiro_tomoe:1, socos_pesados:4 }, pontos:7, resetPerks:serverTimestamp() }));
  await p.locator("#reset-perks").click();
  await ate(async () => (await ler(`fichas/${uid}`)).resetPerks, "Perks resetadas");
  const depois = await ler(`fichas/${uid}`);
  assert.deepEqual([depois.skills, depois.pontos], [{ primeiro_tomoe:1 }, 7]);
  await p.locator("#reset-perks", { hasText:"já usado" }).waitFor({ state:"attached" });
  await p.locator("#reset-atributos").click();
  await ate(async () => (await ler(`fichas/${uid}`)).resetAtributos, "atributos zerados");
  assert.deepEqual(Object.values((await ler(`fichas/${uid}`)).atributosBase), [0, 0, 0, 0, 0, 0, 0, 0]);
  await p.locator("#initial-attributes-setup:not([hidden])").waitFor({ state:"attached" });
  await j.fechar();
});
