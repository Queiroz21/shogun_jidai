/* Complemento canônico da revisão Física. Carregado depois de wiki-skills-fisico.js. */
const physicalSkillComplementLoaded = true;
Object.assign(skillArticleMetadata, {
  "manuseio-de-haste": { type: "Passiva", activation: "Integrada ao uso da haste", prerequisites: [] },
  "atribuicao-de-caracteristica": { type: "Ativa sustentada", activation: "Durante Revestimento de Chakra", cost: "Incluído no revestimento; a propriedade pode cobrar custo próprio", duration: "Enquanto o revestimento durar", concentration: "Sim", prerequisites: [{ id: "revestimento-de-chakra", name: "Revestimento de Chakra", level: 3 }] },
  "tempestade-de-aco": { type: "Ação ofensiva em área", activation: "Ação principal", cost: "Munição real", duration: "Instantânea", prerequisites: [{ id: "saraivada", name: "Saraivada", level: 5 }] },
  "precisao": { type: "Passiva", activation: "Integrada ao ataque direcionado", prerequisites: [] },
  "mira-basica": { type: "Passiva", activation: "Integrada ao ataque contra alvo em movimento", prerequisites: [{ id: "precisao", name: "Precisão", level: 2 }] },
  "mira-intermediaria": { type: "Passiva", activation: "Integrada ao ataque com múltiplos alvos", prerequisites: [{ id: "mira-basica", name: "Mira Básica", level: 3 }] },
  "compensacao-do-ambiente": { type: "Passiva condicional", activation: "Ao sofrer penalidade ambiental", prerequisites: [{ id: "precisao", name: "Precisão", level: 3 }] },
  "interceptar-projeteis": { type: "Resposta ativa", activation: "Após um projétil visível ser declarado", cost: "1 projétil e uma resposta", duration: "Uma interceptação", prerequisites: [{ id: "precisao", name: "Precisão", level: 4 }] },
  "precisao-indireta": { type: "Passiva aplicada", activation: "Ao declarar ricochete preparado", prerequisites: [{ id: "interceptar-projeteis", name: "Interceptar Projéteis", level: 3 }] },
  "mira-avancada": { type: "Ativa de preparação", activation: "Ação bônus", cost: "Concentração", duration: "Até o ataque ou fim do próximo turno", concentration: "Sim", prerequisites: [{ id: "mira-intermediaria", name: "Mira Intermediária", level: 5 }, { id: "precisao-indireta", name: "Precisão Indireta", level: 3 }] },
  "ponto-vital-assassinato": { type: "Passiva condicional", activation: "Após ataque direcionado bem-sucedido", prerequisites: [{ id: "mira-avancada", name: "Mira Avançada", level: 2 }] },
  "ponto-vital-perseguicao": { type: "Passiva condicional", activation: "Contra alvo previamente marcado", duration: "Até o fim da cena", prerequisites: [{ id: "ponto-vital-assassinato", name: "Ponto Vital: Assassinato", level: 3 }] },
  "ponto-vital-massacre": { type: "Ativa", activation: "Ação principal após preparação", cost: "Munição declarada", duration: "Uma ação", prerequisites: [{ id: "ponto-vital-perseguicao", name: "Ponto Vital: Perseguição", level: 5 }, { id: "arremessos-multiplos", name: "Arremessos Múltiplos", level: 5 }] },
  "fios-do-arsenal": { type: "Técnica de preparação", activation: "Durante preparação do projétil", cost: "Fio e projétil reais", duration: "Enquanto o fio permanecer conectado", prerequisites: [] }
});

Object.assign(skillArticleMetadata, {
  "punhos-de-chakra-bloqueio": { type: "Resposta ativa", activation: "Antes do dano", cost: "10% do Chakra máximo", duration: "Um bloqueio", prerequisites: [{ id: "mantendo-a-guarda", name: "Mantendo a Guarda", level: 1 }, { id: "fluxo-de-chakra", name: "Fluxo de Chakra", level: 3 }] },
  "corpo-de-chakra-tanque-de-guerra": { type: "Ativa sustentada", activation: "Ação extra", cost: "15% / 14% / 13% / 12% / 10% do Chakra máximo por turno", duration: "Enquanto imóvel", concentration: "Sim", prerequisites: [{ id: "punhos-de-chakra-bloqueio", name: "Punhos de Chakra: Bloqueio", level: 1 }] },
  "esquiva-agil": { type: "Resposta ativa", activation: "Contra ameaça percebida", cost: "5% do Vigor máximo", duration: "Uma esquiva", prerequisites: [{ id: "reflexos-de-combate", name: "Reflexos de Combate", level: 1 }] },
  "esquiva-acrobatica": { type: "Passiva aplicada", activation: "Durante Esquiva Ágil", prerequisites: [{ id: "esquiva-agil", name: "Esquiva Ágil", level: 3 }] },
  "as-dos-ares": { type: "Resposta aérea", activation: "Durante salto ou queda", duration: "Uma correção", prerequisites: [{ id: "esquiva-acrobatica", name: "Esquiva Acrobática", level: 5 }] },
  "pe-alado": { type: "Ativa com Chakra", activation: "Movimento ou resposta", cost: "15% / 14% / 13% / 12% / 10% do Chakra máximo", duration: "Um impulso", cooldown: "Uma vez por rodada", prerequisites: [{ id: "as-dos-ares", name: "Ás dos Ares", level: 3 }, { id: "chakra-nos-pes", name: "Chakra nos Pés", level: 3 }] },
  "esquiva-terrestre": { type: "Passiva aplicada", activation: "Durante Esquiva Ágil no solo", prerequisites: [{ id: "esquiva-agil", name: "Esquiva Ágil", level: 5 }] },
  "derrapando": { type: "Resposta de movimento", activation: "Durante Esquiva Terrestre", cost: "5 Vigor", duration: "Um deslizamento", prerequisites: [{ id: "esquiva-terrestre", name: "Esquiva Terrestre", level: 3 }] },
  "jogo-de-pes": { type: "Resposta ativa", activation: "Contra ataque corpo a corpo percebido", duration: "Uma defesa", prerequisites: [{ id: "esquiva-terrestre", name: "Esquiva Terrestre", level: 3 }] },
  "aceleracao": { type: "Resposta com Chakra", activation: "Durante Jogo de Pés", cost: "10 Chakra", duration: "Um passo", cooldown: "Uma vez por rodada", prerequisites: [{ id: "jogo-de-pes", name: "Jogo de Pés", level: 3 }, { id: "chakra-nos-pes", name: "Chakra nos Pés", level: 2 }] },
  "mergulhador": { type: "Resposta aquática", activation: "Durante Esquiva Ágil", cost: "5% do Vigor máximo", duration: "Uma esquiva", prerequisites: [{ id: "esquiva-agil", name: "Esquiva Ágil", level: 5 }] },
  "guerreiro-das-profundezas": { type: "Passiva", activation: "Durante ação submersa", prerequisites: [{ id: "mergulhador", name: "Mergulhador", level: 4 }] },
  "pegada-basica": { type: "Ação ofensiva", activation: "Ação principal ou parte de técnica compatível", cost: "5 Vigor", duration: "Até ser solta ou rompida", prerequisites: [] },
  "imobilizacao": { type: "Ação de contenção", activation: "Após Pegada válida", cost: "10 Vigor", duration: "Até 2 turnos, renovável", prerequisites: [{ id: "pegada-basica", name: "Pegada Básica", level: 2 }] },
  "el-macho": { type: "Passiva condicional", activation: "Ao tentar escapar de contenção", prerequisites: [{ id: "imobilizacao", name: "Imobilização", level: 3 }] },
  "atordoamento-por-supressao": { type: "Ativa durante contenção", activation: "Ação bônus", cost: "15 Vigor", duration: "Até o próximo turno do alvo", prerequisites: [{ id: "imobilizacao-dolorosa", name: "Imobilização Dolorosa", level: 3 }] },
  "punho-escanor": { type: "Passiva aplicada", activation: "Durante Imobilização", prerequisites: [{ id: "imobilizacao-dolorosa", name: "Imobilização Dolorosa", level: 2 }, { id: "forca-nos-ombros", name: "Força nos Ombros", level: 5 }] },
  "imobilizacao-negra": { type: "Técnica de transição", activation: "Durante contenção mantida", cost: "5 Vigor", duration: "Uma troca de apoio", prerequisites: [{ id: "imobilizacao", name: "Imobilização", level: 3 }] },
  "imobilizacao-aerea": { type: "Resposta de agarrão", activation: "Contra alvo em salto simples", cost: "10 Vigor", duration: "Até a aterrissagem", prerequisites: [{ id: "imobilizacao-negra", name: "Imobilização Negra", level: 3 }] }
});

Object.assign(skillArticleMetadata, {
  "consumo-reduzido": { type: "Passiva de exploração", activation: "Ao iniciar intervalo de consumo", duration: "Um intervalo", prerequisites: [{ id: "treinamento-de-mensageiro", name: "Treinamento de Mensageiro", level: 1 }] },
  "adaptacao-a-energia-natural": { type: "Passiva de Senjutsu", activation: "Durante Senjutsu no próprio corpo", prerequisites: [{ id: "vitalidade-continua", name: "Vitalidade Contínua", level: 5 }, { id: "mestre-do-senjutsu", name: "Mestre do Senjutsu", level: 5 }] },
  "regeneracao-do-sabio": { type: "Passiva automática", activation: "Ao chegar vivo a 20% ou menos do HP", cost: "50% do HP efetivamente curado em Chakra", duration: "3 turnos", cooldown: "Uma vez por cena", prerequisites: [{ id: "adaptacao-a-energia-natural", name: "Adaptação à Energia Natural", level: 5 }] },
  "forca-nos-ombros": { type: "Passiva aplicada à carga", activation: "Ao erguer ou sustentar", prerequisites: [{ id: "levantamento-de-peso", name: "Levantamento de Peso", level: 3 }] },
  "o-exibido": { type: "Passiva aplicada à carga", activation: "Ao erguer acima da cabeça", prerequisites: [{ id: "forca-nos-ombros", name: "Força nos Ombros", level: 5 }] },
  "o-grande-golias": { type: "Ativa sustentada com Chakra", activation: "Ação principal para erguer", cost: "18% / 16% / 14% / 12% / 10% do Chakra máximo por turno", duration: "Enquanto sustentada", concentration: "Sim", prerequisites: [{ id: "o-exibido", name: "O Exibido", level: 5 }] },
  "postura-estoica": { type: "Ativa sustentada", activation: "Ação extra", cost: "5% do Chakra máximo por turno", duration: "Enquanto imóvel", concentration: "Sim", prerequisites: [{ id: "resistencia-de-aco", name: "Resistência de Aço", level: 5 }, { id: "fluxo-de-chakra", name: "Fluxo de Chakra", level: 2 }] }
});

physicalSkillArticles.push(
  {
    id: "manuseio-de-haste", name: "Manuseio de Haste", category: "Skill · Físico · Bukijutsu · Armas de Haste", status: "Aprovada",
    summary: "Desenvolve medida, troca de empunhadura e controle de espaço com lanças, bastões e outras hastes.",
    facts: { "Estágios": "5", "Dano": "Definido pela arma", "Atributos usuais": "TEC para atingir; FOR em disputas físicas" },
    sections: [
      ["Nível 1 · Medida da haste", "Empunhe e ataque normalmente com uma haste compatível sem a penalidade de familiaridade básica. O alcance continua sendo o da arma; a Skill não cria casas extras."],
      ["Nível 2 · Troca de pegada", "Uma vez por turno, alterne entre empunhadura curta e longa sem gastar ação. A curta permite operar em espaço apertado, mas não amplia o alcance; a longa usa todo o alcance registrado pela arma."],
      ["Nível 3 · Extremidades treinadas", "Use ponta, lâmina ou extremidade contundente existente na ficha da arma sem penalidade de troca. Libera Cacetada e Impulso Circular. Não transforma uma extremidade inexistente em arma."],
      ["Nível 4 · Linha de contenção", "Quando um alvo visível entrar voluntariamente no alcance frontal da haste, use sua resposta disponível para realizar uma tentativa de contenção. Dispute TEC da haste contra TEC de quem entra. Com margem de pelo menos +2 para a haste, negue só a última casa desse deslocamento. Em margem menor, o alvo segue o movimento declarado. A resposta não causa dano nem desgaste."],
      ["Nível 5 · Controle integral", "Uma vez por rodada, depois de vencer Guarda Básica ou Aparar com Armas usando uma haste, ajuste uma casa sem custo de movimento, desde que permaneça dentro do alcance do adversário ou se afaste dele. Não concede outra resposta."],
      ["Exemplo", "Um lanceiro no nível 4 cobre a passagem de um corredor. Um inimigo tenta entrar em sua casa de alcance: o lanceiro gasta a resposta. TEC +3 contra TEC +1 dá margem +2 e o inimigo para na casa anterior à entrada. Contra TEC +2, a margem +1 não contém e o inimigo conclui o deslocamento."],
      ["Limites", "Parede, aliado ou teto baixo pode impedir a empunhadura longa e a rotação. A Skill não aumenta dano, não ataca automaticamente e não substitui a ficha da arma."]
    ], related: ["cacetada", "impulso-circular", "guarda-basica"]
  },
  {
    id: "movimentos-de-corte", name: "Movimentos de Corte", category: "Skill · Físico · Bukijutsu · Lâminas", status: "Aprovada",
    summary: "Fundamento técnico de postura, linha de corte e retorno à guarda; o dano continua pertencendo à arma.",
    facts: { "Estágios": "5", "Dano adicional": "Nenhum", "Atributo usual": "TEC" },
    sections: [
      ["Estágios", "Nível 1: use armas cortantes sem penalidade de familiaridade básica. Nível 2: saque uma lâmina acessível como parte do primeiro ataque do turno. Nível 3: após um ataque, mude a orientação da guarda sem ação. Nível 4: reduza em 1 a penalidade de TEC causada por espaço ou posição inadequada. Nível 5: uma vez por rodada, troque entre uma lâmina acessível e outra como parte de uma ação compatível."],
      ["O que cada benefício faz", "Saque integrado não concede outro ataque. Retorno à guarda apenas permite que a arma esteja pronta para uma defesa disponível. Reduzir penalidade nunca transforma um corte fisicamente impossível em possível."],
      ["Exemplo", "Num corredor, o narrador aplica −2 ao corte de uma espada por falta de espaço. Movimentos de Corte 4 reduz essa penalidade para −1. A faca do outro personagem talvez não receba penalidade, mas continua usando o dano de sua própria ficha."],
      ["Limites", "Não aumenta dano, alcance, crítico ou quantidade de ações. Material, tamanho, fio e qualidade permanecem na ficha da arma."]
    ], related: ["lamina-longa", "lamina-pequena"]
  },
  {
    id: "lamina-longa", name: "Lâmina Longa", category: "Skill · Físico · Bukijutsu · Lâminas", status: "Aprovada",
    summary: "Especialização em medida, guarda e controle de espaço com lâminas longas, sem bônus artificial de dano.",
    facts: { "Estágios": "5", "Dano": "Definido pela arma", "Pré-requisito": "Movimentos de Corte 2" },
    sections: [
      ["Estágios", "Nível 1: identifique a medida segura da sua lâmina. Nível 2: receba +1 TEC no primeiro confronto elegível por rodada para impedir aproximação frontal. A perk não cria uma janela de resposta própria nesse estágio. Nível 3: após defesa armada bem-sucedida, ajuste uma casa pagando movimento. Nível 4: ignore a primeira penalidade −1 de espaço amplo ou terreno irregular, nunca de corredor estreito. Nível 5: uma vez por rodada, se um alvo sair voluntariamente do alcance da lâmina, use sua resposta para tentar mantê-lo na última casa, usando TEC da lâmina contra TEC de quem sai. Só uma margem de pelo menos +2 para a lâmina nega a casa de saída. O alvo fica na última casa dentro do alcance, sem dano ou desgaste."],
      ["Uso no combate", "O bônus técnico do nível 2 só decide o confronto de espaço; não entra no dano. O nível 5 não é ataque de oportunidade e não causa dano: representa fechar a linha de fuga com a lâmina."],
      ["Exemplo", "O espadachim mantém uma ponte. Um alvo tenta ultrapassá-lo. No nível 2, ele recebe +1 apenas no confronto TEC contra TEC de uma contenção frontal que outra regra já permita. No estágio 5, TEC +4 contra TEC +2 nega a casa de saída. Contra TEC +3, o alvo sai normalmente."],
      ["Limites", "Exige espaço de manobra e lâmina classificada como longa. Não acumula o +1 consigo mesmo, não concede resposta extra e não aumenta o alcance além da ficha da arma."]
    ], related: ["movimentos-de-corte", "lamina-pequena"]
  },
  {
    id: "lamina-pequena", name: "Lâmina Pequena", category: "Skill · Físico · Bukijutsu · Lâminas", status: "Aprovada",
    summary: "Especialização em saque, retenção e combate apertado com facas, kunais e lâminas curtas.",
    facts: { "Estágios": "5", "Dano": "Definido pela arma", "Pré-requisito": "Movimentos de Corte 1" },
    sections: [
      ["Estágios", "Nível 1: saque uma lâmina pequena acessível sem ação separada. Nível 2: troque-a de mão sem custo. Nível 3: ignore a primeira penalidade −1 por combate apertado. Nível 4: use a lâmina normalmente enquanto um dos braços estiver preso, se a mão armada continuar livre. Nível 5: uma vez por rodada, após vencer uma disputa para manter a arma, reposicione-a ou troque-a de mão sem nova disputa."],
      ["Uso no combate", "Combate apertado inclui corredor, interior de veículo, agarrão incompleto ou espaço onde uma lâmina longa não completa seu arco. A Skill preserva manuseio; ela não concede perfuração ou dano."],
      ["Exemplo", "Durante uma pegada, o adversário segura o braço esquerdo. No nível 4, o personagem pode atacar com a faca já empunhada na mão direita, caso a posição e o alcance permitam. Ele ainda precisa acertar normalmente."],
      ["Limites", "Não oculta a arma, não cria ataque extra, não ignora armadura e não permite agir com uma mão efetivamente imobilizada."]
    ], related: ["movimentos-de-corte", "lamina-longa"]
  },
  {
    id: "atribuicao-de-caracteristica", name: "Atribuição de Característica", category: "Skill · Físico · Bukijutsu · Chakra", status: "Aprovada com dependência Elemental",
    summary: "Transmite à arma revestida uma propriedade que o personagem realmente domina; não ensina elemento nem propriedade nova.",
    facts: { "Estágios": "5", "Rank máximo": "E / D / C / B / A", "Pré-requisito": "Revestimento de Chakra 3" },
    sections: [
      ["Estágios", "Cada nível permite atribuir uma propriedade conhecida de Rank máximo E, D, C, B ou A. A propriedade precisa declarar que pode ser transmitida a uma arma e conserva seu custo, limites e duração."],
      ["Relação elemental", "Vantagem dá +50% e desvantagem dá −50% somente ao bônus energético do Revestimento. O dano físico da arma não muda."],
      ["Exemplo", "Uma espada de dano 20 possui Revestimento 3, bônus +6, e recebe uma propriedade elemental compatível. Em vantagem, causa 20 + 9; em neutralidade, 20 + 6; em desvantagem, 20 + 3."],
      ["Limites", "Não concede Katon, Raiton ou qualquer natureza. Não cria queimadura, choque, corte adicional ou alcance sem que a propriedade de origem diga isso expressamente."]
    ], related: ["revestimento-de-chakra", "imbuicao-de-projetil"]
  },
  {
    id: "precisao", name: "Precisão", category: "Skill · Físico · Shurikenjutsu · Mira", status: "Aprovada",
    summary: "Representa domínio técnico do arremesso; TEC continua sendo o atributo que localiza e executa o ataque.",
    facts: { "Estágios": "5", "Comparador": "TEC contra defesa aplicável", "Bônus de dano": "Nenhum" },
    sections: [
      ["Estágios", "Nível 1: arremesse projéteis simples sem penalidade de falta de treino. Nível 2: reduza em 1 a penalidade de alcance indicada pela arma. Nível 3: reduza em 1 uma penalidade de cobertura parcial. Nível 4: reduza em 1 uma penalidade por posição corporal ruim. Nível 5: uma vez por ação, escolha duas dessas reduções diferentes; nenhuma penalidade pode ficar abaixo de zero."],
      ["O que o modificador faz", "Converta o TEC na escala própria de TEC e aplique as penalidades restantes. Precisão não substitui TEC e não soma seu nível como +5. Seus estágios removem dificuldades específicas descritas acima."],
      ["Exemplo", "TEC 330 gera modificador +2. O ataque sofre −1 por alcance e −2 por cobertura. Precisão 3 pode reduzir a cobertura para −1; o resultado é +2 −1 −1 = 0 antes das outras propriedades."],
      ["Limites", "Não aumenta dano, não ignora cobertura total, não concede acerto automático e não ultrapassa o alcance máximo da arma."]
    ], related: ["mira-basica", "compensacao-do-ambiente", "interceptar-projeteis"]
  },
  {
    id: "mira-basica", name: "Mira Básica", category: "Skill · Físico · Shurikenjutsu · Mira", status: "Aprovada",
    summary: "Treina acompanhamento de um alvo em movimento sem transformar deslocamento em penalidade universal.",
    facts: { "Estágios": "5", "Deslocamento acompanhado": "2 / 4 / 6 / 8 / 10 casas", "Pré-requisito": "Precisão 2" },
    sections: [
      ["Funcionamento", "Durante sua observação, acompanhe um alvo visível que tenha percorrido até o limite do estágio desde o início do turno dele. Dentro desse limite, o movimento comum não gera penalidade adicional de acompanhamento."],
      ["Exemplo", "Mira Básica 2 acompanha até quatro casas. Um alvo corre três casas em campo aberto: nenhuma penalidade de acompanhamento é aplicada. Se correr seis, a dificuldade excedente é determinada pela ação ou cenário."],
      ["Limites", "Não remove cobertura, velocidade especial, teleporte, ocultação, mudança de direção não percebida ou penalidade ambiental. Também não fornece resposta fora do turno."]
    ], related: ["precisao", "mira-intermediaria"]
  },
  {
    id: "mira-intermediaria", name: "Mira Intermediária", category: "Skill · Físico · Shurikenjutsu · Mira", status: "Aprovada",
    summary: "Distribui atenção entre vários alvos visíveis durante uma única ação de arremesso múltiplo.",
    facts: { "Estágios": "5", "Alvos sem penalidade adicional": "2 / 2 / 3 / 4 / 5", "Pré-requisito": "Mira Básica 3" },
    sections: [
      ["Estágios", "Níveis 1 e 2: até dois alvos. Nível 3: três. Nível 4: quatro. Nível 5: cinco. A munição e a quantidade total de projéteis continuam limitadas por Arremessos Múltiplos."],
      ["Exemplo", "Com nível 3, o usuário divide oito projéteis entre três alvos visíveis sem penalidade adicional por dividir atenção. Um quarto alvo receberia a penalidade definida para alvo excedente."],
      ["Limites", "Não concede projéteis, ataques, dano nem visão. Cada alvo resolve sua própria defesa e precisa estar dentro de alcance e linha válidos."]
    ], related: ["mira-basica", "mira-avancada", "arremessos-multiplos"]
  },
  {
    id: "compensacao-do-ambiente", name: "Compensação do Ambiente", category: "Skill · Físico · Shurikenjutsu · Mira", status: "Aprovada",
    summary: "Lê vento, chuva, instabilidade e iluminação para reduzir penalidades ambientais de um arremesso.",
    facts: { "Estágios": "5", "Redução": "1 / 1 / 2 / 3 / 4", "Pré-requisito": "Precisão 3" },
    sections: [
      ["Funcionamento", "Reduza o total de penalidades classificadas como ambientais pelo valor do estágio: 1, 1, 2, 3 ou 4. Isso inclui vento, chuva, terreno instável e iluminação quando afetarem a execução do arremesso."],
      ["Exemplo", "Vento forte aplica −2 e chuva aplica −1, total −3 ambiental. Compensação 3 reduz 2, restando −1. Cobertura −2 permanece inteira porque não é ambiente."],
      ["Limites", "Não reduz distância, cobertura, ferimento, alvo excedente, estado mental ou movimento especial. Nunca torna uma trajetória impossível em possível."]
    ], related: ["precisao"]
  },
  {
    id: "interceptar-projeteis", name: "Interceptar Projéteis", category: "Skill · Físico · Shurikenjutsu · Defesa", status: "Aprovada",
    summary: "Arremessa uma munição própria contra um projétil físico visível antes que ele alcance o alvo.",
    facts: { "Estágios": "5", "Peso máximo relativo": "Leve / leve / médio / pesado / muito pesado", "Confronto": "TEC contra TEC do lançamento" },
    sections: [
      ["Estágios", "Nível 1: projétil leve simples. Nível 2: até dois leves da mesma ação, gastando duas munições. Nível 3: um projétil médio. Nível 4: um pesado. Nível 5: um muito pesado compatível com sua capacidade física e arma."],
      ["Resolução", "Gaste uma resposta e uma munição por interceptação. Compare TEC e Skills com o lançamento original. Em sucesso, desvie ambos para uma casa segura; em empate, reduza o dano do projétil original pela metade; em derrota, ele continua."],
      ["Exemplo", "Uma kunai vem com TEC +2. O defensor possui TEC +1, mas melhor posição narrativa. Após os demais ajustes, vence o confronto e desvia as duas kunais para uma casa vazia."],
      ["Limites", "Não funciona contra projétil invisível, energia, área, explosão já detonada, chuva de munição além do limite ou objeto grande demais para o estágio."]
    ], related: ["precisao-indireta", "precisao"]
  },
  {
    id: "precisao-indireta", name: "Precisão Indireta", category: "Skill · Físico · Shurikenjutsu · Trajetória", status: "Aprovada",
    summary: "Planeja um ricochete em superfície válida para alcançar uma trajetória que o arremesso direto não oferece.",
    facts: { "Estágios": "5", "Ricochetes máximos": "1 / 1 / 2 / 2 / 3", "Penalidade": "−3 / −2 / −2 / −1 / −1" },
    sections: [
      ["Funcionamento", "Declare cada superfície antes do ataque. Ela precisa ser rígida, visível e possuir ângulo plausível. Aplique a penalidade do estágio ao modificador de TEC depois das demais reduções."],
      ["Estágios", "Nível 1: um ricochete, −3. Nível 2: um, −2. Nível 3: dois, −2. Nível 4: dois, −1. Nível 5: três, −1. A penalidade é total pela trajetória, não por ricochete."],
      ["Exemplo", "TEC +3 usa Precisão Indireta 3 com dois ricochetes: fica em +1 antes de cobertura e ambiente. Se a última linha ainda estiver bloqueada por cobertura total, o ataque continua impossível."],
      ["Limites", "Não encontra alvos invisíveis, não atravessa parede e não garante que o projétil sobreviva a uma superfície inadequada."]
    ], related: ["interceptar-projeteis", "mira-avancada"]
  },
  {
    id: "mira-avancada", name: "Mira Avançada", category: "Skill · Físico · Shurikenjutsu · Mira", status: "Aprovada",
    summary: "Concentra leitura e postura em um único ataque futuro, trocando tempo por consistência.",
    facts: { "Estágios": "5", "Benefício": "Remove 1 / 1 / 2 / 2 / 3 pontos de penalidade", "Preparação": "Ação bônus e concentração" },
    sections: [
      ["Funcionamento", "Escolha um alvo visível e prepare a mira. Até o fim do próximo turno, seu próximo ataque de projétil contra ele remove do total de penalidades 1, 1, 2, 2 ou 3 pontos."],
      ["Exemplo", "O ataque possui −2 de cobertura e −2 de ambiente. Mira Avançada 3 remove dois pontos do total; o jogador escolhe zerar o ambiente e conserva −2 de cobertura."],
      ["Interrupção", "Receber dano, perder o alvo, deslocar-se mais de uma casa ou usar outra ação que exija concentração encerra a preparação."],
      ["Limites", "Não remove cobertura total, alcance impossível nem concede dano. Apenas um alvo pode estar preparado por vez."]
    ], related: ["ponto-vital-assassinato", "mira-intermediaria", "precisao-indireta"]
  },
  {
    id: "ponto-vital-assassinato", name: "Ponto Vital: Assassinato", category: "Skill · Físico · Shurikenjutsu · Pontos Vitais", status: "Aprovada",
    summary: "Troca dificuldade maior por ferimento localizado; não executa automaticamente o alvo.",
    facts: { "Estágios": "5", "Penalidade ao ataque": "−4 / −4 / −3 / −2 / −1", "Dano adicional": "+2 / +4 / +6 / +8 / +10" },
    sections: [
      ["Funcionamento", "Antes do ataque, declare um ponto anatômico conhecido e aplique a penalidade do estágio. Se acertar, some o dano indicado uma vez e descreva ferimento compatível; estados adicionais dependem das regras de ferimento."],
      ["Exemplo", "TEC +4 usa nível 3: −3, resultado +1. A kunai acerta e acrescenta +6 ao dano. Isso não mata automaticamente nem ignora a mitigação do alvo."],
      ["Limites", "Exige anatomia identificável, linha de tiro e alvo vulnerável. Constructos, armaduras integrais ou anatomia desconhecida podem impedir ou alterar o uso."]
    ], related: ["mira-avancada", "ponto-vital-perseguicao"]
  },
  {
    id: "ponto-vital-perseguicao", name: "Ponto Vital: Perseguição", category: "Skill · Físico · Shurikenjutsu · Pontos Vitais", status: "Aprovada",
    summary: "Marca tecnicamente um ferimento causado por você e facilita repetir ataques naquela região durante a cena.",
    facts: { "Estágios": "5", "Redução da penalidade de ponto vital": "1 / 1 / 2 / 3 / 4", "Duração": "Até o fim da cena" },
    sections: [
      ["Funcionamento", "Depois de acertar Ponto Vital: Assassinato, marque aquela região do alvo. Ataques posteriores seus contra a mesma região reduzem a penalidade de ponto vital conforme o estágio."],
      ["Exemplo", "Assassinato 4 normalmente aplica −2. Perseguição 3 reduz dois pontos contra a região já marcada, deixando a penalidade em zero. Cobertura e ambiente continuam valendo."],
      ["Limites", "Uma marca por alvo; marcar outra região substitui a anterior. Cura completa, transformação corporal ou perda de visão pode encerrar a marca. Não concede rastreamento fora da cena."]
    ], related: ["ponto-vital-assassinato", "ponto-vital-massacre"]
  },
  {
    id: "ponto-vital-massacre", name: "Ponto Vital: Massacre", category: "Skill · Físico · Shurikenjutsu · Pontos Vitais", status: "Aprovada",
    summary: "Distribui arremessos preparados entre pontos vitais de alvos já estudados, sem transformar volume em execução automática.",
    facts: { "Estágios": "5", "Alvos marcados": "1 / 2 / 3 / 4 / 5", "Pré-requisitos": "Perseguição 5 e Arremessos Múltiplos 5" },
    sections: [
      ["Funcionamento", "Use uma ação principal e distribua os projéteis de Arremessos Múltiplos entre até 1, 2, 3, 4 ou 5 alvos com marca de Perseguição. Cada alvo resolve sua defesa e somente o primeiro projétil que o acertar recebe o bônus de Assassinato."],
      ["Exemplo", "No nível 3, o usuário ataca três alvos marcados com oito projéteis. Cada alvo defende seu conjunto. O primeiro acerto de cada conjunto pode receber Assassinato; acertos adicionais sofrem a regra de 50% de Arremessos Múltiplos e não repetem o bônus vital."],
      ["Limites", "Não cria munição, não compartilha marcas entre jogadores, não ignora linha de tiro e não mata automaticamente."]
    ], related: ["ponto-vital-perseguicao", "arremessos-multiplos"]
  },
  {
    id: "tempestade-de-aco", name: "Tempestade de Aço", category: "Skill · Físico · Shurikenjutsu · Volume", status: "Aprovada",
    summary: "Sustenta uma zona de projéteis por uma rodada usando munição real e o formato conhecido de Saraivada.",
    facts: { "Estágios": "5", "Casas máximas": "3 / 4 / 5 / 6 / 7", "Duração": "Até o início do próximo turno" },
    sections: [
      ["Funcionamento", "Escolha casas conectadas de um modelo de Saraivada e gaste dois projéteis por casa. Resolva o ataque inicial normalmente. Até o início do seu próximo turno, entrar voluntariamente pela primeira vez numa dessas casas exige nova defesa contra o mesmo modificador já calculado."],
      ["Exemplo", "Tempestade 2 cobre quatro casas e consome oito projéteis. Dois inimigos defendem no lançamento; depois, outro inimigo entra numa casa coberta e precisa se defender uma vez."],
      ["Limites", "Cada criatura sofre no máximo uma defesa inicial e uma por entrada voluntária. A zona não persegue ninguém, não atravessa cobertura total e termina se os projéteis forem removidos ou neutralizados."]
    ], related: ["saraivada"]
  },
  {
    id: "fios-do-arsenal", name: "Fios do Arsenal", category: "Skill · Físico · Shurikenjutsu · Controle", status: "Aprovada",
    summary: "Conecta projéteis a fios ninja reais para recuperação, mudança de trajetória e preparação de campo.",
    facts: { "Estágios": "5", "Cria fios ou projéteis": "Não", "Confrontos comuns": "TEC, FOR ou AGI conforme a manobra" },
    sections: [
      ["Estágios", "Nível 1: recupere projétil desimpedido ou puxe objeto leve com uma ação. Nível 2: altere uma vez a trajetória ao redor de apoio visível. Nível 3: prepare linha entre dois pontos. Nível 4: use resposta para tensionar fio preparado. Nível 5: controle até três fios e tensione-os juntos com uma ação."],
      ["Exemplo", "Uma kunai ligada a fio passa ao redor de uma árvore no nível 2. A curva permite nova linha, mas aplica normalmente as regras de trajetória e não ignora a cobertura do tronco."],
      ["Confrontos", "Puxar arma empunhada usa FOR contra FOR; derrubar alguém pode usar TEC ou FOR contra AGI ou FOR; perceber linha preparada usa PER contra a preparação pertinente."],
      ["Limites", "Cortar, queimar, bloquear ou soltar o fio encerra o efeito. Prender alguém exige acerto ou pegada válida e nunca imobiliza automaticamente."]
    ], related: ["precisao-indireta", "arremessos-multiplos"]
  },
  {
    id: "punhos-de-chakra-bloqueio", name: "Punhos de Chakra: Bloqueio", category: "Skill · Físico · Movimentação Defensiva · Bloqueio", status: "Aprovada",
    summary: "Reveste mãos e antebraços para bloquear armas sem tratar o corpo inteiro como armadura.",
    facts: { "Estágios": "5", "Custo": "10% do Chakra máximo por bloqueio", "Mitigação em acerto pleno": "10% / 20% / 30% / 40% / 50%" },
    sections: [
      ["Resolução", "Use uma resposta válida. Calcule a margem como TEC do atacante menos TEC do defensor, com os ajustes aplicáveis. Margem −2 ou menor bloqueia. De −1 a +1, o raspão causa 50% do dano-base uma vez. Margem +2 ou maior é acerto pleno e a resposta reduz 10% / 20% / 30% / 40% / 50% conforme o estágio. Arredonde para baixo o dano restante. A proteção física compatível segue o teto acumulado da regra geral e a mesma resposta entra uma vez."],
      ["Exemplo", "Dano-base 30. Margem +1 deixa 15 por raspão. Margem +2 no estágio 3 deixa 21 antes das proteções independentes."],
      ["Limites", "Protege somente a linha alcançada pelos braços. Não funciona contra área, gás, ataque pelas costas não percebido ou arma grande demais para bloquear. Não acumula com outra redução de bloqueio na mesma resposta; use a melhor."]
    ], related: ["mantendo-a-guarda", "corpo-de-chakra-tanque-de-guerra"]
  },
  {
    id: "corpo-de-chakra-tanque-de-guerra", name: "Corpo de Chakra: Tanque de Guerra", category: "Skill · Físico · Movimentação Defensiva · Bloqueio", status: "Aprovada",
    summary: "Assume postura imóvel e expande o bloqueio de Chakra ao corpo contra ataques físicos direcionados.",
    facts: { "Estágios": "5", "Ativação": "Ação extra", "Manutenção": "15% / 14% / 13% / 12% / 10% do Chakra máximo", "Movimento": "Zero" },
    sections: [
      ["Estágios", "Enquanto mantida e imóvel, substitua a redução de Punhos de Chakra: Bloqueio contra acerto pleno (margem +2 ou maior) pela do estágio, 30% / 35% / 40% / 45% / 50%. Cada ataque exige resposta própria. Nas outras margens vale o resultado do bloqueio original. Arredonde para baixo o dano restante. A proteção física compatível segue o teto acumulado da regra geral e a mesma resposta entra uma vez."],
      ["Exemplo", "Dano-base 40 e margem +2. No estágio 3 do Tanque, aplique os 40% uma única vez e receba 24 antes das proteções independentes."],
      ["Limites", "Não acumula com Pele de Chakra nem concede respostas. Mover-se, ser derrubado, perder concentração ou não pagar a manutenção encerra a postura. Área, gás e energia sem corpo físico não são cobertos."]
    ], related: ["punhos-de-chakra-bloqueio", "pele-de-chakra"]
  },
  {
    id: "esquiva-agil", name: "Esquiva Ágil", category: "Skill · Físico · Movimentação Defensiva · Esquiva", status: "Aprovada",
    summary: "Transforma reação percebida em saída curta para uma casa segura.",
    facts: { "Estágios": "5", "Custo": "5% do Vigor máximo", "Deslocamento defensivo": "1 / 1 / 2 / 2 / 3 casas" },
    sections: [
      ["Funcionamento", "Gaste uma resposta, confronte AGI contra o modificador ofensivo e escolha trajetória livre até o limite. Vitória evita o ataque se sair de sua área; empate recebe o efeito parcial da defesa usada; derrota permanece na posição e recebe o ataque."],
      ["Exemplo", "Uma linha de duas casas é atacada. Com nível 3, o defensor vence e se desloca duas casas para fora da linha. Se a área cobrisse também o destino, o movimento não evitaria o ataque."],
      ["Limites", "Consome movimento do próximo turno na mesma quantidade, nunca abaixo de zero. Não atravessa pessoas, paredes ou zona sem casa segura."]
    ], related: ["esquiva-acrobatica", "esquiva-terrestre", "mergulhador"]
  },
  {
    id: "esquiva-acrobatica", name: "Esquiva Acrobática", category: "Skill · Físico · Movimentação Defensiva · Esquiva", status: "Aprovada",
    summary: "Inclui salto, rolamento ou apoio válido na trajetória da Esquiva Ágil.",
    facts: { "Estágios": "5", "Penalidade acrobática": "−3 / −2 / −1 / 0 / 0", "Pré-requisito": "Esquiva Ágil 3" },
    sections: [
      ["Estágios", "Níveis 1–4 reduzem a penalidade da manobra acrobática de −3 até zero. No nível 5, uma vez por rodada, atravesse uma casa ocupada por aliado cooperativo ou obstáculo baixo durante a esquiva, terminando em casa livre."],
      ["Exemplo", "O único destino seguro exige saltar uma mesa. No nível 3, aplique −1 ao modificador de AGI; no nível 4, nenhuma penalidade acrobática."],
      ["Limites", "Não aumenta distância, não atravessa inimigo, parede ou cobertura total e não evita dano de queda sem aterrissagem válida."]
    ], related: ["esquiva-agil", "as-dos-ares"]
  },
  {
    id: "as-dos-ares", name: "Ás dos Ares", category: "Skill · Físico · Movimentação Defensiva · Aérea", status: "Aprovada",
    summary: "Permite corrigir o corpo durante salto ou queda sem criar impulso no vazio.",
    facts: { "Estágios": "5", "Ajuste lateral": "1 / 1 / 2 / 2 / 3 casas", "Pré-requisito": "Esquiva Acrobática 5" },
    sections: [
      ["Funcionamento", "Quando já estiver no ar e perceber a ameaça, use sua resposta e confronte AGI. Em vitória, altere a trajetória lateral até o limite; sua altura e distância restante não aumentam."],
      ["Exemplo", "Durante uma queda, um projétil cruza a trajetória. Ás dos Ares 3 permite corrigir até duas casas lateralmente, mas o personagem continua caindo e precisa de aterrissagem."],
      ["Limites", "Não paira, não sobe, não reinicia salto e não remove dano de queda. Sem apoio ou impulso anterior, não há movimento aéreo."]
    ], related: ["esquiva-acrobatica", "pe-alado"]
  },
  {
    id: "pe-alado", name: "Pé Alado", category: "Skill · Físico · Movimentação Defensiva · Aérea", status: "Aprovada",
    summary: "Cria um único apoio de Chakra no ar para mudar uma trajetória aérea.",
    facts: { "Estágios": "5", "Custo": "15 / 14 / 13 / 12 / 10% do Chakra máximo", "Impulsos": "1 por rodada" },
    sections: [
      ["Estágios", "O impulso desloca 1, 1, 2, 2 ou 3 casas numa direção válida. Pode ser usado como parte de movimento ou resposta, mas não concede outra ação e exige fluxo livre nos pés."],
      ["Exemplo", "No nível 3, o usuário no ar paga 13% do Chakra máximo e cria apoio para deslocar duas casas para cima ou para o lado, respeitando teto e trajetória."],
      ["Limites", "Um impulso por rodada; não se acumula com outro apoio aéreo no mesmo deslocamento. Selamento dos pés, inconsciência ou falta de Chakra impede o uso."]
    ], related: ["as-dos-ares", "chakra-nos-pes"]
  },
  {
    id: "esquiva-terrestre", name: "Esquiva Terrestre", category: "Skill · Físico · Movimentação Defensiva · Solo", status: "Aprovada",
    summary: "Especializa a Esquiva Ágil em terreno firme, preservando equilíbrio após a saída.",
    facts: { "Estágios": "5", "Redução de terreno": "1 / 1 / 2 / 2 / 3", "Pré-requisito": "Esquiva Ágil 5" },
    sections: [
      ["Funcionamento", "Reduza penalidades de AGI causadas por terreno firme irregular, inclinado ou com obstáculos baixos conforme o estágio. No nível 5, levantar-se após um rolamento de esquiva não cobra ação, uma vez por rodada."],
      ["Exemplo", "Cascalho e inclinação aplicam −3. Esquiva Terrestre 3 reduz dois, restando −1."],
      ["Limites", "Não reduz gelo sobrenatural, imobilização, ferimento, água profunda ou terreno que não sustente o peso."]
    ], related: ["derrapando", "jogo-de-pes", "esquiva-agil"]
  },
  {
    id: "derrapando", name: "Derrapando", category: "Skill · Físico · Movimentação Defensiva · Solo", status: "Aprovada",
    summary: "Converte uma esquiva rente ao chão em deslizamento controlado por superfície compatível.",
    facts: { "Estágios": "5", "Distância": "1 / 2 / 3 / 4 / 5 casas", "Custo adicional": "5 Vigor" },
    sections: [
      ["Funcionamento", "Ao usar Esquiva Terrestre, pague 5 Vigor e deslize em linha ou curva suave até o limite. Níveis 1–2 terminam no chão; nível 3 permite terminar agachado; níveis 4–5 permitem terminar de pé."],
      ["Exemplo", "No nível 3, o personagem desliza sob uma abertura por três casas e termina agachado. Ele não atravessa uma casa ocupada nem muda de direção em ângulo fechado."],
      ["Limites", "Exige superfície deslizável e espaço corporal. Subida íngreme, entulho alto ou aderência extrema impede a manobra."]
    ], related: ["esquiva-terrestre"]
  },
  {
    id: "jogo-de-pes", name: "Jogo de Pés", category: "Skill · Físico · Movimentação Defensiva · Solo", status: "Aprovada",
    summary: "Usa pequenas mudanças de base para defender ataques corpo a corpo sem abandonar a própria casa.",
    facts: { "Estágios": "5", "Bônus técnico": "+1 nos níveis 1–2; +2 nos 3–4; +3 no 5", "Movimento": "Não muda de casa" },
    sections: [
      ["Funcionamento", "Contra ataque corpo a corpo percebido, use resposta e confronte AGI. Some o bônus técnico apenas quando permanecer na casa e houver espaço para ajustar a base."],
      ["Exemplo", "AGI +1 com Jogo de Pés 3 enfrenta ataque +2: o bônus técnico +2 leva a defesa a +3 antes de outras condições."],
      ["Limites", "Não funciona contra área que cubra a casa, imobilização dos pés, queda, ataque invisível ou falta de espaço. Não concede resposta adicional."]
    ], related: ["esquiva-terrestre", "aceleracao"]
  },
  {
    id: "aceleracao", name: "Aceleração", category: "Skill · Físico · Movimentação Defensiva · Solo", status: "Aprovada",
    summary: "Usa Chakra nos pés para transformar Jogo de Pés em um passo defensivo curto.",
    facts: { "Estágios": "5", "Custo": "10 Chakra", "Passo": "1 / 1 / 2 / 2 / 3 casas" },
    sections: [
      ["Funcionamento", "Ao declarar Jogo de Pés, pague 10 Chakra e escolha casa segura até o limite. O bônus técnico de Jogo de Pés não é usado nessa defesa; Aceleração troca estabilidade por deslocamento."],
      ["Exemplo", "Uma explosão linear alcançaria a casa atual. Aceleração 3 permite tentar sair até duas casas; o personagem ainda confronta AGI e precisa de destino fora da linha."],
      ["Limites", "Uma vez por rodada, consome resposta e movimento futuro como Esquiva Ágil. Não atravessa obstáculos nem funciona com os pés impedidos."]
    ], related: ["jogo-de-pes", "chakra-nos-pes"]
  },
  {
    id: "mergulhador", name: "Mergulhador", category: "Skill · Físico · Movimentação Defensiva · Aquática", status: "Aprovada",
    summary: "Adapta a esquiva à água sem conceder respiração ou combate submerso completo.",
    facts: { "Estágios": "5", "Deslocamento aquático defensivo": "1 / 1 / 2 / 2 / 3 casas", "Pré-requisito": "Esquiva Ágil 5" },
    sections: [
      ["Funcionamento", "Use AGI para esquivar dentro ou para dentro da água até o limite. Níveis 1–2 operam na superfície; nível 3 em submersão rasa; níveis 4–5 em qualquer direção na água acessível."],
      ["Exemplo", "No nível 3, o personagem na margem mergulha duas casas para escapar de projétil, mas passa a sofrer normalmente as regras de fôlego e visão submersa."],
      ["Limites", "Não concede respiração, visão, imunidade à pressão ou ataque eficiente debaixo d'água."]
    ], related: ["esquiva-agil", "guerreiro-das-profundezas"]
  },
  {
    id: "guerreiro-das-profundezas", name: "Guerreiro das Profundezas", category: "Skill · Físico · Movimentação Defensiva · Aquática", status: "Aprovada",
    summary: "Preserva coordenação física e defesa durante combate submerso.",
    facts: { "Estágios": "5", "Redução de penalidade aquática": "1 / 2 / 2 / 3 / 4", "Pré-requisito": "Mergulhador 4" },
    sections: [
      ["Estágios", "Reduza penalidades físicas de movimento, ataque e defesa causadas pela água em 1, 2, 2, 3 ou 4. No nível 3, pode mudar a orientação sem movimento; no nível 5, sacar ou guardar item acessível debaixo d'água não exige ação separada."],
      ["Exemplo", "Correnteza e resistência da água aplicam −3. No nível 4, a penalidade é zerada. Visibilidade ruim −2 permanece, pois não é coordenação física."],
      ["Limites", "Não remove correnteza que carregue o corpo, falta de ar, pressão, frio, visão ou custo de natação."]
    ], related: ["mergulhador"]
  },
  {
    id: "pegada-basica", name: "Pegada Básica", category: "Skill · Físico · Movimentação Ofensiva · Agarrões", status: "Aprovada",
    summary: "Inicia contato controlado com um alvo; segurar não é o mesmo que imobilizar, arremessar ou causar dano.",
    facts: { "Estágios": "5", "Custo": "5 Vigor", "Confronto": "TEC ou FOR contra AGI ou FOR" },
    sections: [
      ["Estágios", "Nível 1: segure um pulso, roupa ou parte acessível com uma mão. Nível 2: escolha impedir uma troca simples de posição. Nível 3: mantenha a pegada após deslocar uma casa junto do alvo. Nível 4: use uma mão livre para outra ação compatível sem soltar. Nível 5: mantenha duas pegadas diferentes ou uma pegada reforçada com as duas mãos."],
      ["Resolução", "Declare onde segura e confronte TEC quando a entrada depende de timing, ou FOR quando é disputa direta. O defensor escolhe AGI para evitar ou FOR para romper, se a narração permitir."],
      ["Exemplo", "O usuário segura o pulso direito. Isso pode impedir aquela mão de sacar uma arma, mas não prende pernas, mão esquerda ou Chakra. Para conter o corpo inteiro, ele precisa de Imobilização."],
      ["Limites", "Não causa dano, não remove ação completa e não concede arremesso. Cada mão comprometida deixa de realizar outras tarefas incompatíveis."]
    ], related: ["imobilizacao", "projecao-e-arremessos"]
  },
  {
    id: "imobilizacao", name: "Imobilização", category: "Skill · Físico · Movimentação Ofensiva · Agarrões", status: "Aprovada",
    summary: "Converte uma pegada em contenção narrada de partes específicas do corpo por até dois turnos.",
    facts: { "Estágios": "5", "Custo": "10 Vigor", "Duração inicial": "2 turnos", "Confronto": "FOR e domínio contra FOR ou AGI" },
    sections: [
      ["Estágios", "Nível 1: contenha um membro. Nível 2: membro e deslocamento. Nível 3: dois membros próximos. Nível 4: tronco e até dois membros. Nível 5: contenção corporal completa possível, conforme a posição narrada."],
      ["Manutenção e fuga", "Dura até dois turnos sem nova disputa se as condições não mudarem. No início do próprio turno, o alvo pode gastar a ação principal para escapar. Igualdade de modificadores favorece quem possui maior estágio pertinente; se ambos também empatam, a contenção continua naquele turno."],
      ["Regra do dobro", "Se o modificador do atributo escolhido pelo alvo for pelo menos o dobro do modificador positivo do usuário, ele rompe a contenção em sucesso simples. Modificadores zero ou negativos não usam essa regra e seguem confronto normal."],
      ["Exemplo", "O usuário prende pernas e tronco, mas deixa braços livres: o alvo não se desloca, porém ainda pode atacar com as mãos. Se prender os braços e deixar as pernas livres, ele pode tentar chutar, derrubar ou fugir conforme a posição."],
      ["Limites", "A Skill nunca é absoluta. Tamanho, apoio, membros realmente presos, aliados, armas acessíveis e descrição da posição determinam as ações ainda possíveis."]
    ], related: ["pegada-basica", "imobilizacao-dolorosa", "imobilizacao-negra"]
  },
  {
    id: "el-macho", name: "El Macho", category: "Skill · Físico · Movimentação Ofensiva · Agarrões", status: "Aprovada",
    summary: "Especializa a estabilidade de quem mantém ou rompe uma contenção sem produzir vitória automática.",
    facts: { "Estágios": "5", "Uso": "Uma vez por rodada", "Margem protegida": "0 / 0 / 1 / 1 / 2" },
    sections: [
      ["Estágios", "Nos níveis 1–2, empate ao manter sua contenção favorece você; ao escapar, empate favorece o defensor original. Nos níveis 3–4, reduza em 1 a diferença contrária de modificadores. No nível 5, reduza em até 2. A redução apenas aproxima o confronto; nunca cria margem maior que empate."],
      ["Exemplo", "O usuário está em +2 e o alvo em +3. El Macho 3 reduz a diferença contrária em 1 e transforma o resultado em empate; como está mantendo a contenção, ela continua."],
      ["Limites", "Não soma atributo, não causa dano e não se aplica se a posição física já tornou a contenção impossível."]
    ], related: ["imobilizacao"]
  },
  {
    id: "atordoamento-por-supressao", name: "Atordoamento por Supressão", category: "Skill · Físico · Movimentação Ofensiva · Agarrões", status: "Aprovada",
    summary: "Usa dor e pressão de uma contenção real para atrasar uma técnica que exige execução ou concentração.",
    facts: { "Estágios": "5", "Custo": "15 Vigor", "Confronto": "FOR contra ESP", "Duração": "Até o próximo turno do alvo" },
    sections: [
      ["Estágios", "Nível 1: afeta técnica com concentração explícita. Nível 2: também técnica com selos. Nível 3: o alvo perde a ação extra se perder por margem 2+. Nível 4: perde movimento se perder por margem 3+. Nível 5: uma ação principal que exigiria concentração é adiada para o fim do turno se perder por margem 3+."],
      ["Exemplo", "FOR +3 enfrenta ESP +1, margem 2, usando nível 3: até o próximo turno, a técnica concentrada fica prejudicada e o alvo perde a ação extra. A ação principal comum permanece."],
      ["Limites", "Não deixa inconsciente, não impede ação instantânea sem execução e só funciona enquanto a contenção dolorosa continuar coerente."]
    ], related: ["imobilizacao-dolorosa"]
  },
  {
    id: "punho-escanor", name: "Punho Escanor", category: "Skill · Físico · Movimentação Ofensiva · Agarrões", status: "Aprovada",
    summary: "Usa uma mão para sustentar contenção localizada que normalmente exigiria as duas, liberando a outra mão.",
    facts: { "Estágios": "5", "Pré-requisitos": "Imobilização Dolorosa 2 e Força nos Ombros 5", "Alvo máximo": "Mesmo porte" },
    sections: [
      ["Estágios", "Nível 1: pulso ou tornozelo. Nível 2: antebraço ou panturrilha. Nível 3: braço ou perna. Nível 4: ombro, quadril ou pescoço em posição válida. Nível 5: um conjunto articulado compatível, como braço e ombro, sempre de alvo até o mesmo porte."],
      ["Exemplo", "No nível 3, o usuário mantém um braço preso com a mão esquerda e usa a direita para sacar item. Ele não pode simultaneamente conter o tronco inteiro nem executar ação que desmonte sua base."],
      ["Limites", "A mão liberada não significa ação extra. Alvo maior, membro transformado ou alavanca desfavorável exige nova solução ou impede o uso."]
    ], related: ["imobilizacao-dolorosa", "forca-nos-ombros"]
  },
  {
    id: "imobilizacao-negra", name: "Imobilização Negra", category: "Skill · Físico · Movimentação Ofensiva · Agarrões", status: "Aprovada",
    summary: "Troca os pontos de apoio de uma contenção, usando braços, pernas e tronco sem conceder captura gratuita.",
    facts: { "Estágios": "5", "Custo": "5 Vigor", "Trocas": "1 / 1 / 2 / 2 / 3 apoios" },
    sections: [
      ["Funcionamento", "Durante contenção mantida, troque até o limite de apoios sem soltá-la. Se a troca passar por posição vulnerável ou tentar prender parte nova, faça novo confronto."],
      ["Exemplo", "O usuário segura um braço com as mãos e quer liberar uma delas. Com nível 2, prende o braço entre as pernas e libera uma mão; se o alvo resistir durante a transição, há confronto."],
      ["Limites", "Não adiciona membros presos automaticamente, não ignora anatomia e não concede ação ofensiva adicional."]
    ], related: ["imobilizacao", "imobilizacao-acrobatica", "imobilizacao-aerea"]
  },
  {
    id: "imobilizacao-aerea", name: "Imobilização Aérea", category: "Skill · Físico · Movimentação Ofensiva · Agarrões", status: "Aprovada",
    summary: "Intercepta um alvo em salto comum e estabelece pegada antes da aterrissagem.",
    facts: { "Estágios": "5", "Custo": "10 Vigor", "Alcance vertical": "1 / 1 / 2 / 2 / 3 casas" },
    sections: [
      ["Funcionamento", "Use resposta contra alvo percebido em salto não teleportado dentro do alcance. Confronte TEC ou FOR contra AGI. Em sucesso, estabeleça Pegada e escolha aterrissar junto numa casa válida; para imobilizar, ainda use Imobilização."],
      ["Exemplo", "Um inimigo salta sobre o usuário a duas casas de altura. No nível 3, ele pode interceptar, vencer a disputa e cair junto; ambos ainda resolvem a aterrissagem."],
      ["Limites", "Não alcança voo, teleporte ou alvo além do alcance; não remove dano de queda e termina se não houver aterrissagem possível."]
    ], related: ["imobilizacao-negra", "pegada-basica"]
  },
  {
    id: "consumo-reduzido", name: "Consumo Reduzido", category: "Skill · Físico · Aprimoramentos · Exploração", status: "Aprovada",
    summary: "Amplia a autonomia fornecida por comida e água durante exploração sem criar recursos nem ignorar exaustão.",
    facts: { "Estágios": "5", "Autonomia adicional": "10% / 20% / 30% / 40% / 50%", "Referência": "Comida 8h; água 4h" },
    sections: [
      ["Funcionamento", "Uma porção compatível cobre o intervalo normal mais 10%, 20%, 30%, 40% ou 50%. Arredonde o tempo adicional para blocos de 10 minutos. Aplique apenas uma vez por porção consumida."],
      ["Exemplo", "Água cobre quatro horas. No nível 3, ganha 30% = 72 minutos, arredondados para 70: total de 5h10. Comida de oito horas no mesmo nível cobre 10h20."],
      ["Limites", "Não reduz custo de Chakra ou Vigor, não substitui sono, não impede fome já instalada e não se acumula com outro aumento equivalente; use o maior."]
    ], related: ["consumo-otimizado", "treinamento-de-mensageiro"]
  },
  {
    id: "adaptacao-a-energia-natural", name: "Adaptação à Energia Natural", category: "Skill · Físico e Senjutsu · Convergência", status: "Aprovada",
    summary: "Prepara o corpo para internalizar energia natural; não cura HP nem concede Modo Sábio.",
    facts: { "Estágios": "5", "Pré-requisitos": "Vitalidade Contínua 5 e Mestre do Senjutsu 5", "Cura": "Nenhuma" },
    sections: [
      ["Nível 1 · Compatibilidade", "No primeiro turno, rejeição inicial sozinha não causa dano, perda de ação ou de controle. Excesso e custos continuam."],
      ["Nível 2 · Equilíbrio em movimento", "Mova-se normalmente mantendo Senjutsu estabilizado, mas não absorva energia nova em movimento sem permissão expressa."],
      ["Nível 3 · Ancoragem", "Uma vez por cena, dano que quebraria concentração não expulsa a energia. O dano integral, inconsciência e selamento continuam."],
      ["Nível 4 · Circulação tríplice", "Aja ou use Jutsu sem segunda concentração enquanto mantém Senjutsu; não recebe ação extra."],
      ["Nível 5 · Homeostase", "Dentro do limite seguro, a manutenção normal não causa rejeição. Excesso ou intervenção inimiga ainda funciona. Libera Regeneração do Sábio."],
      ["Exemplo", "No nível 3, o usuário recebe dano que encerraria sua concentração. Uma vez na cena, mantém o Senjutsu, mas perde HP normalmente."],
      ["Limites", "Não gera ou absorve energia, não aumenta dano ou defesa e não permite duas concentrações."]
    ], related: ["vitalidade-continua", "regeneracao-do-sabio"]
  },
  {
    id: "regeneracao-do-sabio", name: "Regeneração do Sábio", category: "Skill · Físico e Senjutsu · Regeneração", status: "Aprovada",
    summary: "Autocura suprema de emergência que consome metade do HP realmente recuperado em Chakra.",
    facts: { "Estágios": "5", "Cura por turno": "5% / 7% / 9% / 12% / 15%", "Duração": "3 turnos", "Níveis mínimos": "25 / 26 / 27 / 28 / 30" },
    sections: [
      ["Gatilho e custo", "Uma vez por cena, ao chegar vivo a 20% ou menos do HP, ativa automaticamente. A cada turno, pague Chakra igual a 50% do HP efetivamente recuperado, arredondando para baixo. Sem Chakra suficiente, cure apenas o dobro do Chakra disponível e encerre."],
      ["Tratamento por estágio", "Nível 1 estabiliza sangramento superficial. Nível 2 fecha sangramento profundo. Nível 3 recompõe queimadura e fratura sem perda completa. Nível 4 trata órgão danificado ainda presente. Nível 5 combina esses tratamentos durante os três turnos. O tratamento acompanha a cura; não acontece instantaneamente no gatilho."],
      ["Exemplo", "Com HP máximo 200 e nível 3, cure 18 por turno. Cada cura integral custa 9 Chakra. Em três turnos, pode recuperar 54 HP e gastar 27 Chakra."],
      ["Limites", "Não ressuscita, não recria membro perdido e não cura veneno, doença, maldição ou efeito mental. Dano novo não encerra a duração, mas pode matar antes da próxima cura."]
    ], related: ["adaptacao-a-energia-natural", "vitalidade-continua"]
  },
  {
    id: "forca-nos-ombros", name: "Força nos Ombros", category: "Skill · Físico · Aprimoramentos · Carga", status: "Aprovada",
    summary: "Sustenta pessoas e objetos em cena curta, sem permitir arremesso ou ataque com a mão ocupada.",
    facts: { "Estágios": "5", "Duas mãos": "100% / 110% / 120% / 130% / 140% do próprio peso", "Uma mão": "50% / 55% / 60% / 65% / 70%" },
    sections: [
      ["Funcionamento", "Arredonde a carga para baixo. Use para retirar aliado de escombros, sustentar porta ou viga, carregar ferido ou impedir queda. Criatura resistente exige Pegada ou confronto apropriado primeiro."],
      ["Exemplo", "Personagem de 80 kg no nível 3 sustenta 96 kg com duas mãos ou 48 kg com uma."],
      ["Limites", "Não ergue acima da cabeça, não arremessa e não aumenta FOR, dano ou inventário de viagem."]
    ], related: ["levantamento-de-peso", "o-exibido", "punho-escanor"]
  },
  {
    id: "o-exibido", name: "O Exibido", category: "Skill · Físico · Aprimoramentos · Carga", status: "Aprovada",
    summary: "Ergue cargas acima da cabeça com metade do custo normal de Vigor.",
    facts: { "Estágios": "5", "Duas mãos": "210% / 220% / 230% / 240% / 250% do próprio peso", "Uma mão": "105% / 110% / 115% / 120% / 125%" },
    sections: [
      ["Funcionamento", "Erga até o limite do estágio e pague metade do Vigor normalmente exigido, arredondando para baixo. As mãos empregadas permanecem ocupadas."],
      ["Exemplo", "Com 80 kg e nível 5, erga 200 kg com duas mãos ou 100 kg com uma acima da cabeça."],
      ["Limites", "Não concede arremesso, ataque, ação adicional ou ruptura automática de estrutura."]
    ], related: ["forca-nos-ombros", "o-grande-golias"]
  },
  {
    id: "o-grande-golias", name: "O Grande Golias", category: "Skill · Físico · Aprimoramentos · Carga", status: "Aprovada",
    summary: "Reforça músculos com Chakra para erguer e posteriormente arremessar objetos extremos do cenário.",
    facts: { "Estágios": "5", "Carga": "500% / 510% / 520% / 530% / 540% do próprio peso", "Manutenção": "18% / 16% / 14% / 12% / 10% do Chakra máximo" },
    sections: [
      ["Economia de ações", "Erguer usa uma ação principal; sustentar cobra manutenção por turno; arremessar usa outra ação principal. Exige concentração e duas mãos."],
      ["Exemplo", "Personagem de 80 kg no nível 3 ergue até 416 kg. Ele usa uma ação para erguer uma carroça e, no turno seguinte, outra para lançá-la, pagando 14% de Chakra por turno sustentado."],
      ["Resolução do arremesso", "Use TEC para acertar e FOR para potência quando necessário. Alcance, área e dano vêm da regra do objeto pesado; peso não garante acerto ou destruição."],
      ["Limites", "Estrutura presa ao cenário exige vencer a resistência do material. Perder concentração ou uma das mãos força soltar a carga em posição válida."]
    ], related: ["o-exibido"]
  },
  {
    id: "postura-estoica", name: "Postura Estoica", category: "Skill · Físico · Aprimoramentos · Defesa", status: "Aprovada",
    summary: "Ancora Chakra nos pés para resistir a deslocamento forçado; não reduz o dano recebido.",
    facts: { "Estágios": "5", "Manutenção": "5% do Chakra máximo", "Limiar de dano": "5% / 8% / 10% / 12% / 15% do HP máximo" },
    sections: [
      ["Funcionamento", "Ative como ação extra sobre solo capaz de sustentar você. Enquanto imóvel, um impacto que cause menos que o limiar do estágio após mitigação não o desloca apenas pelo impacto. Você ainda perde HP."],
      ["Exemplo", "Com HP máximo 200 e nível 4, o limiar é 24. Um golpe pós-mitigação de 20 causa dano, mas não empurra. Um de 30 pode deslocar normalmente."],
      ["Limites", "Derrubar, agarrar, arremessar, destruir o solo ou aplicar controle explícito continua funcionando após confronto. Mover os pés, perder concentração ou não pagar encerra a postura."]
    ], related: ["resistencia-de-aco", "chakra-nos-pes"]
  }
);

// O complemento prevalece sobre verbetes antigos com o mesmo identificador.
const physicalSkillArticlesById = new Map();
physicalSkillArticles.forEach((article) => physicalSkillArticlesById.set(article.id, article));
physicalSkillArticles.splice(0, physicalSkillArticles.length, ...physicalSkillArticlesById.values());
