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

## Referências

- [Revisão da árvore Mental](revisao-arvore-mental.md)
- [Atributos e confrontos](Atributos_modificadores_e_confronto_base.md)
- [Mecanismos Avançados](https://queiroz21.github.io/shogun_jidai/index.html#mecanismos-avancados)
- [Dispersores de Fumaça](https://queiroz21.github.io/shogun_jidai/index.html#dispersores-fumaca)
- [Dispersores Direcionados](https://queiroz21.github.io/shogun_jidai/index.html#dispersores-direcionados)
- [Desarme Técnico](https://queiroz21.github.io/shogun_jidai/index.html#desarme-tecnico)
