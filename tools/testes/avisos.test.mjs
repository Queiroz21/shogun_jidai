// Avisos de resposta errada do Shogunito: o jogador só cria os próprios e a staff valida.
import test, { after, before } from "node:test";
import { assertFails, assertSucceeds } from "@firebase/rules-unit-testing";
import { collection, deleteDoc, doc, getDoc, getDocs, query, serverTimestamp, setDoc, updateDoc, where } from "firebase/firestore";
import { comoConta, encerrar, ficha, gravar, limpar } from "./base.mjs";

const aviso = (dados = {}) => ({ uid:"eu", fichaId:"eu", origem:"ia", status:"pendente", criadoEm:serverTimestamp(), pergunta:"p", resposta:"r", comentario:"", ...dados });
const em = (conta, id) => doc(comoConta(conta), `shogunito_avisos/${id}`);
before(async () => {
  await limpar();
  for (const uid of ["eu", "outro", "chefe"]) {
    await gravar(`fichas/${uid}`, ficha(uid, uid === "chefe" ? { admin:true } : {}));
    await gravar(`user_account_links/${uid}`, { primaryUID:uid, fichas:[uid] });
  }
});
after(encerrar);

test("o jogador envia e lê só os próprios avisos", async () => {
  await assertSucceeds(setDoc(em("eu", "eu_0"), aviso()));
  await assertSucceeds(getDocs(query(collection(comoConta("eu"), "shogunito_avisos"), where("uid", "==", "eu"))));
  await assertFails(getDocs(collection(comoConta("eu"), "shogunito_avisos")));
  await assertFails(getDoc(em("outro", "eu_0")));
});
test("aviso forjado é recusado", async () => {
  for (const [id, dados] of [["eu_20", {}], ["outro_1", {}], ["eu_x", {}], ["eu_1", { uid:"outro" }], ["eu_1", { fichaId:"outro" }], ["eu_1", { status:"confirmado" }], ["eu_1", { extra:1 }],
    ["eu_1", { pergunta:"x".repeat(401) }], ["eu_1", { resposta:"x".repeat(1501) }], ["eu_1", { comentario:5 }], ["eu_1", { criadoEm:new Date(0) }]]) await assertFails(setDoc(em("eu", id), aviso(dados)));
});
test("o jogador não valida, não troca nem apaga aviso pendente", async () => {
  await assertFails(setDoc(em("eu", "eu_0"), aviso()));
  await assertFails(updateDoc(em("eu", "eu_0"), { status:"recusado" }));
  await assertFails(deleteDoc(em("eu", "eu_0")));
});
test("a staff valida, e a vaga só reabre depois de encerrada", async () => {
  await assertSucceeds(updateDoc(em("chefe", "eu_0"), { status:"confirmado" }));
  await assertFails(setDoc(em("eu", "eu_0"), aviso()));
  await assertSucceeds(updateDoc(em("chefe", "eu_0"), { status:"corrigido" }));
  await assertSucceeds(setDoc(em("eu", "eu_0"), aviso()));
});
