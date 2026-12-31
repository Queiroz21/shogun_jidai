// Aviso de subida de nível e distribuição dos pontos de atributo ganhos.
// Nada extra é gravado na ficha: o saldo é o total permitido pelo nível menos o que já foi distribuído.
// Assim funciona igual para XP aprovado pela staff, por script ou pela própria árvore.
import { atributosBase, pontosIniciais, pontosPorAvanco, recursosDaFicha } from "./ficha-base.js?v=int1";

import { mod } from "./combate-calculos.js?v=revisao1";

export function confirmarPontos(antes, depois, total, rotulos = atributosBase) {
  const dialogo = document.createElement("dialog");
  dialogo.className = "confirmar-pontos";
  dialogo.setAttribute("aria-labelledby", "confirmar-pontos-titulo");
  const criar = (tag, texto) => Object.assign(document.createElement(tag), { textContent: texto });
  const formatar = valor => valor > 0 ? `+${valor}` : String(valor).replace("-", "−");
  const lista = document.createElement("dl");
  let usados = 0, livres = total;
  for (const [id, nome] of Object.entries(rotulos)) {
    const atual = antes?.[id] ?? 0, novo = depois[id];
    livres -= novo;
    if (atual === novo) continue;
    usados += novo - atual;
    const valor = criar("dd", `${atual} → ${novo}`);
    if (rotulos === atributosBase && mod(atual) !== mod(novo)) {
      valor.append(criar("span", `Modificador ${formatar(mod(atual))} → ${formatar(mod(novo))}`));
    }
    const linha = document.createElement("div");
    linha.append(criar("dt", nome), valor);
    lista.append(linha);
  }
  if (!usados) return Promise.resolve(false);
  const titulo = criar("h2", `Salvar ${usados} ${usados === 1 ? "ponto" : "pontos"}?`);
  titulo.id = "confirmar-pontos-titulo";
  const saldo = livres === 0 ? "Você usou todos os pontos disponíveis."
    : livres === 1 ? "Resta 1 ponto livre." : `Restam ${livres} pontos livres.`;
  const aviso = criar("p", `Pontos salvos não podem ser retirados. ${saldo}`);
  const fechar = criar("button", "×");
  fechar.setAttribute("aria-label", "Fechar");
  const cancelar = criar("button", "Cancelar");
  const salvar = criar("button", "Salvar pontos");
  const acoes = document.createElement("footer");
  acoes.append(cancelar, salvar);
  fechar.onclick = cancelar.onclick = () => dialogo.close();
  salvar.onclick = () => dialogo.close("salvar");
  dialogo.append(titulo, fechar, aviso, lista, acoes);
  document.body.append(dialogo);
  return new Promise(resolve => {
    dialogo.onclose = () => {
      dialogo.remove();
      resolve(dialogo.returnValue === "salvar");
    };
    dialogo.showModal();
    cancelar.focus();
  });
}

const ids = Object.keys(atributosBase);
const somar = atributos => ids.reduce((total, id) => total + (Number(atributos?.[id]) || 0), 0);

export function pontosDeAtributoPendentes(ficha) {
  if (!ficha?.atributosBase || ficha.progressionStatus === "legacy_frozen") return 0;
  const distribuidos = somar(ficha.atributosBase);
  // Quem ainda não fez a distribuição inicial usa primeiro o painel dos 100 pontos.
  if (distribuidos < pontosIniciais) return 0;
  const nivel = Math.max(1, Number(ficha.nivel) || 1);
  return Math.max(0, pontosIniciais + (nivel - 1) * pontosPorAvanco - distribuidos);
}

// Mostra o pop-up uma vez por nível em cada aparelho. aoDistribuir roda ao clicar em "Distribuir atributos".
export function avisarSubidaDeNivel(fichaId, ficha, aoDistribuir) {
  const nivel = Number(ficha?.nivel) || 1;
  const pendentes = pontosDeAtributoPendentes(ficha);
  const chave = `nivelAvisado:${fichaId}`;
  if (!pendentes || nivel <= (Number(localStorage.getItem(chave)) || 1)) return;

  const dialogo = document.createElement("dialog");
  dialogo.setAttribute("aria-labelledby", "subida-nivel-titulo");
  dialogo.style.cssText = "max-width:26rem;padding:1.5rem;border:1px solid #e9b4d1;border-radius:12px;background:#21152b;color:#fff;text-align:center";
  const titulo = Object.assign(document.createElement("h2"), { id: "subida-nivel-titulo", textContent: "Você subiu de nível!" });
  const texto = Object.assign(document.createElement("p"), { textContent: `Seu personagem está no nível ${nivel}.` });
  const ganhos = Object.assign(document.createElement("p"), {
    textContent: `Pontos de atributo para distribuir: ${pendentes}. Pontos de Skill disponíveis: ${Number(ficha.pontos) || 0}.`
  });
  const distribuir = Object.assign(document.createElement("button"), { type: "button", textContent: "Distribuir atributos" });
  const depois = Object.assign(document.createElement("button"), { type: "button", textContent: "Depois" });
  for (const botao of [distribuir, depois]) botao.style.cssText = "margin:.4rem;padding:.6rem 1rem;cursor:pointer";
  distribuir.onclick = () => { dialogo.close(); aoDistribuir(); };
  depois.onclick = () => dialogo.close();
  dialogo.addEventListener("close", () => {
    localStorage.setItem(chave, String(nivel));
    dialogo.remove();
  });
  dialogo.append(titulo, texto, ganhos, distribuir, depois);
  document.body.append(dialogo);
  dialogo.showModal();
}

// Painel do perfil. salvar(novosAtributos) grava no banco; aoSalvar atualiza a tela.
export function montarDistribuicaoDeNivel(painel, ficha, salvar, aoSalvar) {
  const pendentes = pontosDeAtributoPendentes(ficha);
  painel.hidden = !pendentes;
  painel.replaceChildren();
  if (!pendentes) return;

  const atuais = ficha.atributosBase;
  const saldo = document.createElement("p");
  saldo.setAttribute("aria-live", "polite");
  const grade = Object.assign(document.createElement("div"), { className: "base-grid" });
  const recursos = document.createElement("p");
  const botao = Object.assign(document.createElement("button"), {
    type: "button", className: "btn-save-attr", textContent: "Salvar pontos de atributo"
  });
  const retorno = document.createElement("p");
  retorno.setAttribute("role", "status");
  const campos = {};
  for (const id of ids) {
    const campo = document.createElement("div");
    const rotulo = Object.assign(document.createElement("label"), {
      htmlFor: `nivel-${id}`, textContent: `${id.toUpperCase()} — ${atributosBase[id]} (atual ${atuais[id]})`
    });
    campos[id] = Object.assign(document.createElement("input"), {
      id: `nivel-${id}`, type: "number", min: 0, max: pendentes, step: 1, value: 0
    });
    campo.append(rotulo, campos[id]);
    grade.append(campo);
  }
  const ler = () => Object.fromEntries(ids.map(id => [id, campos[id].valueAsNumber]));
  const atualizar = () => {
    const extras = ler();
    const validos = ids.every(id => Number.isInteger(extras[id]) && extras[id] >= 0);
    const usados = validos ? somar(extras) : 0;
    const novos = Object.fromEntries(ids.map(id => [id, atuais[id] + (validos ? extras[id] : 0)]));
    saldo.textContent = !validos ? "Use só números inteiros a partir de 0."
      : usados > pendentes ? `Você passou ${usados - pendentes} pontos do limite.`
      : `${pendentes - usados} de ${pendentes} pontos disponíveis.`;
    recursos.textContent = Object.entries(recursosDaFicha(novos, ficha)).map(([nome, valor]) => `${nome} ${valor}`).join(" · ");
    botao.disabled = !validos || usados < 1 || usados > pendentes;
    return novos;
  };
  grade.addEventListener("input", atualizar);
  botao.onclick = async () => {
    const novos = atualizar();
    if (botao.disabled || !await confirmarPontos(atuais, novos, somar(atuais) + pendentes)) return;
    botao.disabled = true;
    retorno.textContent = "Salvando...";
    try {
      await salvar(novos);
    } catch (erro) {
      console.error("Falha ao salvar pontos de atributo", erro);
      retorno.textContent = "Não foi possível salvar. Recarregue a página e tente novamente.";
      botao.disabled = false;
      return;
    }
    aoSalvar(novos);
  };
  painel.append(
    Object.assign(document.createElement("h2"), { textContent: "Distribuir pontos de nível" }),
    Object.assign(document.createElement("p"), { textContent: "Informe quanto quer somar em cada atributo. Você pode guardar pontos para depois, mas não pode tirar os que já salvou." }),
    saldo, grade, recursos, botao, retorno
  );
  atualizar();
}
