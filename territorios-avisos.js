// Avisa o dono de um território que ele foi atacado. O banco é consultado no máximo a cada 15 minutos por ficha.
import { idsDe, lerAtaque, lerEstado } from "./territorios.js?v=revisao1";
import { inicioDaLuta } from "./territorios-regras.js?v=revisao1";

const INTERVALO = 15 * 60 * 1000;
const chave = fichaId => `shogun-jidai:avisos-territorios:${fichaId}`;
const ler = fichaId => { try { return JSON.parse(localStorage.getItem(chave(fichaId))) ?? {}; } catch { return {}; } };

export async function avisosDosTerritorios(fichaId) {
  let { lidoEm = 0, avisos = [] } = ler(fichaId);
  if (Date.now() - lidoEm > INTERVALO) {
    const estado = await lerEstado(), meus = idsDe(estado, fichaId);
    avisos = (await Promise.all(meus.map(lerAtaque))).filter(ataque => ataque?.estado === "aberto" && ataque.donoId === fichaId).map(ataque => ({
      id:`ataque-${ataque.semente}`, receiverId:fichaId, em:ataque.criadoEm.toMillis(), title:"Seu território está sob ataque", link:"mapa.html", linkLabel:"Abrir o mapa",
      message:`${ataque.nick} atacou ${estado[ataque.territorioId].nome} com ${ataque.grupo.length} pessoa(s). Você pode montar a defesa até ${inicioDaLuta(ataque).toLocaleString("pt-BR", { day:"2-digit", month:"2-digit", hour:"2-digit", minute:"2-digit" })}.` }));
    try { localStorage.setItem(chave(fichaId), JSON.stringify({ lidoEm:Date.now(), avisos })); } catch { /* armazenamento bloqueado */ }
  }
  return avisos.map(({ em, ...aviso }) => ({ ...aviso, createdAt:{ seconds:em / 1000, toMillis:() => em, toDate:() => new Date(em) } }));
}
