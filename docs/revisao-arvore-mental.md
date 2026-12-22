# Revisão da árvore Mental — primeiro diagnóstico

Fonte: snapshot local de `game_data/skills_v1` de 03/12/2026, representado em `mapa-arvore-skills.html`. Este documento é uma proposta de estrutura; não altera o Firebase.

## Situação atual

| Ramo direto de Mental | Skills compráveis hoje | Leitura |
| --- | ---: | --- |
| Artesanato | 0 | Rotas de gemas, tecido e carpintaria desenhadas apenas como nós-guia. |
| Reconhecimento de Terreno | 0 | Exploração e rastreamento desenhados, sem progressão comprável. |
| Foco e Concentração | 0 | Três caminhos conceituais, sem progressão comprável. |
| Pesquisa Básica | 40 | Concentra Botânica (7), Mineração (5), Experimentos (4), Medicina (7) e Química (17). |
| Forja | 8 | Materiais avançados são nós-guia; as oito compras estão concentradas nas primeiras etapas. |
| Pesquisa Futurística | 0 | Engenharia, Eletricidade, Robótica e Genética aparecem como esqueleto. |
| Criação de Armadilhas | 0 | Gatilhos, terreno, mecanismos e fumaça aparecem como esqueleto. |
| Artes Nobres | 0 | Profissões artísticas e culinária aparecem como esqueleto. |

No total, Mental tem 48 Skills compráveis. Destas, 43 ainda não exibem cinco estágios explícitos no texto de origem e 17 não têm descrição. A contagem de nós-guia não deve ser confundida com opções compráveis.

## Direção de refatoração

1. **Preservar as oito áreas como portas de entrada.** Uma porta pode continuar sem compra; o primeiro investimento deve ser uma Skill com cinco estágios e função própria.
2. **Separar capacidade geral de especialização.** O fundamento abre a prática. O jogador escolhe a aplicação (por exemplo, arma ninja ou pesada; remédio ou veneno) e investir nela até o estágio 5 deve continuar valendo depois de abrir outro caminho.
3. **Usar materiais, receitas, equipamentos e condições narrativas como marcos.** Um material de Rank superior não substitui a Skill que ensina a trabalhá-lo, e não deve virar automaticamente bônus de dano.
4. **Comparar rotas pelo custo completo em pontos.** Antes de fixar quantidade de Skills por ramo, calcular acesso, custo de maximização e combinações com caminhos de combate no limite de 200 pontos de Skill.
5. **Escrever cada estágio com uma mudança verificável.** Declarar o que pode fazer, preparação e ferramenta necessárias, teste ou confronto aplicável, limite e como falha. Efeitos de combate devem usar as mesmas regras de dano, ação e recursos da ficha.

## Trabalho por área

| Área | Estrutura sugerida para testar | Problema a resolver |
| --- | --- | --- |
| Artesanato | Fundamento de manufatura → escolha entre gemas, tecido e carpintaria → obras especializadas. | Hoje há três rotas longas sem uma compra sequer; distinguir qualidade, tempo de produção e uso do objeto. |
| Reconhecimento de Terreno | Leitura de terreno → escolha entre investigação, rastreamento e sobrevivência. | A longa cadeia do caçador não oferece decisão intermediária nem teste definido. |
| Foco e Concentração | Foco básico → determinação sob pressão, aquietar a mente ou planejamento. | Separar resistência à interrupção, autocontrole e preparo tático; não dar ações extras por título. |
| Botânica | Colheita/plantio → estudo vegetal → escolha entre remédio e toxina. | `Mini Fazenda` e produtos medicinais precisam de resultados próprios; cultivo não pode virar pré-requisito universal. |
| Mineração | Extração → prospecção ou purificação de gemas. | Especificar rendimento, tempo e qualidade; impedir que o nome do minério sozinho conceda efeito mecânico. |
| Experimentos | Método experimental → amostras, cobaias ou testes de sangue, com restrições de mesa. | Definir consequência e limite de cada procedimento antes de ligá-lo a benefícios de combate. |
| Medicina | Primeiros Socorros → medicina humana, veterinária ou anatomia/legista → cirurgias correspondentes. | Distinguir HP, ferimento, condição e tempo de tratamento; cinco textos já estão em rascunho local. |
| Química | Preparação básica → preparação intermediária/avançada → escolha entre paralisante, alucinógeno, necrosante e infectante; gás como forma de aplicação. | A cadeia atual obriga passar por um tipo de composto para chegar a outro; separar fabricação, entrega e efeito. |
| Forja | Fundamento de oficina → armas ninja, armas pesadas ou mecanismos → domínio de materiais. | As oito Skills compráveis não acompanham as longas trilhas de materiais; `Ignição Falha` precisa de função definida. |
| Pesquisa Futurística | Engenharia de base → mecânica, elétrica ou robótica; genética em revisão separada. | A árvore inteira está em nós-guia; não presumir que cada conceito histórico deva virar compra. |
| Armadilhas | Preparação de armadilha → gatilho, terreno, mecanismo ou dispersão. | Definir descoberta, ativação, área, desarme e número de armadilhas sustentadas. |
| Artes Nobres | Ofício de base → escolha de arte/culinária → obra ou serviço de alto nível. | Precisar se esta área terá efeitos sociais, econômicos ou de suporte e onde entra na progressão de pontos. |

## Primeiro lote recomendado

Revisar **Forja, Medicina e Química** antes de criar novas compras nas seis áreas vazias. Forja já foi apontada como fraca na revisão Física; Medicina tem cinco Skills com texto provisório; Química é o maior ramo mental e hoje mistura pré-requisitos de efeitos diferentes. Manter as propostas no mapa/rascunho até validar custo em pontos e testes de mesa.

## Lotes 1 e 2 aprovados — Foco, estratégia e reconhecimento

Foram aprovadas: Determinação Feroz, Devoção Inabalável, Aquietar a Mente, Tranquilidade do Sábio, Estrategista Paciente, Estrategista Relâmpago, Investigação de Campo, Analítico, Explorador Ardiloso e Leitura Cartográfica. `Explorador Astuto` passa a usar o nome Leitura Cartográfica.

O padrão aprovado exige efeito verificável, modificador indicado, exemplo e fraquezas. Investigação usa PER para localizar e INT para interpretar; estratégia não prevê o futuro nem concede ações; concentração não reduz dano; exploração não revela automaticamente armadilha, recurso ou local secreto.

### Revisão de Foco e Concentração publicada

Determinação Feroz, Devoção Inabalável, Aquietar a Mente e Tranquilidade do Sábio foram testadas juntas em uma cena com distração ambiental, intimidação, manutenção do Chicote de Água sob impactos e Genjutsu de coerção. O [registro detalhado](testes-caca-rastreio-armadilhas.md#7-foco-e-concentração--manutenção-intimidação-e-invasão-mental) contém fichas, confrontos, saldos de HP e Chakra e decisões aprovadas. A exceção de manutenção sob impacto compatível, a redução ambiental limitada a zero e o limite de proteção de informação foram sincronizados na Wiki e no catálogo.

### Estratégia em equipe publicada

Estrategista Paciente (nível 1) e Estrategista Relâmpago (Paciente 5) têm cinco estágios de 1 Perk. Requisitos conferidos em produção. O [teste de resgate 3 contra 3](testes-caca-rastreio-armadilhas.md#8-estratégia-em-equipe--combate-3-contra-3-e-resgate) compara uma e duas rodadas de observação, INT contra TEC ou INT, comunicação, bônus por ação atribuída e alteração do plano antes da execução. Os limites foram aprovados e sincronizados na Wiki e no catálogo.

Próxima prioridade: [revisão dos sentidos extrasensoriais e caça](revisao-sentidos-extrasensoriais.md), antes de retomar os demais lotes do Mental.

## Lote 3 aprovado — caça e rastreamento

Foram aprovadas Caçador Amador, Leitura Olfativa, Leitura de Vestígios Naturais, Passos de Caçador e Rastreador Ávido. Os nomes antigos Olfato Felino, Sensor da Natureza e Caçador Felino ficam como aliases para migração.

As Skills mentais interpretam pistas e sentidos disponíveis; elas não concedem anatomia animal, alcance sensorial sobrenatural ou rastreamento baseado em informação externa à cena. Olfato aprimorado e outras capacidades físicas continuam sendo requisitos próprios.

### Próxima rodada de testes do lote 3

As cinco skills já têm nós de cinco estágios na árvore. A revisão de Caçador Amador e Leitura de Vestígios Naturais foi aprovada e aplicada à Wiki e ao Firestore, seguindo o [roteiro de publicação](publicacao-de-skills.md).

| Skill | Caso para testar em mesa |
| --- | --- |
| Caçador Amador | Usar PER para interpretar sinais de um animal e aplicar PER contra TEC quando houver ocultação. A captura é resolvida separadamente. |
| Leitura Olfativa | Comparar um odor perceptível com um rastro disperso pela chuva e conferir o requisito de olfato. |
| Leitura de Vestígios Naturais | Distinguir uma trilha legível de uma interrompida por água. Registrar o que a pista sustenta antes de concluir a direção. |
| Passos de Caçador | Testar a aproximação em terreno aberto e com cobertura. Conferir o limite de +1 TEC. |
| Rastreador Ávido | Cruzar pistas coerentes e testar uma pista falsa. Conferir o limite de +1 PER e o que pode ser inferido sobre a presa. |

### Lote publicado — Leitura Olfativa, Passos de Caçador e Rastreador Ávido

Cada skill custa 1 Perk por estágio. A árvore exige Caçador Amador 3 mais Olfato Aguçado 1, Faro Animal 1 ou Detecção por Odor 1 para Leitura Olfativa; Caçador Amador 5 para Passos de Caçador; Vestígios Naturais 5 mais Leitura Olfativa 3, Faro Animal 3 ou Detecção por Odor 3 para Rastreador Ávido. Os requisitos alternativos estão registrados no catálogo e nas regras de compra.

| Estágio | Leitura Olfativa | Passos de Caçador | Rastreador Ávido |
| --- | --- | --- | --- |
| 1 | Associa odor conhecido a uma espécie ou pessoa registrada. | Reduz ruído ao caminhar lentamente em terreno conhecido. | Examina área pequena em uma ação de busca. |
| 2 | Separa até dois rastros conhecidos. | Evita superfícies evidentemente ruidosas. | Diferencia até três rastros sobrepostos. |
| 3 | Estima se o rastro é recente, intermediário ou antigo. | +1 TEC para ocultar passos em aproximação cautelosa. | Identifica descanso, alimentação, confronto ou ninho. |
| 4 | Identifica interrupção, mudança brusca ou mascaramento simples. | Mantém o benefício em deslocamento curto por terreno desfavorável. | Estima condição geral da presa. |
| 5 | Acompanha rastro conhecido em ambiente desfavorável mediante confronto. | Reduz em 1 a penalidade de furtividade do terreno após estudar a rota. | Três pistas coerentes concedem +1 PER para localizar a continuação dessa trilha. |

Regras aprovadas e publicadas:

- A leitura olfativa exige odor perceptível e referência conhecida. Quando a água corrente elimina o cheiro, procure outra pista. Quando o odor ainda existe, o estágio 5 permite a disputa contra mascaramento.
- Passos de Caçador usa TEC contra PER. O bônus de +1 e a redução de penalidade no estágio 5 atuam na mesma resolução, com redução limitada à penalidade existente. Correr ou atacar encerra a aproximação cautelosa.
- Rastreador Ávido exige três pistas independentes e compatíveis com a mesma trilha. Pistas falsas exigem PER contra INT ou TEC de quem as produziu antes de contar para o bônus. O estágio 4 informa condição geral, sem revelar valores de HP.

Cena de teste proposta: fugitivo ferido cruza uma estrada movimentada, disfarça pegadas e atravessa um riacho. PER 120 (+1) contra TEC 160 (+2) perde a disputa de uma pista ocultada. Depois de confirmar três pistas independentes, Rastreador Ávido 5 eleva PER para +2 e torna o próximo confronto empatado, a resolver pelos fatores da cena. Na aproximação, TEC 160 (+2) com Passos de Caçador 3 chega a +3 contra PER 200 (+3) do sentinela. A percepção fica incerta; a cobertura e o ruído ainda importam.

## Lote 4 aprovado — criação de armadilhas

Foram aprovadas Preparação de Armadilhas, Fios de Ativação, Fios Translúcidos, Armadilhas Terrestres Básicas e Mecanismos Simples.

Toda armadilha declara componente, gatilho, área, efeito, detecção, desarme e preparação. A Skill permite construir e ocultar; dano, contenção, munição, resistência e duração pertencem aos componentes. Detecção usa PER contra TEC, enquanto evitar e escapar usam o confronto adequado ao efeito.

Revisão de mesa aprovada: Preparação de Armadilhas, Fios de Ativação e Armadilhas Terrestres Básicas. As regras de captura, reação, fuga e reaproveitamento de componentes foram sincronizadas na Wiki e no catálogo. Os valores de resistência do exemplo continuam provisórios.

#### Simulação de mesa — laço de caça (revisão aprovada)

Caçada local curta, em uma clareira da mata. Caçador nível 25, com 292 pontos: FOR 20, AGI 80, PER 80, CON 22, INT 40, ESP 20, CTR 20 e POT 10. TEC = 160 (+2), HP = 126, Chakra = 120, Vigor = 84. Preparação 3, Fios 2 e Terrestres Básicas 3 custam 8 Perks e satisfazem os requisitos internos do ramo.

Presa simulada (javali), sem equivalência a uma ficha de produção: FOR 160 (+2), AGI 100 (0), PER 90 (0), CON 120 (+1), INT 20 (-3), ESP 30 (-3), CTR 0 (-4), POT 0 (-4). TEC = 190 (+2), HP = 840. O animal pode tentar romper o laço com FOR; TEC somente se tiver uma técnica de fuga compatível. O laço é um componente hipotético de contenção de um membro, sem dano, instalado em uma casa da trilha com fio e ancoragem. Resistência de teste +1 para o laço simples e +3 para o reforçado; valores provisórios.

| Etapa | Confronto | Resultado |
| --- | --- | --- |
| Detecção | PER 90 (0) da presa contra TEC 160 (+2) do instalador | Não percebe o fio oculto. |
| Reação ao gatilho | AGI 100 (0) contra TEC 160 (+2) | Não retira a pata antes do fechamento. Fica contida. |
| Fuga do laço simples | FOR 160 (+2) contra resistência +1 | Rompe o laço. A captura falha se ninguém assegurar a presa antes. |
| Fuga do laço reforçado | FOR +2 contra resistência +3 | Não rompe pela força; ainda pode tentar uma saída compatível se a condição mudar. |
| Variação: presa alerta | PER 200 (+3) contra TEC +2 | Detecta e pode contornar o gatilho. |
| Variação: presa veloz | AGI 200 (+3) contra TEC +2, se não detectar | Evita o fechamento. |

Regras aprovadas: uma armadilha disparada precisa ser rearmada; componente rompido precisa de reposição. Em combate, a reação ao gatilho usa a janela de resposta e a tentativa de fuga usa uma ação no turno da presa. Contenção impede apenas o movimento incompatível com o membro preso; o alvo continua capaz de atacar ou agir quando possível. Capturar exige assegurar imobilização e transporte. Empates usam condições e propriedades da cena. O laço só causa dano de HP com componente de dano registrado. A duração e resistência dependem da ficha do equipamento, e os números acima são apenas parâmetros de teste.

#### Próximo lote em revisão

| Skill | Pré-requisito confirmado na árvore | Teste planejado |
| --- | --- | --- |
| Fios Translúcidos | Fios de Ativação 5; material apropriado para uso | Conferir a penalidade de -1 PER, luz lateral, chuva e sensores. |
| Mecanismos Simples | Preparação de Armadilhas 3 | Testar placa de pressão, trava de segurança, disparo imediato e atraso. |
| Armadilhas Terrestres Intermediárias | Terrestres Básicas 5 e Preparação de Armadilhas 5 | Testar gatilho na casa A, rede na casa B e reação do alvo antes de a rede cair. |

Cada skill possui cinco estágios de 1 Perk. Próxima cena proposta: um fugitivo atravessa um caminho estreito com fio translúcido e mecanismo de rede em duas casas. Conferir descoberta, interpretação com INT, sabotagem e contenção, com componentes independentes e sem duplicar área ou dano. Revisão pendente antes de publicar alterações.

##### Simulação de fuga — fio, mecanismo e rede (revisão aprovada)

Instalador nível 40 (412 pontos): FOR 40, AGI 100, PER 100, CON 40, INT 70, ESP 22, CTR 20, POT 20. TEC 200 (+3). Possui Preparação 5, Fios de Ativação 5, Terrestres Básicas 5, Fios Translúcidos 3, Mecanismos Simples 4 e Terrestres Intermediárias 3, totalizando 25 Perks.

Fugitivo nível 55 (532 pontos): FOR 120, AGI 120, PER 160, CON 40, INT 60, ESP 12, CTR 10 e POT 10. TEC 280 (+4). Entrada → casa A (fio translúcido e gatilho) → casa B (área de queda da rede) → saída. Componentes hipotéticos: fio, mecanismo com trava, rede de resistência +2 sem dano. A rede só afeta B. O atraso, quando escolhido, precisa ter duração declarada antes do disparo.

| Etapa | Comparação de modificadores | Resultado |
| --- | --- | --- |
| Procura do fio | PER +2 - 1 = +1 contra TEC +3 | O fugitivo não detecta. |
| Interpretar, se encontrar sinal | INT -1 contra TEC +3 | Não compreende a ligação. |
| Rede cai enquanto o alvo está em B | AGI +1 contra TEC +3 | Não evita a rede. |
| Romper a rede | FOR +1 contra resistência +2 | Falha. |
| Fugir com técnica compatível | TEC +4 contra resistência +2 | Vence se a técnica ou ferramenta puder ser usada na contenção. |

Variação: um fugitivo que pare em A antes da queda da rede em B não é atingido. Se detectar o fio, pode contornar a casa, quando houver rota, ou tentar neutralizar um componente acessível. A detecção não presume compreensão. O desarme técnico depende de conhecimento, acesso e instrumento adequado.

Teste de especialista nível 80 (732 pontos): FOR 20, AGI 80, PER 300, CON 30, INT 250, ESP 20, CTR 16, POT 16. TEC 380 (+6). PER +5 - 1 = +4 supera TEC +3, INT +4 supera TEC +3 e TEC +6 supera TEC +3 no desarme com ferramenta e conhecimento compatíveis. A skill Desarme Técnico pode fortalecer a execução nos estágios próprios; não foi aplicada nesta comparação. Os oito confrontos acima foram verificados com a escala oficial de modificadores.

Regras aprovadas: a penalidade -1 PER vale para localizar o fio compatível, e luz lateral, poeira ou outros indícios podem revelar o componente por condições de cena. Definir antes da ativação a casa atingida e o atraso do mecanismo, sem deslocamento forçado; a reação usa a janela do efeito. Detectar e compreender são etapas distintas quando houver dúvida. Desarmar exige uma ação e TEC contra TEC do instalador, quando disputado; falha só dispara o gatilho se o procedimento efetivamente o acionar. A rede mantém a resistência, dano e área de sua própria ficha. O desarme ou disparo não multiplica componentes. Valor de resistência +2 é experimental. As três descrições foram sincronizadas na Wiki e no catálogo com os requisitos originais.

## Lote 5 aprovado — armadilhas intermediárias e contramedidas

Foram aprovadas Armadilhas Terrestres Intermediárias, Mecanismos Avançados, Dispersores de Fumaça, Dispersores Direcionados e Desarme Técnico.

Os textos oficiais registram fluxo completo de detecção, interpretação, ativação, escape e desarme. Sistemas compostos conservam materiais, área e quantidade: conectar ou dividir não duplica componente, fumaça ou dano. Desarme exige detectar primeiro e separa PER, INT e TEC em etapas próprias.

### Lote publicado — mecanismos, dispersão e desarme

| Skill | Requisito confirmado na árvore | Caso de teste proposto |
| --- | --- | --- |
| Mecanismos Avançados | Mecanismos Simples 5 | Comparar lógica E/OU, sequência e cancelamento por sabotagem do cabo. |
| Dispersores de Fumaça | Preparação de Armadilhas 3 | Acionar uma carga existente com atraso e avaliar vento e ventilação. |
| Dispersores Direcionados | Dispersores de Fumaça 5 e Mecanismos Simples 3 | Dividir uma carga de quatro casas entre duas saídas sem aumentar área nem duração. |
| Desarme Técnico | Preparação de Armadilhas 3 | Detectar, interpretar e neutralizar o sistema; verificar recuperação de componentes e retirada preventiva no estágio 5. |

Cinco estágios de 1 Perk por skill. Teste conjunto concluído e aprovado. A Wiki e o catálogo receberam as alterações, com requisitos originais conferidos.

#### Simulação de perseguição — mecanismos avançados, fumaça e desarme

Instalador nível 40 (412 atributos): FOR 40, AGI 100, PER 100, CON 40, INT 70, ESP 22, CTR 20 e POT 20. TEC 200 (+3). Preparação 3, Mecanismos Simples 5, Mecanismos Avançados 5, Dispersores de Fumaça 5 e Direcionados 4 custam 22 Perks.

Fugitivo nível 55 (532 atributos): FOR 120, AGI 120, PER 160, CON 40, INT 60, ESP 12, CTR 10 e POT 10. TEC 280 (+4). Especialista alternativo nível 80 (732 atributos): FOR 40, AGI 100, PER 250, CON 40, INT 250, ESP 20, CTR 16 e POT 16. TEC 350 (+6). Para testar Desarme Técnico 5, o especialista investe mais 8 Perks no caminho (Preparação 3 + Desarme 5).

Corredor: Entrada → placa A → placa B/dispositivo → casas C, D e E → saída; um ramal lateral F parte de C. Duas placas, uma ligação mecânica, uma carga consumível e duas saídas compatíveis. A carga de teste tem cobertura hipotética de quatro casas, dois turnos e penalidade de -2 em percepção e acerto, sem dano. Os dois últimos efeitos vêm do exemplo da bomba comum do kit (3 m); quatro casas são o exemplo de cobertura da Wiki para testar divisão, não a conversão nem uma alteração da bomba comum real.

| Situação | Resultado |
| --- | --- |
| Lógica E com ambas as placas pressionadas juntas | Ativa uma vez; passagem sucessiva por A e B não basta sem uma retenção física declarada. |
| Lógica OU, apenas A ou B pressionada | Aciona a mesma carga uma vez; a segunda placa depois do primeiro disparo não cria outra carga. |
| Sequência, ligação interrompida antes da liberação | O sistema não conclui o disparo. Recuperação depende da integridade dos componentes. |
| Direcionados 4 | Três casas à frente (C, D, E) e uma lateral (F): 3 + 1 = 4; entrada e retaguarda ficam fora da cobertura inicial. |
| Fugitivo comum antes da fumaça | PER +2 contra TEC +3 falha; se encontra um sinal visível posteriormente, INT -1 contra +3 não resolve a ligação. |
| Especialista antes do disparo | PER +4 contra +3 detecta, INT +4 contra +3 interpreta, TEC +6 contra +3 neutraliza o conjunto (margem 3). |
| Desarme de mecanismo simples conhecido | TEC +6 com bônus de Desarme 3 chega a +7 contra +3. O bônus não se aplica automaticamente ao conjunto avançado. |
| Especialista na nuvem | PER +4 - 2 = +2 contra TEC +3 falha numa nova busca ocultada, com a penalidade de teste. |
| Retirada preventiva | Variante com instalador TEC +5 e executor TEC +4, gatilho já detectado e mecanismo compreendido: Desarme 5 permite abortar antes de acionar, uma vez por cena, consumindo a ação. |

Regras aprovadas: declarar se a lógica E requer simultaneidade ou um mecanismo físico de retenção antes da cena, além da ordem, atraso e cancelamento; a carga é consumida uma única vez. Dividir distribui a cobertura e conserva duração e efeitos originais; vento e ventilação podem deslocar ou dissipar a nuvem, sem reposição gratuita. A fumaça comum interfere na percepção e no acerto conforme sua ficha, mas a saída usa o movimento disponível, sem deslocamento extra. O fugitivo pode recuar pela retaguarda livre antes de usar o movimento, contornar por uma saída realmente aberta ou esperar a nuvem dissipar. Desarme técnico exige acesso; preserva um componente com margem de dois no estágio 4 e aborta antes da ativação no estágio 5, sem recuperar ação ou carga já consumida. As comparações de atributos e os quatro estados E/OU foram testados com a escala oficial; os parâmetros da carga permanecem experimentais.

Os cinco testes de caça, rastreio e armadilhas estão reunidos no [registro de simulações para consulta](testes-caca-rastreio-armadilhas.md).

## Lote publicado — investigação e exploração

| Skill | Requisito confirmado | Caso de teste proposto |
| --- | --- | --- |
| Investigação de Campo | Nível 1 | Encontrar vestígios após uma emboscada e separar observação de interpretação. |
| Analítico | Investigação de Campo 5 | Confrontar uma cena forjada e reconstruir o acontecimento com confiança adequada. |
| Explorador Ardiloso | Nível 1 | Reconhecer caminho instável, emboscada e evidências de armadilha; aplicar bônus situacional. |
| Leitura Cartográfica | Explorador Ardiloso 5 | Comparar mapa antigo e terreno alterado, escolher rota e registrar os perigos observados. |

Cada skill mantém cinco estágios de 1 Perk. A cena da caravana desaparecida, ponte destruída, vestígios adulterados e duas rotas foi testada. Os cinco confrontos numéricos e a reconstrução narrativa constam no [registro detalhado de simulações](testes-caca-rastreio-armadilhas.md#6-caravana-desaparecida--investigação-falsificação-e-escolha-de-rota). Os ajustes de interpretação, grau de confiança, bônus de rota e mapa foram aprovados e sincronizados na Wiki e no catálogo.

## Situação da árvore Física

O desenho agora permite comparar os cinco ramos principais e explorar a árvore completa por base. Isso melhora a leitura da **estrutura**, mas não conclui o balanceamento: 95 Skills compráveis, 83 sem cinco estágios explícitos no snapshot de origem. O rascunho local reescreve oito Skills físicas; os demais nomes e objetivos no mapa são propostas de revisão, não regras aprovadas ou aplicadas ao Firebase. Também faltam testes de custo de rota, dano, defesa e interação entre especializações.
