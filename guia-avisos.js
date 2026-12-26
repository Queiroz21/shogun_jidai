// Avisos de resposta errada do Shogunito. Ficam pendentes até a staff validar na página da ADM.
import { db } from "./oauth.js";
import { collection, doc, getDocs, query, serverTimestamp, setDoc, where } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

const vagas = 20;

export async function enviarAviso({ uid, fichaId, pergunta, resposta, comentario, origem }) {
  const avisos = collection(db, "shogunito_avisos");
  // Cada conta tem 20 vagas. A vaga volta a ficar livre quando a staff encerra o aviso.
  const meus = await getDocs(query(avisos, where("uid", "==", uid)));
  const ocupadas = new Set(meus.docs.filter(aviso => ["pendente", "confirmado"].includes(aviso.data().status)).map(aviso => aviso.id));
  const livre = Array.from({ length:vagas }, (_, i) => `${uid}_${i}`).find(id => !ocupadas.has(id));
  if (!livre) throw new RangeError("Você já tem 20 avisos em aberto. Espere a staff validar algum.");
  await setDoc(doc(avisos, livre), {
    uid, fichaId, origem, status:"pendente", criadoEm:serverTimestamp(),
    pergunta:pergunta.slice(0, 400), resposta:resposta.slice(0, 1500), comentario:comentario.trim().slice(0, 500)
  });
}
