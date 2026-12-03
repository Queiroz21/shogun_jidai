// oauth.js — Firebase v10+ (VERSÃO FINAL CORRETA)

import { atributosBase, categoriasDeBonus, distribuicaoInicialValida, pontosIniciais, recursosDaFicha, totalDistribuido } from "./ficha-base.js";
import { prepareAvatar } from "./perfil-ficha.js";
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  setPersistence,
  browserSessionPersistence,
  signOut,
  onAuthStateChanged,
  deleteUser
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import {
  getFirestore,
  doc,
  getDoc,
  collection,
  getDocs,
  arrayUnion,
  writeBatch
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

/* =========================================================
   FIREBASE INIT
========================================================= */
const firebaseConfig = {
  apiKey: "AIzaSyC_jD2hYyzfoKNB1IO1_A3H-pUD2Ldph3s",
  authDomain: "shogunjidai-11c32.firebaseapp.com",
  projectId: "shogunjidai-11c32",
  storageBucket: "shogunjidai-11c32.firebasestorage.app",
  messagingSenderId: "889492958090",
  appId: "1:889492958090:web:da6e0761c821c4b480b673"
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

export async function loadLinkedFichaIds(uid) {
  const ownLinks = await getDoc(doc(db, "user_account_links", uid));
  if (!ownLinks.exists()) return [uid];

  const ownData = ownLinks.data() || {};
  const primaryUID = ownData.primaryUID || uid;
  if (primaryUID !== uid) {
    const primaryLinks = await getDoc(doc(db, "user_account_links", primaryUID));
    if (primaryLinks.exists()) {
      return [...new Set([primaryUID, ...(primaryLinks.data().fichas || []), uid])];
    }
  }
  return [...new Set([uid, ...(ownData.fichas || [])])];
}

/* =========================================================
   AUTH — SESSION ONLY (NÃO VAZA ENTRE PCS)
========================================================= */
await setPersistence(auth, browserSessionPersistence);

/* =========================================================
   AUTO LOGOUT POR INATIVIDADE
========================================================= */
let timeout;

function resetTimer() {
  clearTimeout(timeout);
  if (!auth.currentUser) return;
  timeout = setTimeout(async () => {
    await signOut(auth);
    alert("Sessão expirada por inatividade.");
    window.location.href = "index.html";
  }, 30 * 60 * 1000); // 30 min
}

["click", "mousemove", "keydown"].forEach(evt =>
  window.addEventListener(evt, resetTimer)
);

resetTimer();
onAuthStateChanged(auth, resetTimer);

export function observeSession(callback) {
  return onAuthStateChanged(auth, callback);
}

export async function logout() {
  await signOut(auth);
  window.location.href = "index.html";
}

/* =========================================================
   AUTENTICAÇÃO OBRIGATÓRIA
   Todas as páginas de jogo devem chamar requireAuth()
   Redireciona pra login se não estiver autenticado
========================================================= */
export function requireAuth() {
  // Verifica se usuário está logado
  // Páginas protegidas retornam à entrada do portal quando a sessão termina.
  onAuthStateChanged(auth, user => {
    if (!user && !window.location.pathname.endsWith("/index.html") &&
        !window.location.pathname.endsWith("/cadastro.html") &&
        !window.location.pathname.endsWith("/login.html")) {
      window.location.href = "index.html";
    }
  });
}

/* =========================================================
   LOAD CLÃS (CADASTRO)
========================================================= */
const registrationClans = new Map();

async function loadClans() {
  const select = document.getElementById("claSelect");
  if (!select) return;

  try {
    const snap = await getDocs(collection(db, "clas"));
    if (snap.empty) {
      select.options[0].textContent = "Nenhum clã disponível";
      return false;
    }
    registrationClans.clear();
    select.replaceChildren(new Option("Selecione um clã", ""));
    snap.forEach(docSnap => {
      const data = docSnap.data();
      registrationClans.set(docSnap.id, data);
      select.add(new Option(data.nome ?? docSnap.id, docSnap.id));
    });
    const preview = document.getElementById("cla-beneficios");
    select.addEventListener("change", () => {
      const clan = registrationClans.get(select.value);
      const bonuses = Object.entries(categoriasDeBonus)
        .filter(([key]) => Number.isInteger(clan?.[key]) && clan[key] !== 0)
        .map(([key, label]) => `${label} ${clan[key] > 0 ? "+" : ""}${clan[key]}`);
      const doujutsus = Array.isArray(clan?.doujutsus) ? clan.doujutsus.filter(name => typeof name === "string") : [];
      preview.textContent = clan ? [
        clan.regiao && `Região: ${clan.regiao}`,
        bonuses.length && `Bônus da árvore: ${bonuses.join(", ")}`,
        doujutsus.length && `Dōjutsu de linhagem: ${doujutsus.join(", ")}`
      ].filter(Boolean).join(" · ") || "Sem benefícios iniciais estruturados neste registro." : "";
    });
    select.disabled = false;
    return true;
  } catch (error) {
    console.error("Falha ao consultar clãs", error);
    select.options[0].textContent = "Clãs indisponíveis";
    document.getElementById("cla-beneficios").textContent = "Não foi possível carregar os clãs do Firebase. Recarregue a página para tentar novamente.";
    return false;
  }
}

function readBaseAttributes() {
  return Object.fromEntries(Object.keys(atributosBase).map(id => [
    id, document.getElementById(`base-${id}`).valueAsNumber
  ]));
}

function setupBaseAttributes() {
  const grid = document.getElementById("base-grid");
  if (!grid) return;
  for (const [id, name] of Object.entries(atributosBase)) {
    const label = document.createElement("label");
    label.textContent = `${id.toUpperCase()} — ${name}`;
    const input = document.createElement("input");
    Object.assign(input, { id: `base-${id}`, type: "number", min: 0, max: pontosIniciais, step: 1, value: 0 });
    label.append(input);
    grid.append(label);
  }
  const refresh = () => {
    const values = readBaseAttributes();
    const spare = pontosIniciais - totalDistribuido(values);
    document.getElementById("base-saldo").textContent = Number.isFinite(spare)
      ? spare >= 0 ? `${spare} de ${pontosIniciais} pontos disponíveis.` : `Distribuição excedida em ${-spare} pontos.`
      : "Preencha os oito valores. Use 0 para um atributo sem investimento.";
    document.getElementById("base-recursos").textContent = Number.isFinite(spare)
      ? Object.entries(recursosDaFicha(values)).map(([name, value]) => `${name} ${value}`).join(" · ")
      : "";
  };
  grid.addEventListener("input", refresh);
  refresh();
}


/* =========================================================
   LOGIN
========================================================= */
if (document.getElementById("btnLogin")) {
  document.getElementById("btnLogin").onclick = async () => {
    const email = document.getElementById("email").value;
    const senha = document.getElementById("senha").value;

    try {
      const credential = await signInWithEmailAndPassword(auth, email, senha);
      localStorage.setItem("selectedFichaUID", credential.user.uid);
      window.location.href = "arvore_habilidade.html";
    } catch (e) {
      alert("Erro ao logar: " + e.message);
    }
  };
}

/* =========================================================
   CADASTRO + CRIA FICHA
========================================================= */
if (document.getElementById("btnCriar")) {
  const createButton = document.getElementById("btnCriar");
  createButton.onclick = async () => {
    const additionalFicha = new URLSearchParams(location.search).get("mode") === "additional";
    const sessionUser = additionalFicha ? auth.currentUser : null;
    if (additionalFicha && !sessionUser) {
      window.location.href = "login.html";
      return;
    }
    const email = document.getElementById("email").value;
    const senha = document.getElementById("senha").value;
    const nick  = document.getElementById("nick").value.trim();
    const idade = Number(document.getElementById("idade").value);
    const cla   = document.getElementById("claSelect").value;
    const isSecondaryRegistration = !additionalFicha && document.getElementById("tipoCadastro")?.value === "secondary";
    const uidSecundario = isSecondaryRegistration
      ? (document.getElementById("uidSecundario")?.value.trim() || "")
      : "";

    if (!nick || !Number.isInteger(idade) || idade < 1 || idade > 120 || !registrationClans.has(cla)) {
      alert("Preencha nome, idade e clã.");
      return;
    }
    if (!additionalFicha && (!email || senha.length < 6)) {
      alert("Preencha email e senha (mínimo de 6 caracteres).");
      return;
    }
    const atributos = readBaseAttributes();
    if (!distribuicaoInicialValida(atributos)) {
      alert(`Distribua exatamente ${pontosIniciais} pontos inteiros entre os oito atributos.`);
      return;
    }
    if (isSecondaryRegistration && !uidSecundario) {
      alert("Informe o ID de vínculo da conta principal.");
      return;
    }

    createButton.disabled = true;
    let createdUser;
    let fichaSaved = false;
    try {
      const photo = document.getElementById("registration-avatar")?.files[0];
      const avatarFields = photo ? { avatar: await prepareAvatar(photo) } : {};
      if (additionalFicha) {
        const fichaRef = doc(collection(db, "fichas"));
        const linksRef = doc(db, "user_account_links", sessionUser.uid);
        const batch = writeBatch(db);
        batch.set(fichaRef, {
          nick, idade, cla,
          xp: 0, nivel: 1, pontos: 0, skills: {},
          atributosBase: atributos,
          ...avatarFields,
          isPrimary: false,
          linkedTo: sessionUser.uid,
          createdAt: new Date()
        });
        batch.set(linksRef, { fichas: arrayUnion(sessionUser.uid, fichaRef.id) }, { merge: true });
        await batch.commit();
        localStorage.setItem("selectedFichaUID", fichaRef.id);
        window.location.href = "perfil.html";
        return;
      }
      let newUID;
      let mainUID;

      if (uidSecundario) {
        // ===== FICHA SECUNDÁRIA =====
        // Cada ficha adicional possui sua própria conta autenticada.
        const cred = await createUserWithEmailAndPassword(auth, email, senha);
        createdUser = cred.user;
        newUID = cred.user.uid;
        mainUID = uidSecundario;

        const mainFichSnap = await getDoc(doc(db, "fichas", mainUID));
        if (!mainFichSnap.exists()) {
          await deleteUser(cred.user);
          alert("❌ ID de vínculo não encontrado. Confirme o código exibido no Perfil da conta principal.");
          return;
        }

        // Contas antigas ativam este registro ao abrir o Perfil uma vez.
        const linksRef = doc(db, "user_account_links", mainUID);
        const linksSnap = await getDoc(linksRef);
        if (!linksSnap.exists()) {
          await deleteUser(cred.user);
          alert("A conta principal precisa abrir o Perfil uma vez para ativar o vínculo.");
          return;
        }

        const batch = writeBatch(db);
        batch.set(doc(db, "fichas", newUID), {
          nick,
          idade,
          cla,
          xp: 0,
          nivel: 1,
          pontos: 0,
          skills: {},
          atributosBase: atributos,
          ...avatarFields,
          isPrimary: false,
          linkedTo: mainUID,
          createdAt: new Date()
        });

        batch.update(linksRef, { fichas: arrayUnion(newUID) });
        batch.set(doc(db, "user_account_links", newUID), {
          primaryUID: mainUID,
          fichas: [newUID],
          criadoEm: new Date()
        });
        await batch.commit();
        fichaSaved = true;

        localStorage.setItem("selectedFichaUID", newUID);
        alert(`✅ Ficha secundária "${nick}" criada com sucesso!`);
        window.location.href = "arvore_habilidade.html";
      } else {
        // ===== FICHA PRIMÁRIA =====
        const cred = await createUserWithEmailAndPassword(auth, email, senha);
        createdUser = cred.user;
        newUID = cred.user.uid;
        mainUID = newUID;

        // criar documento da ficha primária
        const batch = writeBatch(db);
        batch.set(doc(db, "fichas", newUID), {
          nick,
          idade,
          cla,
          xp: 0,
          nivel: 1,
          pontos: 0,
          skills: {},
          atributosBase: atributos,
          ...avatarFields,
          isPrimary: true,
          linkedTo: newUID,
          createdAt: new Date()
        });

        batch.set(doc(db, "user_account_links", newUID), {
          primaryUID: newUID,
          fichas: [newUID],
          criadoEm: new Date()
        });
        await batch.commit();
        fichaSaved = true;

        localStorage.setItem("selectedFichaUID", newUID);
        alert(`✅ Ficha "${nick}" criada com sucesso!`);
        window.location.href = "arvore_habilidade.html";
      }
    } catch (e) {
      if (createdUser && !fichaSaved) {
        try { await deleteUser(createdUser); } catch (cleanupError) {
          console.error("Falha ao cancelar cadastro incompleto", cleanupError);
        }
      }
      if (e.code === 'auth/email-already-in-use') {
        // email já vinculado a outra conta; não mostrar alerta genérico
        alert("❌ Este email já está em uso. Faça login ou escolha outro email.");
      } else {
        alert((additionalFicha ? "Erro ao criar ficha: " : "Erro ao criar conta: ") + e.message);
      }
    } finally {
      createButton.disabled = false;
    }
  };
}

/* =========================================================
   DOM READY
========================================================= */

export async function startRegistration({ additionalFicha = false } = {}) {
  if (additionalFicha) {
    await auth.authStateReady();
    if (!auth.currentUser) {
      window.location.href = "login.html";
      return;
    }
  }
  setupBaseAttributes();
  const clansLoaded = await loadClans();
  document.getElementById("btnCriar").disabled = !clansLoaded;
}

