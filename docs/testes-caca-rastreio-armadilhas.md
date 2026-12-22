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

## Referências

- [Revisão da árvore Mental](revisao-arvore-mental.md)
- [Atributos e confrontos](Atributos_modificadores_e_confronto_base.md)
- [Mecanismos Avançados](https://queiroz21.github.io/shogun_jidai/index.html#mecanismos-avancados)
- [Dispersores de Fumaça](https://queiroz21.github.io/shogun_jidai/index.html#dispersores-fumaca)
- [Dispersores Direcionados](https://queiroz21.github.io/shogun_jidai/index.html#dispersores-direcionados)
- [Desarme Técnico](https://queiroz21.github.io/shogun_jidai/index.html#desarme-tecnico)
