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

Próxima revisão de mesa: Preparação de Armadilhas, Fios de Ativação e Armadilhas Terrestres Básicas. Testar um laço de caça instalado com materiais reais, sua detecção (PER contra TEC), a reação após disparo (AGI contra TEC) e a fuga da contenção (FOR ou TEC contra resistência do equipamento). Definir como a preparação e o reaproveitamento funcionam fora de combate e evitar duplicação de componentes. Propostas ainda pendentes de aprovação.

## Lote 5 aprovado — armadilhas intermediárias e contramedidas

Foram aprovadas Armadilhas Terrestres Intermediárias, Mecanismos Avançados, Dispersores de Fumaça, Dispersores Direcionados e Desarme Técnico.

Os textos oficiais registram fluxo completo de detecção, interpretação, ativação, escape e desarme. Sistemas compostos conservam materiais, área e quantidade: conectar ou dividir não duplica componente, fumaça ou dano. Desarme exige detectar primeiro e separa PER, INT e TEC em etapas próprias.

## Situação da árvore Física

O desenho agora permite comparar os cinco ramos principais e explorar a árvore completa por base. Isso melhora a leitura da **estrutura**, mas não conclui o balanceamento: 95 Skills compráveis, 83 sem cinco estágios explícitos no snapshot de origem. O rascunho local reescreve oito Skills físicas; os demais nomes e objetivos no mapa são propostas de revisão, não regras aprovadas ou aplicadas ao Firebase. Também faltam testes de custo de rota, dano, defesa e interação entre especializações.
