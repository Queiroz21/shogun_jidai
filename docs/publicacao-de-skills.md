# Publicação de skills

## 1. Revisão e aprovação

- Registre nome, slug da Wiki, ID estável da árvore, categoria, nó pai e aliases anteriores.
- Registre o custo de cada estágio em Perks e o custo de uso em cena. Separe pré-requisitos de compra das condições de uso.
- Descreva ativação, atributo ou confronto, efeitos por estágio, alcance, duração, limites e contrajogo. Inclua um exemplo com números quando houver cálculo.
- Teste um caso válido, um caso sem requisito e um caso no limite do efeito. Registre a decisão e os pontos que ainda precisam de aprovação.

## 2. Git, Wiki e árvore

1. Registre no Git a regra aprovada, com o link do verbete e o ID da árvore. Atualize o verbete em `wiki-skills-*.js`, seus metadados de requisitos e os links relacionados.
2. Confira o catálogo `game_data/skills_v1` no Firestore. Verifique IDs existentes, nó pai, limites de estágio e referências antes de criar ou alterar um nó. Preserve os IDs gravados nas fichas.
3. Na árvore, use o ID real de cada requisito. Quando houver caminhos alternativos, use grupos `all` separados. Dentro de cada grupo, todas as condições são obrigatórias. Configure `reviewStatus: "approved"` e descreva os estágios no formato `lvl N → efeito`.
4. Verifique a localização e os requisitos no card, o link para a Wiki e o comportamento do desbloqueio com e sem os requisitos. Para fichas existentes, confira que os estágios já comprados continuam reconhecidos.
5. Commite os arquivos pertinentes, publique a Wiki pelo GitHub Pages e atualize o catálogo do Firestore quando houver mudança na árvore. Releia os dados publicados e registre o commit, o nó e o que foi validado.

## Registro de publicação

| Campo | Preenchimento |
| --- | --- |
| Skill e aprovação | Nome, data e referência da aprovação |
| Wiki e árvore | Slug, ID, caminho, nó pai e aliases |
| Compra | Estágios, custo em Perks e requisitos |
| Uso | Ativação, custo, atributo, efeitos e limites |
| Validação | Casos testados, commit e conferência em produção |

### Expansão opcional dos cinco elementos

- Fonte de efeitos e requisitos: `tools/fichas/expansao-elemental-spec.mjs`. Verbetes: `wiki-skills-elemental-expansao.js`. Documento de desenho: [expansão elemental](proposta-arvore-elemental-expandida.md).
- Lâmina Aquática (`mm_3913687909`) já ocupava a oitava Skill de Suiton. A expansão acrescenta Contenção de Chamas, Turbulência Dirigida, Isolamento de Descarga e Fragmentação Mineral, com cinco estágios cada; três perks de compra única por elemento; quatro perks gerais opcionais.
- Todos os novos IDs têm pai e requisito cadastrados. Nenhum é requisito de Domínio. Cada compra custa um ponto; efeitos de Jutsu mantêm custo, ação, área, dano e respostas da própria ficha, salvo a permissão explicitamente escrita na Skill.
- Auditoria anterior: rota mínima até Domínio 5, incluindo Molde Básico 1: Katon 30, Fūton 28, Raiton 25, Doton 29, Suiton 30. Os totais permanecem idênticos após a adição. Cada elemento passa a possuir oito Skills de cinco estágios e três perks opcionais: 43 pontos para comprar tudo no elemento. A desigualdade anterior do Raiton não é causada por esta expansão.
- Testes locais: `node tools/fichas/testar-expansao-elemental.mjs` verifica compra com requisito, bloqueio sem requisito, sem pontos e no limite para os 23 nós. `node tools/fichas/publicar-expansao-elemental.mjs` confere IDs, pais, requisitos, tamanho do documento e custo das cinco rotas antes de gravar; `--aplicar` faz backup, grava catálogo e regras num único commit Firestore e relê cada entrada.
- Publicação: commit `4099370` enviado à branch `main`. O Firestore confirmou os 23 nós e as 23 regras via `--verificar`; o site serviu `index.html`, o carregador e `wiki-skills-elemental-expansao.js` com HTTP 200 e os marcadores da expansão. O backup anterior à escrita foi salvo em `backups/skill-publications/` no checkout isolado.

### Sensibilidade Aérea

- Wiki `sensibilidade-aerea`. Árvore `sensibilidade_aerea`, em **Chakra → Elemental → Fuuton**.
- Cinco estágios, com o custo normal da árvore de 1 Perk por estágio. Requer Fuuton 2.
- Lê e estabiliza o fluxo de ar em até 1, 2, 3, 4 ou 5 casas conectadas, visíveis ou alcançadas pelo próprio Fuuton. Usa CTR diante de turbulência hostil.
- A leitura não substitui PER, sensores ou visão e não controla o ar sem jutsu. No estágio 3, permite identificar a corrente predominante em três casas, sem detectar um inimigo imóvel atrás de uma parede.
- Validação da compra: Fuuton 1 mantém a skill bloqueada e Fuuton 2 cumpre o requisito. Validar os cinco estágios e a resolução do link da Wiki.

### Revisão de caça e rastreio

- Caçador Amador (`cacador-amador`, nó `cacador_amador`, pai `reconhecimento_terreno`) exige nível 1. Leitura de Vestígios Naturais (`leitura-vestigios-naturais`, nó `leitura_vestigios_naturais`, pai `cacador_amador`, antigo Sensor da Natureza) exige Caçador Amador 5.
- Cinco estágios por skill, 1 Perk por estágio. Ativação passiva durante observação ou exame de vestígios. PER para interpretar, PER contra TEC quando alguém oculta ou adultera rastros. Pistas expostas e legíveis podem ser interpretadas diretamente.
- No estágio 5 de Vestígios, a interrupção é curta quando o rastreador consegue examinar uma saída plausível desde o último vestígio. Retoma a trilha somente ao encontrar nova pista física compatível.
- Caso de mesa aprovado: cervo na mata após chuva, pegadas cruzadas e riacho. A trilha pode ser recuperada com vestígio compatível na margem. Sem vestígios legíveis, resta o último ponto confirmado.
- Publicação: Wiki e catálogo `game_data/skills_v1`. Foram conferidos os IDs, pais, requisitos e cinco estágios; o Firestore confirmou a atualização apenas das duas descrições.

### Leitura Olfativa, Passos de Caçador e Rastreador Ávido

- Slugs `leitura-olfativa`, `passos-de-cacador`, `rastreador-avido`; IDs `leitura_olfativa`, `passos_de_cacador`, `rastreador_avido`. Os pais originais foram preservados. Cada skill tem cinco estágios de 1 Perk.
- Leitura Olfativa exige Caçador Amador 3 mais Olfato Aguçado 1, Faro Animal 1 ou Detecção por Odor 1. Rastreador Ávido exige Vestígios Naturais 5 mais Leitura Olfativa 3, Faro Animal 3 ou Detecção por Odor 3. Passos de Caçador exige Caçador Amador 5.
- O odor precisa ser perceptível e conhecido. Água corrente pode eliminar a pista. Passos usa TEC contra PER, encerra ao correr ou atacar e reduz apenas a penalidade existente. Rastreador exige três pistas independentes e coerentes, sujeitas a confrontos contra pistas falsas.
- Wiki, catálogo e `skill_purchase_rules` atualizados. As regras de compra aceitam até três grupos alternativos de condições cumulativas. Validação: seis combinações válidas e doze insuficientes na lógica da árvore, compilação e publicação do Firestore, releitura dos documentos de compra e catálogo.

### Preparação de Armadilhas, Fios de Ativação e Armadilhas Terrestres Básicas

- Slugs `preparacao-armadilhas`, `fios-ativacao`, `armadilhas-terrestres-basicas`; IDs `preparacao_armadilhas`, `fios_ativacao`, `armadilhas_terrestres_basicas`. Requisitos: nível 1, Preparação 1 e Preparação 2, respectivamente. Cinco estágios de 1 Perk cada.
- Detecção PER contra TEC do instalador; reação AGI contra TEC na janela do gatilho; fuga FOR ou TEC compatível contra resistência do equipamento, utilizando uma ação no turno da presa em combate.
- Resistência, dano e duração vêm do componente. A armadilha disparada exige rearme e componentes rompidos exigem reposição. Contenção limita movimentos incompatíveis com o membro preso; captura exige assegurar a presa e transporte.
- Caso aprovado em mesa: javali não detecta nem evita o laço, mas rompe o componente simples. A resistência hipotética superior pode impedir a fuga por força. Valores de resistência do exemplo continuam em teste.
- Wiki e catálogo sincronizados. Verificados IDs, pais, cinco estágios, status aprovado e igualdade dos requisitos existentes com as regras de compra. Alteradas somente as três descrições no Firestore.

### Fios Translúcidos, Mecanismos Simples e Armadilhas Terrestres Intermediárias

- Slugs `fios-translucidos`, `mecanismos-simples`, `armadilhas-terrestres-intermediarias`; IDs `fios_translucidos`, `mecanismos_simples`, `armadilhas_terrestres_intermediarias`. Cinco estágios de 1 Perk. Requisitos: Fios de Ativação 5; Preparação 3; Terrestres Básicas 5 e Preparação 5, respectivamente.
- Penalidade de -1 PER restrita à localização do fio compatível. Declare área e atraso na preparação. Detecção, interpretação e desarme permanecem etapas distintas; TEC contra TEC quando houver desarme disputado. Falha só aciona o sistema se o procedimento disparar o gatilho.
- A rede afeta a casa declarada, com reação na janela do efeito. Sem deslocamento forçado ou multiplicação de componentes. A resistência, o dano e a duração pertencem ao equipamento.
- Caso aprovado: fugitivo não detecta fio nem evita rede se estiver na casa afetada; pode escapar com técnica compatível. Especialista detecta, compreende e desarma. Resistência experimental +2 permanece exemplo de teste.
- Wiki e três descrições do catálogo sincronizadas; IDs, pais, estágios e igualdade dos requisitos com `skill_purchase_rules` verificados.

### Mecanismos Avançados, Dispersores de Fumaça, Dispersores Direcionados e Desarme Técnico

- Slugs `mecanismos-avancados`, `dispersores-fumaca`, `dispersores-direcionados`, `desarme-tecnico`; IDs `mecanismos_avancados`, `dispersores_fumaca`, `dispersores_direcionados`, `desarme_tecnico`. Cinco estágios, 1 Perk por estágio. Requisitos: Mecanismos Simples 5; Preparação 3; Dispersores de Fumaça 5 + Mecanismos Simples 3; Preparação 3.
- Declare lógica, ordem, área, atraso e cancelamento; lógica E simultânea ou retenção física declarada. Cada carga é consumida uma única vez. Distribuir fumaça conserva cobertura total, duração e efeitos; o ambiente pode dissipá-la e sair utiliza o movimento disponível.
- Desarme exige acesso, instrumento, conhecimento e uma ação. O bônus +1 TEC vale para componente simples conhecido; margem mínima dois preserva um componente no estágio 4. Estágio 5 permite abortar antes da ativação uma vez por cena, consumindo a ação.
- Caso de perseguição aprovado: [registro detalhado de testes](testes-caca-rastreio-armadilhas.md#5-perseguição--mecanismos-avançados-dispersão-e-desarme). Os quatro estados das placas e confrontos numéricos foram conferidos; a cobertura de quatro casas permanece parâmetro experimental.
- As quatro descrições foram sincronizadas na Wiki e no catálogo. IDs, pais, status, cinco estágios e requisitos comparados com `skill_purchase_rules`; as demais entradas foram conferidas após a gravação.

### Investigação de Campo, Analítico, Explorador Ardiloso e Leitura Cartográfica

- Slugs `investigacao-de-campo`, `analitico`, `explorador-ardiloso`, `leitura-cartografica`; IDs `investigacao_de_campo`, `analitico`, `explorador_ardiloso`, `leitura_cartografica`. Cinco estágios a 1 Perk por estágio. Requisitos respectivos: nível 1; Investigação de Campo 5; nível 1; Explorador Ardiloso 5.
- Pistas legíveis são registradas diretamente. A busca de vestígio ocultado usa PER contra TEC. A interpretação disputada usa INT contra TEC para adulteração material ou INT contra INT para encenação intelectual.
- Analítico 5 registra evidência, hipótese e confiança alta, moderada ou baixa. Nova análise exige evidência ou condição distinta. Explorador 5 aplica +1 somente à verificação situacional de rota, passagem ou risco ambiental após observação. Cartografia registra caminhos e perigos observados e trechos ainda não confirmados.
- Caso aprovado: [caravana desaparecida](testes-caca-rastreio-armadilhas.md#6-caravana-desaparecida--investigação-falsificação-e-escolha-de-rota). Cinco confrontos numéricos conferidos; rotas avaliadas em simulação narrativa.
- Wiki e catálogo sincronizados, com releitura do Firestore. IDs, pais, cinco estágios, status e igualdade dos requisitos com `skill_purchase_rules` verificados.

### Fundamentos de Chakra — sincronização integral

- Referência aprovada: [Fundamentos de Chakra — caminho aprovado](fundamentos-chakra-caminho-aprovado.md). IDs preservados: `moldar_chakra_1`, `moldar_chakra_2`, `moldar_chakra_3`, `moldar_chakra_4`, `distribuicao_selo_mao`, `chakra_pes`, `canalizacao_micro`, `fluxo_chakra`, `canalizacao_fluida`, `jutsu_continuo` e `manipulacao_refinada`.
- Todos possuem cinco estágios de 1 Perk, descrição no padrão de carrossel e `reviewStatus: "approved"`. A Wiki registra ativação, custos, progressão, limites, exemplos e links relacionados.
- Progressão de Molde: Básico exige nível 1; Intermediário exige Básico 5; Avançado exige Intermediário 5; Mestre exige Avançado 5. Ranks gerais: E, D no nível 3, C no 8, B no 15, A no 25 e S no 35, sempre com Complexidade e requisitos próprios.
- Distribuição de Selos e Chakra nos Pés exigem nível 1. Canalização Micro exige nível 1 e alcança 2/4/6/8/10 casas em linha reta; na diagonal alcança metade, pois cada casa diagonal consome dois pontos de alcance.
- Fluxo exige Canalização Micro 3. Canalização Fluida exige simultaneamente Fluxo 2 e Canalização Micro 3. Jutsu Contínuo exige Fluida 3. Manipulação Refinada exige Fluida 3 e Moldar Chakra Intermediário 1.
- Catálogo `game_data/skills_v1` e os onze documentos de `skill_purchase_rules` foram gravados em um único commit do Firestore e relidos. O backup anterior à sincronização está em `backups/skill-publications/`.
- Casos obrigatórios: Micro 2 não libera Fluxo; Micro 3 libera. Micro 3 sem Fluxo 2 não libera Fluida; ambos liberam. Fluida 2 não libera Jutsu Contínuo; Fluida 3 libera. Manipulação Refinada exige simultaneamente Fluida 3 e Intermediário 1.

### Determinação Feroz, Devoção Inabalável, Aquietar a Mente e Tranquilidade do Sábio

- Slugs `determinacao-feroz`, `devocao-inabalavel`, `aquietar-a-mente`, `tranquilidade-do-sabio`; IDs `determinacao_feroz`, `devocao_inabalavel`, `aquietar_a_mente`, `tranquilidade_do_sabio`. Cinco estágios de 1 Perk. Requisitos respectivos: nível 1; Determinação 5; nível 1; Aquietar 5.
- Determinação 4 preserva uma ação iniciada contra a primeira interrupção exclusivamente por intimidação. Devoção 3 limita derrota de margem um a uma pista verdadeira. Devoção 5 protege uma informação central declarada, uma vez por cena, sem impedir outras consequências. Os bônus de resistência e ruptura mental são específicos à etapa.
- Aquietar 4 reduz até dois pontos de uma penalidade ambiental, até zero. Tranquilidade 4 permite disputar ESP contra modificador do impacto uma vez por cena quando a técnica admite a exceção; o dano integral, os custos e os limites de ação permanecem. Tranquilidade 5 não concede ação extra.
- Caso aprovado: [manutenção, intimidação e invasão mental](testes-caca-rastreio-armadilhas.md#7-foco-e-concentração--manutenção-intimidação-e-invasão-mental). Sete comparações numéricas, redução ambiental e saldos de HP/CH conferidos; o limiar de dano e a técnica hipotética respeitam os parâmetros do teste.
- Wiki e catálogo sincronizados. Verificados IDs, pais, status, cinco estágios e requisitos existentes contra `skill_purchase_rules`; demais entradas conferidas após gravação.

### Estrategista Paciente e Estrategista Relâmpago

- Slugs `estrategista-paciente`, `estrategista-relampago`; IDs `estrategista_paciente`, `estrategista_relampago`. Cinco estágios de 1 Perk. Requisitos: nível 1 e Paciente 5.
- Paciente 4 concede +1 a uma ação atribuída de um aliado após duas rodadas completas. Relâmpago reduz para uma rodada e beneficia até três participantes no estágio 5, incluindo o próprio estrategista quando participe. Alteração do plano uma vez por cena antes da ação afetada, com comunicação válida. Bônus restrito ao confronto ou trajeto atribuído, sem ações extras.
- PER observa; INT contra TEC analisa finta corporal e INT contra INT analisa encenação intelectual. Empate mantém incerteza. Caso aprovado: [resgate 3 contra 3](testes-caca-rastreio-armadilhas.md#8-estratégia-em-equipe--combate-3-contra-3-e-resgate).
- Descrições sincronizadas no catálogo e Wiki; requisitos, pais, cinco estágios, status e documentos de compra conferidos.

### Correção de acesso às raízes extrasensoriais

- Olfato, Paladar, Audição, Visão e Tato Aguçados, além de Sentir Chakra, tinham requisitos vazios. IDs e cinco estágios preservados; requisito de nível 1 gravado no catálogo e nas seis regras de compra. Validação de desbloqueio para nível 1 e bloqueio para nível 0 em todos os seis nós.
- Os novos efeitos, fraquezas contra Genjutsu e caminhos de caça estão em [revisão sensorial](revisao-sentidos-extrasensoriais.md), aguardando aprovação.

### Redesenho de caça e sensoriamento

- [Catálogo da Wiki](../wiki-skills-caca-sensorial.js) e [resumo dos jogadores](novidades-caca-sensoriamento.md). São 27 nós novos, Olhos de Águia convertido em skill comprável no ramo visual com seu ID anterior e oito fundamentos/skills de sensor revisados. Vestígios Naturais, Passos de Caçador e Rastreador Ávido tiveram os requisitos redefinidos.
- Cinco estágios de 1 Perk. Sentir Chakra usa provisoriamente 5 CH por busca ou rodada de vigilância, salvo custo próprio do Jutsu usado. As fraquezas por canal afetam somente a resistência inicial ao Genjutsu correspondente.
- [Sete simulações aprovadas](testes-sentidos-caca.md). A publicação preserva as compras das fichas e a Percepção Absoluta no Rinnegan. Foram verificados os 39 registros de compra contra o catálogo, a hierarquia, combinações válidas e insuficientes e os cinco estágios do pacote.

### Cozinheiro Aprendiz e Mestre dos Temperos

- Slugs `cozinheiro-aprendiz` e `mestre-dos-temperos`; IDs `mm_3868110645` (pai `artes_nobres`) e `mm_3868111044` (pai `mm_3868110645`). Cinco estágios de 1 Perk. Requisitos de compra: Paladar Aguçado 1 e Caçador Amador 1; Cozinheiro Aprendiz 5 e Fundamentos de Oficina 1.
- Requisitos citados dentro de um estágio são condição de uso daquele efeito, conferida na cena. A regra de compra vale para a Skill inteira.
- Bento de grupo no mapa: 2 pessoas com Aprendiz 3 e 3 pessoas com Mestre 3. O mapa confere a Skill na ficha do cozinheiro, e a ADM confere a presença dele na partida.
- Chef dos Cinco Sabores (`mm_3868111135`) fica bloqueado, com `max` 0 e `reviewStatus` `locked`.
- Gravação: `node tools/fichas/publicar-cozinheiro.mjs` (simulação) e `--aplicar` (backup, gravação e conferência).
