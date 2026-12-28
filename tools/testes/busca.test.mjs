// Busca do início da Wiki: como as palavras são achadas e a ordem dos grupos. Não usa o emulador.
import test from "node:test";
import assert from "node:assert/strict";
import { buscarTudo, entrada, trecho } from "../../busca-geral.js";

const entradas = [
  entrada("Páginas e regras", "Bento", "oficios.html#bentos", { texto:"Marmita que o ninja leva na viagem." }),
  entrada("Páginas e regras", "Aprovação Pública (AP)", "aprovacao-publica.html"),
  entrada("Jutsus", "Combo Rápido", "#combo", { texto:"Origem: Mangá, Anime. Usa chakra dentro de casa." }),
  entrada("Jutsus", "Presa Sobre Presa", "#presa", { chaves:"Gatsūga Kiba Inuzuka" }),
  entrada("Skills", "Aparar com Armas", "#aparar"),
  entrada("Itens e receitas", "Poção de Cura", "craft.html#item/pocao"),
  entrada("Caça e pesca", "Raposa Pequena", "oficios.html#animal/raposa", { tipo:"Animal de caça" }),
  entrada("Lugares e construções", "Folha Morna", "craft.html#parada/folha-morna", { tipo:"Casa de chá" })
];
const nomes = pergunta => buscarTudo(entradas, pergunta).grupos.flatMap(g => g.itens.map(e => e.nome));

test("plural, acento e nome japonês acham a mesma coisa", () => {
  for (const [pergunta, nome] of [["bentos", "Bento"], ["pocoes", "Poção de Cura"], ["animais", "Raposa Pequena"], ["gatsuuga", "Presa Sobre Presa"], ["RAPOSA", "Raposa Pequena"]])
    assert.deepEqual(nomes(pergunta), [nome], pergunta);
});
test("palavra curta vale inteira, e começo de palavra serve enquanto a pessoa digita", () => {
  assert.deepEqual(nomes("ap"), ["Aprovação Pública (AP)"]);
  assert.deepEqual(nomes("casa de chá"), ["Folha Morna"]);
  assert.deepEqual(nomes("rap"), ["Raposa Pequena", "Combo Rápido"]);
});
test("sem todas as palavras juntas, mostra o mais próximo e avisa", () => {
  assert.equal(buscarTudo(entradas, "raposa voadora").parcial, true);
  assert.deepEqual(nomes("raposa voadora"), ["Raposa Pequena"]);
  assert.equal(buscarTudo(entradas, "xyzqwk").total, 0);
});
test("o trecho mostra o texto em volta da palavra", () => {
  assert.match(trecho(`${"palavra ".repeat(60)}veneno forte ${"outra ".repeat(60)}`, ["veneno"]), /^… .*veneno forte.* …$/);
});
