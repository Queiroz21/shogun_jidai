// Revisão sistêmica de 29/12/2026: contas puras do combate, sem banco. Os números batem com regras.html e como-era.html.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import * as c from "../../combate-calculos.js";
import { atributosBase, hpDaFicha, recursosDaFicha } from "../../ficha-base.js";
import { danoNaRespiracao, danoNoPortao, portoes, respiracoes } from "../../portoes.js";
import { evolucaoDoCao, FASES, fichaCaoInuzuka, PONTOS_DO_CAO } from "../../inuzuka-cao.js";
import { gastoDoJutsu, textoGasto } from "../../jutsu-custo.js";
import { modifierAnswer } from "../../guia-consultas.js";
import { hpRange, ranks } from "../../expedicoes-modelo.js";

const ler = nome => fs.readFileSync(new URL(`../../${nome}`, import.meta.url), "utf8");
const json = nome => JSON.parse(ler(`data/${nome}`));
const RANKS = [..."EDCBAS"];

// Nível 30, 332 pontos, equipamento C.
const FICHAS = {
  conjurador:{ for:20, agi:45, per:35, con:32, int:50, esp:50, ctr:50, pot:50 },
  leve:{ for:30, agi:85, per:65, con:45, int:15, esp:40, ctr:25, pot:27 },
  pesado:{ for:90, agi:45, per:45, con:70, int:12, esp:40, ctr:15, pot:15 },
  hibrido:{ for:60, agi:50, per:40, con:45, int:25, esp:42, ctr:35, pot:35 },
  bonequeiro:{ for:15, agi:50, per:40, con:35, int:40, esp:52, ctr:80, pot:20 }
};

test("cinco arquétipos: HP, reservas e dano", () => {
  for (const [nome, f] of Object.entries(FICHAS)) assert.equal(Object.values(f).reduce((a, b) => a + b), 332, nome);
  const hp = Object.values(FICHAS).map(f => recursosDaFicha(f, { nivel:30 }).HP);
  assert.deepEqual(hp, [256, 295, 370, 295, 265]);
  const { conjurador, leve, pesado, hibrido, bonequeiro } = FICHAS;
  assert.deepEqual([conjurador, hibrido].map(f => c.hitDamage(ranks.C.dano[1], f.pot)), [46, 44]);
  const comArma = (f, classe) => {
    const { pontos } = c.atributoDaArma(classe, f);
    return [c.commonHit(c.danoBaseArma.C, pontos), ranks.C.dano[1] + c.techniqueBonus(pontos) + c.bonusTecnicaArma.C];
  };
  assert.deepEqual(comArma(leve, "leve"), [28, 56]);
  assert.deepEqual(comArma(pesado, "pesada"), [29, 57]);
  assert.deepEqual(comArma(hibrido, "media"), [26, 53]);   // FOR 60 maior que AGI 50
  const bonecoC = json("clas-marionetes.json").Shirogane.find(b => b.titulo === "Força de cada boneco").tabela.linhas[2];
  assert.deepEqual([Number(bonecoC[1]), Number(bonecoC[2]) + c.techniqueBonus(bonequeiro.ctr)], [120, 25]);
  const antesDepois = ler("como-era.html");
  for (const valor of hp) assert.ok(antesDepois.includes(`→ ${valor}<`), `como-era.html mostra ${valor}`);
  assert.deepEqual(recursosDaFicha(conjurador, { cla:"Uzumaki", nivel:30 }).Chakra, 2 * recursosDaFicha(conjurador, { nivel:30 }).Chakra);
  assert.equal(recursosDaFicha(conjurador, { nivel:30 }).Chakra, 250);   // 2 × ESP 50 + 3 × INT 50
  assert.equal(hpDaFicha(40, 20), 240);
  assert.deepEqual([5, 15, 30, 45, 62, 80].map(nivel => hpRange(nivel)[1]), [111, 181, 286, 391, 510, 636]);
});

test("TEC tem escala própria e os outros atributos não mudaram", () => {
  const faixas = [[0, -4], [40, -3], [80, -2], [120, -1], [160, 0], [240, 1], [320, 2], [400, 3], [500, 4], [600, 5], [700, 6], [800, 7], [1000, 8]];
  for (const [i, [piso, valor]] of faixas.entries()) {
    assert.equal(c.modTec(piso), valor, `TEC ${piso}`);
    if (i) assert.equal(c.modTec(piso - 1), faixas[i - 1][1], `TEC ${piso - 1}`);
  }
  assert.deepEqual([0, 20, 40, 60, 80, 120, 160, 200, 250, 300, 350, 400, 500].map(c.mod), [-4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7, 8]);
  const tabela = ler("regras.html").match(/id="escala-tec"[\s\S]*?<\/table>/)[0];
  for (const [piso, valor] of faixas) assert.match(tabela, new RegExp(`<td>${piso}[–+][^<]*</td><td>${valor > 0 ? `\\+${valor}` : String(valor).replace("-", "−")}</td>`));
  assert.match(modifierAnswer("qual o modificador de tec 330?").message, /TEC 330 dá modificador \+2/);
});

test("margens: pleno com 2 ou mais, raspão até 1, sem defesa vira pleno", () => {
  const r = (a, d, mais) => c.confronto(a, d, mais).resultado;
  assert.deepEqual([[3, 1], [4, 0], [2, 1], [1, 1], [0, 1], [0, 2]].map(par => r(...par)), ["pleno", "pleno", "raspao", "raspao", "raspao", "esquiva"]);
  assert.equal(r(1, 1, { defesaValida:false }), "pleno");
  assert.equal(r(1, 0, { situacional:1 }), "pleno");
  assert.equal(r(0, 3, { defesaValida:false }), "esquiva");
  assert.deepEqual(["pleno", "raspao", "esquiva"].map(x => c.danoDoResultado(65, x)), [65, 32, 0]);
});

test("dano: neutro não arredonda, elemento arredonda e nunca fica abaixo de 5", () => {
  assert.equal(c.hitDamage(40, 100), 52);
  assert.deepEqual([c.hitDamage(40, 200, "fogo", "vento"), c.hitDamage(40, 200, "vento", "fogo")], [100, 35]);
  assert.equal(c.adjustedDamage(2, "fogo", "agua"), 5);
  assert.equal(c.hitDamage(0, 400), 0);
  assert.equal(c.commonHit(c.danoDesarmado, 99), 19);
});

test("Portões com a fórmula própria, respiração com a fórmula comum", () => {
  const base = { for:90, agi:50, per:50 };
  assert.deepEqual([4, 6, 7].map(i => danoNoPortao(60, base, portoes[i])), [131, 197, 336]);
  assert.match(ler("wiki-jutsus-teste.js"), /causa 131 no 5º, 197 no 7º e 336 no 8º/);
  // FOR 90 vira 117, 144 e 166.
  assert.deepEqual(respiracoes.map(r => danoNaRespiracao(60, base, r)), [74, 78, 96]);
});

test("custos: 1% a cada 10 de CTR, teto de 60%, stacks depois do desconto", () => {
  assert.deepEqual([9, 10, 119, 120].map(c.descontoDeControle), [0, 1, 11, 12]);
  assert.equal(c.ajusteDeCusto(-20, 900), -60);
  assert.deepEqual(c.custoFinal({ chakra:40 }, { control:120, percentual:-10 }), { chakra:32, vigor:0 });
  assert.equal(c.custoFinal({ chakra:40 }, { control:120, percentual:-10, estados:{ exaustao:1 } }).chakra, 39);
  assert.equal(c.custoFinal({ chakra:100 }, { control:900, estados:{ exaustao:3, instabilidade:3 } }).chakra, 64);   // 40 + 60%
  assert.deepEqual(c.custoFinal({ chakra:20, vigor:10 }, { control:100, estados:{ exaustao:1 } }), { chakra:22, vigor:12 });
  assert.equal(c.custoFinal({ chakra:1 }, { control:600 }).chakra, 1);
  assert.deepEqual(c.payJutsu(10, 100, 32), { chakra:10, vigor:20, paidWith:"Vigor" });
  const nara = gastoDoJutsu({ cla:"Nara", atributosBase:{ ctr:120 } }, { rank:"B", naturezas:["Yin"] });
  assert.equal(nara.custo, 32);
  assert.match(textoGasto(nara), /−22% \(−10% Mente na Sombra, −12% CTR\)/);
});

test("status: tetos, dano verdadeiro e quantos stacks entram", () => {
  assert.deepEqual(c.fimDoTurno("sangramento", 4), { dano:8, restam:3 });
  assert.deepEqual(c.fimDoTurno("veneno", 9), { dano:10, restam:4 });
  assert.deepEqual(c.fimDoTurno("exaustao", 5), { dano:0, restam:3 });
  assert.deepEqual(RANKS.map(rank => c.stacksAplicados("pleno", rank)), [1, 1, 2, 2, 3, 3]);
  assert.deepEqual([c.stacksAplicados("pleno"), c.stacksAplicados("raspao"), c.stacksAplicados("raspao", "S"), c.stacksAplicados("esquiva", "S")], [1, 0, 1, 0]);
});

test("armadura: tórax + 3, metade do golpe, marcas e Akimichi", () => {
  const conjunto = rank => c.defesaDoSet(c.defesaTorax[rank], Array(5).fill(c.defesaPeca[rank]));
  assert.deepEqual(RANKS.map(conjunto), [5, 10, 15, 21, 27, 36]);
  assert.equal(c.defesaDoSet(6, [1, 7, 3, 3, 1]), 19);
  assert.equal(c.physicalReduction(28, [15, 10]), 14);
  assert.equal(c.physicalReduction(100, [36, 21, 10], 60), 60);
  assert.deepEqual([0, 1, 2, 3, 4].map(m => c.defesaComDesgaste(15, m)), [15, 15, 7, 7, 0]);
  assert.deepEqual([3, 4, 6].map(m => c.estadoDaArmadura(m, 2).nome), ["Intacta", "Avariada", "Rompida"]);
});

const fold = texto => texto.normalize("NFD").replace(/\p{M}/gu, "");
test("peso da arma: leve bate 2 a menos, pesada 4 a mais, e a amaldiçoada S ganha 4 em cima da classe", () => {
  assert.deepEqual(["leve", "media", "pesada"].map(classe => "EDCBAS".split("").map(rank => c.baseDaArma(rank, classe))),
    [[10, 14, 18, 22, 26, 30], [12, 16, 20, 24, 28, 32], [16, 20, 24, 28, 32, 36]]);
  const texto = JSON.stringify(json("mercado-negro.json"), (chave, valor) => {
    if (valor?.dano_base && valor.ranking === "S") assert.equal(valor.dano_base, c.baseDaArma("S", fold(valor.classe)) + 4, valor.nome);
    return valor;
  });
  assert.ok(texto.includes("Katana da Lua Verde"));
});

test("catálogo: toda arma e armadura segue a tabela por Rank e mantém os ids", () => {
  const { armas, armaduras } = json("oficios.json");
  for (const arma of armas.filter(a => a.dano_base)) {
    assert.deepEqual([arma.dano_base, arma.bonus_tecnica], [c.baseDaArma(arma.rank, fold(arma.classe)), c.bonusTecnicaArma[arma.rank]], arma.nome);
    assert.equal(arma.atk, undefined, arma.nome);
  }
  for (const peca of armaduras.filter(a => a.def)) assert.equal(peca.def, (peca.slot === "Tórax" ? c.defesaTorax : c.defesaPeca)[peca.rank], peca.nome);
});

test("cão Inuzuka: fases E/D, C/B, A e S, e o S só com o Alfa", () => {
  const quinzena = 14 * 24 * 60 * 60 * 1000, desde = new Date(0);
  const passo = (n, alfa) => {
    const { rank, ordem } = evolucaoDoCao({ desde, ...(alfa && { alfa:true, alfaEm:desde }) }, n * quinzena);
    return `${rank}${ordem}`;
  };
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6].map(n => passo(n, true)), ["E1", "D1", "C2", "B2", "A3", "S4", "S4"]);
  assert.equal(passo(9, false), "A3");
  assert.equal(evolucaoDoCao({ desde, alfa:true, alfaEm:desde }, 5 * quinzena).proxima, null);
  assert.deepEqual(FASES.map(fase => fase.nome), ["Ranks E e D", "Ranks C e B", "Rank A", "Rank S, Alfa"]);
});

test("cão Inuzuka: pontos próprios e teto no maior atributo do dono até o Rank A", () => {
  const dono = Object.fromEntries(Object.keys(atributosBase).map(id => [id, 30])), forte = { ...dono, for:200 };
  for (const rank of RANKS) {
    const { atributos, recursos } = fichaCaoInuzuka(forte, { rank, ordem:1 }, 30);
    assert.equal(Object.values(atributos).reduce((a, b) => a + b), PONTOS_DO_CAO[rank], rank);
    assert.equal(recursos.HP, 160 + 3 * atributos.con);
    if (rank !== "S") assert.ok(Math.max(...Object.values(fichaCaoInuzuka(dono, { rank, ordem:1 }, 30).atributos)) <= 30, rank);
  }
});

test("textos: página de comparação e Regras sem a conta antiga", () => {
  const regras = ler("regras.html");
  for (const velho of ["3 × (FOR + CON)", "ATK", "÷ 5</td>", "TEC de quem ataca × AGI"]) assert.ok(!regras.includes(velho), velho);
  for (const id of ["desgaste", "status", "armadilhas", "respiracoes", "escala-tec"]) assert.match(regras, new RegExp(`id="${id}"`));
  const site = ["regras.html", "como-era.html"].map(ler).join("\n");
  for (const [, id] of site.matchAll(/href="regras\.html#([\w-]+)"/g)) assert.match(regras, new RegExp(`id="${id}"`), id);
  assert.match(ler("portal-theme.js"), /como-era\.html/);
  // A escala e a força do espião se repetem no banco.
  assert.match(ler("firestore.rules"), /infiltrado' \? ficha\.atributosBase\.agi : ficha\.atributosBase\.per\) \+ 30/);
});
