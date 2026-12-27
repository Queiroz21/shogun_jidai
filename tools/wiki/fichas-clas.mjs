// Jutsus revisados clã a clã com a ADM em 26 e 27/12/2026: Presa (Inuzuka), Juugo, Hyuuga, Yamanaka e Aburame.
// Cada linha: [id, nome, Rank, Chakra, combate, opções]. O custo de jutsu em grupo é o de cada participante.
const TAI = { classe:'Taijutsu', defesa:'TEC contra AGI do alvo. Armadura e guarda reduzem o dano.' };
const RESPOSTA = { ativacao:'Resposta a um ataque percebido', defesa:'Usada no lugar da esquiva ou do bloqueio.' };
const JOGO = { jogo:true };
const APOIO = { defesa:'Não ataca ninguém.' };
const reta = n => `Linha reta, até ${n} casas`;
const ate = n => `Até ${n} casas`;
const junto = 'Adjacente';
const rodadas = n => n === 1 ? '1 rodada' : `${n} rodadas`;

const GIRO = { classe:'Taijutsu', defesa:'AGI do alvo. O giro segue em linha reta: quem sai da linha escapa.' };
const LOBO = 'Transformação Combinada: Lobo de Duas Cabeças ativa';
const presa = [
  ['sobre-presa', 'Sobre Presa', 'D', 10, ['Dano · 20 HP.', 'Efeito · O ninja gira o corpo como uma broca e atravessa a linha até o alvo.'], { ...GIRO, alcance:reta(5), recarga:rodadas(1), parceiro:'Não precisa do cão' }],
  ['presa-sobre-presa', 'Presa Sobre Presa', 'C', 25, ['Dano · 35 HP.', 'Cerco · 45 HP se o ninja e o cão atacarem de lados opostos do alvo.', 'Efeito · Os dois giram e atacam juntos. O dano já soma os dois golpes.'], { ...GIRO, alcance:ate(2), recarga:rodadas(2), parceiro:'Cão de Rank D ou maior' }],
  ['presa-decapita-presa', 'Presa Decapita Presa', 'C', 25, ['Dano · 35 HP.', 'Deslocamento · Lança o alvo 2 casas para longe.', 'Efeito · O ninja e o cão acertam o alvo no mesmo ponto. O dano já soma os dois golpes.'], { ...GIRO, ...JOGO, alcance:ate(2), recarga:rodadas(2), parceiro:'Cão de Rank D ou maior' }],
  ['presa-gemea-celestial', 'Presa Gêmea Celestial', 'C', 30, ['Dano · 45 HP no alvo.', 'Área · 25 HP em quem estiver nas casas vizinhas ao alvo.', 'Efeito · O ninja e o cão descem girando sobre o alvo.'], { ...GIRO, ...JOGO, alcance:reta(10), recarga:rodadas(3), exige:'saber Presa Sobre Presa', parceiro:'Cão de Rank C ou maior' }],
  ['presa-de-lobo-sobre-presa', 'Presa de Lobo Sobre Presa', 'B', 50, ['Dano · 50 HP.', 'Alvo marcado · 65 HP se o alvo estiver com a Marcação Dinâmica.', 'Sem marcação · −2 no acerto, porque o giro tira a visão e o ninja se guia pelo cheiro.'], { ...GIRO, alcance:ate(10), recarga:'3 rodadas, 2 usos por cena', exige:LOBO, parceiro:'Cão de Rank C ou maior' }],
  ['super-presa-de-lobo-sobre-presa', 'Super Presa de Lobo Sobre Presa', 'A', 80, ['Dano · 90 HP.', 'Efeito · É a versão mais forte do giro do Lobo de Duas Cabeças. Na obra, abriu caminho pela barreira tripla do Rashōmon.'], { ...GIRO, alcance:ate(10), exige:`saber Presa de Lobo Sobre Presa e ter a ${LOBO}`, parceiro:'Cão de Rank B ou maior' }]
];

const SABIA = 'Transformação Sábia ativa';
const FURIA = 'Conta como 1 das 3 ativações de absorção do clã e tira 15% do INT até o fim da cena. Na 3ª, o Juugo entra em fúria e ataca quem estiver mais perto, até um aliado gastar a ação para acalmá-lo.';
const juugo = [
  ['rpg-transformacao-sabia', 'Transformação Sábia', 'B', 40, ['Efeito · +1 no modificador de FOR e de CON enquanto durar.', 'Libera · As técnicas do clã que pedem a transformação.', 'Fúria · A partir da 3ª rodada ataca sempre quem estiver mais perto, a menos que um aliado gaste a ação para acalmar.'], { ...APOIO, novo:true, manutencao:10, classe:'Senjutsu, linhagem Juugo', exige:'ser do clã Juugo' }],
  ['machado', 'Machado', 'D', 16, ['Dano · 15 HP por golpe. Cada golpe gasta uma ação.', 'Defesa · O braço em forma de machado apara lâminas sem quebrar.'], { ...TAI, manutencao:4, alcance:junto, duracao:'Até 3 rodadas' }],
  ['pressurizacao', 'Pressurização', 'D', 20, ['Dano · 25 HP no total da sequência.'], { ...TAI, ...JOGO, alcance:junto, recarga:rodadas(1) }],
  ['cobra-game', 'Cobra (game)', 'D', 12, ['Efeito · Lança um aliado até 5 casas. O aliado ataca com a própria ação.'], { ...TAI, ...JOGO, defesa:'A do ataque que o aliado fizer.', alcance:ate(5), recarga:rodadas(1), exige:'um aliado que aceite ser lançado' }],
  ['punho-de-pistao', 'Punho de Pistão', 'C', 24, ['Dano · 35 HP.', 'Segundo impulso · Se o alvo bloquear, ainda sofre 15 HP.'], { ...TAI, alcance:junto, recarga:rodadas(2) }],
  ['ataque-desvairado-do-selo-amaldicoado', 'Ataque Desvairado do Selo Amaldiçoado', 'C', 30, ['Dano · 45 HP.'], { ...TAI, alcance:reta(5), recarga:rodadas(3) }],
  ['corrente', 'Corrente', 'C', 24, ['Dano · 25 HP e puxa o alvo 2 casas.', 'Prender · No lugar do dano, prende o alvo: FOR contra FOR.'], { ...TAI, alcance:`${reta(5)}, ou 10 com a Transformação Sábia`, recarga:rodadas(2) }],
  ['regeneracao-de-ejecao-celular', 'Regeneração de Ejeção Celular', 'C', 22, ['Cura · Dá até 40 HP a um aliado e perde o mesmo valor.', 'Compatibilidade · Quem não é do clã nem tem Selo Amaldiçoado recebe metade.'], { ...APOIO, alcance:junto }],
  ['ataque-do-jato-impulsionador', 'Ataque do Jato Impulsionador', 'B', 32, ['Dano · 35 HP na chegada.', 'Deslocamento · Voa até o alvo.'], { ...TAI, alcance:ate(10), recarga:rodadas(2), exige:SABIA }],
  ['mergulho', 'Mergulho', 'B', 40, ['Dano · 50 HP e derruba o alvo.'], { ...TAI, ...JOGO, alcance:ate(3), recarga:rodadas(3) }],
  ['divisao-de-terreno-da-transformacao-eremita', 'Divisão de Terreno da Transformação Eremita', 'B', 40, ['Barricada · Ergue uma parede de terra de 60 HP.', 'Dano · No lugar da barricada, 35 HP em quem estiver na linha.'], { ...TAI, ...JOGO, alcance:ate(5), recarga:rodadas(3) }],
  ['regeneracao-de-absorcao-celular', 'Regeneração de Absorção Celular', 'B', 40, ['Dano · 35 HP.', 'Absorção · Se causar dano, recupera o HP que o alvo perdeu e rouba 20 CH.', `Fúria · ${FURIA}`], { ...TAI, alcance:junto, exige:SABIA }],
  ['multiplos-canhoes-alheios-do-lotus', 'Múltiplos Canhões Alheios do Lótus', 'A', 80, ['Área · 90 HP em todos no cone.', 'Alvo único · 110 HP se mirar em um só.', 'Limite · Pode repetir enquanto tiver Chakra.'], { defesa:'AGI do alvo.', alcance:ate(10), exige:SABIA }],
  ['absorcao-de-chakra', 'Absorção de Chakra', 'B', 8, ['Absorção · Tira 20 CH por rodada de contato e fica com eles, por até 3 rodadas.', `Clã Juugo · Usa sem precisar da transformação. ${FURIA}`], { alcance:'Toque', defesa:'CTR contra CTR.' }]
];

const JUKEN = { ...TAI, classe:'Taijutsu, Punho Suave' };
const DUPLA = { ...JUKEN, ...JOGO, grupo:true };
const BYAKU = 'Byakugan ativo';
const VACUO = 'saber Palma de Vácuo';
const ROUBO = 'Roubo de Chakra · O alvo perde Chakra igual a 20% do dano que passar da defesa. O Hyuuga não recebe esse Chakra.';
const hyuuga = [
  ['passo-suave-palmas-gemeas', 'Passo Suave: Palmas Gêmeas', 'D', 16, ['Dano · 20 HP e empurra 2 casas.'], { ...JUKEN, alcance:'Investida de até 3 casas', recarga:rodadas(1) }],
  ['deflexao', 'Deflexão', 'D', 12, ['Efeito · Desvia um golpe corpo a corpo e devolve 10 HP.'], { ...JUKEN, ...RESPOSTA, defesa:'TEC contra TEC do atacante.', alcance:junto, recarga:rodadas(1) }],
  ['agulha-de-agua', 'Agulha de Água', 'D', 16, ['Dano · 20 HP.', 'Precisão · Com o Byakugan, acerta alvo minúsculo sem penalidade.'], { naturezas:['Água'], defesa:'AGI do alvo.', alcance:ate(5), recarga:rodadas(1), exige:'Suiton 1 e água por perto' }],
  ['estilo-do-punho-suave-impacto-corporal', 'Estilo do Punho Suave: Impacto Corporal', 'C', 24, ['Dano · 25 HP em todos os adjacentes e empurra 3 casas.', 'Soltar-se · No lugar do dano, rompe uma prisão de Rank C ou menor.'], { ...JUKEN, alcance:'Em volta, 1 casa', recarga:rodadas(2), exige:'Liberação por Tenketsu 2' }],
  ['pelicula-de-chakra', 'Película de Chakra', 'C', 22, ['Proteção · Impede que o corpo congele ou cristalize. Não reduz dano.'], { ...APOIO, manutencao:8, alcance:'O próprio', duracao:'Até 3 rodadas', exige:'Liberação por Tenketsu 1' }],
  ['oito-trigramas-palma-da-parede-de-vacuo', 'Oito Trigramas: Palma da Parede de Vácuo', 'B', 40, ['Dano · 50 HP e empurra 4 casas.', 'Em dupla · 65 HP se dois Hyuuga usarem juntos.'], { ...JUKEN, alcance:reta(10), recarga:rodadas(3), exige:VACUO }],
  ['oito-trigramas-britador-da-montanha', 'Oito Trigramas: Britador da Montanha', 'B', 52, ['Dano · 65 HP e lança o alvo 5 casas.'], { ...JUKEN, alcance:junto, recarga:rodadas(3), exige:VACUO }],
  ['oito-trigramas-palma-de-rede', 'Oito Trigramas: Palma de Rede', 'B', 40, ['Armadilha · Rede no chão por 3 rodadas: 15 HP e 10 CH por rodada de quem ficar nela.'], { defesa:'AGI do alvo.', alcance:ate(5), recarga:rodadas(3), duracao:'3 rodadas' }],
  ['oito-trigramas-defesa-de-sessenta-e-quatro-palmas', 'Oito Trigramas: Defesa de Sessenta e Quatro Palmas', 'A', 64, ['Barreira · 90 HP em volta do usuário.', 'Contato · 35 HP em quem encostar.'], { ...JUKEN, ...RESPOSTA, alcance:'Em volta, 1 casa', recarga:rodadas(3), exige:'saber 64 Palmas' }],
  ['oito-trigramas-ataque-destruidor-dos-leoes-gemeos', 'Oito Trigramas: Ataque Destruidor dos Leões Gêmeos', 'S', 96, ['Dano · 95 HP.', ROUBO, 'Fim · Encerra os Leões Gêmeos.'], { ...JUKEN, alcance:junto, exige:'Punhos dos Leões Gêmeos ativos' }],
  ['danca-desordenada-do-pontape-celestial', 'Dança Desordenada do Pontapé Celestial', 'D', 16, ['Dano · 20 HP e joga o alvo para o alto.'], { ...JUKEN, ...JOGO }],
  ['estilo-do-punho-suave-palma-rotativa', 'Estilo do Punho Suave: Palma Rotativa', 'D', 16, ['Dano · 20 HP e empurra 2 casas.'], { ...JUKEN, ...JOGO }],
  ['estilo-da-hanabi-rotacao-celestial', 'Estilo da Hanabi: Rotação Celestial', 'C', 24, ['Barreira · 40 HP em volta do usuário. É uma versão menor da Palma Rotativa.'], { ...JUKEN, ...JOGO, ...RESPOSTA }],
  ['danca-celestial-da-neblina-branca', 'Dança Celestial da Neblina Branca', 'C', 24, ['Dano · 35 HP e empurra 3 casas.'], { ...JUKEN, ...JOGO }],
  ['danca-desordenada-da-palma-celestial', 'Dança Desordenada da Palma Celestial', 'C', 24, ['Dano · 35 HP e lança o alvo 3 casas.'], { ...JUKEN, ...JOGO }],
  ['oito-trigramas-palma-aiki', 'Oito Trigramas: Palma Aiki', 'C', 24, ['Contragolpe · 25 HP e lança o atacante 3 casas.'], { ...JUKEN, ...JOGO, ...RESPOSTA }],
  ['golpe-boruto', 'Golpe Boruto', 'B', 40, ['Dano · 50 HP.'], { ...TAI, ...JOGO, naturezas:['Vento'], exige:'saber Clones das Sombras' }],
  ['oito-trigramas-onda-de-palmas-agrupadas', 'Oito Trigramas: Onda de Palmas Agrupadas', 'B', 40, ['Dano · 50 HP.', ROUBO], { ...JUKEN, ...JOGO }],
  ['oito-trigramas-quatro-palmas-de-vacuo', 'Oito Trigramas: Quatro Palmas de Vácuo', 'B', 52, ['Dano · 65 HP.'], { ...JUKEN, ...JOGO, alcance:reta(10), exige:VACUO }],
  ['oito-trigramas-palma-de-vacuo-celestial', 'Oito Trigramas: Palma de Vácuo Celestial', 'A', 64, ['Dano · 70 HP no alvo e em quem estiver em volta dele.'], { ...JUKEN, ...JOGO, exige:'saber Palma Rotativa' }],
  ['centenas-de-palmas-furiosas', 'Centenas de Palmas Furiosas', 'A', 64, ['Dano · 70 HP e lança o alvo 3 casas.', 'Tenketsu · Não fecha pontos.'], { ...JUKEN, ...JOGO }],
  ['golpe-de-mestre-ataque-colapsador-dos-oito-portoes', 'Golpe de Mestre: Ataque Colapsador dos Oito Portões', 'S', 112, ['Dano · 95 HP.', 'Tenketsu · Fecha até 8 pontos. O alvo não abre Portões até o fim da cena.'], { ...JUKEN, ...JOGO }],
  ['oito-trigramas-estilo-trezentos-e-sessenta-e-um', 'Oito Trigramas: Estilo Trezentos e Sessenta e Um', 'S', 144, ['Dano · 120 HP.', 'Tenketsu · Fecha até 12 pontos.'], { ...JUKEN, ...JOGO, exige:'saber 64 Palmas' }],
  ['punho-suave-instrucao', 'Punho Suave: Instrução', 'B', 24, ['Dano · 65 HP.'], { ...DUPLA, parceiro:'2 Hyuuga' }],
  ['nova-criacao-rasengan-do-relampago-rapido', 'Nova Criação: Rasengan do Relâmpago Rápido', 'B', 32, ['Dano · 65 HP.'], { ...JOGO, grupo:true, naturezas:['Raio', 'Vento'], defesa:'AGI do alvo.', parceiro:'1 ninja com Rasengan e 1 com shuriken' }],
  ['hyuuga-grande-rotacao', 'Hyuuga: Grande Rotação', 'A', 40, ['Barreira · 90 HP.', 'Dano · 70 HP em quem estiver em volta.'], { ...DUPLA, parceiro:'2 Hyuuga' }],
  ['oito-trigramas-sessenta-e-quatro-palmas-espirituais', 'Oito Trigramas: Sessenta e Quatro Palmas Espirituais', 'A', 40, ['Dano · 90 HP.'], { ...DUPLA, parceiro:'2 Hyuuga' }],
  ['grande-combo-de-palma-dos-hyuuga', 'Grande Combo de Palma dos Hyuuga', 'A', 40, ['Dano · 90 HP.'], { ...DUPLA, parceiro:'4 Hyuuga' }],
  ['lotus-frontal-palma-rotativa-das-oito-trigramas', 'Lótus Frontal: Palma Rotativa das Oito Trigramas', 'A', 40, ['Dano · 90 HP.'], { ...DUPLA, jogo:false, parceiro:'Hyuuga com Palma Rotativa e ninja com Lótus Frontal' }],
  ['presa-de-inseto-gigante-sessenta-e-quatro-palmas', 'Presa de Inseto Gigante: Sessenta e Quatro Palmas', 'A', 40, ['Dano · 90 HP.'], { ...DUPLA, parceiro:'Hyuuga, Inuzuka e Aburame' }],
  ['vento-suave-rasen-punho-do-leao-gemeo-neve-branca', 'Vento Suave: Rasen Punho do Leão Gêmeo: Neve Branca', 'S', 96, ['Dano · 120 HP.'], { ...DUPLA, jogo:false, parceiro:'Hyuuga com Leões Gêmeos e ninja com Rasengan' }],
  ['fenix-suave-rasen-punhos-de-leoes-gemeos', 'Fênix Suave: Rasen Punhos de Leões Gêmeos', 'S', 96, ['Dano · 120 HP.'], { ...DUPLA, parceiro:'Hyuuga e jinchuuriki' }],
  ['passo-suave-punho-dos-leoes-gemeos-de-bijuu', 'Passo Suave: Punho dos Leões Gêmeos de Bijuu', 'S', 96, ['Dano · 120 HP.'], { ...DUPLA, parceiro:'Hyuuga e jinchuuriki' }],
  ['atemi', 'Atemi', 'D', 12, ['Efeito · Adormece o alvo que não percebeu o golpe.', 'Em luta aberta · Só causa 10 HP.'], { ...TAI }],
  ['montanha-de-ferro-inclinada', 'Montanha de Ferro Inclinada', 'D', 16, ['Dano · 20 HP e empurra 3 casas.'], { ...TAI }],
  ['estilo-da-sombra-da-grama-palma-explosiva', 'Estilo da Sombra da Grama: Palma Explosiva', 'C', 24, ['Dano · 35 HP.'], { ...TAI }],
  ['estilo-agua-palma-do-dragao-indigo', 'Estilo Água: Palma do Dragão Índigo', 'B', 40, ['Dano · 35 HP.', 'Tenketsu · Fecha 2 pontos.'], { ...JUKEN, ...JOGO, naturezas:['Água'], alcance:ate(5), exige:`Suiton e ${BYAKU}` }],
  ['tenketsu-da-dor-e-morte', 'Tenketsu da Dor e Morte', 'A', 0, ['Troca · Perde HP próprio e ganha o mesmo valor em Chakra, até 60 por uso.', 'Limite · O próprio HP.'], { ...APOIO, classe:'Taijutsu, Punho Suave', alcance:'O próprio' }]
];

const MENTE = { tipos:['Mental'], naturezas:['Yin'], defesa:'ESP contra ESP do alvo. O empate não entra. Para sair, o alvo gasta 1 ação por ponto de vantagem do Yamanaka, no máximo 3.' };
const FLOR = { ...JOGO, defesa:'AGI do alvo.' };
const ILUSAO = { ...JOGO, classe:'Genjutsu', naturezas:['Yin'], defesa:'ESP contra ESP do alvo.' };
const BOMBA = { ...JOGO, defesa:'PER do alvo contra TEC para notar.', exige:'tarja explosiva' };
const TRIO = 'Ino–Shika–Chou: um Yamanaka, um Nara e um Akimichi';
const yamanaka = [
  ['transmissao-de-sensoriamento', 'Transmissão de Sensoriamento', 'D', 12, ['Efeito · Por toque, um aliado passa a sentir o que o Yamanaka sente.'], { ...MENTE, ...APOIO, alcance:'Toque' }],
  ['tecnica-de-transferencia-de-mente', 'Técnica de Transferência de Mente', 'C', 24, ['Controle · Domina um alvo.', 'Corpo exposto · O corpo do Yamanaka fica indefeso e sofre metade do dano que o corpo dominado levar.', 'Erro · Se falhar, perde a próxima ação.'], { ...MENTE, manutencao:8, alcance:reta(10) }],
  ['tecnica-de-confusao-da-mente-do-corpo', 'Técnica de Confusão da Mente do Corpo', 'C', 24, ['Controle · O alvo gasta a próxima ação atacando quem estiver mais perto dele.'], { tipos:['Mental'], ...JOGO, defesa:'ESP contra ESP do alvo. O empate não entra.', jaTemRank:true }],
  ['tecnica-de-transmissao-de-mentes', 'Técnica de Transmissão de Mentes', 'C', 22, ['Telepatia · Conversa com até 5 aliados.'], { ...MENTE, ...APOIO, duracao:'Uma cena' }],
  ['transmissao-da-mente-psicotica', 'Transmissão da Mente Psicótica', 'C', 24, ['Leitura · O alvo preso ou desmaiado responde 1 pergunta por ponto de vantagem do Yamanaka.'], { tipos:['Mental'], defesa:'ESP contra ESP do alvo. O empate não entra.', alcance:'Toque' }],
  ['tecnica-de-transmissao-da-palma-mistica', 'Técnica de Transmissão da Palma Mística', 'C', 24, ['Cura · 30 HP em um aliado à distância.'], { ...JOGO, ...APOIO, naturezas:['Yang'], alcance:ate(10), exige:'saber Palma Mística' }],
  ['tecnica-de-destruicao-de-mente', 'Técnica de Destruição de Mente', 'B', 40, ['Controle · Domina um alvo sem sair do próprio corpo.'], { ...MENTE, manutencao:10, alcance:ate(10) }],
  ['tecnica-de-transferencia-da-mente-por-um-boneco-amaldicoado', 'Técnica de Transferência da Mente por um Boneco Amaldiçoado', 'B', 40, ['Armadilha · Quem atacar o boneco troca de lugar com ele e fica preso.'], { ...MENTE }],
  ['formacao-ino-shika-chou', 'Formação Ino–Shika–Chou', 'B', 16, ['Sequência · Se o Nara prender o alvo, a Transferência de Mente entra sem precisar acertar e o Akimichi causa 60 HP.'], { grupo:true, naturezas:['Yin', 'Yang'], defesa:'A da técnica do Nara que prende o alvo.', parceiro:TRIO }],
  ['ioio-da-bala-humana', 'Ioiô da Bala Humana', 'B', 24, ['Dano · 60 HP em quem estiver na linha.'], { grupo:true, naturezas:['Yin', 'Yang'], defesa:'AGI do alvo.', parceiro:TRIO }],
  ['explosao-kunoichi', 'Explosão Kunoichi', 'B', 24, ['Dano · 60 HP.'], { ...FLOR, grupo:true, parceiro:'Duas pessoas' }],
  ['tecnica-dos-clones-de-transferencia-de-mente', 'Técnica dos Clones de Transferência de Mente', 'A', 64, ['Controle · Domina até 3 alvos ao mesmo tempo.'], { ...MENTE, manutencao:16 }],
  ['combo-de-16-golpes', 'Combo de 16 Golpes', 'D', 16, ['Dano · 20 HP no total da sequência.'], { ...TAI }],
  ['danca-do-circulo-selvagem', 'Dança do Círculo Selvagem', 'D', 16, ['Dano · 20 HP em todos os adjacentes.'], { ...TAI, ...JOGO, exige:'uma lâmina' }],
  ['desvio-da-petala-corda-de-chakra', 'Desvio da Pétala: Corda de Chakra', 'D', 20, ['Deslocamento · Surge atrás do alvo.', 'Dano · 25 HP.'], { ...FLOR, alcance:ate(3) }],
  ['petalas-dancantes-do-jardim-de-flores', 'Pétalas Dançantes do Jardim de Flores', 'D', 20, ['Dano · 25 HP.'], { ...TAI, ...JOGO }],
  ['arte-ninja-profusao-de-flores', 'Arte Ninja: Profusão de Flores', 'D', 16, ['Ilusão · −1 no acerto do alvo por 2 rodadas.'], { ...ILUSAO }],
  ['flor-explosiva', 'Flor Explosiva', 'D', 12, ['Armadilha · Esconde tarjas explosivas nas flores. O dano é o das tarjas.'], { ...BOMBA }],
  ['oferecimento-de-flores-do-funeral', 'Oferecimento de Flores do Funeral', 'D', 12, ['Armadilha · Buquê com tarjas explosivas que disparam ao toque. O dano é o das tarjas.'], { ...BOMBA }],
  ['arte-ninja-beleza-do-luar', 'Arte Ninja: Beleza do Luar', 'C', 24, ['Dano · 35 HP e −1 de PER no alvo por 1 rodada.'], { ...TAI, ...JOGO }],
  ['arte-ninja-roda-da-flor-de-lua-nova', 'Arte Ninja: Roda da Flor de Lua Nova', 'C', 24, ['Dano · 40 HP.'], { ...FLOR, alcance:reta(10) }],
  ['borboleta-da-agulha-de-fogo', 'Borboleta da Agulha de Fogo', 'C', 24, ['Ilusão · 30 HP.'], { ...ILUSAO }],
  ['genjutsu-colina-de-flores', 'Genjutsu: Colina de Flores', 'C', 24, ['Ilusão · 30 HP e o alvo perde a próxima ação.'], { ...ILUSAO }],
  ['desvio-da-petala-fogos-de-artificio-da-flor', 'Desvio da Pétala: Fogos de Artifício da Flor', 'C', 24, ['Deslocamento · Surge atrás do alvo.', 'Dano · 25 HP, mais o da tarja explosiva.'], { ...FLOR, exige:'tarja explosiva' }],
  ['arte-ninja-profusao-de-dez-mil-flores', 'Arte Ninja: Profusão de Dez Mil Flores', 'C', 30, ['Dano · 40 HP em área.', 'Veneno · 10 HP por rodada, por 2 rodadas.'], { ...FLOR, exige:'acônito' }],
  ['estilo-fogo-chama-alta', 'Estilo Fogo: Chama Alta', 'E', 6, ['Efeito · Fogo de cozinha. Não causa dano.'], { ...APOIO, naturezas:['Fogo'], exige:'Katon' }],
  ['caricatura-da-super-besta', 'Caricatura da Super Besta', 'B', 40, ['Dano · A fera de tinta causa 60 HP.', 'Montaria · No lugar do ataque, vira uma montaria voadora por 10 CH por turno.'], { defesa:'AGI do alvo.' }],
  ['pardais-sequenciais', 'Pardais Sequenciais', 'B', 40, ['Dano · 60 HP em área.', 'Cegueira · Os alvos não enxergam por 1 rodada.'], { defesa:'AGI do alvo.', exige:'saber Caricatura da Super Besta' }],
  ['esfera-de-agua-sensorial', 'Esfera de Água Sensorial', 'B', 40, ['Sensor · Mostra as assinaturas de Chakra da região.'], { ...APOIO, naturezas:['Água'], exige:'ser sensor e ter água' }]
];

const INSETO = { defesa:'CTR contra AGI do alvo.' };
const NAO_VOLTA = 'Quem come é o inseto: o Chakra não volta para o Aburame.';
const infesta = (hp, ch) => [`Infestação · ${hp} HP por turno, durante 3 turnos. Uma por alvo.`,
  ...(ch ? [`Dreno · O alvo também perde ${ch} CH por turno. ${NAO_VOLTA}`] : []),
  'Soltar-se · O alvo gasta a ação, FOR ou POT contra CTR do Aburame, ou usa jutsu do elemento a que a espécie é fraca.'];
const RINKAICHUU = 'ter os insetos Rinkaichuu, só para quem é ou já foi líder ou vice-líder do Aburame';
const aburame = [
  ['tecnica-da-corda-de-insetos', 'Técnica da Corda de Insetos', 'D', 12, ['Efeito · Corda que aguenta o peso de uma pessoa.', 'Amarrar · Só prende alvo já dominado.'], { ...APOIO }],
  ['tecnica-do-casulo-humano', 'Técnica do Casulo Humano', 'D', 12, ['Efeito · Abrigo à prova de água, que também serve de esconderijo.'], { ...APOIO, alcance:'O próprio' }],
  ['tecnica-dos-clones-de-insetos', 'Técnica dos Clones de Insetos', 'D', 16, ['Clone · Isca com a forma do Aburame.', 'Ao ser destruído · Infesta quem o atacou: 8 HP por turno, durante 3 turnos.'], { defesa:'Para a infestação, CTR contra AGI de quem destruiu o clone.' }],
  ['hijutsu-invocacao-de-insetos', 'Hijutsu: Invocação de Insetos', 'C', 22, ['Informação · Atrai os insetos do lugar e colhe o que eles viram.'], { ...APOIO }],
  ['hijutsu-casulo-de-insetos', 'Hijutsu: Casulo de Insetos', 'C', 22, ['Colônia · Fora de combate, acelera o crescimento dos insetos.', 'Risco · O usuário fica parado e vulnerável.'], { ...APOIO, alcance:'O próprio' }],
  ['formacao-do-eixo', 'Formação do Eixo', 'C', 24, ['Dano · 40 HP.'], { ...INSETO }],
  ['insetos-parasitas-destrutivos-lanca', 'Insetos Parasitas Destrutivos: Lança', 'C', 24, ['Dano · 40 HP e joga o alvo para o alto.', `Dreno · O alvo perde 6 CH. ${NAO_VOLTA}`], { ...INSETO, ...JOGO }],
  ['tecnica-de-pilar-de-insetos', 'Técnica de Pilar de Insetos', 'C', 24, ['Dano · 40 HP.'], { ...INSETO, ...JOGO, alcance:ate(10) }],
  ['insetos-parasitas-destrutivos-granizo', 'Insetos Parasitas Destrutivos: Granizo', 'C', 30, ['Dano · 50 HP.'], { ...INSETO, ...JOGO }],
  ['insetos-parasitas-destrutivos-enxame', 'Insetos Parasitas Destrutivos: Enxame', 'C', 24, infesta(15), { ...INSETO, ...JOGO }],
  ['hijutsu-braco-de-insetos', 'Hijutsu: Braço de Insetos', 'C', 24, ['Prender · Imobiliza o alvo. Para se soltar, ele gasta a ação.'], { ...INSETO }],
  ['tecnica-da-amarra-de-insetos', 'Técnica da Amarra de Insetos', 'C', 24, ['Prender · Imobiliza o alvo contra uma superfície, sem dano.', `Dreno · O alvo perde 6 CH por turno. ${NAO_VOLTA}`], { ...INSETO }],
  ['parede-de-insetos', 'Parede de Insetos', 'C', 24, ['Barreira · 45 HP. Cobre também um aliado ao lado.'], { ...RESPOSTA }],
  ['substituicao-por-insetos', 'Substituição por Insetos', 'C', 22, ['Fuga · Evita um ataque percebido e deixa insetos no lugar.'], { ...RESPOSTA }],
  ['insetos-parasitas-destrutivos-formas', 'Insetos Parasitas Destrutivos: Formas', 'C', 22, ['Efeito · Molda ponte, plataforma ou isca. Não causa dano.'], { ...APOIO }],
  ['hiden-extremo-insetos-venenosos', 'Hiden Extremo: Insetos Venenosos', 'C', 24, ['Dano · 35 HP por toque.', 'Veneno · 10 HP por rodada, por 3 rodadas.'], { ...INSETO, ...JOGO, alcance:'Toque', exige:RINKAICHUU }],
  ['hijutsu-pantano-de-insetos', 'Hijutsu: Pântano de Insetos', 'B', 40, ['Dano · 60 HP e prende o alvo.'], { ...INSETO }],
  ['insetos-mimeticos-rastejamento', 'Insetos Miméticos: Rastejamento', 'B', 40, ['Dano · 60 HP. Os insetos se fecham em volta do alvo.'], { ...INSETO, ...JOGO }],
  ['insetos-parasitas-destrutivos-oco', 'Insetos Parasitas Destrutivos: Oco', 'B', 40, ['Dano · 60 HP em área.'], { ...INSETO, ...JOGO }],
  ['hijutsu-tornado-de-insetos', 'Hijutsu: Tornado de Insetos', 'B', 40, infesta(22, 10), { ...INSETO }],
  ['tecnica-da-desilusao-do-inseto', 'Técnica da Desilusão do Inseto', 'B', 40, ['Surpresa · Os insetos vêm por baixo da terra. O alvo só reage se perceber.', ...infesta(22, 10)], { ...INSETO }],
  ['tecnica-da-vibracao-de-insetos', 'Técnica da Vibração de Insetos', 'B', 40, ['Barreira · Cúpula de 60 HP em volta do usuário, até o fim da rodada.'], { ...RESPOSTA }],
  ['tecnica-de-encravamento-de-inseto', 'Técnica de Encravamento de Inseto', 'B', 32, ['Bloqueio · Confunde os sensores de Chakra na área.'], { ...APOIO, duracao:'Uma cena' }],
  ['tecnica-da-nuvem-de-veneno', 'Técnica da Nuvem de Veneno', 'B', 40, ['Área · 22 HP por rodada em quem ficar dentro, por até 3 rodadas.'], { ...INSETO, exige:RINKAICHUU }],
  ['hijutsu-esfera-de-insetos', 'Hijutsu: Esfera de Insetos', 'A', 64, infesta(34, 16), { ...INSETO }],
  ['insetos-parasitas-destrutivos-eclipse', 'Insetos Parasitas Destrutivos: Eclipse', 'A', 64, ['Dano · 90 HP em área e prende os alvos.'], { ...INSETO, ...JOGO }],
  ['inseto-parasita-gigante-mordida-de-inseto', 'Inseto Parasita Gigante — Mordida de Inseto', 'A', 64, ['Dano · 90 HP. Só funciona em alvo já infestado e encerra a infestação.', `Dreno · O alvo perde 16 CH. ${NAO_VOLTA}`], { ...INSETO }]
];

const montar = (cla, lista) => lista.map(([id, nome, rank, custo, combate, opcoes]) =>
  ({ cla, id:id.startsWith('rpg-') ? id : `acervo-${id}`, nome, rank, custo, combate, ...opcoes }));
export const JUTSUS = [...montar('Inuzuka', presa), ...montar('Juugo', juugo), ...montar('Hyuuga', hyuuga), ...montar('Yamanaka', yamanaka), ...montar('Aburame', aburame)];

const NIVEL = { E:1, D:3, C:8, B:15, A:25, S:35 };
export const ficha360 = j => ({
  rank:j.rank, revisar:false,
  identity:[`Nome · ${j.nome}`, `Natureza · ${j.naturezas?.join(', ') || 'Nenhuma'}`, `Classificação · ${j.classe ?? 'Ninjutsu'}`],
  activation:[`Ativação · ${j.ativacao ?? 'Ação principal'}`,
    ...(j.duracao || j.manutencao ? [`Duração · ${j.duracao ?? 'Sustentada'}`] : []),
    `Requisitos · Nível ${NIVEL[j.rank]}${j.exige ? `; ${j.exige}` : ''}`,
    ...(j.parceiro ? [`${j.grupo ? 'Participantes' : 'Parceiro'} · ${j.parceiro}`] : []),
    ...(j.grupo ? ['Custo em grupo · Cada participante paga o Chakra e gasta a própria ação'] : []),
    ...(j.jogo ? ['Autorização · Jutsu de jogo: só com o ok da ADM'] : [])],
  combat:[...(j.alcance ? [`Alcance · ${j.alcance}`] : []), ...j.combate],
  resolution:[`Defesa · ${j.defesa}`, ...(j.recarga ? [`Recarga · ${j.recarga}`] : [])],
  stages:[]
});
export const descricao = j => j.combate.join(' ');
