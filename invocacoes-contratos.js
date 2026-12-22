// invocacoes-contratos.js — vagas de líder e de aluno em cada família de invocação.
// Sem Firebase aqui: recebe as fichas já lidas ({ id, nick, cla, Familia_Invocação }).
// Um contrato sem o campo "papel" é de líder. O de aluno guarda papel:"aluno", mestreId e mestreNick.

export const normCla = t => String(t ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
export const mesmoAnimal = (registro, definicao) => {
  const chave = String(registro?.id || registro?.name || registro || "");
  return chave === definicao.id || chave === definicao.name;
};

const registroDe = (ficha, definicao) => Object.values(ficha?.Familia_Invocação || {})
  .filter(Array.isArray).flat().find(r => mesmoAnimal(r, definicao));
const doClaNato = (ficha, definicao) => !!definicao.claNato && normCla(ficha?.cla) === normCla(definicao.claNato);
const ehAluno = registro => registro?.papel === "aluno";

// Quem pode ensinar: líderes naturais e, se a família nasce com um clã, os membros dele.
export function lideresDaFamilia(definicao, fichas) {
  return fichas.filter(f => {
    if (doClaNato(f, definicao)) return true;
    const registro = registroDe(f, definicao);
    return !!registro && !ehAluno(registro);
  });
}

// O clã de nascença ocupa uma vaga só, então os alunos dele são somados juntos.
export function alunosDoLider(definicao, fichas, mestre) {
  const grupo = doClaNato(mestre, definicao)
    ? new Set(fichas.filter(f => doClaNato(f, definicao)).map(f => f.id))
    : new Set([mestre.id]);
  return fichas.filter(f => {
    const registro = registroDe(f, definicao);
    return ehAluno(registro) && grupo.has(registro.mestreId);
  }).length;
}

// Devolve null se há vaga, ou o motivo do bloqueio. Sem mestreId, a ficha entra como líder.
export function motivoSemVaga({ definicao, fichas, fichaId, mestreId, regras }) {
  if (mestreId) {
    const mestre = lideresDaFamilia(definicao, fichas).find(f => f.id === mestreId && f.id !== fichaId);
    if (!mestre) return `quem ensina precisa ser líder de ${definicao.name}.`;
    const limite = regras.alunos_por_lider ?? 4;
    const alunos = alunosDoLider(definicao, fichas, mestre);
    const nome = doClaNato(mestre, definicao) ? `O clã ${definicao.claNato}` : (mestre.nick || "Este líder");
    return alunos >= limite ? `${nome} já ensinou ${definicao.name} para ${alunos} de ${limite} alunos.` : null;
  }
  const vagas = regras.lideres_por_invocacao - (definicao.claNato ? 1 : 0);
  const lideres = lideresDaFamilia(definicao, fichas).filter(f => f.id !== fichaId && !doClaNato(f, definicao)).length;
  return lideres >= vagas
    ? `${definicao.name} já tem ${lideres} de ${vagas} líderes naturais${definicao.claNato ? ` (mais o clã ${definicao.claNato})` : ""}. Um líder ainda pode ensinar como aluno.`
    : null;
}
