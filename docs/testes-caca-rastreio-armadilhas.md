# Testes de mesa — caça, rastreio e armadilhas

Registro de consultas do Shogun Jidai. As cenas abaixo são simulações de regras, com fichas hipotéticas e confrontos determinísticos pela [escala canônica de modificadores](Atributos_modificadores_e_confronto_base.md). Os parâmetros de equipamentos usados para testar resistência e dispersão são exemplos. Para jogar com um item real, consulte sua ficha na Wiki. As decisões aprovadas foram sincronizadas conforme o [roteiro de publicação](publicacao-de-skills.md).

## 1. Caçador Amador e Leitura de Vestígios Naturais

**Cena:** uma caçadora segue um cervo na mata depois da chuva. Cada skill custa 1 Perk por estágio, com cinco estágios. Caçador Amador exige nível 1 e Vestígios Naturais exige Caçador Amador 5.

1. Com Caçador Amador 3, interpreta marcas expostas e sinais de alimentação. No estágio 4, observa a postura do cervo para prever uma direção plausível de fuga. No 5, reconhece sinais de alerta.
2. Com Vestígios 3, cruza pegadas e vegetação. No 4, identifica retorno ou separação das trilhas. Caso as marcas tenham sido ocultadas deliberadamente, disputa PER contra TEC.
3. A trilha desaparece no riacho. Vestígios 5 permite examinar uma saída plausível a partir da última pista. Vegetação molhada e novas pegadas compatíveis permitem retomar; ausência de vestígios encerra a trilha naquele ponto.

**Decisão:** interpretação de pista legível é direta; rastrear, aproximar e capturar são etapas próprias. A chuva, água corrente e solo duro afetam a pista. [Caçador Amador](https://queiroz21.github.io/shogun_jidai/index.html#cacador-amador) · [Vestígios Naturais](https://queiroz21.github.io/shogun_jidai/index.html#leitura-vestigios-naturais)

## 2. Leitura Olfativa, Passos de Caçador e Rastreador Ávido

**Cena:** um fugitivo ferido passa por uma estrada movimentada, disfarça as pegadas e cruza um riacho.

| Confronto | Modificadores | Resultado |
| --- | --- | --- |
| Pista ocultada | Rastreador PER 120 (+1) contra fugitivo TEC 160 (+2) | Falha inicial. |
| Rastreador Ávido 5 após três pistas independentes coerentes | PER +1 + bônus 1 contra TEC +2 | Empate; condições e propriedades da cena decidem. |
| Aproximação cautelosa com Passos 3 | TEC 160 (+2) + bônus 1 contra PER 200 (+3) | Empate; cobertura e ruído importam. |

**Decisão:** o odor precisa existir e ter referência conhecida. Se a correnteza eliminou o cheiro, procure outro vestígio. Passos 5 reduz somente penalidade existente do terreno. Correr ou atacar encerra a aproximação cautelosa. Rastreador 5 exige três pistas independentes e compatíveis; uma pista falsa exige PER contra INT ou TEC de quem a produziu. Os equivalentes olfativos cadastrados são Faro Animal e Detecção por Odor, nos níveis especificados nos requisitos das skills.

## 3. Laço de caça — preparação, fios e armadilhas terrestres

Caçador nível 25, 292 pontos de atributo, com Preparação 3, Fios de Ativação 2 e Terrestres Básicas 3 (8 Perks). Javali hipotético.

| Atributo | Caçador | Javali |
| --- | ---: | ---: |
| FOR | 20 | 160 |
| AGI | 80 | 100 |
| PER | 80 | 90 |
| CON | 22 | 120 |
| INT | 40 | 20 |
| ESP | 20 | 30 |
| CTR | 20 | 0 |
| POT | 10 | 0 |
| TEC | 160 (+2) | 190 (+2) |
| HP | 126 | 840 |

O laço de contenção tem um gatilho, uma casa de área e zero dano próprio. Testaram-se resistências hipotéticas +1 e +3.

| Etapa | Comparação | Resultado |
| --- | --- | --- |
| Detecção | PER 0 contra TEC +2 | Javali não percebe. |
| Reação ao fechamento | AGI 0 contra TEC +2 | Fica contido. |
| Fuga do laço simples | FOR +2 contra +1 | Rompe o laço. |
| Fuga do laço reforçado | FOR +2 contra +3 | Falha pela força. |
| Variante alerta | PER +3 contra TEC +2 | Detecta e pode contornar. |
| Variante veloz | AGI +3 contra TEC +2 | Evita fechamento. |

**Decisão:** contenção restringe apenas movimentos incompatíveis; escapar consome uma ação no turno. Captura exige assegurar a presa e o transporte. Rearme a armadilha após ativar, reponha componentes rompidos. A resistência, duração e dano são próprios da ficha do equipamento.

## 4. Fuga — fio translúcido, mecanismo simples e rede

| Atributo | Instalador nível 40 | Fugitivo nível 55 | Especialista nível 80 |
| --- | ---: | ---: | ---: |
| FOR | 40 | 120 | 20 |
| AGI | 100 | 120 | 80 |
| PER | 100 | 160 | 300 |
| CON | 40 | 40 | 30 |
| INT | 70 | 60 | 250 |
| ESP | 22 | 12 | 20 |
| CTR | 20 | 10 | 16 |
| POT | 20 | 10 | 16 |
| TEC | 200 (+3) | 280 (+4) | 380 (+6) |

Instalador investe 25 Perks (Preparação 5, Fios de Ativação 5, Terrestres Básicas 5, Fios Translúcidos 3, Mecanismos Simples 4 e Terrestres Intermediárias 3). A entrada A contém o fio e o gatilho; B recebe a rede de resistência hipotética +2, sem dano próprio.

| Etapa | Confronto | Resultado |
| --- | --- | --- |
| Localizar fio | PER +2 - 1 contra TEC +3 | Falha. |
| Interpretar quando encontra sinal | INT -1 contra TEC +3 | Falha. |
| Evitar rede em B | AGI +1 contra TEC +3 | Falha. |
| Romper | FOR +1 contra +2 | Falha. |
| Fuga técnica compatível | TEC +4 contra +2 | Sucesso com técnica ou ferramenta apropriada. |
| Especialista detecta | PER +5 - 1 contra TEC +3 | Sucesso. |
| Especialista interpreta | INT +4 contra TEC +3 | Sucesso. |
| Especialista desarma | TEC +6 contra TEC +3 | Sucesso. |

**Decisão:** a penalidade -1 PER vale para localizar o fio apropriado. Declare atraso e área antes da ativação. Uma rede que cai em B não atinge personagem em A. Detecção, interpretação e desarme são etapas distintas, e falha só dispara se o procedimento acionar o gatilho.

## 5. Perseguição — mecanismos avançados, dispersão e desarme

### Fichas e investimento

| Atributo | Instalador nível 40 | Fugitivo nível 55 | Especialista nível 80 |
| --- | ---: | ---: | ---: |
| FOR | 40 (-2) | 120 (+1) | 40 (-2) |
| AGI | 100 (0) | 120 (+1) | 100 (0) |
| PER | 100 (0) | 160 (+2) | 250 (+4) |
| CON | 40 (-2) | 40 (-2) | 40 (-2) |
| INT | 70 (-1) | 60 (-1) | 250 (+4) |
| ESP | 22 (-3) | 12 (-4) | 20 (-3) |
| CTR | 20 (-3) | 10 (-4) | 16 (-4) |
| POT | 20 (-3) | 10 (-4) | 16 (-4) |
| TEC | 200 (+3) | 280 (+4) | 350 (+6) |
| Total de atributos | 412 | 532 | 732 |

Instalador: Preparação 3, Mecanismos Simples 5, Mecanismos Avançados 5, Dispersores de Fumaça 5 e Direcionados 4 (22 Perks). Especialista: Preparação 3 e Desarme Técnico 5 (8 Perks).

### Mapa e condições iniciais

Entrada → placa A → placa B/dispersor → C → D → E → saída. A partir de C há uma abertura lateral F. Equipamento hipotético: duas placas, ligação mecânica, duas saídas compatíveis e uma única carga. A carga de teste cobre quatro casas, dois turnos e impõe -2 em percepção e acerto. Os dois últimos efeitos vêm do exemplo da Bomba de Fumaça Simples do kit (3 m por dois turnos); quatro casas são uma cobertura experimental do exemplo da Wiki, sem equivalência automática ao raio de 3 m.

### Teste 1 — condições dos gatilhos

| Placa A | Placa B | Lógica E | Lógica OU |
| --- | --- | --- | --- |
| Inativa | Inativa | Inativo | Inativo |
| Ativa | Inativa | Inativo | Dispara |
| Inativa | Ativa | Inativo | Dispara |
| Ativa | Ativa | Dispara | Dispara |

Passagem sucessiva por A e B não ativa a lógica E sem retenção física preparada. Romper a ligação antes da liberação interrompe a sequência. Lógica OU usa uma carga, mesmo com dois gatilhos acionados. O caminho voltou a ficar livre depois de neutralizar a ligação, se nenhum outro efeito cobrir a passagem.

### Teste 2 — dispersão

Direcionados 4 reparte a cobertura em três casas à frente (C, D e E) e uma lateral (F). Total 3 + 1 = 4. O estoque passa de uma carga para zero. A retaguarda fica inicialmente livre; alterações ambientais posteriores podem mudar a cobertura. Duração e efeitos continuam sendo os da ficha da carga. Vento e ventilação podem dissipar a nuvem. O fugitivo pode recuar, contornar ou aguardar, usando o movimento disponível sem deslocamento adicional.

### Teste 3 — detecção, interpretação e desarme

| Confronto | Comparação | Resultado |
| --- | --- | --- |
| Fugitivo comum detecta | PER +2 contra TEC +3 | Falha. |
| Fugitivo comum interpreta sinal revelado posteriormente | INT -1 contra TEC +3 | Falha. |
| Especialista detecta antes do disparo | PER +4 contra TEC +3 | Sucesso. |
| Especialista interpreta | INT +4 contra TEC +3 | Sucesso. |
| Especialista desarma conjunto avançado | TEC +6 contra TEC +3 | Margem 3. Preserva um componente aproveitável com Desarme 4. |
| Desarme de componente simples conhecido | TEC +6 + 1 contra TEC +3 | Margem 4. |
| Nova busca dentro da fumaça | PER +4 - 2 contra TEC +3 | Falha. |
| Variante de retirada | TEC +4 contra instalador TEC +5 | Desarme 5 permite abortar antes de ativar, uma vez por cena, se reconhecer o risco. Consome a ação. |

### Decisão aprovada

Declarar lógica, ordem, atraso, área e cancelamento antes da ativação. Conservar carga, cobertura, duração e efeitos. Desarme exige acesso, instrumento e conhecimento, e seu bônus +1 é restrito a mecanismo simples conhecido. Abortar a tentativa não recupera a ação nem carga já consumida. A comparação de atributos e os quatro estados E/OU foram verificados por cálculo determinístico; as condições ambientais e a movimentação foram examinadas em simulação narrativa de mesa.

## 6. Caravana desaparecida — investigação, falsificação e escolha de rota

**Estado:** simulação de mesa aprovada. Os ajustes foram incorporados à Wiki e ao catálogo da árvore.

### Fichas e investimento

| Atributo | Investigador nível 55 | Falsificador nível 60 |
| --- | ---: | ---: |
| FOR | 20 (-3) | 30 (-3) |
| AGI | 60 (-1) | 80 (0) |
| PER | 160 (+2) | 80 (0) |
| CON | 30 (-3) | 40 (-2) |
| INT | 200 (+3) | 250 (+4) |
| ESP | 22 (-3) | 32 (-3) |
| CTR | 20 (-3) | 30 (-3) |
| POT | 20 (-3) | 30 (-3) |
| TEC | 220 (+3) | 160 (+2) |
| Total de atributos | 532 | 572 |

O investigador domina Investigação de Campo 5, Analítico 5, Explorador Ardiloso 5 e Leitura Cartográfica 5 (20 Perks). Os requisitos são nível 1 para Investigação e Explorador, Investigação 5 para Analítico e Explorador 5 para Cartografia. O falsificador possui conhecimento de adulteração e preparação de terreno como premissa narrativa do teste; nenhuma skill nova é atribuída a ele.

### Cenário e informação disponível

A caravana desapareceu na travessia de um rio. O grupo encontra uma ponte destruída, rastros de rodas que desaparecem perto da margem sul, manchas de sangue e vegetação reorganizada. O mapa antigo indica uma estrada sul de 4 km e uma trilha norte de 6 km. Essas distâncias são parâmetros da cena. A rota sul tem um deslizamento parcialmente oculto e sinais preparados para atrair os investigadores. A rota norte possui uma subida e marcas reais de rodas junto a um desvio já conhecido no mapa. A chuva recente revelou algumas marcas e apagou outras.

O árbitro conhece a verdade: os saqueadores deslocaram a caravana pela trilha norte e plantaram evidências no sul. O investigador precisa descobrir isso a partir dos vestígios. A localização final, identidade dos responsáveis, número exato de pessoas e condição dos desaparecidos não são fornecidos automaticamente.

### Etapa 1 — Investigação de Campo

Marcas expostas de rodas, sangue e impactos podem ser examinadas diretamente. A procura das marcas ocultadas sob vegetação disputa PER +2 contra TEC +2 e termina empatada. O empate não revela toda a trilha. Uma pausa para examinar a margem permite notar, como nova evidência da cena, uma marca de roda revelada pela chuva e um galho quebrado. Investigação 5 reconstrói uma sequência provável de parada, alteração das pistas e retirada da caravana. A ausência de corpos impede concluir que alguém morreu.

### Etapa 2 — Analítico contra a falsificação

| Evidência | Confronto | Resultado |
| --- | --- | --- |
| Pegadas e sangue deliberadamente posicionados | INT +3 contra TEC +2 do executor | Margem +1. O investigador identifica inconsistências materiais: sangue concentrado em pontos sem continuidade, marcas sem ranhuras correspondentes de passagem e vegetação recolocada. A trilha sul perde credibilidade. |
| Versão coerente preparada pelo falsificador, em uma variante | INT +3 contra INT +4 do autor | Margem -1. A história falsa continua plausível; não pode ser descartada somente pelo atributo. Busca de nova evidência ou registro independente pode permitir outra análise. |

Analítico 5 usa o que as evidências sustentam. Há confiança alta de adulteração material na primeira variante e confiança apenas moderada de que a caravana seguiu ao norte. O paradeiro exato continua desconhecido. A vitória contra TEC não vence automaticamente a falsificação intelectual, e a derrota contra INT não obriga o narrador a declarar a versão falsa como verdade.

### Etapa 3 — Explorador Ardiloso e Leitura Cartográfica

Explorador 5 observa a margem e os sinais de deslizamento. Numa verificação situacional de rota segura, PER +2 recebe +1 e enfrenta TEC +2 do responsável pela ocultação do perigo. Margem +1 identifica sinais suficientes de risco na rota sul. Sem o bônus, o confronto empata. O bônus aplica-se nessa verificação; localizar o gatilho exato de uma armadilha, interpretá-la e desarmá-la continuam sendo resoluções próprias.

| Opção | Informação observada | Decisão |
| --- | --- | --- |
| Sul, 4 km | Ponte inutilizável, deslizamento suspeito e trilha adulterada | Evitar até investigar e confirmar passagem segura. |
| Norte, 6 km | Subida, desvio conhecido no mapa e marcas compatíveis de rodas | Seguir a rota como hipótese melhor sustentada; verificar novos trechos à medida que avança. |

Leitura Cartográfica 3 compara a ponte marcada com o terreno atual, 4 reconhece o desvio, e 5 permite registrar no mapa a ponte destruída, o risco observado e o caminho percorrido. A rota norte é recomendada pelas evidências, não por garantia de segurança. Segmentos não examinados permanecem desconhecidos.

### Resultado e decisões aprovadas

Os cinco confrontos foram testados deterministicamente com a escala oficial: empate de busca (0), vitória contra adulteração física (+1), derrota contra encenação intelectual (-1), vitória de escolha de rota com bônus (+1) e empate sem bônus (0). A sequência, o efeito da chuva e as rotas foram simulados narrativamente.

- Separar observação de interpretação. Pistas legíveis podem ser registradas diretamente; o ocultamento deliberado usa PER contra TEC. Quando houver dúvida interpretativa disputada, usar INT contra INT ou TEC conforme o tipo de adulteração.
- No estágio 5 de Analítico, registrar evidência, hipótese e confiança (alta, moderada ou baixa), sem porcentagens automáticas. Empate ou falha mantém hipóteses abertas; uma nova análise exige evidência ou condição distinta.
- Restringir o +1 de Explorador Ardiloso 5 à verificação situacional de rota, passagem ou risco ambiental após observação, sem acumular com sensor equivalente na mesma busca.
- Leitura Cartográfica registra trechos observados, obstáculos, rotas conhecidas e trechos ainda não confirmados. Uma estimativa de distância não garante condições de trânsito nem chegada segura.

**Referências da cena:** [Investigação de Campo](https://queiroz21.github.io/shogun_jidai/index.html#investigacao-de-campo) · [Analítico](https://queiroz21.github.io/shogun_jidai/index.html#analitico) · [Explorador Ardiloso](https://queiroz21.github.io/shogun_jidai/index.html#explorador-ardiloso) · [Leitura Cartográfica](https://queiroz21.github.io/shogun_jidai/index.html#leitura-cartografica).

## 7. Foco e concentração — manutenção, intimidação e invasão mental

**Estado:** simulação de mesa aprovada. A exceção de Tranquilidade do Sábio depende de compatibilidade da técnica, e os limites de proteção mental foram publicados na Wiki e na árvore.

### Fichas e investimento

| Atributo | Usuário nível 65 | Adversário nível 75 |
| --- | ---: | ---: |
| FOR | 40 (-2) | 20 (-3) |
| AGI | 40 (-2) | 20 (-3) |
| PER | 40 (-2) | 20 (-3) |
| CON | 40 (-2) | 20 (-3) |
| INT | 60 (-1) | 40 (-2) |
| ESP | 250 (+4) | 22 (-3) |
| CTR | 120 (+1) | 350 (+6) |
| POT | 22 (-3) | 200 (+3) |
| TEC | 80 (0) | 40 (-2) |
| Total de atributos | 612 | 692 |
| HP | 240 | 120 |
| Chakra | 620 | 124 |
| Vigor | 580 | 84 |

Usuário possui Determinação Feroz 5, Devoção Inabalável 5, Aquietar a Mente 5 e Tranquilidade do Sábio 5 (20 Perks). Determinação e Aquietar exigem nível 1. Devoção exige Determinação 5 e Tranquilidade exige Aquietar 5. A técnica de teste é o Chicote de Água na modalidade laço, assumindo os requisitos de aprendizado já cumpridos. Seus custos de referência são 10 CH para ativar, 4 CH por manutenção e, no [piloto de combate](teste-combate-hibrido-acoes.md#chicote-de-água--regra-de-combate-validada-em-teste-de-mesa), dano direto superior a 15 HP interrompe a manutenção. O adversário laçado conserva ações compatíveis e pode optar por tentar se soltar em vez de atacar; nesta variante escolhe atacar com técnica compatível com o alcance e a contenção.

### Teste 1 — concentração ambiental e intimidação

Um cenário com gritos e movimentação impõe uma única penalidade ambiental hipotética de -2. A dificuldade de manutenção é 0 para este teste. CTR +1 - 2 = -1, insuficiente. Aquietar a Mente 4 reduz a penalidade em 2, de -2 a 0; CTR volta a +1 e supera a dificuldade. Na variante de penalidade inicial -1, a redução deixa 0, sem virar bônus. A distração ambiental não reduz dano ou protege contra perda da fonte do Jutsu.

Em variante separada, uma ameaça mundana extrema durante uma ação já iniciada possui dificuldade hipotética +6. ESP +4 com Determinação 3 chega a +5 e perde por um. Se o efeito interromperia a ação apenas pela intimidação, Determinação 4 permite concluí-la nesta primeira falha da cena. A ação continua usando sua janela, custo e demais requisitos. Na repetição, a exceção já foi usada. Uma incapacitação física, controle mental ou falha de execução da técnica continua seguindo sua regra própria.

### Teste 2 — manutenção do Chicote sob ataque

| Momento | Ação e confronto | HP do usuário | CH do usuário | Resultado |
| --- | --- | ---: | ---: | --- |
| Ação inicial | CTR +1 contra AGI -3 do alvo que tenta retirar o membro | 240 | 610 | Laço fecha; ativação custa 10 CH. |
| Turno seguinte | Manutenção 4 CH; interferência ambiental corrigida por Aquietar | 240 | 606 | Técnica permanece ativa. |
| Ataque recebido | Dano direto de referência 32 HP, superior ao limiar de 15; Tranquilidade 4 propõe ESP +4 contra POT +3 do impacto | 208 | 606 | Vitória de margem um; a técnica permanece ativa se a exceção for aprovada. O dano integral é aplicado. |
| Próximo turno | Manutenção 4 CH; Tranquilidade 5 permite agir conforme as oportunidades normais | 208 | 602 | Técnica mantida sem reativação nem ação adicional. |
| Segundo impacto | Dano direto de referência 20 HP, superior ao limiar; exceção de Tranquilidade 4 já utilizada | 188 | 602 | Laço se desfaz pela regra de interrupção do piloto. |

Os 32 e 20 HP são resultados estipulados na cena para testar a interrupção, não dano derivado de POT. O primeiro impacto usa a única exceção proposta de Tranquilidade 4 na cena. Sem ela, a manutenção já terminaria no primeiro ataque. A técnica também termina se faltar CH, a fonte for destruída, ocorrer inconsciência ou outra incompatibilidade da própria técnica; o confronto especial não resolve essas condições.

### Teste 3 — coerção e invasão de informação

Em uma variante após a interrupção do Chicote, o adversário usa um Genjutsu hipotético de coerção, tentando descobrir a localização do abrigo do grupo. A exposição e o acesso da técnica são pressupostos da simulação. A matriz oficial usa CTR contra ESP para Genjutsu e ESP/CTR contra a resistência da técnica para ruptura. A informação central é declarada antes da disputa: coordenadas do abrigo. Informações secundárias incluem a região geral, marcas de uma trilha e quem foi visto no caminho.

| Etapa | Confronto | Resultado |
| --- | --- | --- |
| Resistência normal | CTR +6 do atacante contra ESP +4 | Derrota do usuário por dois. |
| Proteger informação, Devoção 2 | CTR +6 contra ESP +4 +1 | Derrota por um. |
| Devoção 3, derrota simples | Margem um a favor do atacante | Revela uma pista verdadeira e pertinente à pergunta, por exemplo a região, sem entregar automaticamente as coordenadas. |
| Devoção 5, proposta de limite | Primeira derrota elegível da cena | Pode preservar a informação central declarada uma vez; outras consequências da técnica e da derrota permanecem. |
| Ruptura interna, Devoção 4 | ESP +4 +1 contra resistência hipotética +6 | Falha; a ilusão continua. |
| Variante com resistência +4 | ESP +5 contra +4 | Vitória no confronto de ruptura compatível. |

O bônus de Devoção 2 protege a informação específica e o de Devoção 4 atua na tentativa própria de romper coerção mental. Cada disputa usa o bônus pertinente uma única vez. Determinação Feroz não se soma contra Genjutsu. Uma nova tentativa de invasão respeita as ações, custos e permissões da técnica; a proteção central consumida não é reiniciada a cada tentativa. Depois dela, Devoção 3 ainda limita derrotas de margem um a uma pista verdadeira por confronto, mas novas pistas coerentes podem aprofundar o conhecimento do invasor. Margem maior, condições especiais ou uma técnica que explicitamente supere uma defesa entram na resolução normal; não há imunidade nem fornecimento de lembranças falsas.

### Resultado e decisões aprovadas

Os sete confrontos de modificadores, a redução ambiental limitada a zero e o saldo de HP/CH foram conferidos por cálculo determinístico. As janelas de intimidação e invasão foram simuladas narrativamente; os parâmetros hipotéticos de interferência e resistência não substituem a ficha do Jutsu.

- Aquietar 4 reduz uma penalidade ambiental em até 2. Corrigir o exemplo de -2 para 0; o benefício não vira bônus e não diminui o dano.
- Determinação 4 protege a conclusão de uma ação já iniciada contra a primeira interrupção exclusivamente por intimidação na cena. Não recupera ação nem anula consequências físicas ou de Genjutsu.
- Tranquilidade 4, uma vez por cena, permite confrontar ESP contra o modificador do impacto que interromperia a concentração, quando a natureza da técnica admitir a exceção. Vencer mantém a técnica com dano, custos e ações normais; perder ou consumir a exceção restaura a interrupção prevista na ficha. Tranquilidade 5 não concede ação adicional.
- Devoção 3 trata margem um como derrota simples. Devoção 5 preserva uma informação central declarada previamente, uma vez por cena, em uma derrota elegível; as outras consequências continuam. Repetições autorizadas podem aprofundar a invasão após a proteção consumida. Resistir à extração e romper o Genjutsu são etapas próprias.

## 8. Estratégia em equipe — combate 3 contra 3 e resgate

**Estado:** simulação de mesa aprovada. As janelas, distribuição de bônus e mudança de plano foram incorporadas à Wiki e ao catálogo.

### Fichas e objetivo

Seis combatentes de nível 40, com 412 pontos de atributo cada. A pessoa ferida é um objetivo não combatente e não possui turno próprio. A equipe de resgate vence ao levá-la à saída protegida; a equipe rival vence se impedir a retirada. A simulação compara o mesmo cenário com Estrategista Paciente 5 (5 Perks) e Estrategista Relâmpago 5 (10 Perks contando o pré-requisito).

| Atributo | Estrategista | Bloqueador | Socorrista | Guarda | Fintador | Arqueiro |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| FOR | 20 | 160 | 120 | 160 | 10 | 40 |
| AGI | 40 | 80 | 120 | 100 | 120 | 160 |
| PER | 120 | 40 | 40 | 40 | 40 | 80 |
| CON | 20 | 80 | 60 | 70 | 10 | 50 |
| INT | 200 | 12 | 20 | 20 | 200 | 40 |
| ESP | 6 | 20 | 30 | 12 | 20 | 20 |
| CTR | 3 | 10 | 12 | 5 | 6 | 12 |
| POT | 3 | 10 | 10 | 5 | 6 | 10 |
| TEC | 160 (+2) | 120 (+1) | 160 (+2) | 140 (+1) | 160 (+2) | 240 (+3) |

O estrategista possui PER +1 e INT +3. O bloqueador FOR +2, socorrista AGI +1, guarda FOR +2, fintador AGI +1 e arqueiro AGI +2. Assumem-se armas e técnicas compatíveis para as ações físicas declaradas. A carga é plausível pela fórmula canônica: socorrista de 60 kg com FOR 120 transporta até 90 kg; ferido de 55 kg mais 10 kg de equipamento próprio totaliza 65 kg. A retirada de duas casas fica dentro do movimento autorizado para a cena; levantar o ferido consome a ação do socorrista.

### Mapa, iniciativa e informação disponível

Há uma clareira central com o ferido, uma saída leste exposta ao arqueiro e uma saída oeste por trás de uma parede. O guarda cobre a aproximação central e o fintador simula uma retirada a leste para induzir a equipe a seguir aquela direção. A parede corta a linha de tiro para a saída oeste. Ordem de execução na rodada de retirada: arqueiro, estrategista, guarda, bloqueador, socorrista e fintador. Cada combatente mantém uma ação, uma resposta e um trajeto comum por rodada conforme o piloto de combate.

### Teste 1 — observar e interpretar a finta

Na primeira rodada, a equipe observa a retirada aparente a leste e um aliado comunica que o arqueiro mantém linha de tiro para aquele caminho. O padrão visível pode ser observado; localizar uma movimentação ocultada ainda exigiria PER. O estrategista confronta a finta observada usando INT contra TEC ou INT de quem a preparou, conforme a forma da manobra.

| Variante | Confronto | Resultado |
| --- | --- | --- |
| Finta corporal observada | INT +3 contra TEC +2 | Margem +1: reconhece inconsistência entre recuo e cobertura do arqueiro. |
| Encenação intelectual do mesmo fintador | INT +3 contra INT +3 | Empate; evidência adicional ou fatores da cena resolvem, sem conclusão automática. |
| Finta intelectual mais sofisticada, variante de adversário com INT 250 | INT +3 contra INT +4 | Falha; a rota leste continua parecendo plausível. |

Sucesso identifica a incoerência da finta, não todas as intenções futuras do inimigo. Uma informação falsa não se converte em certeza pelo nível de skill. Caso a equipe siga a rota leste, a linha de tiro continua perigosa; a habilidade não anula essa condição.

### Teste 2 — execução com e sem bônus

Plano comunicado para três participantes: estrategista pressiona o arqueiro com um projétil compatível, bloqueador agarra o guarda, socorrista levanta o ferido e sai a oeste. A retirada disputa AGI contra AGI do fintador quando ele tenta alcançar o socorrista naquele trajeto. O bônus é aplicado à comparação da ação atribuída; nenhuma ação extra é criada. O teste considera o estrategista participante do próprio plano no Relâmpago 5, conforme a interpretação aprovada.

| Ação atribuída | Sem bônus | Paciente 5, bônus no bloqueador | Relâmpago 5, bônus em cada ação |
| --- | --- | --- | --- |
| Projétil contra esquiva do arqueiro | TEC +2 contra AGI +2, empate | Empate | TEC +3 contra AGI +2, margem +1 |
| Agarrar guarda, que resiste com FOR | FOR +2 contra FOR +2, empate | FOR +3 contra FOR +2, margem +1 | FOR +3 contra FOR +2, margem +1 |
| Retirada disputada contra fintador | AGI +1 contra AGI +1, empate | Empate | AGI +2 contra AGI +1, margem +1 |

Paciente 5 planeja para três participantes, mas mantém o benefício de +1 em somente uma ação de um aliado (estágio 4). Após duas rodadas completas de observação, executa a retirada na rodada 3. Com Relâmpago 5, uma rodada completa basta e a retirada ocorre na rodada 2. São assumidas posições equivalentes nas duas variantes para comparar a vantagem temporal separadamente, pois uma rodada a mais numa batalha real pode mudar o cenário.

Na execução Relâmpago, o arqueiro já agiu antes do estrategista e pode usar resposta de esquiva se houver casa livre e oportunidade de movimento. O ataque do estrategista vence a comparação, mas não garante interrupção, morte ou desarme do arqueiro; não se inventa dano. O guarda atua antes do agarrão, que vence sua resistência na sequência. O socorrista usa a ação para levantar o ferido e o único trajeto autorizado para sair a oeste. A parede o protege da linha direta do arqueiro; o fintador tenta alcançá-lo no próprio turno, perde o confronto de perseguição curta e a equipe alcança a saída neste caso. O guarda ainda pode exercer ações compatíveis com contenção em oportunidades futuras. Na variante Paciente, o empate na retirada deixa o resgate incerto; é preciso resolver pelos fatores da cena.

### Teste 3 — alteração do plano e contrajogo

Se a saída oeste for obstruída antes do resgate, Relâmpago 4 permite mudar uma vez por cena o gatilho ou a alternativa comunicada antes de executar a parte afetada. A equipe pode usar uma rota realmente disponível, cancelar a retirada ou defender posição. O bônus de ação já utilizada não pode ser transferido para outra ação, e movimento já gasto não é recuperado. Se o aliado não recebe a instrução, perde a oportunidade de usar o bônus naquele plano; fintas não detectadas podem invalidar a premissa do plano. A alternativa não cria passagem segura nem permite adivinhar ameaças desconhecidas.

### Resultado e decisões aprovadas

Os seis orçamentos de atributo, três comparações de finta e as margens de três ações em cada distribuição de bônus foram conferidos por cálculo determinístico. A posição e as ações dos participantes foram simuladas narrativamente, com os limites do piloto de movimento e sem números de dano improvisados.

- Paciente exige duas rodadas completas de observação para conceder o bônus do estágio 4, limitado a uma ação planejada de um aliado. Relâmpago reduz para uma rodada completa e, no estágio 5, permite até três participantes, incluindo o estrategista se ele tiver uma ação atribuída.
- Registrar objetivo, gatilho, participantes, uma ação atribuída a cada participante e alternativa plausível. Cada bônus +1 vale apenas naquele confronto da ação planejada ou na resolução do trajeto atribuído, sem acumular Paciente e Relâmpago. Não concede ação, reação ou movimento extra.
- Após executar a ação atribuída, o bônus se encerra. A mudança prevista no estágio 4 só altera uma parte ainda não executada, uma vez por cena, mediante comunicação válida. Sem comunicação ou se a premissa perder validade, o benefício relevante deixa de se aplicar.
- Usar PER para obter informações e INT contra TEC para finta corporal observada ou INT contra INT para encenação intelectual. Empates mantêm a incerteza até os fatores pertinentes da cena; derrotas permitem conclusões equivocadas, mas não revelam automaticamente intenções.

## Referências

- [Revisão da árvore Mental](revisao-arvore-mental.md)
- [Atributos e confrontos](Atributos_modificadores_e_confronto_base.md)
- [Mecanismos Avançados](https://queiroz21.github.io/shogun_jidai/index.html#mecanismos-avancados)
- [Dispersores de Fumaça](https://queiroz21.github.io/shogun_jidai/index.html#dispersores-fumaca)
- [Dispersores Direcionados](https://queiroz21.github.io/shogun_jidai/index.html#dispersores-direcionados)
- [Desarme Técnico](https://queiroz21.github.io/shogun_jidai/index.html#desarme-tecnico)
