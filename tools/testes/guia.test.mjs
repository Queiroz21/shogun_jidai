// Perguntas do Shogunito que se resolvem por conta ou pela ficha do clã, sem IA. Não usa o emulador.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { clanQuery, expeditionAnswer, modifierAnswer } from "../../guia-consultas.js";
import { adjustedDamage } from "../../combate-calculos.js";
import { trocarTextos } from "../skills/regra-elemental-unica.mjs";
import { buildTechniqueIndex, techniqueRequest } from "../../guia-jutsus.js";

const ler = nome => JSON.parse(fs.readFileSync(new URL(`../../data/${nome}`, import.meta.url), "utf8"));
const clas = ler("clas.json"), historia = ler("clas-historia.json");
const cla = pergunta => clanQuery(pergunta, clas, historia);

test("modificador sai da escala, com o ganho dos sentidos aguçados", () => {
  const { message } = modifierAnswer("qual modificador de uma percepção 20 de um inuzuka com habilidades de rastro e afins?");
  assert.match(message, /Percepção 20 dá modificador −3\./);
  assert.match(message, /−2 ou −1 nesse caso/);
  assert.match(modifierAnswer("qual o modificador de 160 de agilidade?").message, /Agilidade 160 dá modificador \+2\.$/);
  assert.match(modifierAnswer("modificador de FOR 80 e CON 500").message, /Força 80 dá modificador 0\.\nConstituição 500 dá modificador \+8\./);
  assert.match(modifierAnswer("qual meu modificador de percepção?", { atributosBase:{ per:250 } }).message, /Percepção 250 dá modificador \+4\./);
});
test("pergunta de modificador sem valor, com sinal ou de confronto fica para a Wiki", () => {
  for (const pergunta of ["como funciona o modificador?", "o que faz um modificador +3 de força?", "modificador de força para o clã Senju", "percepção 160 contra agilidade 200, qual modificador vence?", "quanto de percepção 20 eu uso?"])
    assert.equal(modifierAnswer(pergunta), null, pergunta);
});
test("pergunta sobre o próprio clã usa a ficha dele", () => {
  for (const pergunta of ["Inuzuka", "qual a passiva do clã Kamizuru?", "me fale sobre os Uchiha", "história do clã Senju", "O cão evolui sozinho? inuzuka", "onde vivem os Hattori?"])
    assert.ok(cla(pergunta).message && !cla(pergunta).open, pergunta);
});
test("pergunta que só cita o clã fica aberta para a IA", () => {
  for (const pergunta of ["um inuzuka consegue rastrear alguém na chuva?", "quanto de percepção um inuzuka precisa?", "Inuzuka pode usar marionete?"])
    assert.equal(cla(pergunta).open, true, pergunta);
});
test("vantagem elemental é ±50% de dano na conta, nas Regras, na Exploração e no Shogunito", () => {
  assert.equal(adjustedDamage(40, "fogo", "vento"), 60);
  assert.equal(adjustedDamage(40, "vento", "fogo"), 20);
  const pagina = nome => fs.readFileSync(new URL(`../../${nome}`, import.meta.url), "utf8");
  assert.match(pagina("regras.html"), /50% a mais de dano/);
  assert.doesNotMatch(pagina("regras.html").match(/id="chakra"[\s\S]*?<\/section>/)[0], /\+1 situacional/);
  assert.match(pagina("exploracao.html"), /\+50% a favor ou −50% contra/);
  assert.match(pagina("guia.js"), /vantagem dá \+50% e a desvantagem dá −50%/);
});
test("skills de arma usam os mesmos ±50% só no bônus de Chakra, e a troca na árvore acerta o texto antigo", () => {
  const wiki = ["wiki-skills-fisico.js", "wiki-skills-fisico-complemento.js"].map(nome => fs.readFileSync(new URL(`../../${nome}`, import.meta.url), "utf8")).join("\n");
  assert.doesNotMatch(wiki, /Vantagem dobra|4\/8\/12\/16\/20|20 \+ 12/);
  const skill = (name, desc) => ({ mapValue:{ fields:{ name:{ stringValue:name }, desc:{ stringValue:desc } } } });
  const skills = [
    skill("Revestimento de Chakra", "• Relação elemental: somente o bônus é modificado: em desvantagem, 1/2/3/4/5; em relação neutra, 2/4/6/8/10; em vantagem, 4/8/12/16/20.\n• Exemplo: Neutro: 26. Com vantagem elemental: 32. Com desvantagem: 23. O dano físico de 20 nunca é dobrado ou reduzido pela relação do Revestimento."),
    skill("Atribuição de Característica", "Vantagem dobra somente o bônus energético do Revestimento; desvantagem o reduz à metade, arredondando para baixo. O dano físico da arma não é dobrado nem reduzido.\nEm vantagem, causa 20 + 12; em neutralidade, 20 + 6."),
    skill("Imbuição de Projétil", "Vantagem e desvantagem modificam somente o componente elemental definido pela propriedade. O dano físico do projétil não é dobrado nem reduzido por essa relação.")
  ];
  const primeira = trocarTextos(skills);
  assert.equal(primeira.trocados.length, 5);
  assert.deepEqual(primeira.faltando, []);
  for (const linha of primeira.trocados) assert.ok(wiki.includes(linha.slice(linha.indexOf(": ") + 2)), linha);
  assert.equal(trocarTextos(skills).prontos.length, 5);
});
test("nome japonês acha o jutsu na busca do Shogunito, com ou sem vogal longa", () => {
  const contexto = vm.createContext({ console });
  const carregador = fs.readFileSync(new URL("../../wiki-acervo-loader.js", import.meta.url), "utf8");
  const arquivos = [...new Set([...carregador.matchAll(/"(wiki-[\w-]+\.js)(?:\?[^"]*)?"/g)].map(m => m[1]))].filter(nome => nome !== "wiki-ranks.js");
  const ordem = nome => ["wiki-artigos.js", "wiki-skills-lote-revisado.js"].indexOf(nome);
  arquivos.sort((a, b) => ordem(a) - ordem(b));
  for (const arquivo of arquivos) vm.runInContext(fs.readFileSync(new URL(`../../${arquivo}`, import.meta.url), "utf8"), contexto);
  const indice = buildTechniqueIndex(vm.runInContext("articles", contexto));
  const achado = pergunta => techniqueRequest(pergunta, indice)?.slots[0].article?.name;
  for (const pergunta of ["gatsuga", "Gatsuuga", "e pra mim aprender o gatsuga", "Gatsuga dos inuzukas", "Presa Sobre Presa"]) assert.equal(achado(pergunta), "Presa Sobre Presa", pergunta);
  assert.equal(achado("o que faz o rasengan"), "Rasengan");
  assert.equal(achado("kawarimi"), "Técnica de Substituição");
  // Nomes japoneses curtos que coincidem com palavras comuns ("Tenhō", "Bijuu no O") não podem roubar a pergunta.
  for (const pergunta of ["quanto de hp eu tenho com 100 de força?", "como caçar bijuu"]) assert.equal(achado(pergunta), undefined, pergunta);
});
test("pergunta sobre expedição abre o passo a passo, e a de bento continua nas receitas", () => {
  for (const pergunta of ["como faço uma expedição?", "o que são expedições?", "quanto xp rende uma expedição D?", "dicas para minha primeira expedição", "quantas expedições posso fazer por semana?"])
    assert.equal(expeditionAnswer(pergunta)?.links[0][1], "exploracao.html#expedicoes", pergunta);
  for (const pergunta of ["como fazer o bento de expedição?", "receita do Bento de Expedição da Serra", "como faço uma pomada?"])
    assert.equal(expeditionAnswer(pergunta), null, pergunta);
});
test("XP das expedições é o mesmo na página e no Shogunito", () => {
  const pagina = fs.readFileSync(new URL("../../exploracao.html", import.meta.url), "utf8"), { message } = expeditionAnswer("como faço uma expedição?");
  for (const [rank, xp] of [["E", "300"], ["D", "500"], ["C", "750"], ["B", "1.000"], ["A", "2.000"], ["S", "3.000"]]) {
    assert.ok(pagina.includes(`<th scope="row">${rank}</th><td>${xp} XP</td>`), rank);
    assert.ok(message.includes(`${rank} ${xp}`), rank);
  }
});

test("dúvidas básicas de jogador chegam ao topo da busca da IA, com páginas que existem", async () => {
  const { guiaDoJogador } = await import("../../guia-jogador.js");
  const { criarBusca } = await import("../shogunito-ia/worker/src/busca.js");
  const { execFileSync } = await import("node:child_process");
  const { fileURLToPath } = await import("node:url");
  const raiz = new URL("../../", import.meta.url);
  execFileSync(process.execPath, [fileURLToPath(new URL("tools/shogunito-ia/gerar-indice.mjs", raiz))]);
  const buscar = criarBusca(JSON.parse(fs.readFileSync(new URL("tools/shogunito-ia/worker/src/indice.json", raiz), "utf8")));
  for (const [titulo, url, resposta] of guiaDoJogador) {
    const [pagina, ancora] = url.split("#");
    const html = fs.readFileSync(new URL(pagina.split("?")[0], raiz), "utf8");
    if (ancora && !["oficios.html", "craft.html"].includes(pagina)) assert.ok(html.includes(`id="${ancora}"`), url);
    assert.ok(resposta.length <= 1250, `${titulo}: ${resposta.length}`);
  }
  const esperado = {
    "como faço para subir de nível?":"Nível: como subir", "quanto xp preciso para o nível 10?":"XP necessário para cada nível", "como ganho xp?":"Como ganhar XP",
    "quantos pontos ganho por nível?":"Pontos por nível", "como entro em uma vila?":"Vila: como entrar", "como crio uma vila?":"Vila: como criar", "como crio minha ficha?":"Como criar a ficha",
    "como mudo de clã?":"Trocar de clã ou ter dois clãs", "o que é filler?":"Filler: o que é e quanto vale", "como solicito xp?":"Como solicitar XP", "como viro chunin?":"Genin, Chunin e Jounin",
    "como faço uma missão?":"Como fazer missões", "como funciona o combate?":"Combate: como funciona", "como calculo o dano?":"Dano: como calcular", "quanto dano causa um jutsu rank C?":"Dano de Jutsu por Rank", "tabela de dano dos jutsus":"Dano de Jutsu por Rank", "como crio um jutsu?":"Criar um Jutsu próprio", "como ativo o modo sábio?":"Modo Sábio", "o que são as bolinhas da invocação?":"Invocação: afinidade, bolinhas e XP", "quanto de xp a invocação ganha?":"Invocação: afinidade, bolinhas e XP",
    "quanto chakra gasta um jutsu rank B?":"Consumo de Chakra por Rank de Jutsu", "quanto chakra consome por turno?":"Manutenção: Chakra gasto por turno", "o que acontece quando o chakra acaba?":"Quando o Chakra ou o Vigor acaba",
    "quantos bentos preciso para 500 km?":"Consumo de bento na viagem", "pílula de chakra recupera quanto?":"Quanto cada poção recupera", "o que cura veneno?":"Venenos e antídotos", "quanto peso posso carregar?":"Peso e carga da bolsa",
    "como dou um item para outro jogador?":"Passar item para outro jogador", "quantos elementos posso ter?":"Elementos e afinidades", "minha cena foi recusada, e agora?":"Cena recusada", "como caço?":"Caçar e pescar", "o que é TEC?":"TEC: o que é"
  };
  for (const [pergunta, titulo] of Object.entries(esperado)) assert.ok(buscar(pergunta).slice(0, 3).some(t => t.titulo === titulo), `${pergunta}: ${buscar(pergunta).map(t => t.titulo).join(" | ")}`);
  assert.match(guiaDoJogador.find(([titulo]) => titulo === "XP necessário para cada nível")[2], /nível 10 = 4\.500, .*nível 20 = 19\.000, .*nível 100 = 819\.000/);
  assert.match(guiaDoJogador.find(([titulo]) => titulo.startsWith("Consumo de Chakra"))[2], /Rank B 40 de Chakra \(de 32 a 52\) ou 100 de Vigor/);
  assert.match(guiaDoJogador.find(([titulo]) => titulo === "Consumo de bento na viagem")[2], /D 1\.000 km, .*S 7\.500 km/);
  // As curas citadas são as mesmas da lista de poções.
  const pocoes = ler("oficios.json").pocoes.map(({ funcao }) => funcao).join("\n");
  for (const trecho of ["12 HP inst", "24 HP inst", "45 HP no total", "75 HP no total", "130 HP no total", "125 HP no total", "Recupera 12 CH", "Recupera 20 VIG", "30 CH + 45 VIG no total", "35 HP + 32 CH + 40 VIG", "56 CH + 80 VIG", "150 HP + 64 CH + 100 VIG", "14 HP no total", "54 HP no total", "80 HP no total", "135 HP no total", "160 HP no total", "175 HP no total", "15 CH no total"]) assert.ok(pocoes.includes(trecho), trecho);
});
test("afinidade: cada rank demora mais que o anterior, e uma cena de 4.000 XP nunca libera dois animais", async () => {
  const { AFINIDADE_DO_RANK, NIVEL_SABIO, RANKS, levelFromXp, progresso, xpForLevel } = await import("../../invocacoes-arvore.js");
  const custos = RANKS.map(rank => AFINIDADE_DO_RANK[rank]);
  assert.ok(custos.every((custo, i) => i === 0 || custo > custos[i - 1]));
  for (let n = 0; n <= NIVEL_SABIO; n++) {
    assert.equal(levelFromXp(xpForLevel(n)), n);
    if (n) assert.equal(levelFromXp(xpForLevel(n) - 1), n - 1);
  }
  for (let afinidade = 0; afinidade <= 100000; afinidade += 100) assert.ok(progresso(afinidade + 2000).rankIdx - progresso(afinidade).rankIdx <= 1, String(afinidade));
  assert.deepEqual([progresso(776).rank, progresso(776).subrank, progresso(99999).maximo, progresso(250000).maximo], ["E", "C", false, true]);
});
test("limite de famílias: só Hattori e Kamizuru têm 3, na ficha, na ADM e no guia", () => {
  assert.deepEqual(ler("invocacoes.json").regras_contrato.clas_com_3_contratos, ["Hattori", "Kamizuru"]);
  assert.match(fs.readFileSync(new URL("../../admin.js", import.meta.url), "utf8"), /clas_com_3_contratos: \["Hattori", "Kamizuru"\]/);
  assert.match(fs.readFileSync(new URL("../../como-invocar.html", import.meta.url), "utf8"), /Aburame<\/th><td>[^<]+<\/td><td>2 famílias/);
});

test("tabela de dano dos Jutsus nas Regras e no Shogunito é a mesma da calculadora", async () => {
  const { ranks } = await import("../../expedicoes-modelo.js"), { hitDamage, vigorCost } = await import("../../combate-calculos.js"), { guiaDoJogador } = await import("../../guia-jogador.js");
  const regras = fs.readFileSync(new URL("../../regras.html", import.meta.url), "utf8"), resposta = guiaDoJogador.find(([titulo]) => titulo === "Dano de Jutsu por Rank")[2];
  for (const [rank, { dano:[baixo, padrao, alto], chakra, barreira }] of Object.entries(ranks)) {
    assert.ok(regras.includes(`<tr><td>${rank}</td><td>${baixo} / ${padrao} / ${alto}</td><td>${chakra} de Chakra ou ${vigorCost(chakra)} de Vigor</td><td>${barreira}</td></tr>`), rank);
    assert.ok(resposta.includes(`${rank} ${baixo}, ${padrao} e ${alto}`), rank);
  }
  assert.deepEqual([hitDamage(40, 200), hitDamage(40, 200, "fogo", "vento"), hitDamage(40, 200, "fogo", "agua")], [65, 100, 35]);
});
