# Shogun Jidai — Caça e sensoriamento

[Página da Wiki com o mapa dos caminhos, requisitos e cenas de exemplo](https://queiroz21.github.io/shogun_jidai/caca-sensoriamento.html)

Especialize seu personagem em seguir rastros, interpretar sinais, capturar presas ou observar Chakra. Cada estágio custa **1 Perk**.

```mermaid
flowchart LR
  M["Mental · Caça"] --> A["Rastro e perseguição"] & B["Aproximação e captura"] & C["Caça sensorial"]
  H["Chakra · Sentidos"] --> D["Olfato, audição, visão, tato e paladar"]
  H --> E["Sentir Chakra"]
  E --> F["Localização e vigilância"] & G["Assinaturas e análise"]
  D -. requisitos cruzados .-> C
  G -. requisitos cruzados .-> C
```

## Caça

| Skill | O que faz |
| --- | --- |
| [Leitura de Hábitat](https://queiroz21.github.io/shogun_jidai/index.html#leitura-de-habitat) | Relaciona sinais visíveis a um tipo de habitat conhecido. No estágio 5: Cruza três indícios para escolher uma área de busca prioritária, sem revelar a presença exata da presa. |
| [Leitura de Comportamento Hostil](https://queiroz21.github.io/shogun_jidai/index.html#leitura-de-comportamento-hostil) | Reconhece postura evidente de alerta. No estágio 5: Formula uma previsão de reação provável a uma aproximação conhecida; nova ação ou condição pode invalidá-la. |
| [Reconstrução de Trilha](https://queiroz21.github.io/shogun_jidai/index.html#reconstrucao-de-trilha) | Registra a posição de uma pista legível. No estágio 5: Após examinar três pistas compatíveis, indica o segmento mais provável da trilha e lacunas ainda desconhecidas. |
| [Contrarrastreamento](https://queiroz21.github.io/shogun_jidai/index.html#contrarrastreamento) | Escolhe superfície que produz menos marcas, quando disponível. No estágio 5: Coordena até dois tipos de pista falsa com materiais e tempo próprios; cada modalidade pode ser contestada separadamente. |
| [Perseguidor Persistente](https://queiroz21.github.io/shogun_jidai/index.html#perseguidor-persistente) | Reconhece quando uma perseguição exigirá reposição ou descanso. No estágio 5: Uma vez por trecho de perseguição, conserva a redução após uma mudança de terreno mediante avaliação; não recupera Vigor nem concede deslocamento extra. |
| [Camuflagem de Caça](https://queiroz21.github.io/shogun_jidai/index.html#camuflagem-de-caca) | Ajusta posição para usar cobertura existente. No estágio 5: Reduz em 1 uma penalidade ambiental de ocultação visual após estudar a rota, com limite zero. |
| [Emboscada de Caça](https://queiroz21.github.io/shogun_jidai/index.html#emboscada-de-caca) | Seleciona um ponto de espera observável. No estágio 5: Após observar a presa, coordena posição e gatilho para uma única ação preparada; +1 TEC na execução oculta se a presa ainda não tiver detectado a preparação. |
| [Captura de Presas](https://queiroz21.github.io/shogun_jidai/index.html#captura-de-presas) | Escolhe contenção compatível com porte da presa. No estágio 5: Após captura válida e ação apropriada, +1 TEC numa verificação disputada de assegurar a contenção; a presa conserva sua oportunidade de fuga conforme a armadilha. |
| [Caça em Grupo](https://queiroz21.github.io/shogun_jidai/index.html#caca-em-grupo) | Distribui dois papéis observáveis (rastrear e apoiar). No estágio 5: Durante uma retirada planejada, substitui um papel ainda não executado por outro participante que receba a instrução, uma vez por cena. |

## Caça sensorial

| Skill | O que faz |
| --- | --- |
| [Leitura Visual da Presa](https://queiroz21.github.io/shogun_jidai/index.html#leitura-visual-da-presa) | Distingue porte de silhueta observável. No estágio 5: Cruza postura e movimento para prever uma direção plausível, mantendo incerteza diante de finta ou cobertura. |
| [Escuta de Caça](https://queiroz21.github.io/shogun_jidai/index.html#escuta-de-caca) | Reconhece som conhecido de animal ou pegada sonora. No estágio 5: Cruza sons sucessivos para indicar rota provável ou interrupção; som cessado encerra a trilha sonora. |
| [Leitura de Solo e Vibrações](https://queiroz21.github.io/shogun_jidai/index.html#leitura-de-solo-e-vibracoes) | Interpreta pressão e marcas físicas ao toque. No estágio 5: Cruza vibração e vestígio físico para indicar uma passagem provável; terreno descontínuo pode impedir leitura. |
| [Identificação de Alimentos](https://queiroz21.github.io/shogun_jidai/index.html#identificacao-de-alimentos) | Identifica alimento conhecido com amostra própria apropriada. No estágio 5: Classifica lote como aparentemente adequado, suspeito ou inconclusivo com base nas evidências; confirmação de toxina exige análise própria. |
| [Rastreio de Chakra](https://queiroz21.github.io/shogun_jidai/index.html#rastreio-de-chakra) | Registra direção ou posição aproximada de sinal percebido. No estágio 5: Cruza pista física e sinal sensorial para indicar a provável retomada; não continua percebendo alvo fora do alcance. |
| [Caçador de Assinaturas](https://queiroz21.github.io/shogun_jidai/index.html#cacador-de-assinaturas) | Seleciona assinatura anteriormente registrada e percebida. No estágio 5: Após duas observações independentes válidas, estabelece continuidade provável da assinatura e comunica a localização aproximada, sem identificar automaticamente desconhecidos. |

## Sentidos físicos

| Skill | O que faz |
| --- | --- |
| [Filtragem Olfativa](https://queiroz21.github.io/shogun_jidai/index.html#filtragem-olfativa) | Identifica um odor concorrente conhecido. No estágio 5: Reduz em até 2 essa penalidade, até zero, após observação válida; correnteza, ausência de odor e máscaras herméticas continuam impedimentos. |
| [Localização Sonora](https://queiroz21.github.io/shogun_jidai/index.html#localizacao-sonora) | Indica direção ampla da fonte real. No estágio 5: Localiza uma zona provável de emissão em ambiente ruidoso mediante PER; ainda exige propagação real do som. |
| [Visão Crepuscular](https://queiroz21.github.io/shogun_jidai/index.html#visao-crepuscular) | Adapta a visão a sombra leve. No estágio 5: Reduz em até 2 a penalidade de baixa luz, até zero; escuridão total, fumaça densa ou cegueira não são anuladas. |
| [Leitura de Vibração](https://queiroz21.github.io/shogun_jidai/index.html#leitura-de-vibracao) | Percebe vibração forte em superfície tocada. No estágio 5: Com duas observações válidas, estima a zona provável de emissão, sem revelar anatomia, Chakra ou alvo atrás de superfície desconectada. |
| [Identificação de Substâncias](https://queiroz21.github.io/shogun_jidai/index.html#identificacao-de-substancias) | Distingue característica sensorial conhecida de amostra apropriada. No estágio 5: Classifica hipótese de composição ou perigo com confiança alta, moderada ou baixa; análise química confirma quando necessário. |
| [Olhos de Águia](https://queiroz21.github.io/shogun_jidai/index.html#olhos-de-aguia) | Focaliza silhueta distante em linha visual. No estágio 5: Analisa trajetória e detalhe distante com acuidade máxima treinada, abaixo de uma águia comparável; beneficia o refinamento sensorial até o teto +2 do ramo. |
| [Olfato Aguçado](https://queiroz21.github.io/shogun_jidai/index.html#olfato-agucado) | Odor fraco perceptível No estágio 5: Reconhecer padrões de odor e presença recente |
| [Audição Aguçada](https://queiroz21.github.io/shogun_jidai/index.html#audicao-agucada) | Sons fracos No estágio 5: Reconhecer padrões de passos e respiração |
| [Visão Aguçada](https://queiroz21.github.io/shogun_jidai/index.html#visao-agucada) | Detalhes finos No estágio 5: Reconhecer padrões de movimento e detalhes à distância |
| [Paladar Aguçado](https://queiroz21.github.io/shogun_jidai/index.html#paladar-agucado) | Distinguir substância conhecida em mistura segura No estágio 5: Distinguir componentes conhecidos em mistura complexa |
| [Tato Aguçado](https://queiroz21.github.io/shogun_jidai/index.html#tato-agucado) | Textura e pressão sutis No estágio 5: Leitura tátil refinada do corpo ou material acessível |

## Sensor de Chakra

| Skill | O que faz |
| --- | --- |
| [Foco Sensorial](https://queiroz21.github.io/shogun_jidai/index.html#foco-sensorial) | Seleciona um setor acessível de busca. No estágio 5: Reduz em 1 uma penalidade de interferência sobre a fonte priorizada, até zero; não aumenta alcance ou capacidade simultânea. |
| [Triangulação de Chakra](https://queiroz21.github.io/shogun_jidai/index.html#triangulacao-de-chakra) | Registra direção a partir de uma posição conhecida. No estágio 5: Cruza uma terceira observação independente para refinar a estimativa e registrar sua incerteza, sem obter posição através de barreira não transposta. |
| [Varredura Sensorial](https://queiroz21.github.io/shogun_jidai/index.html#varredura-sensorial) | Declara um setor e uma janela de busca. No estágio 5: Produz registro de cobertura observada e setores inconclusivos ao concluir a busca; não aumenta quantidade de alvos nem concede buscas adicionais por ação. |
| [Vigilância Sensorial](https://queiroz21.github.io/shogun_jidai/index.html#vigilancia-sensorial) | Monitora um setor declarado enquanto concentrado. No estágio 5: Alterna o setor monitorado em sua próxima ação válida, preservando registros anteriores; cada rodada de manutenção continua paga. |
| [Discriminação de Assinaturas](https://queiroz21.github.io/shogun_jidai/index.html#discriminacao-de-assinaturas) | Compara uma assinatura percebida com referência registrada. No estágio 5: Após duas observações válidas, distingue mudança plausível de assinatura e interferência; suspeita de falsificação exige investigação. |
| [Análise de Discrepâncias de Chakra](https://queiroz21.github.io/shogun_jidai/index.html#analise-de-discrepancias-de-chakra) | Identifica discrepância evidente com uma referência registrada. No estágio 5: Cruza três indícios independentes e declara hipótese de confiança alta, moderada ou baixa; uma suspeita pode abrir percepção de Genjutsu, mas não o rompe sozinha. |
| [Compartilhamento de Referência Sensorial](https://queiroz21.github.io/shogun_jidai/index.html#compartilhamento-de-referencia-sensorial) | Comunica setor em que percebeu um sinal. No estágio 5: Coordena até três participantes com direção, setor, incerteza e aviso de alteração, respeitando janela, acesso e ação de cada um; não concede percepção compartilhada automaticamente. |
| [Sentir Chakra](https://queiroz21.github.io/shogun_jidai/index.html#sentir-chakra) | Detecta Chakra em uso a até 10 m, em uma direção, com até quatro fontes antes da sobrecarga. No estágio 5: Percebe em todas as direções a até 30 m, com até nove fontes antes da sobrecarga. |
| [Assimilar Assinatura](https://queiroz21.github.io/shogun_jidai/index.html#assimilar-assinatura) | Registra por uma semana uma assinatura percebida ativamente. No estágio 5: Registra por um mês após três percepções válidas em uma semana. |
| [Memória Sensorial](https://queiroz21.github.io/shogun_jidai/index.html#memoria-sensorial) | Compara intensidade aproximada e natureza manifestada de uma assinatura observada. No estágio 5: Registra uma assinatura por um ano após duas percepções válidas no mesmo mês. |

## Progressão e limites

- Vestígios Naturais e Passos de Caçador abrem em Caçador Amador 3. Rastreador Ávido abre em Vestígios Naturais 5.
- Olhos de Águia abre em Precisão Visual 3 e fica na trilha visual de Chakra. Percepção Absoluta de Chakra fica no Rinnegan.
- Sentir Chakra custa provisoriamente **5 CH por busca ou rodada de vigilância**. Percepção, resistência inicial e ruptura de Genjutsu são confrontos próprios.
- Os sentidos físicos aprimorados ficam abaixo de um animal especialista no mesmo canal. Contra Genjutsu desse canal, a ampliação reduz a resistência inicial em −1 ou −2 ESP.

[Registro de testes](testes-sentidos-caca.md)
