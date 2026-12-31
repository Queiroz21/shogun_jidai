// Primeira escolha da ficha: ficar na base do clã ou seguir sem rumo (zona errante).
// Grava fichas/{id}.origem = { tipo: "cla" | "errante", area, categoria, historia?, em }.
// Depois entrega o kit inicial (data/kit-inicial.json): o jogador escolhe 1 arma e 1 armadura da área; grava fichas.kitInicial.
// Também dá o dōjutsu do clã (1 ponto em Sharingan/Byakugan) e o sorteio de elemento do Uchiha (fichas.elementoCla).
// Usa o app Firebase que a página já iniciou (mesmo módulo do CDN), sem iniciar outro.
import { getApps } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { getFirestore, doc, getDoc, updateDoc, serverTimestamp, collection, writeBatch } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";
import { fichaAtiva } from "./ficha-ativa.js";

const norm = text => String(text ?? "").normalize("NFD").replace(/\p{M}/gu, "").trim().toLowerCase();
const CATEGORIA = { fogo: "fogo", agua: "agua", vento: "ventos", ventos: "ventos", relampago: "relampago", raio: "relampago", pedra: "pedra", terra: "pedra" };

async function waitForApp() {
  for (let i = 0; i < 100 && !getApps().length; i++) await new Promise(resolve => setTimeout(resolve, 100));
  return getApps()[0];
}

function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (key === "class") node.className = value;
    else if (key === "text") node.textContent = value;
    else node.setAttribute(key, value);
  }
  node.append(...children);
  return node;
}

function addStyle() {
  if (document.getElementById("origem-ficha-style")) return;
  const style = el("style", { id: "origem-ficha-style" });
  style.textContent = `
  .origem-fundo{position:fixed;inset:0;z-index:9999;background:rgba(5,6,10,.78);display:grid;place-items:center;padding:1rem}
  .origem-caixa{width:min(560px,100%);max-height:92vh;overflow:auto;background:#15171f;color:#eee;border:1px solid #c9a24a;border-radius:.7rem;padding:1.2rem 1.3rem;font:inherit}
  .origem-caixa h2{margin:0 0 .4rem;font-size:1.25rem;color:#e2bd62}
  .origem-caixa p{margin:.3rem 0 .7rem;line-height:1.4}
  .origem-opcoes{display:grid;gap:.6rem;margin:.6rem 0}
  .origem-opcao{display:grid;gap:.2rem;text-align:left;padding:.7rem .9rem;border:1px solid #444;border-radius:.5rem;background:#1d2029;color:inherit;cursor:pointer;font:inherit}
  .origem-opcao[aria-pressed="true"]{border-color:#e2bd62;background:#2a2617}
  .origem-opcao small{color:#aaa}
  .origem-caixa label{display:block;margin:.7rem 0 .25rem;font-weight:600}
  .origem-caixa select,.origem-caixa textarea{width:100%;box-sizing:border-box;padding:.45rem;border-radius:.4rem;border:1px solid #555;background:#0f1117;color:#eee;font:inherit}
  .origem-caixa textarea{min-height:90px}
  .origem-acoes{display:flex;justify-content:flex-end;margin-top:1rem}
  .origem-acoes button{padding:.55rem 1.1rem;border-radius:.45rem;border:0;background:#c9a24a;color:#111;font-weight:700;cursor:pointer;font:inherit}
  .origem-acoes button:disabled{opacity:.5;cursor:default}
  .origem-erro{color:#ff8a8a;min-height:1.2em}`;
  document.head.append(style);
}

function showChooser({ ficha, clan, zonas, assentamentos, bairros, onSave }) {
  addStyle();
  const regiaoCla = norm(clan?.regiao);
  const errantes = assentamentos.map(settlement => {
    const area = zonas.areas.find(entry => entry.id === settlement.area);
    return { id:settlement.area, nome:`${settlement.name} · ${area.nome}`, description:settlement.description };
  });
  const bairro = area => bairros.find(item => item.area === area);
  const terras = zonas.areas.filter(area => area.categoria !== "errante" && area.categoria !== "mar");
  const ponto = [...(zonas.clas_pontos || []), ...(zonas.clas_errantes || [])].find(item => item.cla === ficha.cla);
  const isErranteDeNascenca = regiaoCla === "zonas errantes" || regiaoCla === "errante";
  const isGlobal = regiaoCla === "globais" || regiaoCla === "global";
  const categoria = CATEGORIA[regiaoCla];
  const baseArea = ponto ? zonas.areas.find(area => area.id === ponto.area) : null;

  const fundo = el("div", { class: "origem-fundo", role: "dialog", "aria-modal": "true", "aria-labelledby": "origem-titulo" });
  const caixa = el("div", { class: "origem-caixa" });
  const erro = el("p", { class: "origem-erro", role: "alert" });
  const salvar = el("button", { type: "button", text: "Confirmar" });
  const extra = el("div");
  let escolha = null;

  const select = (areas, selected) => {
    const s = el("select", { id: "origem-area" });
    s.append(new Option("Escolha a zona", ""));
    for (const area of areas) s.append(new Option(area.nome, area.id, false, area.id === selected));
    return s;
  };

  caixa.append(el("h2", { id: "origem-titulo", text: `Onde ${ficha.nick || "seu ninja"} começa?` }));
  const opcoes = el("div", { class: "origem-opcoes" });

  function pick(tipo) {
    escolha = tipo;
    opcoes.querySelectorAll(".origem-opcao").forEach(button => button.setAttribute("aria-pressed", String(button.dataset.tipo === tipo)));
    extra.replaceChildren();
    erro.textContent = "";
    if (tipo === "errante") {
      const options = select(errantes, isErranteDeNascenca ? ponto?.area : "");
      options.options[0].textContent = "Escolha o assentamento";
      const description = el("p", { text:"Assentamentos pobres, sem liderança e sem expansão por enquanto." });
      const updateDescription = () => {
        const shelter = errantes.find(entry => entry.id === options.value);
        description.textContent = shelter ? shelter.description + " Sem liderança e sem expansão." : "Assentamentos pobres, sem liderança e sem expansão por enquanto.";
      };
      options.addEventListener("change", updateDescription);
      updateDescription();
      extra.append(el("label", { for: "origem-area", text: "Em qual assentamento errante você quer começar?" }), options, description);
      if (!isErranteDeNascenca) {
        extra.append(el("label", { for: "origem-historia", text: "Como e por que você renegou o clã?" }),
          el("textarea", { id: "origem-historia", maxlength: "1500", placeholder: "Conte em poucas linhas. A ADM pode pedir mais detalhes." }));
      }
    } else if (tipo === "cla" && isGlobal) {
      extra.append(el("label", { for: "origem-area", text: "Seu clã é global. Em qual região você vai nascer?" }), select(terras.map(area => ({ id:area.id, nome:bairro(area.id) ? `${area.nome} · ${bairro(area.id).name}` : area.nome })), ""));
      const casa = el("p", { "aria-live": "polite" }), regiao = extra.querySelector("select");
      const mostrar = () => {
        const lugar = bairro(regiao.value);
        casa.textContent = lugar ? `Sua casa: ${lugar.name}. ${lugar.description}` : "Cada região tem um bairro neutro para os clãs globais. Ele será a sua casa.";
      };
      regiao.addEventListener("change", mostrar);
      mostrar();
      extra.append(casa);
    }
  }

  if (isErranteDeNascenca) {
    caixa.append(el("p", { text: `O clã ${ficha.cla} é de foragidos: você nasce sem afiliação, em uma zona errante.` }));
  } else if (isGlobal) {
    caixa.append(el("p", { text: `O clã ${ficha.cla} é global. Ninjas globais não começam como errantes: isso só pode acontecer durante o RPG.` }));
  } else {
    caixa.append(el("p", { text: "Escolha se vai ficar na base do seu clã ou seguir sem rumo, como errante. Depois de confirmar, só a ADM muda." }));
    const base = el("button", { type: "button", class: "origem-opcao", "data-tipo": "cla", "aria-pressed": "false" },
      el("b", { text: "Ficar na base do clã" }),
      el("small", { text: baseArea ? `Você começa em ${baseArea.nome}, junto do clã ${ficha.cla}.` : `Você começa na região do clã ${ficha.cla}.` }));
    const sem = el("button", { type: "button", class: "origem-opcao", "data-tipo": "errante", "aria-pressed": "false" },
      el("b", { text: "Seguir sem rumo" }),
      el("small", { text: "Você renega o clã e vive em uma zona errante. Precisa contar a história." }));
    base.addEventListener("click", () => pick("cla"));
    sem.addEventListener("click", () => pick("errante"));
    opcoes.append(base, sem);
    caixa.append(opcoes);
  }
  caixa.append(extra, erro, el("div", { class: "origem-acoes" }, salvar));
  fundo.append(caixa);
  document.body.append(fundo);
  if (isErranteDeNascenca) pick("errante");
  if (isGlobal) pick("cla");

  salvar.addEventListener("click", async () => {
    erro.textContent = "";
    if (!escolha) { erro.textContent = "Escolha uma das opções."; return; }
    let area = null, historia = "";
    if (escolha === "errante" || isGlobal) {
      area = document.getElementById("origem-area")?.value || "";
      if (!area) { erro.textContent = "Escolha a zona."; return; }
    } else {
      area = baseArea?.id || null;
    }
    if (escolha === "errante" && !isErranteDeNascenca) {
      historia = document.getElementById("origem-historia")?.value.trim() || "";
      if (historia.length < 30) { erro.textContent = "Conte a história em pelo menos uma ou duas frases."; return; }
    }
    const areaInfo = zonas.areas.find(item => item.id === area);
    const origem = { tipo: escolha, area, categoria: areaInfo?.categoria || categoria || null, em: serverTimestamp() };
    if (historia) origem.historia = historia;
    salvar.disabled = true;
    try {
      await onSave(origem);
      fundo.remove();
      window.dispatchEvent(new CustomEvent("origem-ficha", { detail: origem }));
    } catch (error) {
      console.error("Não foi possível salvar a origem", error);
      erro.textContent = "Não foi possível salvar. Tente de novo.";
      salvar.disabled = false;
    }
  });
}

// Dōjutsu de linhagem: a ficha recebe o dōjutsu do clã e 1 ponto na primeira habilidade dele.
const PRIMEIRA_SKILL = { sharingan: "primeiro_tomoe", byakugan: "ativacao_inicial" };
const ELEMENTOS = ["Katon", "Suiton", "Raiton", "Fuuton", "Doton"];

async function grantDoujutsu(db, fichaId, ficha, clan) {
  const doClan = Array.isArray(clan?.doujutsus) ? clan.doujutsus.filter(name => typeof name === "string") : [];
  if (!doClan.length) return;
  const atuais = Array.isArray(ficha.doujutsus) ? ficha.doujutsus : (typeof ficha.doujutsu === "string" ? [ficha.doujutsu] : []);
  const faltam = doClan.filter(name => !atuais.includes(name));
  if (!faltam.length) return;
  const update = { doujutsus: [...atuais, ...faltam] };
  for (const name of faltam) {
    const skill = PRIMEIRA_SKILL[name];
    if (skill && !(Number(ficha.skills?.[skill]) > 0)) update[`skills.${skill}`] = 1;
  }
  await updateDoc(doc(db, "fichas", fichaId), update);
}

function showUchihaDraw(ficha, onSave) {
  addStyle();
  return new Promise(resolve => {
    const fundo = el("div", { class: "origem-fundo", role: "dialog", "aria-modal": "true", "aria-labelledby": "uchiha-titulo" });
    const caixa = el("div", { class: "origem-caixa" });
    const erro = el("p", { class: "origem-erro", role: "alert" });
    const resultado = el("p", { "aria-live": "polite" });
    const botao = el("button", { type: "button", text: "Sortear elemento" });
    caixa.append(el("h2", { id: "uchiha-titulo", text: "Olhos do Ódio" }),
      el("p", { text: `${ficha.nick || "Seu Uchiha"} desperta o Sharingan. Sorteie o elemento da sua linhagem: ele vai custar 10% menos chakra para você. O sorteio é feito uma vez só.` }),
      resultado, erro, el("div", { class: "origem-acoes" }, botao));
    fundo.append(caixa);
    document.body.append(fundo);
    let feito = null;
    botao.addEventListener("click", async () => {
      if (feito) { fundo.remove(); resolve(feito); return; }
      botao.disabled = true;
      erro.textContent = "";
      const sorteado = ELEMENTOS[crypto.getRandomValues(new Uint32Array(1))[0] % ELEMENTOS.length];
      try {
        await onSave({ elemento: sorteado, em: serverTimestamp() });
        feito = sorteado;
        resultado.replaceChildren(el("b", { text: `Elemento sorteado: ${sorteado}.` }), document.createTextNode(" Jutsus de " + sorteado + " custam 10% menos chakra para você."));
        botao.textContent = "Fechar";
        botao.disabled = false;
      } catch (error) {
        console.error("Não foi possível salvar o sorteio", error);
        erro.textContent = "Não foi possível salvar. Tente de novo.";
        botao.disabled = false;
      }
    });
  });
}


// Kit inicial: escolhe 1 de 2 armas e 1 de 2 armaduras da área de origem; o resto do kit vem igual para todos.
const KIT_CSS = `
  .origem-caixa.kit-inicial{box-sizing:border-box;width:min(760px,100%);background:linear-gradient(145deg,#24172e,#161a32);border-color:#9569a1;color:#f8efff}
  .kit-inicial h2{font:700 1.65rem Georgia,serif;color:#fff0fc}
  .kit-inicial .kit-etapas{display:flex;gap:.65rem;margin-bottom:1rem;color:#dbc5e7;font-size:.85rem}
  .kit-etapas span{flex:1;border-top:3px solid #895269;padding-top:.45rem}
  .kit-etapas strong{flex:1;border-top:3px solid #9b89d1;padding-top:.45rem}
  .kit-grupo{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.6rem;margin:.3rem 0 .8rem}
  .kit-opcao{display:grid;grid-template-columns:56px 1fr;gap:.65rem;align-items:center;text-align:left;padding:.7rem;border:1px solid #775a88;border-radius:.6rem;background:#181629;color:inherit;cursor:pointer;font:inherit}
  .kit-opcao[aria-pressed="true"]{border-color:#f0ad8e;background:linear-gradient(120deg,#4a2844,#29395f);box-shadow:0 0 0 1px #f0ad8e}
  .kit-opcao img{width:56px;height:56px;object-fit:contain;image-rendering:pixelated}
  .kit-opcao b,.kit-opcao small{display:block;line-height:1.4}
  .kit-opcao small{color:#dbcce8}
  .kit-opcao small:first-of-type{color:#c2d6ff;margin:.2rem 0}
  .kit-lista{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.6rem 1rem;list-style:none;margin:.65rem 0;padding:0;font-size:.9rem}
  .kit-lista li{display:flex;align-items:center;gap:.5rem;line-height:1.35}
  .kit-lista img{width:34px;height:34px;object-fit:contain;image-rendering:pixelated}
  .kit-lista li:last-child{color:#f6d999;font-weight:700}
  .kit-inicial .origem-acoes button{width:100%;background:linear-gradient(108deg,#8e2d50,#663c90 58%,#315c99);color:#fff}
  @media(max-width:620px){.kit-grupo{grid-template-columns:1fr}.kit-lista{grid-template-columns:repeat(2,minmax(0,1fr))}}
  @media(max-width:400px){.kit-lista{grid-template-columns:1fr}}
`;

function kitItemDoc(item, qtd, area) {
  return { nome:item.nome, descricao:item.descricao || "", icone:`assets/itens/${item.sprite || item.id}.png`, preco:0,
    ranking:item.rank || "E", regiao:area, type:item.type || "", catalogId:item.id, quantidade:qtd,
    kitInicial:true, adquiridoEm:serverTimestamp() };
}

// Extras do kit (ex.: veneno para Vento e clãs marionetistas), por categoria da área ou pelo clã da ficha.
function kitExtras(kit, areaId, cla) {
  const area = kit.areas[areaId];
  return (kit.extras || []).filter(extra => (extra.categorias || []).includes(area.categoria) || (extra.clas || []).includes(cla))
    .flatMap(extra => extra.itens || []);
}

function showKitChooser({ kit, areaId, cla, onSave }) {
  addStyle();
  if (!document.getElementById("kit-inicial-style")) document.head.append(el("style", { id:"kit-inicial-style", text:KIT_CSS }));
  const area = kit.areas[areaId];
  return new Promise(resolve => {
    const fundo = el("div", { class:"origem-fundo", role:"dialog", "aria-modal":"true", "aria-labelledby":"kit-titulo" });
    const caixa = el("div", { class:"origem-caixa kit-inicial" });
    const erro = el("p", { class:"origem-erro", role:"alert" });
    const escolha = { arma:null, armadura:null };
    const botao = el("button", { type:"button", text:"Receber kit" });
    botao.disabled = true;
    const grupo = (lista, chave) => {
      const box = el("div", { class:"kit-grupo", role:"group" });
      for (const item of lista) {
        const b = el("button", { type:"button", class:"kit-opcao", "aria-pressed":"false" },
          el("img", { src:`assets/itens/${item.sprite}.png`, alt:"" }),
          el("span", {}, el("b", { text:`${item.nome} (${item.rank})` }), el("small", { text:item.resumo.replace(/(\d)\.(\d) kg/, "$1,$2 kg") }), el("small", { text:item.propriedade || "" })));
        b.addEventListener("click", () => {
          escolha[chave] = item;
          box.querySelectorAll(".kit-opcao").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
          botao.disabled = !(escolha.arma && escolha.armadura);
        });
        box.append(b);
      }
      return box;
    };
    const comuns = el("ul", { class:"kit-lista" });
    for (const item of [...area.bentos, ...kit.comum, ...kitExtras(kit, areaId, cla)]) {
      comuns.append(el("li", {}, el("img", { src:`assets/itens/${item.sprite || item.id}.png`, alt:"" }),
        el("span", { text:`${item.qtd}× ${item.nome}` })));
    }
    comuns.append(el("li", { text:`${new Intl.NumberFormat("pt-BR").format(kit.ryous)} ryous` }));
    caixa.append(el("div", { class:"kit-etapas", "aria-hidden":"true" }, el("span", { text:"Origem" }), el("strong", { text:"Kit inicial" })),
      el("h2", { id:"kit-titulo", text:"Seu kit inicial" }),
      el("p", { text:`Todo ninja de ${area.nome} sai de casa com o básico. Escolha uma arma e uma armadura; o resto vem junto.` }),
      el("label", { text:"Arma" }), grupo(area.armas, "arma"),
      el("label", { text:"Armadura" }), grupo(area.armaduras, "armadura"),
      el("label", { text:"Também vem no kit" }), comuns, erro, el("div", { class:"origem-acoes" }, botao));
    fundo.append(caixa);
    document.body.append(fundo);
    let entregue = false;
    botao.addEventListener("click", async () => {
      if (entregue) { fundo.remove(); resolve(); return; }
      botao.disabled = true;
      erro.textContent = "";
      try {
        await onSave(escolha.arma, escolha.armadura);
        entregue = true;
        window.dispatchEvent(new CustomEvent("kit-entregue"));
        caixa.querySelectorAll(".kit-opcao").forEach(x => { x.disabled = true; });
        erro.replaceWith(el("p", { "aria-live":"polite", text:"Kit entregue! Os itens já estão na sua bolsa (loja e ficha)." }));
        botao.textContent = "Fechar";
        botao.disabled = false;
      } catch (error) {
        console.error("Não foi possível entregar o kit", error);
        erro.textContent = "Não foi possível entregar o kit. Tente de novo.";
        botao.disabled = false;
      }
    });
  });
}

async function grantKit(db, fichaId, kit, areaId, cla, arma, armadura) {
  const fresh = (await getDoc(doc(db, "fichas", fichaId))).data() || {};
  if (fresh.kitInicial) return;
  const area = kit.areas[areaId];
  const batch = writeBatch(db);
  const inv = collection(db, "player_inventory", fichaId, "items");
  // Bento: um documento por unidade (o mapa dá baixa em um por viagem).
  for (const bento of area.bentos) for (let i = 0; i < bento.qtd; i++) batch.set(doc(inv), kitItemDoc(bento, 1, area.nome));
  for (const item of [...kit.comum, ...kitExtras(kit, areaId, cla)]) batch.set(doc(inv), kitItemDoc(item, item.qtd, area.nome));
  batch.set(doc(inv), kitItemDoc(arma, 1, area.nome));
  batch.set(doc(inv), kitItemDoc(armadura, 1, area.nome));
  batch.update(doc(db, "fichas", fichaId), {
    kitInicial:{ arma:arma.id, armadura:armadura.id, area:areaId, versao:kit.versao, em:serverTimestamp() },
    ryous:(Number(fresh.ryous) || 0) + kit.ryous });
  await batch.commit();
}

(async () => {
  if (location.protocol === "file:") return;
  const app = await waitForApp();
  if (!app) return;
  const auth = getAuth(app), db = getFirestore(app);
  onAuthStateChanged(auth, async user => {
    if (!user) return;
    try {
      const { id: fichaId } = await fichaAtiva(user.uid);
      const snap = await getDoc(doc(db, "fichas", fichaId));
      if (!snap.exists()) return;
      const ficha = snap.data();
      if (ficha.progressionStatus === "legacy_frozen" || !ficha.cla) return;
      // A escolha de origem acompanha a ficha usada no mapa.
      const isAdminAccount = ficha.admin === true;
      const clan = (await getDoc(doc(db, "clas", ficha.cla))).data();
      if (!ficha.origem && !isAdminAccount) {
        const [zonas, assentamentos, bairros] = await Promise.all([
          fetch("data/zonas-mundo.json?v=errantes1").then(response => response.json()),
          fetch("data/assentamentos-errantes.json?v=1").then(response => { if (!response.ok) throw new Error("Assentamentos indisponíveis"); return response.json(); }),
          fetch("data/bairros-globais.json?v=1").then(response => response.ok ? response.json() : []).catch(() => [])
        ]);
        await new Promise(resolve => showChooser({ ficha, clan, zonas, assentamentos, bairros,
          onSave: async origem => { await updateDoc(doc(db, "fichas", fichaId), { origem }); ficha.origem = origem; resolve(); } }));
      }
      await grantDoujutsu(db, fichaId, ficha, clan).catch(error => console.warn("Dōjutsu do clã não aplicado.", error));
      if (ficha.cla === "Uchiha" && !ficha.elementoCla) {
        await showUchihaDraw(ficha, elementoCla => updateDoc(doc(db, "fichas", fichaId), { elementoCla }));
      }
      if (!ficha.kitInicial && !isAdminAccount && ficha.origem?.area) {
        const kit = await fetch("data/kit-inicial.json?v=revisao1").then(response => response.json());
        if (kit.areas?.[ficha.origem.area]) {
          await showKitChooser({ kit, areaId:ficha.origem.area, cla:ficha.cla,
            onSave:(arma, armadura) => grantKit(db, fichaId, kit, ficha.origem.area, ficha.cla, arma, armadura) });
        }
      }
    } catch (error) {
      console.warn("Escolha de origem indisponível.", error);
    }
  });
})();
