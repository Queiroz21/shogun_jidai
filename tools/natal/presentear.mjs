// Presente de Natal: credita ryous, XP e itens e cria o aviso "presente_natal", que abre a animação de natal.js.
// Uso: node tools/natal/presentear.mjs CAMINHO/presentes.json [--aplicar]
// Sem --aplicar: só mostra. A lista tem dados de jogadores: guarde fora do repositório.
// presentes.json: [{ "ficha":"ID", "ryous":0, "xp":0, "itens":{"id-do-catalogo":1}, "titulo":"...", "mensagem":"...", "reportes":"opcional", "evolucao":"opcional", "jutsus":"opcional", "obrigado":"opcional", "assinatura":"opcional" }]
// Cada ficha recebe uma vez só: o registro natal-2026-{ficha} tem ID fixo e o banco recusa o segundo.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { xpParaNivel } from "../../nivel-xp.js";

const EVENTO = "natal-2026", aplicar = process.argv.includes("--aplicar");
const lista = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const inteiro = n => Number.isSafeInteger(n) && n >= 0;
if (new Set(lista.map(p => p.ficha)).size !== lista.length) throw new Error("Ficha repetida na lista.");
for (const p of lista) if (!/^[A-Za-z0-9]{20,40}$/.test(p.ficha) || !inteiro(p.ryous) || !inteiro(p.xp) || !p.titulo || !p.mensagem) throw new Error(`Presente inválido: ${JSON.stringify(p)}`);

const raiz = path.resolve(import.meta.dirname, "../..");
const ler = arquivo => JSON.parse(fs.readFileSync(path.join(raiz, "data", `${arquivo}.json`), "utf8"));
const oficios = ler("oficios");
const catalogo = new Map([ler("craft").itens, oficios.bentos, oficios.pergaminhos, oficios.armas, oficios.armaduras].flat().map(i => [i.id, i]));
// Mesmos campos que o Admin grava (xpInventoryItem em admin.js).
const paraBolsa = i => ({ nome:i.nome, descricao:i.descricao || i.funcao || i.uso || i.efeito || i.alcance || "",
  icone:i.icone || i.loja?.icone || (i.sprite ? `assets/itens/${i.sprite}.png` : ""), preco:Number(i.preco ?? i.loja?.preco ?? 0) || 0, ranking:i.rank || "E",
  type:i.atk != null ? "Armas" : i.def != null ? "Armaduras" : i.porcoes != null ? "Bento" : i.id.startsWith("pergaminho") ? "Pergaminhos" : i.tipo || "Material",
  catalogId:i.id, ...(i.regiao ? { regiao:i.regiao } : {}), ...(i.atk != null ? { atk:i.atk } : {}), ...(i.def != null ? { def:i.def } : {}), ...(i.propriedade ? { propriedade:i.propriedade } : {}) });

const resource = "projects/shogunjidai-11c32/databases/(default)/documents", base = `https://firestore.googleapis.com/v1/${resource}`;
const cfg = JSON.parse(fs.readFileSync(path.join(os.homedir(), ".config", "configstore", "firebase-tools.json"), "utf8"));
const auth = await fetch("https://oauth2.googleapis.com/token", { method:"POST", headers:{ "content-type":"application/x-www-form-urlencoded" }, body:new URLSearchParams({
  grant_type:"refresh_token", refresh_token:cfg.tokens?.refresh_token, client_id:"563584335869-fgrhgmd47bqnekij5i8b5pr03ho849e6.apps.googleusercontent.com", client_secret:"j9iVZfS8kkCEFUPaAeJV0sAi" }) });
const token = (await auth.json()).access_token;
if (!token) throw new Error("Faça firebase login antes de executar.");
async function api(url, options = {}) {
  const r = await fetch(url, { ...options, headers:{ authorization:`Bearer ${token}`, "content-type":"application/json" } });
  if (r.status === 404 && !options.method) return null;
  const j = await r.json();
  if (!r.ok) throw new Error(`Firestore ${r.status}: ${JSON.stringify(j).slice(0, 300)}`);
  return j;
}
const valor = x => typeof x === "string" ? { stringValue:x } : typeof x === "boolean" ? { booleanValue:x } : typeof x === "number" ? { integerValue:String(x) }
  : x instanceof Date ? { timestampValue:x.toISOString() } : Array.isArray(x) ? { arrayValue:{ values:x.map(valor) } } : { mapValue:{ fields:campos(x) } };
const campos = o => Object.fromEntries(Object.entries(o).map(([k, x]) => [k, valor(x)]));
const criar = (caminho, dados) => ({ update:{ name:`${resource}/${caminho}`, fields:campos(dados) }, currentDocument:{ exists:false } });

const pasta = path.join(os.homedir(), "shogun-backups");
if (aplicar) fs.mkdirSync(pasta, { recursive:true });
let feitos = 0, falhas = 0;
for (const p of lista) {
  try {
    const id = p.ficha, chave = `${EVENTO}-${id}`;
    const [ficha, ja] = await Promise.all([api(`${base}/fichas/${id}`), api(`${base}/xp_logs/${chave}`)]);
    const f = ficha?.fields, num = k => Number(f?.[k]?.integerValue ?? f?.[k]?.doubleValue ?? 0) || 0, txt = k => f?.[k]?.stringValue || "";
    if (!f || txt("progressionStatus") === "legacy_frozen") throw new Error("ficha inexistente ou congelada");
    if (ja) { console.log(`já recebeu | ${txt("nick")}`); continue; }
    const itens = Object.entries(p.itens || {}).map(([itemId, qtd]) => {
      const item = catalogo.get(itemId);
      if (!item || !Number.isInteger(qtd) || qtd < 1) throw new Error(`item inválido: ${itemId}`);
      return { dados:paraBolsa(item), qtd };
    });
    const antes = Math.max(1, num("nivel")), xp = num("xp") + p.xp, ryous = num("ryous") + p.ryous;
    let nivel = antes;
    while (nivel < (antes > 100 ? antes : 100) && xp >= xpParaNivel(nivel + 1)) nivel++;
    const pontos = num("pontos") + (nivel - antes) * 2;
    console.log(`${txt("nick")} (${txt("cla")}) | ryous ${num("ryous")} → ${ryous} | xp ${num("xp")} → ${xp} | nível ${antes} → ${nivel} | ${itens.map(i => `${i.qtd}x ${i.dados.nome}`).join(", ") || "sem itens"}`);
    if (!aplicar) continue;
    fs.writeFileSync(path.join(pasta, `${chave}.json`), JSON.stringify(ficha, null, 1));
    const agora = new Date(), ganhos = itens.map(i => ({ itemId:i.dados.catalogId, name:i.dados.nome, quantidade:i.qtd, icone:i.dados.icone }));
    // Bento: um documento por unidade (o mapa dá baixa em um por viagem).
    const bolsa = itens.flatMap(i => i.dados.type === "Bento" ? Array.from({ length:i.qtd }, (_, n) => [`-${n}`, i.dados, 1]) : [["", i.dados, i.qtd]]);
    await api(`${base}:commit`, { method:"POST", body:JSON.stringify({ writes:[
      { update:{ name:ficha.name, fields:campos({ xp, ryous, nivel, pontos }) }, updateMask:{ fieldPaths:["xp", "ryous", "nivel", "pontos"] }, currentDocument:{ updateTime:ficha.updateTime } },
      ...bolsa.map(([n, dados, quantidade]) => criar(`player_inventory/${id}/items/${EVENTO}-${dados.catalogId}${n}`, { ...dados, quantidade, adquiridoEm:agora })),
      criar(`xp_logs/${chave}`, { playerId:id, playerNick:txt("nick"), playerClan:txt("cla") || "Nenhum", xpAmount:p.xp, ryous:p.ryous, newXPTotal:xp, adminId:"staff-cli",
        adminNick:"Staff Shogun Jidai", xpComment:"Presente de Natal 2026", itemsAdded:ganhos, itemsRemoved:[], source:"fichas", rewardEvent:EVENTO, dateAdded:agora, date:agora }),
      // read:true evita o aviso comum em aba aberta com o código antigo; a animação olha o campo "aberto".
      criar(`notifications/${chave}`, { receiverId:id, type:"presente_natal", title:p.titulo, message:p.mensagem,
        details:{ xpAmount:p.xp, ryous:p.ryous, levelBefore:antes, levelAfter:nivel, itemsAdded:ganhos, ...Object.fromEntries(["reportes", "evolucao", "jutsus", "obrigado", "assinatura"].filter(k => p[k]).map(k => [k, p[k]])) }, read:true, aberto:false, createdAt:agora })
    ] }) });
    feitos++;
  } catch (erro) { falhas++; console.log(`FALHOU | ${p.ficha} | ${erro.message}`); }
}
console.log(aplicar ? `Entregues: ${feitos}. Falhas: ${falhas}. Rodar de novo não repete quem já recebeu.` : "Simulação: nada foi gravado.");
