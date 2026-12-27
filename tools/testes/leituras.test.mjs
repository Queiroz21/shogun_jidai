// Quantas leituras cada página gasta no banco. Se um teste daqui falhar, a mudança faz o site gastar mais da cota grátis.
// Conta os documentos que chegam ao navegador; as leituras que as regras fazem por dentro não aparecem.
import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import { criarConta, encerrar, ficha, gravar, janela, limpar } from "./base.mjs";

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
