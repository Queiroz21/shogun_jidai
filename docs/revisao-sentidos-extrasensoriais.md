# Revisão dos sentidos extrasensoriais e caça

## Diagnóstico em produção

As cinco raízes sensoriais e Sentir Chakra tinham `requires: []` tanto no catálogo quanto em `skill_purchase_rules`. A compra exige uma condição cadastrada, por isso todas apareciam bloqueadas. Corrigido para nível 1 nas seis raízes, com cinco estágios de 1 Perk. A árvore foi testada com nível 1 (libera) e nível 0 (bloqueia); os seis documentos de compra foram relidos.

| Raiz | ID | Especializações existentes |
| --- | --- | --- |
| Olfato Aguçado | olfato_agucado | Detecção por Odor → Faro Animal |
| Paladar Aguçado | paladar_agucado | Detecção de Perigo → Paladar Universal |
| Audição Aguçada | audicao_agucado | Reflexos Auditivos → Audição Discriminatória |
| Visão Aguçada | visao_agucado | Precisão Visual → Controle de Retina |
| Tato Aguçado | tato_agucado | Reflexos Táteis → Termocepção |
| Sentir Chakra | sentir_chakra | Assimilar Assinatura → Memória Sensorial |

As especializações do ramo sensorial já exigem seu respectivo sentido, com exceção de outros requisitos a revisar na próxima rodada. O problema do caminho de caça é específico: Rastreador Ávido exige Vestígios Naturais 5 mais uma especialização olfativa. Olhos de Águia (`mm_3906613667`) é um nó-guia sem estágios compráveis, abaixo de Rastreador Ávido, portanto herda o acesso pela cadeia olfativa. Caçador Amador, Passos de Caçador e Vestígios Naturais não exigem olfato.

## Direção proposta — sentidos treinados

O sentido aguçado supera o de um ninja comum e, mesmo no estágio máximo, permanece abaixo de um animal especialista naquele sentido, em condições equivalentes. Não concede a anatomia do animal, não atravessa barreiras sensoriais e não dá reflexos, acerto, esquiva ou diagnóstico automático. A leitura do estímulo usa PER; INT interpreta, quando necessário. A habilidade amplia capacidade de adquirir pistas reais; o confronto e as condições continuam valendo. Não confundir o refinamento biológico com Sentir Chakra, que é uma capacidade sobrenatural e deve ter revisão própria.

### Proposta inicial de cinco estágios

| Estágio | Olfato | Audição | Visão | Paladar | Tato |
| --- | --- | --- | --- | --- | --- |
| 1 | Odor fraco perceptível | Sons fracos | Detalhes finos | Distinguir substância conhecida em mistura segura | Textura e pressão sutis |
| 2 | Separação de cheiros | Distinguir tom e ritmo | Acompanhar movimento rápido | Distinguir gosto e característica de substância conhecida | Ler superfície, pulsações e tensões ao toque |
| 3 | Filtrar odores intensos sem imunidade | Ampliar alcance com propagação real | Adaptar-se a mudanças de luz | Reconhecer sinais sensoriais de efeito conhecido com amostra apropriada | Identificar sinais físicos superficiais de lesão |
| 4 | Aumentar alcance conforme ambiente | Localizar direção e origem | Melhor atenção periférica, sem visão de 360 graus | Distinguir sinais de perigo conhecido; confirmar com conhecimento próprio | Melhorar execução delicada, ainda sujeita a confronto |
| 5 | Reconhecer padrões de odor e presença recente | Reconhecer padrões de passos e respiração | Reconhecer padrões de movimento e detalhes à distância | Distinguir componentes conhecidos em mistura complexa | Leitura tátil refinada do corpo ou material acessível |

Limites: Paladar não neutraliza veneno nem diagnostica toda substância; Tato não concede cirurgia infalível, diagnóstico interno ou percepção de chakra por si só. Controle de Retina atualmente menciona imunidade visual e ruptura automática, questão pendente de revisão com o ramo visual. Cegar-se pode impedir exposição a um efeito que exige visão, com as limitações de perder a visão, sem dissipar automaticamente um Genjutsu já aplicado.

### Vulnerabilidade proposta a Genjutsu

Ao usar o sentido ampliado, o personagem tem maior exposição a ilusões que exploram aquele canal sensorial. Proposta para testar: penalidade situacional de -1 ESP (estágios 1–2) ou -2 ESP (3–5) na resistência ao Genjutsu correspondente, enquanto essa ampliação estiver sendo utilizada. A penalidade não acumula entre raízes e especializações do mesmo sentido, não se aplica a outros canais, não cria exposição inexistente e não concede acerto automático. Exemplo de teste: ESP +2 contra CTR +2 empata em condições comuns, mas com visão intensificada no estágio 5 enfrenta CTR +2 usando ESP 0 contra Genjutsu visual. Audição, olfato, paladar e tato seguem seus próprios canais. É preciso definir ativação, custo, duração e uso em combate antes de publicar o balanceamento.

### Revisão do caminho de caça

- Preservar Leitura Olfativa como especialização exclusiva de odores, com os equivalentes olfativos já registrados.
- Proposta: Rastreador Ávido deve admitir investigação não olfativa. Vestígios Naturais 5 pode servir como base suficiente, ou exigir uma especialização sensorial relevante (visual, sonora ou olfativa) de escolha. Testar o custo de cada rota antes de substituir os requisitos já aprovados.
- Olhos de Águia deve depender da visão, não de olfato. Proposta: mover o nó existente para a trilha de Visão Aguçada / Precisão Visual e definir estágios de alcance e acuidade visual, abaixo de uma águia em condições equivalentes. Preservar o ID do nó. Ainda não liberar compra enquanto seus efeitos e requisitos estiverem em revisão.
- Testes planejados: caçador visual rastreia um animal por marcas e movimento; caçador olfativo acompanha odor; caçador auditivo identifica fonte e direção. Comparar pista insuficiente, condição adversa, animal especialista e Genjutsu usando o mesmo sentido.

## Estado

A abertura das seis raízes é correção de cadastro publicada. As novas descrições, penalidades e rotas de caça acima são propostas de balanceamento, pendentes de teste e aprovação antes de alterar Wiki, árvore e regras de compra. Retomar o próximo lote do Mental depois desta revisão.

## Redesenho integrado — proposta de árvore

Todos os nós compráveis continuam com cinco estágios de 1 Perk. Os IDs já existentes serão preservados na eventual migração, assim como os estágios comprados. O objetivo é separar capacidade sensorial (Chakra) de interpretação, conhecimento de caça e técnica de perseguição (Mental).

### Chakra — cinco sentidos físicos e percepção de chakra

| Ramo | Fundamento, nível 1 | Especialização, fundamento 2 | Maestria, especialização 3 |
| --- | --- | --- | --- |
| Olfato | Olfato Aguçado: captar odores fracos | Detecção por Odor: distinguir origem, direção e assinaturas conhecidas | Faro Animal: memória e continuidade de rastros difíceis |
| Audição | Audição Aguçada: captar e distinguir sons | Reflexos Auditivos: localizar fontes e reagir a alertas sonoros | Audição Discriminatória: separar fontes e filtrar ruído |
| Visão | Visão Aguçada: perceber detalhes, movimento e luz | Precisão Visual: focalizar detalhe, trajetória e alvo observável | Olhos de Águia: observação à distância, abaixo da acuidade de uma águia; Controle de Retina: filtragem e contramedida visual por Chakra |
| Paladar | Paladar Aguçado: distinguir substâncias conhecidas | Detecção de Perigo: reconhecer sinais sensoriais de substâncias perigosas | Paladar Universal: análise de misturas complexas mediante referência |
| Tato | Tato Aguçado: perceber textura, pressão e contato | Reflexos Táteis: interpretar vibração, contato e tensão | Termocepção: localizar variações térmicas acessíveis |
| Chakra | Sentir Chakra: perceber chakra conforme alcance e concentração | Assimilar Assinatura: reconhecer assinatura já percebida | Memória Sensorial: comparar padrão registrado, com limites por alvo |

Assimilar Assinatura atualmente exige Sentir Chakra 1, e Memória Sensorial exige Assimilar Assinatura 1. Na revisão própria de percepção sobrenatural, avaliar se a progressão 2/3 é adequada antes de alterar. As duas especializações visuais são escolhas irmãs: Controle de Retina não precisa de Olhos de Águia, e Olhos de Águia não precisa de Rastreador Ávido. Controle de Retina e as demais maestrias atualmente pedem o estágio 2 de sua especialização; o estágio 3 é a proposta de balanceamento para comparar custos.

### Mental — reconhecimento de terreno, caça e rastreio

| Skill | Requisito proposto | Função |
| --- | --- | --- |
| Caçador Amador | Nível 1 | Interpreta comportamento da presa, porte, alimentação, fuga e alerta. |
| Leitura de Vestígios Naturais | Caçador Amador 3 (hoje 5) | Busca e interpreta pegadas, pelos, sangue e alterações físicas. |
| Passos de Caçador | Caçador Amador 3 (hoje 5) | Aproximação cautelosa e redução de ruídos, com limite de +1 TEC. |
| Leitura Olfativa | Caçador Amador 3 + Olfato Aguçado 1 ou equivalente olfativo | Interpreta o rastro percebido pelo nariz, sem ampliar a capacidade sensorial. |
| Rastreador Ávido | Vestígios Naturais 5 | Cruza pistas físicas e outros sentidos disponíveis, sem obrigar especialização em olfato. |

Proposta de progressão: Caçador Amador 3 abre as três especializações de caça. Vestígios 5 abre o rastreio avançado. Olhos de Águia sai desse ramo e passa a ser uma maestria visual. O rastreador visual pode combinar Vestígios e Precisão Visual; o olfativo pode combinar Vestígios e Leitura Olfativa; o auditivo pode combinar Vestígios e Audição Discriminatória. Nenhuma dessas combinações é obrigatória para o rastreio geral.

### Comparação do custo de acesso (proposto)

| Caminho | Primeiro estágio | Domínio do destino |
| --- | ---: | ---: |
| Rastreador Ávido por pistas físicas | 3 Caçador + 5 Vestígios + 1 Rastreador = 9 | 13 Perks |
| Leitura Olfativa por Olfato Aguçado | 3 Caçador + 1 Olfato + 1 Leitura = 5 | 9 Perks |
| Olhos de Águia | 2 Visão + 3 Precisão + 1 Olhos = 6 | 10 Perks |
| Maestria de um sentido físico | 2 Fundamento + 3 Especialização + 1 Maestria = 6 | 10 Perks |

### Mecânica comum para testar antes de fechar os estágios

- A ampliação permite perceber estímulos que um humano comum não perceberia, mas não reproduz o limite biológico do animal especialista. Comparar em condições e canal sensorial equivalentes. Um PER alto não cria um estímulo inacessível.
- Proposta quantitativa: +1 ao modificador de PER em verificações daquele sentido a partir do estágio 3 do fundamento. A maestria pode elevar o benefício total até +2 em seu estágio 5. Bônus de sentidos distintos não se somam no mesmo confronto. As skills mentais continuam com seus próprios benefícios condicionais; testar interações com Rastreador Ávido antes de definir o teto combinado.
- Ativação proposta: o personagem declara que está ampliando o sentido na busca, observação ou outra ação compatível; sem ação extra. Em combate, declarar o estado e sua duração, até o fim da rodada como parâmetro inicial de teste, sem ligar ou desligar retrospectivamente após conhecer o Genjutsu. Ativações de Chakra específicas, como Controle de Retina, deverão ter custo e duração próprios.
- O canal ampliado impõe a vulnerabilidade de -1/-2 ESP contra Genjutsu correspondente conforme proposta acima. O estado comum preserva os confrontos normais. A fraqueza de Sentir Chakra será estudada com técnicas que manipulem assinatura sensorial, separadamente dos cinco sentidos físicos.

### Ordem de validação

1. Fechar as cinco raízes físicas, bônus, ativação e fraqueza.
2. Testar Olfato, Audição e Visão junto a caça e trilhas físicas; decidir requisitos de Olhos de Águia e Rastreador Ávido.
3. Revisar Paladar e Tato, incluindo contramedidas a veneno, medicina e ferramentas, com limites e confrontos próprios.
4. Revisar o sensor de Chakra e contramedidas visuais avançadas.
5. Depois da aprovação, atualizar a Wiki, o catálogo, regras de compra e relações de nós seguindo `publicacao-de-skills.md`, e conferir fichas antigas e novas.

## Redesenho ampliado — ligações entre caça e sentidos

Esta versão amplia a proposta anterior, incluindo percepção de Chakra no mesmo pacote. As relações entre categorias são requisitos de compra e links na Wiki; cada nó mantém um único pai visual, evitando duplicar a mesma compra e criando caminhos que convergem entre categorias.

### Ramificações de Chakra

| Ramo | Aplicação do sentido | Especializações propostas |
| --- | --- | --- |
| Olfato | Perceber odor e presença | Detecção por Odor → Faro Animal; contramedidas de filtragem e mascaramento |
| Audição | Perceber som e direção | Reflexos Auditivos → Audição Discriminatória; localização sonora e isolamento de fonte |
| Visão | Perceber detalhe, distância e movimento | Precisão Visual → Olhos de Águia (distância) ou Controle de Retina (contramedida) |
| Tato | Perceber contato e vibração | Reflexos Táteis → Termocepção (calor) ou leitura de vibração transmitida por superfície |
| Paladar | Perceber componentes e sabores | Detecção de Perigo → Paladar Universal; identificação de alimento ou substância conhecida |
| Chakra | Perceber fluxo e presença | Sentir Chakra → Assimilar Assinatura → Memória Sensorial; caminhos de localização, rastreamento e análise de discrepâncias |

As aplicações adicionais desta tabela são direções de especialização para avaliar, não novos nós compráveis por enquanto. As novas skills mentais abaixo são propostas concretas para conectar esses ramos.

### Caça ramificada — requisitos cruzados propostos

| Nó mental | Requisitos propostos | Papel |
| --- | --- | --- |
| Caçador Amador | Nível 1 | Conhecer comportamento e vestígios básicos. |
| Vestígios Naturais | Caçador 3 | Interpretar marcas físicas de passagem. |
| Passos de Caçador | Caçador 3 | Aproximar-se e ocultar ruídos. |
| Leitura Olfativa (existente) | Caçador 3 + Olfato Aguçado 1 ou equivalente olfativo vigente | Seguir odor conhecido, distinguir rastros e mascaramento. |
| Leitura Visual da Presa (nova) | Caçador 3 + Visão Aguçada 2 | Identificar silhueta, direção e deslocamento visível; combinar com Olhos de Águia para observação distante. |
| Escuta de Caça (nova) | Caçador 3 + Audição Aguçada 2 | Interpretar passos, respiração e vocalizações; estimar direção pelo som disponível. |
| Leitura de Solo e Vibrações (nova) | Vestígios 3 + Tato Aguçado 2 | Interpretar marcas, contato ou vibração acoplada à superfície; exige estímulo físico real. |
| Identificação de Alimentos (nova) | Caçador 3 + Paladar Aguçado 2 | Reconhecer sinais de deterioração ou substância conhecida em amostra apropriada; não concede imunidade ou degustação segura de veneno. |
| Rastreador Ávido (existente) | Vestígios 5 | Combinar pistas disponíveis, mesmo sem especialização olfativa ou Chakra. |
| Rastreio de Chakra (novo) | Vestígios 3 + Sentir Chakra 2 | Interpretar deslocamento e presença sensorial dentro do alcance autorizado. |
| Caçador de Assinaturas (novo) | Rastreio de Chakra 3 + Assimilar Assinatura 3 | Seguir uma assinatura previamente identificada, confrontando ocultação e pistas enganosas. |

Cada nó novo é candidato a cinco estágios de 1 Perk. As especializações se complementam: a visão pode encontrar uma silhueta, o ouvido confirmar direção, o rastro físico indicar passagem e o sensor de Chakra distinguir a assinatura. Cada pista precisa ter fonte independente e acesso válido. Usar outro sentido abre outra evidência; não soma automaticamente todos os bônus num único confronto. Rastreador Ávido 5 pode utilizar três pistas independentes de qualquer canal apropriado, mantendo seu bônus situacional.

### Percepção de Chakra — vínculo existente e evolução

Conferência em produção: Sentir Chakra (`sentir_chakra`) já tem cinco estágios e exige nível 1. Assimilar Assinatura (`assimila_assinatura`) exige Sentir Chakra 1. Memória Sensorial (`memoria_sensorial`) exige Assimilar Assinatura 1. Nenhuma das três requer Olfato. Percepção Absoluta de Chakra (`mm_3910255541`) foi encontrada separadamente como nó-guia de Rinnegan, com máximo zero; sua função ocular fica vinculada ao Dōjutsu. A capacidade sensorial geral será desenvolvida pelos três nós existentes e os cruzamentos mentais, sem dar automaticamente o poder ocular do Rinnegan.

| Estágio | Sentir Chakra | Assimilar Assinatura | Memória Sensorial |
| --- | --- | --- | --- |
| 1 | Detecta chakra em uso, 10 m e uma direção, até quatro alvos sem sobrecarga | Registra assinatura percebida ativamente por uma semana | Compara intensidade aproximada e natureza manifestada de assinatura observada |
| 2 | Percebe chakra em repouso de alvos acessíveis, mediante concentração | Permite alcance de até 50 m quando a técnica sensorial usada autorizar | Percepção especializada até 100 m, conforme técnica compatível |
| 3 | Percebe discrepância entre sinal e ambiente; abre investigação de ilusão | Segue assinatura registrada dentro do alcance e condições sensoriais | Distingue sinais complexos e possíveis fontes múltiplas, mediante confronto |
| 4 | Amplia a percepção básica para 30 m, uma direção | Estima posição de alvo acessível e intensidade atual; ocultação e interferência importam | Percepção especializada até 150 m, conforme técnica compatível |
| 5 | 30 m em todas as direções, até nove alvos sem sobrecarga | Registra por um mês após três percepções válidas em uma semana | Registra por um ano após duas percepções válidas no mesmo mês |

Os limites 10/30 m e 4/9 alvos são derivados dos textos existentes; 50/100/150 m são limites descritos para técnicas sensoriais, a compatibilizar no teste. Um limite superior de skill não amplia automaticamente a área de todo Jutsu. Como proposta, manter foco sensorial numa ação compatível, usar CTR para estabilidade e PER para localizar sinais, e INT para interpretar discrepâncias. Ocultação de Chakra exige confronto adequado à técnica; não revela HP, reserva exata, localização perfeita através de barreiras, Jinchūriki dormente ou linhagem de desconhecido automaticamente. Detectar uma discrepância pode abrir a percepção de Genjutsu, mas rompê-lo continua sendo uma resolução própria. Definir uma vulnerabilidade específica a interferência ou falsificação de sinais de Chakra antes de publicar.

### Pacote de testes

1. Olfato, Visão, Audição e Tato em caçada a um animal especialista; comparar acuidade humana comum, aguçada e animal.
2. Caçador geral sem especialização olfativa e caçador especializado; comparar descoberta e interpretação de pistas.
3. Shinobi ocultando Chakra, assinatura conhecida em multidão e pista física verdadeira/falsa. Testar alcance, capacidade simultânea, sobrecarga e continuidade do Rastreio de Chakra.
4. Genjutsu do mesmo canal físico e falsificação de Chakra, verificando percepção, resistência e ruptura separadas.
5. Comparar os custos dos caminhos e o acesso de fichas antigas antes de publicar. Novos nós, requisitos e efeitos permanecem em proposta.

## Segunda expansão — especializações em caça e sensoriamento

Acrescentar escolhas laterais aos caminhos existentes para que a ficha possa se especializar em localização, perseguição, evasão, captura ou reconhecimento de Chakra. A Percepção Absoluta de Chakra mantém o ID e a posição no Rinnegan; ela não integra esta expansão.

### Novas especializações de Caçador Amador

Todos os nós abaixo são propostas de cinco estágios, custando 1 Perk por estágio. Elementos entre parênteses são requisitos cruzados e não pais adicionais.

| Ramo | Skill nova | Requisitos propostos | Aplicação e limite |
| --- | --- | --- | --- |
| Conhecimento de presa | Leitura de Hábitat | Caçador Amador 3 | Reconhece terreno favorável, abrigo, alimentação, rotas e horários prováveis. Usa PER para localizar evidências e INT para interpretar. Não encontra animais ou ninhos sem indício. |
| Conhecimento de presa | Leitura de Comportamento Hostil | Leitura de Hábitat 3 | Distingue sinais de defesa territorial, proteção de filhotes, fuga ou preparação para atacar. Exige comportamento observável; não antecipa ações invisíveis ou desconhecidas. |
| Rastro | Reconstrução de Trilha | Vestígios Naturais 3 | Estima ordem, idade relativa e direção de marcas; separa pistas antigas de novas. Não atravessa trechos sem vestígio. |
| Rastro | Contrarrastreamento | Reconstrução de Trilha 3 | Disfarça ou altera rastros reais, usando TEC para execução física ou INT para encenação. Consome tempo e recursos; não apaga automaticamente todos os sentidos. |
| Perseguição | Perseguidor Persistente | Rastreador Ávido 3 | Mantém uma perseguição prolongada por pista válida, administrando Vigor e terreno. Usa AGI e condição de VIG; não concede movimento extra. |
| Aproximação | Camuflagem de Caça | Passos de Caçador 3 | Usa cobertura, roupa e terreno apropriados; TEC contra PER do observador. Não oculta odor, som ou Chakra automaticamente. |
| Aproximação | Emboscada de Caça | Camuflagem de Caça 3 + Leitura de Hábitat 2 | Escolhe ponto de espera, rota de aproximação e momento plausível. O ataque ainda usa o confronto e custo próprios; não cria ataque surpresa automático. |
| Captura | Captura de Presas | Caçador Amador 3 + Preparação de Armadilhas 2 | Escolhe contenção compatível com porte e comportamento; prepara retirada e transporte. Detecção, reação e fuga seguem o equipamento e as regras de armadilhas. |
| Equipe | Caça em Grupo | Rastreador Ávido 3 + Estrategista Paciente 2 | Organiza rastreador, bloqueador e responsável pela retirada. Comunicação exige acesso real e não duplica os bônus ou ações de estratégia. |

### Especializações físicas adicionais

| Sentido | Skill nova | Requisitos propostos | Função própria |
| --- | --- | --- | --- |
| Olfato | Filtragem Olfativa | Detecção por Odor 3 | Filtra odores concorrentes para isolar um sinal ainda presente; não cria olfato através de máscara hermética ou elimina a fraqueza a Genjutsu. |
| Audição | Localização Sonora | Reflexos Auditivos 3 | Analisa direção e distância aproximada de uma fonte, considerando eco e obstáculos. Complementa Audição Discriminatória, que separa fontes. |
| Visão | Visão Crepuscular | Visão Aguçada 3 | Especializa adaptação à pouca luz; perde eficiência em escuridão total. Olhos de Águia permanece a especialização de acuidade distante. |
| Tato | Leitura de Vibração | Reflexos Táteis 3 | Detecta vibração transmitida pela superfície em contato, identificando alterações reais. Termocepção é o caminho térmico distinto. |
| Paladar | Identificação de Substâncias | Detecção de Perigo 3 | Compara amostra compatível com referência conhecida; interpretação usa INT, conhecimento e ferramenta apropriada. Não neutraliza veneno. |

### Sensor de Chakra — três caminhos de especialização

| Caminho | Skill nova | Requisitos propostos | Aplicação |
| --- | --- | --- | --- |
| Localização | Foco Sensorial | Sentir Chakra 2 | Concentra a percepção em uma direção e prioriza uma fonte percebida, sacrificando cobertura em outras direções. CTR estabiliza o foco. |
| Localização | Triangulação de Chakra | Foco Sensorial 3 | Cruza duas observações válidas e posições conhecidas para estimar a direção e localização de uma fonte. Não revela posição exata através de barreiras ou sem sinal. |
| Alcance | Varredura Sensorial | Sentir Chakra 3 | Examina setores acessíveis, com janela de busca, alcance autorizado e limite de alvos; não amplia automaticamente o alcance de qualquer técnica. |
| Alcance | Vigilância Sensorial | Varredura Sensorial 3 | Monitora um setor declarado durante manutenção compatível. Detectar alteração permite alerta, mas não concede reação adicional nem vigília ilimitada. |
| Identificação | Discriminação de Assinaturas | Assimilar Assinatura 3 | Separa assinaturas realmente perceptíveis em multidão ou interferência, respeitando capacidade, referência e ocultação. |
| Identificação | Análise de Discrepâncias de Chakra | Discriminação de Assinaturas 3 + Memória Sensorial 2 | Identifica inconsistências entre sinais atuais e memória válida; INT interpreta, CTR sustenta a percepção. Falsificação ainda pode vencer o confronto. Não é imunidade a Genjutsu. |
| Trabalho em equipe | Compartilhamento de Referência Sensorial | Triangulação de Chakra 3 + Estrategista Paciente 2 | Comunica direção, setor e nível de confiança ao grupo, sem transferir sua capacidade sensorial ou dar percepção automática aos aliados. |

Os três caminhos convergem quando o sensor de caça precisa localizar, identificar e comunicar: Foco/Triangulação pode complementar Rastreio de Chakra, Varredura/Vigilância auxilia reconhecimento de território, e Discriminação/Análise auxilia Caçador de Assinaturas. Sentir Chakra, Assimilar Assinatura e Memória Sensorial permanecem nós próprios e cumprem os requisitos já identificados. Nenhuma especialização geral usa a Percepção Absoluta do Rinnegan como pré-requisito.

### Testes de equilíbrio para a expansão

- Leitura de Hábitat e Comportamento Hostil contra um animal territorial, cujos sentidos naturais permanecem superiores aos sentidos aprimorados equivalentes.
- Contrarrastreamento e Caçador de Assinaturas em fuga com trilha física falsificada e Chakra oculto; cada canal precisa de evidência própria.
- Foco Sensorial contra busca ampla: observar uma fonte em corredor sacrifica percepção de outro setor; Varredura respeita limite de alvos e cobertura; Vigilância paga manutenção a definir.
- Discriminação em multidão e Análise de Discrepâncias contra falsificação ou interferência; a perda de uma disputa não cria informação nem torna automaticamente verdadeira uma assinatura falsa.
- Captura e Caça em Grupo em equipe: planejar, posicionar e transportar a presa usando ações, movimento, recursos e confrontos já existentes.

Esta expansão é um mapa de opções. Os cinco estágios de cada skill nova, o custo em Chakra de ativações e as fraquezas devem ser balanceados e aprovados antes de publicar. Para evitar uma árvore inchada, manter somente as especializações que se distinguirem nos testes.

### Estágios detalhados para o piloto

O [documento de estágios de caça e sensoriamento](skills-caca-sensoriamento-estagios.md) reúne os 28 nós propostos, incluindo as seis especializações mentais da expansão anterior e Olhos de Águia, com requisitos, cinco estágios, custo de 1 Perk, limites mecânicos, custos de Chakra experimentais e sete cenas de teste. Percepção Absoluta de Chakra permanece no Rinnegan. Aguardar revisão e aprovação antes de modificar o catálogo ou a Wiki.
