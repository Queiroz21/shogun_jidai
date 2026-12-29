// Quantas leituras cada página gasta no banco. Se um teste daqui falhar, a mudança faz o site gastar mais da cota grátis.
// Conta os documentos que chegam ao navegador; as leituras que as regras fazem por dentro não aparecem.
import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import { ate, criarConta, encerrar, ficha, gravar, janela, limpar } from "./base.mjs";

const VILAS = 20, ANTIGAS = 60, ATIVAS = 10;
let lider, morador;
before(async () => {
  await limpar();
  await criarConta("chefe", { admin:true });
  lider = await criarConta("lider");
  morador = await criarConta("morador");
  const lote = [];
  for (let i = 0; i < ANTIGAS; i++) { const { atributosBase, ...antiga } = ficha(`antiga${i}`, { progressionStatus:"legacy_frozen" }); lote.push(gravar(`fichas/antiga${i}`, antiga)); }
  for (let i = 0; i < ATIVAS; i++) lote.push(gravar(`fichas/ativa${i}`, ficha(`ativa${i}`)));
  for (let i = 0; i < VILAS; i++) {
    lote.push(gravar(`map_locations/vila${i}`, { type:"vila", scale:"povoado", name:`Vila ${i}`, x:20 + i, y:50, creatorId:lider, creatorNick:"lider", color:"azul", visible:true, description:"Vila de teste." }),
      gravar(`vila_listas/vila${i}`, { members:i ? [] : [morador], memberNicks:i ? [] : ["morador"], vices:[], convidados:[], convidadosNicks:[], convidadosPor:[], convidadosPorId:[] }));
  }
  for (let i = 0; i < 40; i++) lote.push(gravar(`xp_logs/log${i}`, { requestId:`pedido${i}`, playerId:lider, playerNick:"lider", xpAmount:5, dateAdded:new Date() }),
    gravar(`xp_requests/pedido${i}`, { requesterId:lider, requesterNick:"lider", status:"completed", sceneUrl:"https://exemplo.local", summary:"x", createdAt:new Date(), participants:[{ id:lider, nick:"lider", status:"evaluated", xpGranted:5 }] }));
  await Promise.all(lote);
});
after(encerrar);

// Abre a página e espera o banco ficar quieto por 2 segundos.
async function medir(j, endereco) {
  let total = 0, ultimo = Date.now();
  const contar = mensagem => {
    const texto = mensagem.text();
    if (!/Firestore/.test(texto)) return;
    ultimo = Date.now();
    if (/received/.test(texto)) total += texto.match(/"(documentChange|found|missing)":/g)?.length ?? 0;
  };
  j.pagina.on("console", contar);
  await j.abrir(endereco);
  await new Promise(resolve => setTimeout(resolve, 1500));
  while (Date.now() - ultimo < 2000) await new Promise(resolve => setTimeout(resolve, 100));
  j.pagina.off("console", contar);
  console.log(`# ${endereco}: ${total} documentos`);
  return total;
}
const abrir = nome => janela(nome, { registro:true });

test("a ADM abre o mapa sem conferir todas as vilas", async () => {
  const j = await abrir("chefe");
  const total = await medir(j, "mapa.html");
  assert.ok(total < VILAS * 3, `mapa ${total}`);
  await j.fechar();
});
test("o painel da ADM não lê o histórico nem os itens dos aprovados ao abrir", async () => {
  const j = await abrir("chefe");
  const total = await medir(j, "admin.html");
  assert.ok(total <= ANTIGAS + ATIVAS + 3 + 40 + 25, `painel ${total}`);
  await j.fechar();
});
test("Perfil e Solicitar XP não leem as fichas congeladas", async () => {
  const j = await abrir("morador");
  const perfil = await medir(j, "perfil.html"), pedido = await medir(j, "solicitar_xp.html");
  assert.ok(perfil < ANTIGAS, `perfil ${perfil}`);
  assert.ok(pedido < ATIVAS + 15, `solicitar_xp ${pedido}`);
  await j.fechar();
});
test("os avisos não procuram as vilas de novo em cada página", async () => {
  const j = await abrir("morador");
  await medir(j, "regras.html");
  const segunda = await medir(j, "regras.html");
  assert.ok(segunda <= 12, `segunda página ${segunda}`);
  await j.fechar();
});
test("aviso já recebido não é lido de novo em cada página, e o novo aparece", async () => {
  const leitor = await criarConta("leitor");
  const aviso = (n, em) => gravar(`notifications/leitor${n}`, { receiverId:leitor, title:`Aviso ${n}`, message:"x", read:false, createdAt:em });
  for (let n = 0; n < 12; n++) await aviso(n, new Date(Date.now() - (20 - n) * 60000));
  const j = await abrir("leitor");
  await medir(j, "regras.html");
  const segunda = await medir(j, "regras.html");
  assert.ok(segunda <= 5, `segunda página ${segunda}`);
  await aviso("novo", new Date());
  await ate(() => j.pagina.evaluate(chave => JSON.parse(localStorage.getItem(chave)).avisos[0].title === "Aviso novo", `shogun-jidai:avisos:${leitor}:${leitor}`), "aviso novo com a página aberta");
  await aviso("outro", new Date());
  await j.abrir("perfil.html#profile-panel-notificacoes");
  await ate(async () => { const texto = await j.pagina.textContent("#profile-panel-notificacoes"); return /Aviso outro/.test(texto) && /Aviso novo/.test(texto) && /Aviso 11/.test(texto); }, "avisos novos e antigos na aba");
  await j.fechar();
});
test("o mapa reaberto não lê os lugares de novo, e a mudança da ADM aparece", async () => {
  const j = await abrir("morador");
  await medir(j, "mapa.html");
  const segunda = await medir(j, "mapa.html");
  assert.ok(segunda < VILAS, `segundo mapa ${segunda}`);
  assert.equal(await j.pagina.evaluate(uid => JSON.parse(localStorage.getItem(`shogun-jidai:lugares:${uid}`)).lugares.some(lugar => lugar.members), morador), false);
  await gravar("map_locations/vila0", { type:"vila", scale:"povoado", name:"Vila Trocada", x:20, y:50, creatorId:lider, creatorNick:"lider", color:"azul", visible:true });
  await j.pagina.evaluate(chave => localStorage.setItem(chave, JSON.stringify({ ...JSON.parse(localStorage.getItem(chave)), ate:1 })), `shogun-jidai:lugares:${morador}`);
  await j.abrir("mapa.html");
  await ate(() => j.pagina.evaluate(chave => JSON.parse(localStorage.getItem(chave)).lugares.some(lugar => lugar.name === "Vila Trocada"), `shogun-jidai:lugares:${morador}`), "lista vencida lida de novo");
  await j.fechar();
});
test("a página inicial da Wiki não lê os Ranks; a seção Jutsus lê uma vez", async () => {
  for (let i = 0; i < 30; i++) await gravar(`wiki_jutsu_ranks/teste${i}`, { rank:"D", historyId:"x" });
  const j = await abrir(null);
  assert.ok(await medir(j, "index.html") < 30, "início");
  const lista = () => j.pagina.evaluate(() => JSON.parse(localStorage.getItem("shogun-jidai-ranks-aprovados")));
  assert.equal(await lista(), null);
  await j.pagina.click("#catalog-jutsus");
  await ate(async () => (await lista())?.entries.length === 30, "Ranks lidos na seção Jutsus");
  // Passada a hora, a quantidade é conferida: com um Rank a mais, a lista é lida de novo.
  await j.pagina.evaluate(() => { const chave = "shogun-jidai-ranks-aprovados"; localStorage.setItem(chave, JSON.stringify({ ...JSON.parse(localStorage.getItem(chave)), expiresAt:1 })); });
  await gravar("wiki_jutsu_ranks/mais-um", { rank:"C", historyId:"x" });
  await medir(j, "clas.html");
  await medir(j, "index.html#jutsus");
  await ate(async () => (await lista()).entries.length === 31, "lista atualizada");
  await j.fechar();
});
