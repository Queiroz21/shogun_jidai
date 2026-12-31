// oauth.js — Firebase v10+ (VERSÃO FINAL CORRETA)

import { ajudaAtributos, atributosBase, categoriasDeBonus, distribuicaoInicialValida, pontosIniciais, recursosDaFicha, totalDistribuido } from "./ficha-base.js?v=int1";
import { prepareAvatar } from "./perfil-ficha.js?v=submundo1";
import { PONTOS_EXTRAS_DE_CLA_ATIVOS, efeitoVisivelDoCla } from "./clan-pontos.js?v=sem-extras1";
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  setPersistence,
  browserLocalPersistence,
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

/* A conta permanece conectada neste navegador até o logout explícito. */
let sessaoCompartilhada = true;
try {
  await setPersistence(auth, browserLocalPersistence);
} catch (error) {
  console.warn("Persistência local indisponível; usando a sessão desta aba", error);
  sessaoCompartilhada = false;
  await setPersistence(auth, browserSessionPersistence);
}

/* O Firebase não avisa as outras abas depois do setPersistence: sem isto, quem sai (ou troca de conta) em uma aba
   continua aparecendo como logado nas que já estavam abertas. */
const chaveDaSessao = `firebase:authUser:${firebaseConfig.apiKey}:${app.name}`;
let conferencia;
// Espera um instante: toda página que abre apaga e regrava essa chave ao iniciar a sessão.
function conferirSessao() {
  clearTimeout(conferencia);
  conferencia = setTimeout(async () => {
    await auth.authStateReady();
    if (!sessaoCompartilhada) return;
    const salva = JSON.parse(localStorage.getItem(chaveDaSessao) || "null");
    if (!salva) {
      if (auth.currentUser) signOut(auth);
    } else if (salva.uid !== auth.currentUser?.uid && !/\/(login|cadastro)(\.html)?$/.test(location.pathname)) {
      location.reload();
    }
  }, 1500);
}
window.addEventListener("storage", event => { if (event.key === chaveDaSessao || event.key === null) conferirSessao(); });
// Página que o navegador guardou inteira e reabre pelo botão Voltar.
window.addEventListener("pageshow", event => { if (event.persisted) conferirSessao(); });

export function observeSession(callback) {
  return onAuthStateChanged(auth, callback);
}

export async function logout() {
  await signOut(auth);
  localStorage.removeItem("selectedFichaUID");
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

function aniversarioDoPersonagem(texto) {
  const partes = /^(\d{1,2})\/(\d{1,2})$/.exec(texto.trim());
  if (!partes) return null;
  const dia = Number(partes[1]), mes = Number(partes[2]);
  const diasPorMes = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  if (mes < 1 || mes > 12 || dia < 1 || dia > diasPorMes[mes - 1]) return null;
  return `${String(mes).padStart(2, "0")}-${String(dia).padStart(2, "0")}`;
}

function initialOcularProgression(clanId) {
  if (clanId === "Hyuuga") return { skills: { ativacao_inicial: 1 }, doujutsus: ["byakugan"] };
  if (clanId === "Uchiha") return { skills: { primeiro_tomoe: 1 }, doujutsus: ["sharingan"] };
  return { skills: {} };
}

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
      if (data.status === "Bloqueado") return;
      registrationClans.set(docSnap.id, data);
    });
    const search = document.getElementById("cla-search");
    const normalize = text => String(text).normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
    const clans = [...registrationClans].sort(([a, first], [b, second]) =>
      String(first.nome ?? a).localeCompare(String(second.nome ?? b), "pt-BR"));
    const filter = () => {
      const selected = select.value;
      const query = normalize(search.value);
      const matches = clans.filter(([id, clan]) =>
        normalize(clan.nome ?? id).includes(query) || normalize(id).includes(query));
      select.replaceChildren(new Option(matches.length ? "Selecione um clã" : "Nenhum clã encontrado", ""));
      for (const [id, clan] of matches) {
        const name = clan.nome ?? id;
        const context = id === "Hyuuga" || id === "Hyuga" ? " · Byakugan" : "";
        select.add(new Option(name + context, id));
      }
      select.value = matches.some(([id]) => id === selected) ? selected : "";
      select.dispatchEvent(new Event("change"));
    };
    const preview = document.getElementById("cla-beneficios");
    select.addEventListener("change", () => {
      const clan = registrationClans.get(select.value);
      const bonuses = Object.entries(categoriasDeBonus)
        .filter(([key]) => Number.isInteger(clan?.[key]) && clan[key] !== 0)
        .map(([key, label]) => `${label} ${clan[key] > 0 ? "+" : ""}${clan[key]}`);
      const doujutsus = Array.isArray(clan?.doujutsus) ? clan.doujutsus.filter(name => typeof name === "string") : [];
      preview.textContent = clan ? [
        clan.regiao && `Região: ${clan.regiao}`,
        PONTOS_EXTRAS_DE_CLA_ATIVOS && bonuses.length && `Bônus da árvore: ${bonuses.join(", ")}`,
        doujutsus.length && `Dōjutsu de linhagem: ${doujutsus.join(", ")}`,
        PONTOS_EXTRAS_DE_CLA_ATIVOS && clan.bonus_arvore && `Árvore: ${clan.bonus_arvore}`,
        clan.passiva && `Passiva: ${clan.passiva}`,
        efeitoVisivelDoCla(clan.efeito)
      ].filter(Boolean).join(" · ") || "Sem benefícios iniciais estruturados neste registro." : "";
    });
    select.disabled = false;
    search.disabled = false;
    search.addEventListener("input", filter);
    filter();
    return true;
  } catch (error) {
    console.error("Falha ao consultar clãs", error);
    select.options[0].textContent = "Clãs indisponíveis";
    document.getElementById("cla-beneficios").textContent = "Não foi possível carregar os clãs do Firebase. Recarregue a página para tentar novamente.";
    return false;
  }
}

export function readBaseAttributes() {
  return Object.fromEntries(Object.keys(atributosBase).map(id => [
    id, document.getElementById(`base-${id}`).valueAsNumber
  ]));
}

// Na criação são os 100 iniciais; no perfil (depois do reset) entram também os pontos de nível.
export function setupBaseAttributes({ total = pontosIniciais, cla, nivel = 1 } = {}) {
  const grid = document.getElementById("base-grid");
  if (!grid) return;
  for (const [id, name] of Object.entries(atributosBase)) {
    const label = document.createElement("label");
    label.htmlFor = `base-${id}`;
    label.textContent = `${id.toUpperCase()} — ${name}`;
    const input = document.createElement("input");
    Object.assign(input, { id: `base-${id}`, type: "number", min: 0, max: total, step: 1, value: 0 });
    const field = document.createElement("div");
    const help = document.createElement("details");
    help.className = "attribute-help";
    const trigger = document.createElement("summary");
    trigger.textContent = "?";
    trigger.setAttribute("aria-label", `Sobre ${name}`);
    const description = document.createElement("p");
    description.textContent = ajudaAtributos[id];
    help.append(trigger, description);
    field.append(label, help, input);
    grid.append(field);
  }
  const refresh = () => {
    const values = readBaseAttributes();
    const spare = total - totalDistribuido(values);
    const invalid = Object.entries(values).filter(([, value]) => Number.isFinite(value) && (value < 0 || !Number.isInteger(value)));
    document.getElementById("base-saldo").textContent = invalid.length
      ? `Valor inválido em ${invalid.map(([id]) => id.toUpperCase()).join(", ")}: use só números inteiros de 0 a ${total}.`
      : Number.isFinite(spare)
      ? spare >= 0 ? `${spare} de ${total} pontos disponíveis.` : `Distribuição excedida em ${-spare} pontos.`
      : "Preencha os oito valores. Use 0 para um atributo sem investimento.";
    document.getElementById("base-recursos").textContent = Number.isFinite(spare) && !invalid.length
      ? Object.entries(recursosDaFicha(values, { cla:cla ?? document.getElementById("claSelect")?.value, nivel })).map(([name, value]) => `${name} ${value}`).join(" · ")
      : "";
  };
  grid.addEventListener("input", refresh);
  document.getElementById("claSelect")?.addEventListener("change", refresh);
  // Negativo, decimal ou acima do máximo volta para o limite ao sair do campo.
  grid.addEventListener("change", event => {
    const input = event.target;
    if (!(input instanceof HTMLInputElement) || !Number.isFinite(input.valueAsNumber)) return;
    const fixed = Math.min(total, Math.max(0, Math.trunc(input.valueAsNumber)));
    if (fixed !== input.valueAsNumber) { input.value = fixed; refresh(); }
  });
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
      await signInWithEmailAndPassword(auth, email, senha);
      // ficha-ativa.js reabre a última ficha usada por esta conta.
      localStorage.removeItem("selectedFichaUID");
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
  const photoInput = document.getElementById("registration-avatar");
  const photoPreview = document.getElementById("registration-avatar-preview");
  let framedPhoto = null;
  if (photoInput) photoInput.onchange = async () => {
    const file = photoInput.files[0];
    framedPhoto = null;
    if (photoPreview) photoPreview.hidden = true;
    if (!file) return;
    try {
      framedPhoto = await prepareAvatar(file);
      if (photoPreview) {
        photoPreview.src = framedPhoto;
        photoPreview.hidden = false;
      }
    } catch (error) {
      photoInput.value = "";
      if (error.message !== "Foto não alterada.") alert(error.message);
    }
  };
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

    const aniversario = aniversarioDoPersonagem(document.getElementById("aniversario").value);
    if (!Number.isSafeInteger(idade) || idade < 15) {
      alert("O personagem precisa ter pelo menos 15 anos. Informe a idade em anos completos.");
      return;
    }
    if (!aniversario) {
      alert("Informe um aniversário válido no formato DD/MM.");
      return;
    }
    if (!nick || !registrationClans.has(cla)) {
      alert("Preencha o nome e escolha o clã.");
      return;
    }
    if (!additionalFicha && (!email || senha.length < 6)) {
      alert("Preencha email e senha (mínimo de 6 caracteres).");
      return;
    }
    const atributos = readBaseAttributes();
    if (!Object.values(atributos).every(value => value === 0) && !distribuicaoInicialValida(atributos)) {
      alert(`Distribua exatamente ${pontosIniciais} pontos inteiros ou deixe todos em zero para definir depois.`);
      return;
    }
    if (isSecondaryRegistration && !uidSecundario) {
      alert("Informe o código de convite.");
      return;
    }

    createButton.disabled = true;
    let createdUser;
    let fichaSaved = false;
    try {
      // Foto escolhida antes de a página terminar de carregar ainda não passou pelo enquadramento.
      const photo = photoInput?.files[0];
      if (photo && !framedPhoto) framedPhoto = await prepareAvatar(photo);
      const avatarFields = framedPhoto ? { avatar: framedPhoto } : {};
      const gravarDadosPrivados = (batch, id) => {
        batch.set(doc(db, "fichas_privadas", id), { idade, aniversario });
      };
      if (additionalFicha) {
        const fichaRef = doc(collection(db, "fichas"));
        const linksRef = doc(db, "user_account_links", sessionUser.uid);
        const batch = writeBatch(db);
        gravarDadosPrivados(batch, fichaRef.id);
        batch.set(fichaRef, {
          nick, cla,
          xp: 0, nivel: 1, pontos: 2, inicialBonus2: true, ...initialOcularProgression(cla),
          progressionStatus: "active",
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
        const [principal, codigo] = uidSecundario.split(".");
        if (!principal || !/^[a-f0-9]{32}$/.test(codigo ?? "")) {
          await deleteUser(cred.user);
          alert("❌ O código de convite está incompleto ou é inválido.");
          return;
        }
        mainUID = principal;

        const mainFichSnap = await getDoc(doc(db, "fichas", mainUID));
        if (!mainFichSnap.exists()) {
          await deleteUser(cred.user);
          alert("❌ Convite não encontrado. Confira o código recebido.");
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
        gravarDadosPrivados(batch, newUID);
        batch.set(doc(db, "fichas", newUID), {
          nick,
          cla,
          xp: 0,
          nivel: 1,
          pontos: 2,
          inicialBonus2: true,
          ...initialOcularProgression(cla),
          progressionStatus: "active",
          atributosBase: atributos,
          ...avatarFields,
          isPrimary: false,
          linkedTo: mainUID,
          createdAt: new Date()
        });

        batch.set(doc(db, "account_invites", mainUID, "usos", newUID), { codigo });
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
        gravarDadosPrivados(batch, newUID);
        batch.set(doc(db, "fichas", newUID), {
          nick,
          cla,
          xp: 0,
          nivel: 1,
          pontos: 2,
          inicialBonus2: true,
          ...initialOcularProgression(cla),
          progressionStatus: "active",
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

