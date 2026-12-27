// Avisos dos contratos para a janela de notificações. O banco é consultado no máximo a cada 15 minutos por ficha:
// no intervalo, qualquer página usa o que ficou guardado no navegador.
import { ryous } from "./economia-exploracao.js?v=caixas1";
import { aceitos, pedidos } from "./contratos.js?v=1";

const INTERVALO = 15 * 60 * 1000;
const chave = fichaId => `shogun-jidai:avisos-contratos:${fichaId}`;
const ler = fichaId => { try { return JSON.parse(localStorage.getItem(chave(fichaId))) ?? {}; } catch { return {}; } };

const DO_CLIENTE = {
  aceito:c => ["Seu contrato foi aceito", `${c.ninjaNick} aceitou “${c.titulo}”.`],
  entregue:c => ["Contrato entregue", `${c.ninjaNick} entregou “${c.titulo}”. Confira a cena e solte o prêmio. Sem resposta, ele sai sozinho em 3 dias.`],
  quebrado:c => ["Contrato quebrado", `${c.ninjaNick} não cumpriu “${c.titulo}”. ${ryous(c.premio)} voltaram para a ficha.`],
  traido:c => ["Você foi traído", `${c.ninjaNick} traiu você em “${c.titulo}”. ${ryous(c.premio)} voltaram para a ficha.`]
};
const DO_NINJA = {
  cumprido:c => ["Contrato pago", `Você recebeu ${ryous(c.premio)} por “${c.titulo}”.`],
  disputa:c => ["Contrato contestado", `O cliente contestou “${c.titulo}”. A ADM vai julgar.`],
  quebrado:c => ["Contrato quebrado", `“${c.titulo}” acabou sem ser cumprido e sua Fama caiu.`],
  traido:c => ["Traição registrada", `“${c.titulo}” acabou como traição: −50 de Fama.`]
};
const montar = (contratos, textos, fichaId) => contratos.filter(({ estado }) => textos[estado]).map(contrato => {
  const [title, message] = textos[contrato.estado](contrato);
  const em = (contrato.fechadoEm ?? contrato.entregueEm ?? contrato.aceitoEm)?.toMillis() ?? Date.now();
  return { id:`contrato-${contrato.id}-${contrato.estado}`, receiverId:fichaId, em, title, message, link:"submundo.html", linkLabel:"Ver no submundo" };
});

export async function avisosDosContratos(fichaId) {
  let { lidoEm = 0, avisos = [] } = ler(fichaId);
  if (Date.now() - lidoEm > INTERVALO) {
    const [ninja, cliente] = await Promise.all([aceitos(fichaId), pedidos(fichaId)]);
    avisos = [...montar(ninja, DO_NINJA, fichaId), ...montar(cliente, DO_CLIENTE, fichaId)];
    try { localStorage.setItem(chave(fichaId), JSON.stringify({ lidoEm:Date.now(), avisos })); } catch { /* armazenamento bloqueado */ }
  }
  return avisos.map(({ em, ...aviso }) => ({ ...aviso, createdAt:{ seconds:em / 1000, toMillis:() => em, toDate:() => new Date(em) } }));
}
