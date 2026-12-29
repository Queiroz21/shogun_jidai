// Dúvidas de regra (revisão de 29/12/2026) no formato: resposta direta, Regra, Exemplo e Trava.
// Entram em guiaDoJogador (guia-jogador.js) e na página duvidas.html. Mudou a regra em regras.html? Mude aqui também.
// Os exemplos saem das contas oficiais de combate-calculos.js, para não ficarem velhos.
import { acrescimoChakra, atributoDaArma, baseDaArma, bonusTecnicaArma, commonHit, custoFinal, danoDesarmado, defesaAkimichi, defesaDoSet, defesaPeca, defesaTorax, fimDoTurno, hitDamage, mod, physicalReduction, techniqueBonus } from "./combate-calculos.js?v=revisao1";
import { pontosIniciais, pontosPorAvanco } from "./ficha-base.js?v=revisao1";
import { xpParaNivel } from "./nivel-xp.js";

export const semRegra = assunto => `Ainda não há regra publicada sobre ${assunto}. Combine com a ADM antes de jogar a cena.`;
const numero = valor => String(valor).replace(/\B(?=(\d{3})+$)/g, ".");
const texto = (resposta, regra, exemplo, trava) => [resposta, regra && `Regra: ${regra}`, exemplo && `Exemplo: ${exemplo}`, trava && `Trava: ${trava}`].filter(Boolean).join("\n");
const ranks = ["E", "D", "C", "B", "A", "S"];
const porRank = tabela => ranks.map(rank => `${rank} ${tabela[rank]}`).join(", ");
const hp = (nivel, con) => 40 + 4 * nivel + 3 * con;
const portao = (golpe, forca, bonusFor, dano) => Math.round((golpe + Math.floor(forca * (100 + bonusFor) / 500)) * (100 + dano) / 100);
const setC = defesaDoSet(defesaTorax.C, Array(5).fill(defesaPeca.C)), setB = defesaDoSet(defesaTorax.B, Array(5).fill(defesaPeca.B));
const katana = { agi:100, for:60 }, golpeKatana = commonHit(baseDaArma("C", "media"), atributoDaArma("media", katana).pontos);
const tecnicaKatana = hitDamage(40, 100) + bonusTecnicaArma.C;
const jutsuB = estados => custoFinal({ chakra:40 }, { estados }).chakra;
const misto = estados => custoFinal({ chakra:40, vigor:20 }, { control:120, estados });
const casas = agi => 3 + Math.max(0, mod(agi));
const montante = commonHit(baseDaArma("C", "pesada"), 100);
const pontosLendario = 400, nivelLendario = 1 + Math.ceil((pontosLendario - pontosIniciais) / pontosPorAvanco);

// Grupo da página duvidas.html e, em cada linha: título, página, resposta, palavras que os jogadores usam.
export const gruposDeRegra = [
  ["Termos antigos", [
    ["Crítico: ainda existe?", "regras.html#principio", texto("Não. Acerto crítico não existe mais.",
      "onde um item ou Skill antiga disser “crítico”, leia acerto pleno, que é vencer o confronto por 2 ou mais. O efeito ativa nesse acerto.",
      "TEC +3 contra TEC +1 dá margem 2: acerto pleno, com o dano inteiro e o efeito da arma.",
      "acerto pleno não dobra o dano, e margem maior também não aumenta."), "critico criticos critar critical crit chance dobro acerto pleno antigo"],
    ["Precisão em %: como fica", "regras.html#resolucao", texto("Não se usa mais precisão em porcentagem. Ela virou bônus ou penalidade situacional de TEC.",
      "some o bônus ou a penalidade ao modificador de TEC antes de comparar. O Hayabusa, que tinha +20% de precisão, agora tem +1 de TEC ao lançar arma arremessada.",
      "TEC +2 com −2 de vento fica em 0 no confronto.",
      "o bônus muda o acerto, não o dano. Penalidades do mesmo problema usam só a pior, e o total não passa de −4."), "precisao porcentagem % acerto mira bonus tec situacional chance"],
    ["Dados e d20: preciso rolar?", "regras.html#principio", texto("Não. O combate não usa nenhum dado.",
      "compare os modificadores dos dois lados. A diferença (margem) decide: 2 ou mais é acerto pleno ou esquiva limpa; 0 ou 1 é raspão.",
      "AGI 160 (+2) contra PER 100 (0): margem 2, o ninja passa escondido.",
      "onde a ficha antiga disser “teste”, resolva pelo confronto correspondente das Regras."), "dado dados d20 rolar rolagem rolo sorte teste testes antigo"],
    ["Acerto pleno, raspão e esquiva limpa", "regras.html#margens", texto("Depende da margem: o modificador de quem age menos o de quem responde.",
      "2 ou mais a favor do ataque é acerto pleno, com dano inteiro. De −1 a 1 é raspão, com 50% do dano, arredondado para baixo. 2 ou mais a favor da defesa é esquiva limpa, sem dano.",
      "um golpe de 65 em raspão causa 32.",
      "raspão de arma não aplica stacks, e raspão de técnica aplica no máximo 1. Skills e flanco podem inverter uma margem 0 ou 1."), "raspao acerto pleno esquiva limpa margem empate metade diferenca"],
    ["Ataque surpresa e alvo sem defesa", "regras.html#matriz", texto("Sim, a surpresa pode virar acerto pleno.",
      "vença primeiro AGI contra PER. O alvo surpreendido fica sem defesa válida, e a margem 0 ou 1 do ataque vira acerto pleno.",
      "TEC +1 contra TEC +1 seria raspão. Contra quem não percebeu, é acerto pleno.",
      "se o alvo ainda leva 2 ou mais de vantagem em TEC, o ataque erra."), "surpresa emboscada costas furtivo desprevenido percebeu sem defesa valida ataque surpreso"]
  ]],
  ["Combos e acúmulos", [
    ["Oito Portões com Sete Respirações: acumula?", "regras.html#respiracoes", texto("Não. Os Oito Portões e a Respiração dos Sete Paraísos não somam.",
      "com os dois ativos, os bônus de FOR, AGI e dano de taijutsu não se juntam. Use um ou outro.",
      "a 3ª respiração dá +85% de FOR e o 5º portão dá +130%. O total nunca é +215%.",
      "vale para todos os portões e todas as ativações."), "8 oito portoes portao 7 sete respiracoes respiracao paraisos junto juntos acumula acumular somar soma combinar combo"],
    ["Oito Portões", "regras.html#oito-portoes", texto("São 8 limites do corpo que o ninja abre para ganhar FOR, AGI e PER, pagando Vigor e HP por turno.",
      "abre 1 portão por turno, com a ação de movimento. Nível e CON mínimos: 1º 8 e 15; 2º 10 e 20; 3º 15 e 25; 4º 20 e 30; 5º 25 e 35; 6º 30 e 40; 7º 35 e 50; 8º 35 e 60, com aprovação da ADM. Cada um também pede Skills.",
      "no 5º, FOR e AGI +130% por 12% do Vigor e 8% do HP máximos por turno.",
      "o 3º em diante deixa penalidade depois do uso, e o 8º mata. Não soma com a Respiração dos Sete Paraísos."), "8 oito portoes portao hachimon abrir requisito nivel funciona o que e kaimon lotus"],
    ["Oito Portões com jutsu, arma ou Tsūga", "regras.html#oito-portoes", texto("Não. O dano especial dos Portões só vale para golpe corporal sem arma.",
      "jutsu, arma e Tsūga não recebem o FOR ÷ 5 nem o aumento em % do portão. Eles usam a fórmula comum. A arma e o Tsūga aproveitam só a FOR e a AGI aumentadas.",
      `FOR 90 no 5º portão vira 207. Uma técnica B sem arma causa ${portao(60, 90, 130, 30)}. Com arma pesada B, é a conta comum: 60 + 25 + 8 = ${hitDamage(60, 207) + bonusTecnicaArma.B}.`,
      "Ninjutsu usa POT, que os Portões não aumentam."), "8 oito portoes portao tsuga tsuuga sobre presa gatsuga jutsu arma espada katana ninjutsu acumula dano inuzuka combo"],
    ["Oito Portões: conta do dano", "regras.html#oito-portoes", texto("A conta é (golpe + FOR com o portão ÷ 5) × (1 + bônus de taijutsu do portão).",
      "o golpe é 10 no soco comum ou o dano do Rank na técnica. O bônus é 0 no 1º e 2º, +10% no 3º, +20% no 4º, +30% no 5º, +40% no 6º, +60% no 7º e +100% no 8º.",
      `Rank B com FOR 90 no 5º: a FOR vira 207, e (60 + 41) × 1,3 = ${portao(60, 90, 130, 30)}. No soco comum, (10 + 41) × 1,3 = ${portao(10, 90, 130, 30)}.`,
      "não some FOR ÷ 8 nem FOR ÷ 10 junto. Só vale sem arma."), "8 oito portoes portao dano conta calcular formula soco taijutsu bonus for"],
    ["Respiração dos Sete Paraísos: bônus e preço", "regras.html#respiracoes", texto("Ela aumenta FOR e AGI e é paga só com Vigor.",
      "1ª ativação +30%, por 5% do Vigor máximo por turno. 2ª +60%, por 8%. 3ª +85%, por 11%, e taijutsu sem arma ×1,2. Ao encerrar, entram 2, 2 e 3 stacks de Exaustão.",
      `FOR 110 na 3ª vira 203. Soco comum: (10 + 20) × 1,2 = ${Math.floor(commonHit(danoDesarmado, 203) * 1.2)}.`,
      "não soma com os Oito Portões. A FOR maior entra nas fórmulas comuns, sem FOR ÷ 5."), "7 sete respiracoes respiracao paraisos bonus custo vigor ativacao quanto funciona"],
    ["Sete Respirações com Tsūga", "regras.html#respiracoes", texto("Sim, com o Tsūga feito só pelo Inuzuka (solo).",
      "a FOR e a AGI da respiração entram na fórmula comum da técnica.",
      `Tsūga no Rank D, dano padrão 20, com FOR 80 na 1ª ativação: FOR 104, então 20 + 13 = ${hitDamage(20, 104)}.`,
      "não combina com as Quatro Pernas ativas, e o +1 de aproximação e ataque silenciosos da respiração não vale para o Tsūga. O Rank do Tsūga ainda precisa da confirmação da ADM."), "7 sete respiracoes respiracao tsuga tsuuga sobre presa quatro pernas shikyaku inuzuka silencioso estilo solo combo combina"],
    ["Exaustão com Instabilidade: teto de custo", "regras.html#status", texto("Somam, mas o custo em Chakra sobe no máximo 60%.",
      "cada stack de Exaustão ou de Instabilidade dá +20% no custo em CH. O aumento entra depois do desconto do Controle.",
      `Jutsu B de 40 CH com 2 de Exaustão e 2 de Instabilidade seria +80%, mas para em +${acrescimoChakra({ exaustao:2, instabilidade:2 })}%: ${jutsuB({ exaustao:2, instabilidade:2 })} CH.`,
      "no Vigor só a Exaustão pesa. A Instabilidade não encarece técnica paga em VIG."), "exaustao instabilidade juntas acumula acumular teto limite maximo custo chakra aumenta 60 % stack"]
  ]],
  ["Fórmulas", [
    ["Fórmulas de combate lado a lado", "regras.html#equipamentos", ["HP: 40 + 4 × nível + 3 × CON.", "Golpe comum: base + atributo ÷ 10 (sem arma, base 10).", "Técnica ou Jutsu: dano do Rank + atributo ÷ 8 + bônus da arma, se houver.", "TEC: PER + AGI. Chakra: 2 × (ESP + INT). Vigor: 2 × (ESP + CON).",
      `Exemplo: nível 20, CON 40 e katana C com AGI 100. HP ${hp(20, 40)}, golpe comum ${golpeKatana}, técnica C ${tecnicaKatana}.`, "Trava: use os pontos do atributo, não o modificador, e arredonde cada divisão para baixo."].join("\n"), "formula formulas conta contas calculo todas lista resumo hp dano golpe tecnica tabela base"],
    ["Golpe comum ou técnica: qual a diferença", "regras.html#equipamentos", texto("O golpe comum divide o atributo por 10. A técnica divide por 8 e parte do dano do Rank.",
      "soco usa FOR, arma leve AGI, média o maior entre FOR e AGI, pesada FOR. Ninjutsu usa POT. A técnica com arma soma E 2, D 4, C 6, B 8, A 10 ou S 12.",
      `katana C com AGI 100: golpe comum 20 + 10 = ${golpeKatana}; técnica C 40 + 12 (AGI ÷ 8) + 6 (bônus da arma) = ${tecnicaKatana}.`,
      "o bônus do atributo entra uma vez por ação. No golpe comum não entra o bônus de técnica da arma."), "golpe basico comum tecnica diferenca soco ataque arma atributo dividido 10 8 formula katana espada"],
    ["Escala de modificadores e a escala do TEC", "regras.html#escala", ["Atributos comuns: 0 a 19 −4; 20 a 39 −3; 40 a 59 −2; 60 a 79 −1; 80 a 119 0; 120 a 159 +1; 160 a 199 +2; 200 a 249 +3; 250 a 299 +4; 300 a 349 +5; 350 a 399 +6; 400 a 499 +7; 500 ou mais +8.",
      "TEC: 0 a 39 −4; 40 a 79 −3; 80 a 119 −2; 120 a 159 −1; 160 a 239 0; 240 a 319 +1; 320 a 399 +2; 400 a 499 +3; 500 a 599 +4; 600 a 699 +5; 700 a 799 +6; 800 a 999 +7; 1000 ou mais +8.",
      "Exemplo: AGI 200 é +3, mas TEC 200 é 0.", "Trava: HP, Chakra e Vigor não usam escala."].join("\n"), "modificador modificadores escala tabela atributo atributos tec pontos lista completa valor"],
    ["Desconto de Chakra pelo Controle (CTR)", "regras.html#custos-jutsus", texto("Sim, CTR barateia o Chakra: 1% a cada 10 pontos completos.",
      "some CTR, passiva do clã e Perks. Arredonde o custo para cima, com mínimo de 1 CH.",
      `Jutsu B de 40 CH com CTR 120 e clã de −10%: 22% a menos, ${custoFinal({ chakra:40 }, { control:120, percentual:-10 }).chakra} CH.`,
      "o desconto total para em 60%. Exaustão e Instabilidade entram depois dele. No pagamento em Vigor, converta o custo já com desconto."), "desconto ctr controle chakra custo barato reduz reducao teto 60 % maximo perk cla"],
    ["Nintaijutsu misto: o desconto vale em quê?", "regras.html#custos-jutsus", texto("Só na parte em Chakra.",
      "na técnica híbrida, que cobra CH e VIG, o desconto do Controle não mexe no Vigor.",
      `técnica de 40 CH e 20 VIG com CTR 120: ${misto().chakra} CH e ${misto().vigor} VIG. Com 1 de Exaustão, ${misto({ exaustao:1 }).chakra} CH e ${misto({ exaustao:1 }).vigor} VIG.`,
      "a Exaustão aumenta as duas partes. A Instabilidade aumenta só o CH."), "nintaijutsu misto mista hibrida hibrido tecnica desconto ctr chakra vigor parte"],
    ["HP de marionete: Shirogane e Chikamatsu", "clas.html#shirogane", texto("O HP é fixo pelo Rank do boneco, igual nos dois clãs: E 40, D 75, C 120, B 180, A 260 e S 360.",
      "o CTR do dono ÷ 8 soma no ataque, não no HP. Dano base do ataque: Chikamatsu 5/10/20/30/40/55 e Shirogane 5/10/15/25/35/50, de E a S.",
      "boneco C com CTR 120 tem 120 de HP. O ataque causa 35 no Chikamatsu e 30 no Shirogane.",
      "só a marionete principal desperta do Shirogane soma CTR ÷ 2 no HP (no exemplo, 180), uma por vez. A Explosiva D tem 35 de HP."), "marionete marionetes boneco bonecos hp vida shirogane chikamatsu ataque dano ctr formula puppet"],
    ["HP e atributos do cão Inuzuka", "clas.html#inuzuka", texto("O HP do cão usa o nível do dono e a CON do cão: 40 + 4 × nível do dono + 3 × CON do cão.",
      "ele tem pontos próprios por Rank: E 80, D 150, C 220, B 300, A 400 e S (Alfa) 500.",
      `dono no nível 20 e cão com CON 40: ${hp(20, 40)} de HP.`,
      "até o Rank A, nenhum atributo do cão passa do maior atributo do dono. O S pede o título de Alfa. Ele não copia mais uma parte dos atributos do dono."), "cao caes cachorro inuzuka hp vida atributos pontos nivel dono alfa ninken formula"],
    ["Teto da armadura", "regras.html#equipamentos", texto("A armadura tira no máximo metade do golpe físico.",
      `na DEF contam o tórax e as 3 outras peças de maior DEF. Conjunto completo: ${porRank(Object.fromEntries(ranks.map(r => [r, defesaDoSet(defesaTorax[r], Array(5).fill(defesaPeca[r]))])))}. Isso vale em todos os Ranks.`,
      `golpe de 58 contra conjunto C (DEF ${setC}): passam ${58 - physicalReduction(58, [setC])}. Golpe de 20 contra conjunto S: tira só ${physicalReduction(20, [36])}.`,
      "armadura, guarda e Resistência Corporal somam, mas o teto de 50% é o mesmo. As 6 peças dão efeito, só 4 dão DEF."), "teto armadura limite maximo def defesa set conjunto torax pecas perifericas metade 50 % reduz soma rank s"],
    ["Armadura contra jutsu", "regras.html#equipamentos", texto("Não. Armadura não reduz dano de Jutsu.",
      "a exceção é a peça cujo efeito diz contra o que ela protege. No golpe físico com elemento, ela reduz só a parte física.",
      "um Katon de 65 tira 65 de HP mesmo contra conjunto S.",
      "contra Jutsu, use esquiva, guarda (até metade) ou barreira."), "armadura jutsu ninjutsu protege reduz defesa def katon elemento contra"],
    ["HP de barreira por Rank", "regras.html#dano-jutsu", texto("Barreira padrão: E 20, D 30, C 45, B 60, A 90 e S 135 de HP.",
      "ela absorve o dano até o HP dela acabar.",
      `Jutsu C com POT 200 causa ${hitDamage(40, 200)}. Contra barreira C, ela cai e passam ${hitDamage(40, 200) - 45}.`,
      "se a ficha da técnica trouxer outro valor, vale a ficha."), "barreira parede escudo hp vida quanto aguenta absorve rank quebrar muro"]
  ]],
  ["Clãs", [
    ["Aburame: Soco com Enxame e Lançamento", "clas.html#aburame", texto("São dois ataques básicos, e os dois causam 10 + CTR ÷ 10.",
      "Soco com Enxame: alvo ao lado, 3 de Vigor. Lançamento de Enxame: alvo a 2 ou 3 casas, 4 CH com o desconto do Controle. TEC contra TEC. Em acerto pleno, drenam 5 CH.",
      `com CTR 120, cada um causa ${commonHit(danoDesarmado, 120)} de dano.`,
      "essa drenagem não causa Instabilidade. A FOR não entra, e a armadura reduz até metade."), "aburame soco inseto insetos enxame lancamento kikaichu ataque basico dano custo dreno drena drenar chakra instabilidade"],
    ["Kurosuki: quanto de DEF ignora", "clas.html#kurosuki", texto("A espada grande ignora DEF pelo Rank dela: E 2, D 2, C 3, B 4, A 5 e S 5.",
      "se preferir, o jogador troca isso por 1 marca de desgaste a mais em acerto pleno.",
      `espada pesada C com FOR 100 causa ${montante}. Contra DEF ${setC}, passam ${montante - physicalReduction(montante, [setC - 3])} em vez de ${montante - physicalReduction(montante, [setC])}.`,
      "escolha um dos dois efeitos por golpe. A DEF não fica abaixo de 0. Não vale para espada que não seja grande."), "kurosuki espada espadas grande ignora ignorar def defesa armadura penetracao marca desgaste nevoa"],
    ["Akimichi: DEF do corpo expandido", "clas.html#akimichi", texto(`Expandido, soma DEF pelo Rank do personagem: ${porRank(Object.fromEntries(ranks.map(r => [r, `+${defesaAkimichi[r]}`])))}.`,
      "soma com a armadura, que aguenta 2 marcas de desgaste a mais.",
      `Rank B com conjunto B: ${defesaAkimichi.B} + ${setB} = ${defesaAkimichi.B + setB} de DEF. Um golpe de 100 vira ${100 - physicalReduction(100, [defesaAkimichi.B, setB], 60)}.`,
      "a redução para em 50% do golpe, ou 60% do Rank B em diante. Não vale contra Jutsu nem fora da expansão."), "akimichi expansao expandido corpo def defesa armadura baika comilanca teto marcas gigante"],
    ["Hayabusa: bônus de arremesso", "clas.html#hayabusa", texto("O bônus é +1 situacional de TEC com armas arremessadas.",
      "vale só no momento do lançamento. O Olho do Falcão também dá +2 quadrados de visão.",
      "TEC 260 (+1) lançando kunai conta como +2.",
      "não aumenta o dano e não vale em golpe corpo a corpo, Jutsu nem esquiva."), "hayabusa arremesso arremessar kunai shuriken bonus tec precisao olho falcao mira"],
    ["Otenki: clima e neblina", "clas.html#otenki", texto("O Otenki muda o clima 1 vez por cena, até a cena acabar.",
      "chuva dá +10% de dano em Suiton e Raiton, sol em Katon, vento em Fuuton. Neblina dá −1 de PER e −1 de TEC à distância para todos, menos o Otenki.",
      "TEC +2 atirando na neblina conta como +1.",
      "a neblina não atrapalha o TEC corpo a corpo. Os aliados também sofrem a penalidade."), "otenki clima neblina nevoa chuva sol vento penalidade per tec distancia tempo"],
    ["Kubisaki: golpe garantido", "clas.html#kubisaki", texto("Sim, 1 vez por cena: ataque de lâmina em alvo que não percebeu é acerto pleno com dano ×1,5.",
      "primeiro vença AGI contra PER.",
      `técnica C com katana C e AGI 100: ${tecnicaKatana} × 1,5 = ${tecnicaKatana * 1.5}, antes da armadura.`,
      "se o alvo percebeu, é um ataque comum. Só vale com lâmina."), "kubisaki garantido golpe critico silencioso lamina assassino 1,5 corte percebeu surpresa"],
    ["Sakon: o que dobra na união", "clas.html#sakon", texto("Dobram os 8 atributos principais. HP, Chakra, Vigor e TEC não dobram.",
      "a união abre no nível 10. O TEC usa a PER e a AGI de um corpo só. A AGI e a PER dobradas valem para movimento, saída de área, furtividade e detecção.",
      "AGI 100 e PER 80: na furtividade a AGI conta como 200 (+3), mas o TEC continua 180 (0).",
      "separados, cada corpo usa os próprios pontos."), "sakon uniao unidos dobra dobrar dobram tec atributos divisao mentes corpo hp"],
    ["Modo Sábio imperfeito vira perfeito?", "como-invocar.html#modo-sabio", texto("Não. O imperfeito é definitivo e nunca vira perfeito, nem com mais treino.",
      "os requisitos valem na hora do teste. O perfeito pede CTR 100, as Skills da família e o rank S completo de afinidade.",
      "quem passa no teste com CTR 90 fica com o imperfeito para sempre, mesmo chegando a CTR 100 depois.",
      "1 Modo Sábio por ficha, e falhar no teste pode matar. Ainda não dá para ativar: as regras de cada família estão sendo fechadas."), "modo sabio imperfeito perfeito vira virar evolui evoluir melhorar definitivo punitivo senjutsu sennin refazer"]
  ]],
  ["Itens, status e desgaste", [
    ["Frasco de veneno ou stacks de Veneno", "regras.html#status", texto("São coisas diferentes: o frasco tem dano próprio, e os stacks seguem a tabela de status.",
      "frasco causa de 7 (E) a 35 HP (SS) por turno, pelo tempo escrito nele. Stack de arma ou técnica causa 2 de dano verdadeiro por turno, até 5 stacks, e perde 1 por turno.",
      `o Veneno Muscular (C) causa 18 por turno durante 3 turnos. Já 5 stacks causam ${fimDoTurno("veneno", 5).dano} no fim do turno e caem para ${fimDoTurno("veneno", 5).restam}.`,
      "o frasco não vira stack nem soma no limite de 5. O frasco D não tira HP: drena 5 CH por turno. Com 3 stacks ou mais, −1 nos confrontos físicos."), "veneno frasco alquimico stack stacks diferenca dano turno acumula limite 5 cap envenenado"],
    ["Bento tira Instabilidade?", "regras.html#status", texto("Não. Bento só tira Exaustão.",
      "comido num descanso, D e C tiram 1 stack, B tira 2, A e S tiram todos.",
      "com 3 de Exaustão, um bento B deixa 1.",
      "bento E não tira stack. Para a Instabilidade, use Pílula de Chakra, Transferência de Chakra ou Iryōjutsu."), "bento bentos tira tirar remove remover instabilidade exaustao cansaco stack comer descanso"],
    ["Pílulas: qual tira o quê", "regras.html#status", texto("Depende da pílula.",
      "a Pílula Menor de Chakra (D) tira 1 de Instabilidade, e só Instabilidade. A Pílula Pequena de Stamina (C) tira 1 de Exaustão. As Pílulas Duplas (B) tiram 2 de cada. A Média Total (A) e a Suprema (S) tiram tudo dos dois.",
      "com 2 de Exaustão e 1 de Instabilidade, as Duplas limpam os dois.",
      "a de Chakra não tira Exaustão, e a de Stamina não tira Instabilidade. A e S deixam −1 nos confrontos por 1 turno."), "pilula pilulas chakra stamina tira tirar remove instabilidade exaustao stack dupla suprema media qual"],
    ["Como sai a Instabilidade de Chakra", "regras.html#status", texto("Com Pílula de Chakra, Transferência de Chakra ou Iryōjutsu. Ela não sai com o tempo.",
      "entra por dois Jutsus S seguidos, por um A e um S seguidos, ou por ter o Chakra drenado por Kyūinjutsu, Samehada ou Jūken. Cada stack dá +20% no custo em CH, até 3.",
      `com 2 stacks, um Jutsu de 40 CH custa ${jutsuB({ instabilidade:2 })}.`,
      "no 3º stack há −1 de CTR em precisão e sustentação, que não muda o desconto. O dreno dos insetos Aburame não causa Instabilidade."), "instabilidade chakra tirar sair curar remover como entra causa stack efeito"],
    ["Marcas de desgaste da armadura", "regras.html#desgaste", texto("0 ou 1 marca: DEF inteira. 2 ou 3: metade. 4: rompida, sem DEF.",
      "em acerto pleno, técnica do mesmo Rank deixa 1. Técnica de Rank maior, efeito de quebra ou arma pesada deixam 2.",
      `conjunto C com DEF ${setC} e 2 marcas protege ${Math.floor(setC / 2)}.`,
      "raspão, soco, arma leve ou média em golpe comum e técnica de Rank menor não marcam. Só a ADM limpa as marcas, depois que o reparo for aprovado."), "marca marcas desgaste armadura rompida avariada quebrou quebrar limpar limpa reparo adm quantas def"],
    ["Quantos stacks um golpe aplica", "regras.html#status", texto("Em acerto pleno: arma +1, técnica E ou D +1, C ou B +2, A ou S +3.",
      "Sangramento e Veneno vão até 5. Congelamento, Exaustão e Instabilidade vão até 3.",
      `técnica C de Sangramento em acerto pleno põe 2 stacks: ${fimDoTurno("sangramento", 2).dano} de dano no fim do turno, e sobra ${fimDoTurno("sangramento", 2).restam}.`,
      "só aplica stack a arma ou técnica cuja ficha traz o status. Raspão de arma aplica 0, e de técnica no máximo 1. Ataque de vários golpes conta como um."), "stack stacks quantos aplica sangramento veneno golpe tecnica arma pleno raspao limite"],
    ["Armadilha: dano, stacks e contenção", "regras.html#armadilhas", texto("A armadilha escolhe um efeito: dano direto, dano com status ou contenção.",
      "de E a S, dano direto 15/25/40/60/85/120; com status 10/15/25/35/50/70; contenção com resistência −1/0/+1/+2/+3/+4.",
      "armadilha C causa 40, ou 25 com 2 stacks, ou prende com resistência +1.",
      "detectar é PER contra o TEC de quem armou. Armar fora de combate dá +1 de TEC só com Preparação de Armadilhas 3. O primeiro ataque no alvo preso recebe +1."), "armadilha armadilhas dano rank contencao prender preso stacks detectar desarmar bonus tec preparacao"]
  ]],
  ["Nível, movimento e missões", [
    ["XP de um nível para o próximo", "perfil.html", texto("Depende do nível: cada um pede mais XP que o anterior.",
      "do nível N para o seguinte, até chegar ao 20, são N × 100 XP. Do 20 em diante, some 200 a cada nível.",
      `do 9 para o 10, ${numero(xpParaNivel(10) - xpParaNivel(9))}; do 19 para o 20, ${numero(xpParaNivel(20) - xpParaNivel(19))}; do 20 para o 21, ${numero(xpParaNivel(21) - xpParaNivel(20))}; do 29 para o 30, ${numero(xpParaNivel(30) - xpParaNivel(29))}; do 49 para o 50, ${numero(xpParaNivel(50) - xpParaNivel(49))}.`,
      "os 200 a mais são o aumento de um nível para o outro, não o custo do nível."), "xp proximo nivel seguinte passar do para o formula quanto falta subir 29 30 49 50"],
    ["Quantos níveis para um atributo Lendário", "regras.html#escala", texto(`No mínimo o nível ${nivelLendario}, pondo tudo num atributo só.`,
      `Lendário é +7 e pede ${pontosLendario} pontos. A ficha começa com ${pontosIniciais} e ganha ${pontosPorAvanco} por nível.`,
      `no nível ${nivelLendario} são ${pontosIniciais + pontosPorAvanco * (nivelLendario - 1)} pontos no total.`,
      "Sobrenatural (+8) pede 500. No TEC, +7 pede 800, somando PER e AGI."), "lendario lendaria atributo quantos niveis nivel pontos chegar sobrenatural mestre elite 400"],
    ["Quantas casas o ninja anda por turno", "regras.html#movimento", texto("O ninja anda 3 casas + o modificador de AGI por rodada.",
      "modificador negativo conta como 0, então o mínimo é 3. Cada casa tem 2 m. O trajeto é um só, dividido entre o seu turno e as suas respostas.",
      `AGI 100 anda ${casas(100)} casas, AGI 160 anda ${casas(160)} e AGI 500 anda ${casas(500)}. Com AGI 160, quem andou 2 no turno ainda tem 3 para reagir.`,
      "Congelamento tira 1 casa por stack, e algumas Skills também reduzem, mesmo abaixo de 3. Marionetes e asas têm número próprio."), "quantas quantos casas quadrados ando andar anda movimento mover deslocamento distancia agilidade turno rodada cena velocidade metros grid"],
    ["Rank de missão e nível do personagem", "exploracao.html#nivel-de-missao", texto("O nível mínimo é: missão E 1, D 3, C 8, B 15, A 25 e S 35.",
      "é a mesma régua dos Jutsus. Quem alcança um rank também pode fazer os menores.",
      "no nível 10, você faz missões E, D e C. A B abre no 15.",
      "o nível libera a missão, mas quem narra muda na expedição: E a C os jogadores, B jogadores e staff juntos, A e S a staff."), "missao missoes rank nivel minimo libera liberar exigido qual posso fazer patente"]
  ]]
];
export const guiaDasRegras = gruposDeRegra.flatMap(([, linhas]) => linhas);
