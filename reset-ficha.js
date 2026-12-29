// Botões "Resetar atributos" e "Resetar Perks" da ficha. Cada um vale uma vez, até o prazo (reset-prazo.js).
import { atributosBase, pontosIniciais, pontosPorAvanco } from "./ficha-base.js?v=revisao1";
import { PRAZO_TEXTO, resetAberto } from "./reset-prazo.js?v=1";

// Habilidades que a ficha ganha de graça (dōjutsu do clã e linhagem física): ficam, no nível 1.
export const SKILLS_DE_GRACA = ["ativacao_inicial", "primeiro_tomoe", "corpo_compartilhado", "moldagem_ossea"];
const nivelDaSkill = valor => Number(valor?.level ?? valor) || 0;

export function perksResetadas({ skills = {}, pontos = 0, nivel = 1 }) {
  const mantidas = Object.fromEntries(SKILLS_DE_GRACA.filter(id => nivelDaSkill(skills[id]) > 0).map(id => [id, 1]));
  const soma = lista => Object.values(lista).reduce((total, valor) => total + nivelDaSkill(valor), 0);
  const gastos = soma(skills) - soma(mantidas), atuais = Number(pontos) || 0;
  // Devolve o que foi gasto, sem passar de 2 pontos por nível (o que a ficha ganha jogando).
  return { skills:mantidas, pontos:Math.max(atuais, Math.min(atuais + gastos, 2 * (Number(nivel) || 1))), devolvidas:gastos };
}

// gravar(campos) escreve na ficha; agora() devolve o carimbo de hora do servidor.
export function renderResets(area, ficha, { gravar, agora, depois = () => location.reload() }) {
  if (!area) return;
  area.replaceChildren();
  area.hidden = true;
  if (!ficha || ficha.progressionStatus === "legacy_frozen" || !resetAberto()) return;
  const base = ficha.atributosBase;
  const temAtributos = base && Object.keys(atributosBase).some(id => Number(base[id]) > 0);
  const perks = perksResetadas(ficha);
  const opcoes = [
    { id:"reset-atributos", rotulo:"Resetar atributos", usado:ficha.resetAtributos, pode:temAtributos,
      pergunta:`Zerar os 8 atributos para distribuir de novo os ${pontosIniciais + (Math.max(1, Number(ficha.nivel) || 1) - 1) * pontosPorAvanco} pontos (iniciais e de nível)? Só dá para fazer uma vez.`,
      campos:() => ({ atributosBase:Object.fromEntries(Object.keys(atributosBase).map(id => [id, 0])), resetAtributos:agora() }) },
    { id:"reset-perks", rotulo:"Resetar Perks", usado:ficha.resetPerks, pode:perks.devolvidas > 0,
      pergunta:`Tirar as Perks compradas e voltar a ter ${perks.pontos} ponto(s) para gastar? Só dá para fazer uma vez.`,
      campos:() => ({ skills:perks.skills, pontos:perks.pontos, resetPerks:agora() }) }
  ];
  const titulo = document.createElement("h2"), texto = document.createElement("p"), aviso = document.createElement("p"), botoes = document.createElement("div");
  titulo.textContent = "Reset pelas novas regras";
  texto.append(`Disponível até ${PRAZO_TEXTO}. Cada botão vale uma vez. `,
    Object.assign(document.createElement("a"), { href:"como-era.html", textContent:"Leia o que mudou antes de redistribuir." }));
  aviso.id = "reset-status";
  aviso.setAttribute("role", "status");
  botoes.style.cssText = "display:flex;flex-wrap:wrap;gap:.6rem";
  for (const opcao of opcoes) {
    const botao = Object.assign(document.createElement("button"), { type:"button", id:opcao.id, className:"profile-action",
      textContent:opcao.usado ? `${opcao.rotulo} (já usado)` : opcao.rotulo, disabled:Boolean(opcao.usado) || !opcao.pode });
    botao.addEventListener("click", async () => {
      if (!confirm(opcao.pergunta)) return;
      botao.disabled = true;
      try { await gravar(opcao.campos()); depois(); }
      catch (error) {
        console.error("Falha no reset", error);
        aviso.textContent = "Não foi possível resetar. Recarregue a página e tente de novo.";
        botao.disabled = false;
      }
    });
    botoes.append(botao);
  }
  area.append(titulo, texto, botoes, aviso);
  area.hidden = false;
}
