// Gera data/territorios.json: os territórios de bandidos do mapa mundi, com o que cada um rende.
// Uso: node tools/territorios/gerar-territorios.mjs   (confere região, distância dos outros pontos e itens antes de gravar)
import fs from "node:fs";
const raiz = new URL("../../", import.meta.url), ler = nome => JSON.parse(fs.readFileSync(new URL(`data/${nome}`, raiz), "utf8"));
const zonas = ler("zonas-mundo.json"), craft = ler("craft.json"), coleta = ler("coleta-mundo.json"), oficios = ler("oficios.json"), paradas = ler("paradas.json");
const { locais } = await import(new URL("expedicoes-modelo.js", raiz));

// região, padrão, rank, x, y, chefe, papel (0 Batedor, 1 Guardião, 2 Conjurador, 3 Combatente), itens que rende
const LUGARES = [
  ["floresta-do-fogo", "acampamento", "D", 25, 45, "Genzō Casca-Grossa", 3, ["madeira-densa", "balsamo-brilhante"]],
  ["ilhas-vulcanicas", "mina", "A", 88.5, 25.5, "Homura, a Forja", 1, ["lamina-rubra-draconica"]],
  ["ilhas-rubras", "ancoradouro", "B", 57.5, 90, "Capitã Akeshi", 3, ["esturjao-musgo"]],
  ["cascatas-do-oeste", "pedagio", "C", 9, 81, "Takiba Três-Moedas", 1, []],
  ["pantanos-das-mares", "palafitas", "D", 71, 79, "Nebuki Pé-de-Lodo", 0, ["neblina-torta", "fio-amargo"]],
  ["manguezal-do-leste", "palafitas", "A", 85, 68, "Dona Hirugi", 0, ["noite-viva", "miragem-profunda"]],
  ["deserto-dos-ventos", "caravana", "C", 75.5, 33.5, "Sunao das Dunas", 0, ["raiz-rubra-quente", "cogumelo-vigor-seco"]],
  ["tundra-dos-ventos-gelados", "acampamento", "C", 73.5, 14, "Yukar Dente-de-Geada", 0, ["madeira-flexivel-seca", "flor-sopro-vindo"]],
  ["ilha-das-cerejeiras", "casa-de-jogo", "C", 34.5, 84, "Senhora Hanafuda", 2, []],
  ["cordilheira-nevada", "acampamento", "E", 35.5, 13, "Tarō Sem-Neve", 3, ["madeira-clara-de-encosta", "folha-clara"]],
  ["picos-do-oeste", "mina", "E", 16.5, 30.5, "Iwamaru Picareta", 1, ["ferro-verde-moido", "bronze-comum"]],
  ["penhascos-dos-trovoes", "fortaleza", "B", 15, 53.5, "Raidō, o Vigia", 2, ["kanabo-presa-do-colosso", "besta-pena-do-condor"]],
  ["planalto-central", "fortaleza", "C", 50.5, 46, "Kitai Muralha", 1, ["tekko-kagi-riso-da-hiena", "maca-bico-de-abutre"]],
  ["ilha-rochosa-do-sul", "mina", "B", 21.2, 90.6, "Capitão Granizo", 3, ["onix-terroso-runico"]],
  ["campos-dos-rios", "pedagio", "D", 42.5, 66, "Hashirō do Vau", 3, []],
  ["refugio-do-degelo", "mina", "D", 47.3, 22.5, "Tsurara, a Muda", 2, ["aco-medio", "bronze-temperado"]],
  ["vale-dos-foragidos", "acampamento", "E", 27.5, 57.5, "Numata Olho-Só", 0, ["madeira-clara", "folha-clara"]],
  ["savana-dos-sem-cla", "caravana", "E", 66.5, 60, "Mãe Kusa", 2, ["raiz-rija", "fruto-ressequido"]]
];
const catalogo = new Map([...coleta.minerios, ...craft.itens, ...oficios.peixes, ...oficios.armas].map(item => [item.id, item]));
const dentro = (x, y, area) => area.poligonos.filter(anel => anel.reduce((lado, [xi, yi], i) => {
  const [xj, yj] = anel.at(i - 1);
  return (yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi ? !lado : lado;
}, false)).length % 2 === 1;
const km = (a, b) => Math.hypot((a.x - b.x) * 60, (a.y - b.y) * 40);
const erros = [], pontos = [...zonas.clas_pontos.map(p => ({ ...p, nome:p.nome_local || p.cla })), ...paradas.map(p => ({ ...p, nome:p.name })),
  ...[...coleta.minas, ...coleta.locais_novos].filter(p => p.posicao).map(p => ({ ...p.posicao, nome:p.nome }))];
const saida = LUGARES.map(([area, padrao, rank, x, y, chefe, papel, itens]) => {
  const zona = zonas.areas.find(z => z.id === area);
  if (!dentro(x, y, zona)) erros.push(`${area}: ponto fora da região`);
  for (const p of pontos) if (km(p, { x, y }) < 90) erros.push(`${area}: a ${Math.round(km(p, { x, y }))} km de ${p.nome}`);
  return { id:`territorio-${area}`, nome:locais[area], area, regiao:zona.nome, padrao, rank, x, y, chefe:{ nome:chefe, papel },
    itens:Object.fromEntries(itens.map(id => {
      const item = catalogo.get(id);
      if (!item || item.rank !== rank) erros.push(`${area}: item ${id} não existe ou não é rank ${rank}`);
      return [id, { nome:item?.nome, tipo:padrao === "fortaleza" ? "Armas" : "Material" }];
    })) };
});
if (erros.length) { console.error(erros.join("\n")); process.exit(1); }
fs.writeFileSync(new URL("data/territorios.json", raiz), `[\n${saida.map(lugar => `  ${JSON.stringify(lugar)}`).join(",\n")}\n]\n`);
console.log(`${saida.length} territórios gravados.`);
