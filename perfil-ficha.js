import { estadoDoAnimal, lerContratos, progresso, RANKS } from "./invocacoes-arvore.js?v=lideres1";
import { enquadrarFoto } from "./foto-enquadramento.js?v=1";

// Ramos da árvore que contam para a Especialidade: [nome do ramo, atributos que mais pesam nele, patentes da menor à maior].
const RAMOS = {
  aprimoramento_fisico: ["Aprimoramentos Físicos", ["for", "con"], ["Corpo em Treino", "Corpo Resistente", "Corpo de Aço", "Muralha Viva", "Colosso Indestrutível"]],
  movimentacao_ofensiva: ["Movimentação Ofensiva", ["for", "agi"], ["Punho em Treino", "Punho Marcial", "Punho de Ferro", "Mestre do Taijutsu", "Punho Lendário"]],
  movimentacao_defensiva: ["Movimentação Defensiva", ["agi", "per"], ["Reflexo Desperto", "Passo Ágil", "Guarda Firme", "Guarda Intocável", "Sombra Intangível"]],
  bukijutsu: ["Bukijutsu", ["for", "agi"], ["Aprendiz das Armas", "Arma em Punho", "Duelista", "Mestre das Armas", "Lenda das Mil Armas"]],
  shurikenjutsu: ["Shurikenjutsu", ["agi", "per"], ["Mira em Treino", "Mira Firme", "Mira de Falcão", "Mestre das Shurikens", "Chuva de Mil Shurikens"]],
  habilidades_extrasensoriais: ["Habilidades Extrassensoriais", ["per", "ctr"], ["Sentidos Despertos", "Sentidos Aguçados", "Sexto Sentido", "Mestre Sensor", "Presença Onisciente"]],
  katon: ["Katon", ["pot", "ctr"], ["Fagulha", "Chama Viva", "Labareda Feroz", "Mestre do Katon", "Sol em Chamas"]],
  suiton: ["Suiton", ["pot", "ctr"], ["Gota d’Água", "Correnteza", "Maré Alta", "Mestre do Suiton", "Fúria do Oceano"]],
  fuuton: ["Fuuton", ["pot", "ctr"], ["Brisa Leve", "Vento Cortante", "Vendaval", "Mestre do Fuuton", "Olho do Furacão"]],
  raiton: ["Raiton", ["pot", "ctr"], ["Faísca Elétrica", "Corrente Viva", "Relâmpago", "Mestre do Raiton", "Fúria do Trovão"]],
  doton: ["Doton", ["pot", "ctr"], ["Grão de Areia", "Pedra Firme", "Rocha Bruta", "Mestre do Doton", "Montanha Inabalável"]],
  invocacao_menor: ["Invocação", ["ctr", "esp"], ["Iniciação na Kuchiyose"]],
  selamento_1: ["Fuuinjutsu de Objetos", ["ctr", "int"], ["Primeiro Selo", "Escriba dos Selos", "Guarda dos Pergaminhos", "Mestre do Fuuinjutsu", "Arquivo dos Mil Selos"]],
  selamento_energias: ["Fuuinjutsu de Chakra", ["ctr", "int"], ["Nó de Chakra", "Lacre de Chakra", "Corrente Seladora", "Mestre do Confinamento", "Prisão Absoluta"]],
  yang: ["Chakra Yang", ["con", "ctr"], ["Toque que Cura", "Mãos que Curam", "Sopro da Vida", "Mestre do Yang", "Milagre Vivo"]],
  yin: ["Chakra Yin", ["esp", "int"], ["Sussurro da Mente", "Véu da Ilusão", "Teia de Pesadelos", "Mestre do Genjutsu", "Pesadelo Encarnado"]],
  cacador_amador: ["Caça e Rastreio", ["per", "agi"], ["Faro Desperto", "Rastro Firme", "Instinto Predador", "Mestre da Caçada", "Predador Supremo"]],
  reconhecimento_terreno: ["Reconhecimento de Terreno", ["per", "int"], ["Olhar Atento", "Leitura da Trilha", "Olhos da Trilha", "Mestre da Exploração", "Mapa Vivo"]],
  foco_concentracao: ["Foco e Concentração", ["esp", "int"], ["Mente Desperta", "Mente Serena", "Mente Afiada", "Mestre da Estratégia", "Mente Inquebrável"]],
  criacao_armadilhas: ["Criação de Armadilhas", ["int", "per"], ["Primeiro Fio", "Fio Oculto", "Teia Invisível", "Mestre das Armadilhas", "Labirinto Mortal"]],
  artesanato_simples: ["Artesanato", ["int", "ctr"], ["Mãos Curiosas", "Mãos Hábeis", "Mãos de Ouro", "Mestre do Artesanato", "Obra-prima Viva"]],
  forja: ["Forja", ["int", "for"], ["Brasa da Forja", "Martelo Firme", "Alma da Forja", "Mestre da Forja", "Lenda da Bigorna"]],
  artes_nobres: ["Artes Nobres", ["esp", "int"], ["Talento Nato", "Toque de Artista", "Alma de Artista", "Mestre das Artes", "Arte Imortal"]],
  pesquisa_basica: ["Pesquisa Básica", ["int"], ["Curiosidade Científica", "Assistente de Laboratório", "Cientista", "Cientista-Chefe", "Gênio da Ciência"]],
  pesquisa_futuristica: ["Pesquisa Futurística", ["int"], ["Ideia Ousada", "Mente Inventiva", "Ciência Visionária", "Mestre da Tecnologia", "Gênio do Futuro"]]
};
// Níveis somados no ramo para chegar a cada patente.
const NIVEIS_DA_PATENTE = [1, 4, 8, 14, 20];
// Patentes de quem tem contrato, pela afinidade com a família (rank E a S).
const PATENTES_DA_KUCHIYOSE = ["Pacto Recente", "Voz do Pacto", "Elo de Sangue", "Mestre da Kuchiyose", "Grande Mestre da Kuchiyose", "Lenda da Kuchiyose"];
// Compreensão Básica do Espaço abre estes três caminhos: os níveis dela contam no mais avançado (sem nenhum, no selamento de objetos).
const ESPACO = "essencia_espacial";
const CAMINHOS_DO_ESPACO = ["selamento_1", "selamento_energias", "invocacao_menor"];
// Base de todo ninja (Moldar Chakra, selos, Chakra nos Pés): só vira Especialidade se não houver mais nada.
const FUNDAMENTOS = "essencia_natureza";
const CATEGORIAS = new Set(["fisico", "chakra", "mental", "kkg", "doujutsu", "jinchuriki", "jinchuuriki"]);

// De 0,75 a 1,25: quanto os atributos do ramo estão acima ou abaixo da média da ficha.
function afinidade(chaves, atributos) {
  const valores = Object.values(atributos ?? {}).map(Number).filter(Number.isFinite);
  const media = valores.reduce((soma, valor) => soma + valor, 0) / valores.length;
  if (!chaves || !(media > 0)) return 1;
  const doRamo = chaves.reduce((soma, chave) => soma + (Number(atributos[chave]) || 0), 0) / chaves.length;
  return Math.min(1.25, Math.max(.75, doRamo / media));
}

// Famílias com contrato (inclui a que nasce com o clã), da maior afinidade para a menor: [{ nome, rankIdx }].
export function familiasDeInvocacao(ficha, catalogo) {
  const contratos = lerContratos(ficha);
  const doCatalogo = new Set();
  const familias = (catalogo?.regioes ?? []).flatMap(regiao => regiao.invocacoes.map(animal => {
    const estado = estadoDoAnimal(animal, regiao, contratos);
    if (estado.tipo !== "contrato") return null;
    doCatalogo.add(estado.contrato);
    return { nome: animal.nome, afinidade: estado.prog.afinidade, rankIdx: estado.prog.rankIdx };
  }).filter(Boolean));
  for (const contrato of new Set(contratos.values())) {
    if (doCatalogo.has(contrato)) continue;
    const { afinidade, rankIdx } = progresso(contrato.afinidade);
    familias.push({ nome: contrato.name || contrato.id, afinidade, rankIdx });
  }
  return familias.sort((a, b) => b.afinidade - a.afinidade);
}

function linhaDasFamilias(familias) {
  return familias.map(({ nome, rankIdx }) => `${nome} (rank ${RANKS[rankIdx]})`).join(", ");
}

// Estágios que a árvore dá a cada doujutsu, do primeiro ao último. Os demais mostram só o nome.
const ESTAGIOS_DO_DOUJUTSU = {
  sharingan: ["primeiro_tomoe", "segundo_tomoe", "terceiro_tomoe", "mangekyou_sharingan", "mangekyou_sharingan_eterno"],
  byakugan: ["ativacao_inicial", "byakugan_aprimorado", "byakugan_masterizado"]
};

// Doujutsus da ficha com o estágio mais avançado já comprado: ["Sharingan (Terceiro Tomoe)"].
export function doujutsusDaFicha(ficha, skills) {
  const byId = new Map(skills.map(skill => [skill.id, skill]));
  return [ficha?.doujutsus ?? ficha?.doujutsu ?? []].flat().map(id => {
    const nome = byId.get(id)?.name || id;
    const estagio = byId.get(ESTAGIOS_DO_DOUJUTSU[id]?.findLast(etapa => Number(byId.get(etapa)?.level) > 0))?.name;
    if (!estagio) return nome;
    return estagio.includes(nome) ? estagio : `${nome} (${estagio})`;
  });
}

// Lugar escolhido no começo: assentamento do errante, vila do clã ou, em clã global, o bairro da região.
export function filiacaoDaFicha(ficha, zonas, assentamentos, bairros) {
  const origem = ficha?.origem;
  if (!origem) return "—";
  const regiao = zonas?.areas.find(area => area.id === origem.area)?.nome;
  if (origem.tipo === "errante") {
    const lugar = assentamentos?.find(item => item.area === origem.area)?.name || regiao;
    return lugar ? `Errante - ${lugar}` : "Errante";
  }
  const ponto = zonas?.clas_pontos.find(item => item.cla === ficha.cla);
  if (ponto) return ponto.nome_local;
  const global = !zonas?.clas_errantes?.some(item => item.cla === ficha.cla);
  return (global && bairros?.find(item => item.area === origem.area)?.name) || regiao || "—";
}

function patente(id, niveis, familias) {
  const [ramo, , nomes] = RAMOS[id];
  const nome = id === "invocacao_menor" && familias.length
    ? PATENTES_DA_KUCHIYOSE[familias[0].rankIdx]
    : nomes[Math.min(nomes.length, NIVEIS_DA_PATENTE.filter(minimo => niveis >= minimo).length) - 1];
  return nome.endsWith(ramo) ? nome : `${nome} (${ramo})`;
}

// Níveis comprados em cada ramo, ajustados pelos atributos. Devolve [principal, secundária], só com as que existirem.
export function getSheetSpecialty(skills, atributos, familias = []) {
  const byId = new Map(skills.map(skill => [skill.id, skill]));
  const ramos = new Map();
  for (const skill of skills) {
    const level = Number(skill.level);
    if (!Number.isFinite(level) || level <= 0) continue;
    const seen = new Set();
    for (let atual = skill; atual && !seen.has(atual.id); atual = byId.get(atual.parent)) {
      seen.add(atual.id);
      if (!RAMOS[atual.id] && !CATEGORIAS.has(String(atual.parent).toLowerCase())) continue;
      ramos.set(atual.id, (ramos.get(atual.id) ?? 0) + level);
      break;
    }
  }
  if (ramos.has(ESPACO)) {
    const caminho = CAMINHOS_DO_ESPACO.reduce((maior, id) => (ramos.get(id) ?? 0) > (ramos.get(maior) ?? 0) ? id : maior);
    ramos.set(caminho, (ramos.get(caminho) ?? 0) + ramos.get(ESPACO));
    ramos.delete(ESPACO);
  }
  if (ramos.size === 1 && ramos.has(FUNDAMENTOS)) return ["Despertar do Chakra (Fundamentos)"];
  ramos.delete(FUNDAMENTOS);
  return [...ramos].map(([id, niveis]) => ({
    nome: RAMOS[id] ? patente(id, niveis, familias) : (byId.get(id).name || id),
    pontos: niveis * afinidade(RAMOS[id]?.[1], atributos)
  })).sort((a, b) => b.pontos - a.pontos || a.nome.localeCompare(b.nome, "pt-BR")).slice(0, 2).map(({ nome }) => nome);
}

function sheetDetails({ specialty: [principal = "—", secundaria = "—"], familias = [], doujutsus = [], affiliation }) {
  return [["Especialidade", principal], ["Especialidade secundária", secundaria],
    ...(familias.length ? [["Invocação", linhaDasFamilias(familias)]] : []),
    ...(doujutsus.length ? [["Doujutsu", doujutsus.join(", ")]] : []), ["Rank", "-"], ["Filiação", affiliation]];
}

export function formatSheetText(sheet) {
  const { name, summary, attributesLabel, attributes, resources } = sheet;
  return [
    `FICHA SHINOBI — ${name}`,
    summary,
    ...sheetDetails(sheet).map(([label, value]) => `${label}: ${value}`),
    "",
    attributesLabel,
    ...attributes.map(({ code, name, value, modifier }) => `${code === name ? code : `${code} — ${name}`}: ${value}${modifier ? ` ${modifier}` : ""}`),
    ...(resources.length ? ["", "Recursos derivados", ...resources.map(([name, value]) => `${name}: ${value}`)] : []),
    ...(sheet.skills ? ["", "Skills", ...(sheet.skills.length
      ? sheet.skills.flatMap(({ name, level, max, linhas }) => [`- ${name} — nível ${level}${max ? `/${max}` : ""}`, ...linhas.map(linha => `  ${linha}`), ""]).slice(0, -1) : ["Nenhuma"])] : []),
    ...(sheet.jutsus ? ["", "Jutsus", ...(sheet.jutsus.length ? sheet.jutsus.map(jutsu => `- ${jutsu}`) : ["Nenhum registrado"])] : []),
    ...(sheet.armadilhas?.length ? ["", "Armadilhas", ...sheet.armadilhas.map(armadilha => `- ${armadilha}`)] : []),
    ...(sheet.caes ?? []).flatMap(cao => ["", `EXTRA — Parceiro canino: ${cao.name}`, cao.summary,
      ...[...cao.attributes, ...cao.resources].map(([name, value]) => `${name}: ${value}`)])
  ].join("\n");
}

// Confere o arquivo e abre o enquadramento. Cancelar também cai no erro, com a mensagem para a tela.
export async function prepareAvatar(file) {
  if (file.size > 10 * 1024 * 1024) throw new Error("Escolha uma imagem de até 10 MB.");
  const signature = new Uint8Array(await file.slice(0, 8).arrayBuffer());
  const png = [137, 80, 78, 71, 13, 10, 26, 10];
  const isPng = png.every((byte, index) => signature[index] === byte);
  const isJpeg = signature[0] === 255 && signature[1] === 216 && signature[2] === 255;
  if (!isPng && !isJpeg) throw new Error("Escolha uma imagem JPG ou PNG válida.");

  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode().catch(() => {
      throw new Error("Não foi possível abrir essa imagem. Escolha outro JPG ou PNG.");
    });
    const foto = await enquadrarFoto(image);
    if (!foto) throw new Error("Foto não alterada.");
    return foto;
  } finally {
    URL.revokeObjectURL(url);
  }
}

// Faixa extra abaixo da ficha, só para quem tem parceiro canino.
async function drawCao(ctx, cao, cor) {
  ctx.textAlign = "left";
  ctx.fillStyle = cor.borda;
  ctx.fillRect(52, 1040, 976, 3);
  ctx.fillStyle = cor.apoio;
  ctx.font = "600 22px system-ui";
  ctx.fillText("Extra · Parceiro canino", 52, 1086);
  ctx.fillStyle = cor.tinta;
  ctx.font = "bold 42px Georgia";
  ctx.fillText(cao.name, 52, 1134, 710);
  ctx.font = "20px system-ui";
  ctx.fillText(cao.summary, 52, 1166, 710);

  ctx.textAlign = "center";
  cao.attributes.forEach(([code, value], index) => {
    const x = 52 + index % 4 * 179;
    const y = 1186 + Math.floor(index / 4) * 54;
    ctx.fillStyle = cor.faixa;
    ctx.fillRect(x, y, 168, 46);
    ctx.fillStyle = cor.sigla;
    ctx.font = "bold 20px system-ui";
    ctx.fillText(code, x + 50, y + 30);
    ctx.fillStyle = cor.tinta;
    ctx.font = "bold 22px system-ui";
    ctx.fillText(value, x + 120, y + 30);
  });

  ctx.fillStyle = cor.borda;
  ctx.fillRect(800, 1062, 228, 228);
  ctx.fillStyle = cor.fundoFoto;
  ctx.fillRect(806, 1068, 216, 216);
  ctx.fillStyle = cor.selo;
  ctx.font = "80px serif";
  ctx.fillText("犬", 914, 1205);
  if (/^data:image\/(jpeg|png);base64,/.test(cao.foto ?? "")) {
    const foto = new Image();
    foto.src = cao.foto;
    await foto.decode().then(() => ctx.drawImage(foto, 806, 1068, 216, 216), () => {});
  }

  cao.resources.forEach(([name, value], index) => {
    const x = 52 + index * 246;
    ctx.fillStyle = cor.faixa;
    ctx.fillRect(x, 1312, 230, 76);
    ctx.fillStyle = cor.tinta;
    ctx.font = "20px system-ui";
    ctx.fillText(name, x + 115, 1342);
    ctx.font = "bold 25px system-ui";
    ctx.fillText(value, x + 115, 1374);
  });
}

const coresDaFicha = { borda:"#668572", papel:"#f2eedc", apoio:"#536255", tinta:"#263e34", faixa:"#e1e5d0", fundoFoto:"#dedfc9", selo:"#a33c4e", sigla:"#6f3744", linha:"#bcc6af" };
const coresDoCartaz = { borda:"#4a2f16", papel:"#d6b985", apoio:"#7a1d12", tinta:"#33210f", faixa:"#8a5a262e", fundoFoto:"#c9a86f", selo:"#7a1d12", sigla:"#7a1d12", linha:"#5b3c1c80" };

function drawAP(ctx, { nome, pontos, titulo, sigla = "AP" }, y, cor) {
  ctx.fillStyle = cor.faixa;
  ctx.fillRect(800, y, 228, 52);
  ctx.textAlign = "left";
  ctx.fillStyle = cor.tinta;
  ctx.font = "bold 16px system-ui";
  let vila = nome;
  while (ctx.measureText(vila).width > 206) vila = `${vila.replace(/…$/, "").slice(0, -1).trimEnd()}…`;
  ctx.fillText(vila, 811, y + 21);
  ctx.font = "16px system-ui";
  ctx.fillText(titulo, 811, y + 42, 120);
  ctx.textAlign = "right";
  ctx.fillStyle = cor.sigla;
  ctx.font = "bold 20px system-ui";
  ctx.fillText(`${sigla} ${pontos}`, 1017, y + 43);
  ctx.textAlign = "center";
}

// Nukenin: papel velho manchado e "PROCURADO" na diagonal, do canto inferior esquerdo ao superior direito.
function drawPergaminho(ctx, altura) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(12, 12, 1056, altura - 24);
  ctx.clip();
  // Manchas sempre iguais: a mesma ficha gera a mesma imagem.
  let semente = 7;
  const sorte = () => (semente = semente * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 150; i++) {
    const x = sorte() * 1080, y = sorte() * altura, raio = 20 + sorte() * 150;
    const mancha = ctx.createRadialGradient(x, y, 0, x, y, raio);
    const tom = sorte() < .6 ? "107,67,27" : "240,216,165";
    mancha.addColorStop(0, `rgba(${tom},${.05 + sorte() * .11})`);
    mancha.addColorStop(1, `rgba(${tom},0)`);
    ctx.fillStyle = mancha;
    ctx.fillRect(x - raio, y - raio, raio * 2, raio * 2);
  }
  for (const [x0, y0, x1, y1] of [[0, 0, 90, 0], [1080, 0, 990, 0], [0, 0, 0, 90], [0, altura, 0, altura - 90]]) {
    const borda = ctx.createLinearGradient(x0, y0, x1, y1);
    borda.addColorStop(0, "rgba(74,47,22,.75)");
    borda.addColorStop(1, "rgba(74,47,22,0)");
    ctx.fillStyle = borda;
    ctx.fillRect(0, 0, 1080, altura);
  }
  ctx.translate(540, altura / 2);
  ctx.rotate(-Math.atan2(altura, 1080));
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "bold 200px Georgia, serif";
  ctx.fillStyle = "rgba(122,29,18,.17)";
  ctx.fillText("PROCURADO", 0, 0, Math.hypot(1080, altura) - 190);
  ctx.restore();
}

// A bandana riscada fica presa embaixo da foto.
async function drawBandana(ctx, marca) {
  const url = URL.createObjectURL(new Blob([marca], { type:"image/svg+xml" }));
  try {
    const bandana = new Image();
    bandana.src = url;
    await bandana.decode();
    ctx.save();
    ctx.translate(914, 278);
    ctx.rotate(-.07);
    ctx.drawImage(bandana, -75, -35, 150, 70);
    ctx.restore();
  } finally {
    URL.revokeObjectURL(url);
  }
}

// Ano-mês-dia, na hora do aparelho: em ordem de nome, as fichas ficam na ordem da evolução.
export function nomeDoArquivoDaFicha(nome, extensao, quando = new Date()) {
  const filename = nome.replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "");
  const data = [quando.getFullYear(), quando.getMonth() + 1, quando.getDate()]
    .map(parte => String(parte).padStart(2, "0")).join("-");
  return `ficha-${filename || "shinobi"}_${data}.${extensao}`;
}

export async function downloadSheetImage(sheet, radar) {
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  // Invocação e Doujutsu só aparecem para quem tem: cada linha a mais aumenta a imagem.
  const detalhes = sheetDetails(sheet);
  // A AP de cada vila fica entre a foto e o quadro TEC, que desce quando falta espaço.
  const vilas = sheet.ap ?? [];
  const topoAP = sheet.procurado ? 322 : 292;
  const descida = Math.max((detalhes.length - 4) * 35, vilas.length ? topoAP + vilas.length * 60 - 311 : 0);
  const caes = sheet.caes ?? [];
  canvas.height = 1080 + descida + (caes.length ? 340 + (caes.length - 1) * 372 : 0);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas indisponível");

  const radarCopy = radar.cloneNode(true);
  radarCopy.setAttribute("width", "400");
  radarCopy.setAttribute("height", "400");
  const radarSource = new XMLSerializer().serializeToString(radarCopy);
  const radarUrl = URL.createObjectURL(new Blob([radarSource], { type: "image/svg+xml" }));
  try {
    const image = new Image();
    image.src = radarUrl;
    await image.decode();

    const cor = sheet.procurado ? coresDoCartaz : coresDaFicha;
    ctx.fillStyle = cor.borda;
    ctx.fillRect(0, 0, 1080, canvas.height);
    ctx.fillStyle = cor.papel;
    ctx.fillRect(12, 12, 1056, canvas.height - 24);
    if (sheet.procurado) drawPergaminho(ctx, canvas.height);
    ctx.fillStyle = cor.apoio;
    ctx.font = "600 22px system-ui";
    ctx.fillText(sheet.procurado ? `Nukenin · Procurado por ${sheet.procurado.vilas}` : "Ficha Shinobi", 52, 62, 710);
    ctx.fillStyle = cor.tinta;
    ctx.font = "bold 52px Georgia";
    ctx.fillText(sheet.name, 52, 119, 710);
    ctx.font = "22px system-ui";
    ctx.fillText(sheet.summary, 52, 157, 710);

    detalhes.forEach(([label, value], index) => {
      const y = 178 + index * 35;
      ctx.fillStyle = cor.faixa;
      ctx.fillRect(52, y, 705, 29);
      ctx.fillStyle = cor.tinta;
      ctx.font = "bold 18px system-ui";
      ctx.fillText(label, 64, y + 21);
      ctx.font = "20px system-ui";
      ctx.fillText(value, 300, y + 22, 445);
    });

    ctx.fillStyle = cor.borda;
    ctx.fillRect(800, 52, 228, 228);
    ctx.fillStyle = cor.fundoFoto;
    ctx.fillRect(806, 58, 216, 216);
    ctx.textAlign = "center";
    ctx.fillStyle = cor.selo;
    ctx.font = "80px serif";
    ctx.fillText("忍", 914, 195);
    if (/^data:image\/(jpeg|png);base64,/.test(sheet.avatar ?? "")) {
      const avatar = new Image();
      avatar.src = sheet.avatar;
      await avatar.decode().then(() => {
        ctx.drawImage(avatar, 806, 58, 216, 216);
      }, () => {});
    }

    if (sheet.procurado) await drawBandana(ctx, sheet.procurado.marca);

    vilas.forEach((vila, index) => drawAP(ctx, vila, topoAP + index * 60, cor));

    ctx.translate(0, descida);
    sheet.resources.forEach(([name, value], index) => {
      const x = 52 + index * 246;
      ctx.fillStyle = cor.faixa;
      ctx.fillRect(x, 321, 230, 92);
      ctx.fillStyle = cor.tinta;
      ctx.font = "20px system-ui";
      ctx.fillText(name, x + 115, 356);
      ctx.font = "bold 27px system-ui";
      ctx.fillText(value, x + 115, 392);
    });

    ctx.textAlign = "left";
    ctx.fillStyle = cor.tinta;
    ctx.font = "bold 30px Georgia";
    const offset = sheet.resources.length ? 160 : 95;
    ctx.fillText(sheet.attributesLabel, 52, 340 + offset);
    sheet.attributes.forEach(({ code, name, value, modifier }, index) => {
      const y = 388 + index * 53 + offset;
      ctx.fillStyle = cor.sigla;
      ctx.font = "bold 20px system-ui";
      ctx.fillText(code, 52, y);
      ctx.fillStyle = cor.tinta;
      ctx.font = "20px system-ui";
      if (code !== name) ctx.fillText(name, 113, y, 300);
      ctx.textAlign = "right";
      if (modifier) {
        ctx.font = "20px system-ui";
        ctx.fillText(modifier, 490, y);
      }
      ctx.font = "bold 22px system-ui";
      ctx.fillText(value, modifier ? 440 : 490, y);
      ctx.textAlign = "left";
      ctx.fillStyle = cor.linha;
      ctx.fillRect(52, y + 12, 438, 1);
    });
    ctx.drawImage(image, 538, 326 + offset, 478, 478);
    ctx.textAlign = "center";
    ctx.fillStyle = cor.apoio;
    ctx.font = "18px system-ui";
    ctx.fillText(sheet.scaleLabel, 777, 835 + offset);
    for (const cao of caes) {
      await drawCao(ctx, cao, cor);
      ctx.translate(0, 372);
    }
  } finally {
    URL.revokeObjectURL(radarUrl);
  }

  // As manchas do pergaminho deixam o PNG umas 8 vezes mais pesado; em JPEG o cartaz fica leve.
  const [formato, extensao] = sheet.procurado ? ["image/jpeg", "jpg"] : ["image/png", "png"];
  const arquivo = await new Promise(resolve => canvas.toBlob(resolve, formato, .92));
  if (!arquivo) throw new Error("Falha ao gerar a imagem");

  const url = URL.createObjectURL(arquivo);
  const link = document.createElement("a");
  link.href = url;
  link.download = nomeDoArquivoDaFicha(sheet.name, extensao);
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}
