// O que as regras do banco precisam recusar, mesmo quando o pedido não vem das páginas do site.
import test, { after, before } from "node:test";
import { assertFails, assertSucceeds } from "@firebase/rules-unit-testing";
import { collection, deleteDoc, doc, getDocs, serverTimestamp, setDoc, updateDoc, writeBatch } from "firebase/firestore";
import { comoConta, encerrar, ficha, gravar, limpar } from "./base.mjs";

const id = letra => letra.repeat(20);
const espada = { nome:"Espada", descricao:"", icone:"", preco:1000, ranking:"E", type:"Arma", quantidade:3 };
let db;
before(async () => {
  await limpar();
  for (const uid of ["eu", "outro", "chefe"]) {
    await gravar(`fichas/${uid}`, ficha(uid, { ryous:1000, ...(uid === "chefe" ? { admin:true } : {}) }));
    await gravar(`user_account_links/${uid}`, { primaryUID:uid, fichas:[uid] });
    await gravar(`player_inventory/${uid}/items/${id("a")}`, espada);
  }
  await gravar("account_invites/outro", { codigo:"a".repeat(32) });
  await gravar(`player_inventory/eu/items/${id("v")}`, { ...espada, forSale:true, listingId:id("L") });
  await gravar(`market_listings/${id("L")}`, { sellerId:"eu", itemName:"Espada", status:"active", precoVenda:10, quantidade:3, inventoryItemIds:[id("v")] });
  await gravar(`market_listings/${id("O")}`, { sellerId:"outro", itemName:"Espada", status:"active", precoVenda:10, quantidade:3, inventoryItemIds:[id("a")] });
  await vila();
  db = comoConta("eu");
});
const listas = (members, vices) => gravar("vila_listas/vila", { members, memberNicks:members.map(n => `${n} N`), vices, convidados:[], convidadosNicks:[], convidadosPor:[], convidadosPorId:[] });
const vila = async () => { await gravar("map_locations/vila", { type:"vila", name:"Vila", creatorId:"outro" }); await listas(["ana", "eu", "bia"], ["ana", "eu"]); };
after(encerrar);

const minha = dados => updateDoc(doc(db, "fichas/eu"), dados);
const item = (letra, dados) => setDoc(doc(db, `player_inventory/eu/items/${id(letra)}`), dados);
const lote = async montar => { const b = writeBatch(db); montar(b); await b.commit(); };
const sair = dados => updateDoc(doc(db, "vila_listas/vila"), dados);
const recusas = {
  "sair da vila mexendo nos outros membros":[() => sair({ members:["ana", "bia"], memberNicks:["X", "Y"], vices:["ana"] }),
    () => sair({ members:["ana", "bia"], memberNicks:["bia N", "ana N"], vices:["ana"] }), () => sair({ members:["ana", "chefe"], memberNicks:["ana N", "bia N"], vices:["ana"] }),
    () => sair({ members:["bia", "ana"], memberNicks:["bia N", "ana N"], vices:["ana"] }), () => sair({ members:["ana", "bia"], memberNicks:["ana N", "bia N"], vices:[] })],
  "gravar na lista antiga de ofertas":[() => setDoc(doc(db, "market_offers/x"), { sellerId:"eu", status:"pending" })],
  "dar XP, ryous, nível ou pontos a si mesmo":[() => minha({ xp:99999 }), () => minha({ ryous:99999 }), () => minha({ nivel:50 }),
    () => minha({ pontos:99 }), () => minha({ nivel:5, pontos:10 })],
  "virar ADM, trocar clã, nick, invocações ou skills":[() => minha({ admin:true }), () => minha({ cla:"Uchiha" }), () => minha({ nick:"<img>" }),
    () => minha({ Familia_Invocação:["x"] }), () => minha({ skills:{ x:5 } }), () => minha({ doujutsus:["sharingan"] })],
  "ganhar ryous refazendo o kit inicial":[() => minha({ ryous:10000, kitInicial:{ arma:"y", armadura:"y" } })],
  "pôr a ficha de outro no próprio vínculo":[() => updateDoc(doc(db, "user_account_links/eu"), { fichas:["eu", "outro"] }),
    () => updateDoc(doc(db, "user_account_links/eu"), { primaryUID:"outro" }), () => updateDoc(doc(db, "user_account_links/outro"), { fichas:["outro", "eu"] }),
    () => setDoc(doc(comoConta("novato"), "user_account_links/novato"), { primaryUID:"outro", fichas:["novato"] }),
    () => setDoc(doc(comoConta("novato"), "user_account_links/novato"), { primaryUID:"novato", fichas:["novato", "outro"] })],
  "entrar no vínculo de outro com código errado ou ler o código dele":[() => setDoc(doc(db, "account_invites/outro/usos/eu"), { codigo:"b".repeat(32) }),
    () => getDocs(collection(db, "account_invites"))],
  "mexer na ficha ou na bolsa de outro":[() => updateDoc(doc(db, "fichas/outro"), { ryous:0 }), () => updateDoc(doc(db, "fichas/chefe"), { ryous:0 }),
    () => deleteDoc(doc(db, `player_inventory/outro/items/${id("a")}`)), () => updateDoc(doc(db, `player_inventory/outro/items/${id("a")}`), { vendido:true, soldTo:"eu" })],
  "criar item do nada":[() => item("n", espada), () => item("n", { ...espada, ranking:"S" }), () => item("n", { ...espada, divididoDe:id("a") }),
    () => item("n", { ...espada, type:"Bento", ingredientes:[id("a"), id("v")], quantidade:1 }), () => item("n", { ...espada, vilaRoubada:"x" }),
    () => item("n", { ...espada, type:"Bento", quantidade:1, cenaId:"x", missaoId:"x", catalogId:"x" })],
  "comprar no balcão pagando menos":[() => lote(b => { b.update(doc(db, "fichas/eu"), { ryous:999, ultimaCompra:id("n") });
    b.set(doc(db, `player_inventory/eu/items/${id("n")}`), { ...espada, type:"Material", preco:1, quantidade:1, compradoEm:"x", adquiridoEm:serverTimestamp() }); })],
  "aumentar quantidade ou rank de um item":[() => updateDoc(doc(db, `player_inventory/eu/items/${id("a")}`), { quantidade:99 }),
    () => updateDoc(doc(db, `player_inventory/eu/items/${id("a")}`), { ranking:"S" })],
  "dividir uma pilha ficando com as duas":[() => lote(b => { b.update(doc(db, `player_inventory/eu/items/${id("a")}`), { quantidade:2, divisao:id("n") });
    b.set(doc(db, `player_inventory/eu/items/${id("n")}`), { ...espada, quantidade:3, divididoDe:id("a") }); })],
  "anunciar item que não tem":[() => setDoc(doc(db, `market_listings/${id("F")}`), { sellerId:"eu", itemName:"Falso", status:"active", precoVenda:10, quantidade:9, inventoryItemIds:[id("z")] })],
  "adulterar anúncio ativo: preço, quantidade, apagar ou soltar o item":[() => updateDoc(doc(db, `market_listings/${id("L")}`), { precoVenda:1 }),
    () => updateDoc(doc(db, `market_listings/${id("L")}`), { quantidade:99 }), () => deleteDoc(doc(db, `market_listings/${id("L")}`)),
    () => updateDoc(doc(db, `player_inventory/eu/items/${id("v")}`), { forSale:false, listingId:null }), () => deleteDoc(doc(db, `player_inventory/eu/items/${id("v")}`))],
  "mexer no anúncio de outro ou aprovar venda":[() => updateDoc(doc(db, `market_listings/${id("O")}`), { status:"removed" }),
    () => updateDoc(doc(db, `market_listings/${id("O")}`), { status:"sold" })],
  "comprar de outro sem pagar":[() => lote(b => { b.update(doc(db, `market_listings/${id("O")}`), { status:"pending", pendingBuyer:"eu", pendingTransaction:id("t") });
    b.set(doc(db, `market_transactions/${id("t")}`), { listingId:id("O"), buyerId:"eu", sellerId:"outro", price:10, quantidade:1, status:"pending" }); })],
};
for (const [nome, tentativas] of Object.entries(recusas)) {
  test(`recusa: ${nome}`, async t => {
    for (const [i, tentar] of tentativas.entries()) await t.test(String(i + 1), () => assertFails(tentar()));
  });
}
const pedidoJutsu = (n, jutsu) => setDoc(doc(db, `xp_requests/j${n}`), { requesterId:"eu", requesterFichaId:"eu", requesterNick:"eu", sceneUrl:"https://x", summary:"x",
  participants:[], status:"pending", jutsu:{ articleId:"x", nome:"X", descricao:"", aprendizes:["eu"], status:"pending", ...jutsu } });
test("pedido de jutsu: aceita a fonte e os fillers, recusa valores fora da lista", async () => {
  await assertSucceeds(pedidoJutsu(1, {}));
  await assertSucceeds(pedidoJutsu(2, { fonte:"pergaminho", origem:"Usul", treinos:["https://y"] }));
  for (const [i, ruim] of [{ fonte:"outra" }, { treinos:Array(11).fill("https://y") }, { origem:"x".repeat(81) }, { status:"approved" }, { extra:1 }].entries()) {
    await assertFails(pedidoJutsu(10 + i, ruim));
  }
});
test("o jogador continua podendo gastar ryous e usar um item da pilha", async () => {
  await assertSucceeds(minha({ ryous:900 }));
  await assertSucceeds(updateDoc(doc(db, `player_inventory/eu/items/${id("a")}`), { quantidade:2 }));
});
test("o membro sai da vila de qualquer lugar da lista", async () => {
  for (const lista of [["ana", "eu", "bia"], ["eu", "ana"], ["ana", "eu"], ["eu"]]) {
    await listas(lista, ["eu"]);
    const resto = lista.filter(n => n !== "eu");
    await assertSucceeds(sair({ members:resto, memberNicks:resto.map(n => `${n} N`), vices:[] }));
  }
});

test("ficha do jutsu na Wiki: descrição longa só passa se já estava gravada", async () => {
  const adm = comoConta("chefe"), longa = "x".repeat(6200);
  const por = (nome, descricao) => setDoc(doc(adm, `wiki_jutsu_fichas/${nome}`), { nome:"X", custo:5, custoRank:"E", manutencao:0, naturezas:[], tipos:[],
    novo:false, descricao, atualizadoEm:serverTimestamp(), atualizadoPor:"chefe" });
  await assertFails(por("nova", longa));
  await assertSucceeds(por("nova", "curta"));
  await assertFails(por("nova", longa));
  await gravar("wiki_jutsu_fichas/antiga", { descricao:longa });
  await assertSucceeds(por("antiga", longa));
  await assertFails(por("antiga", `${longa}y`));
});
