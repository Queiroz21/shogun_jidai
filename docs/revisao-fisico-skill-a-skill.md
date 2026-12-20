# Revisão Skill a Skill · árvore Física

Este documento registra apenas decisões aprovadas durante a revisão conjunta. Nenhum texto deve ser publicado no Firebase antes da conclusão e validação do lote.

## Aprimoramentos Físicos

### 1. Reforço Muscular · `reforco_muscular` — aprovado

**Função:** economia de Vigor em movimento físico.

**Regra:** uma vez por movimento físico elegível pago em Vigor, reduza o custo conforme o estágio. Não se aplica por casa ou impacto e não reduz ataques, técnicas, jutsus nem Vigor usado para substituir Chakra. O custo não pode ficar negativo.

```text
lvl 1 → Uma vez por movimento físico elegível, reduza seu custo em 1 Vigor, até o mínimo de zero.
lvl 2 → Uma vez por movimento físico elegível, reduza seu custo em 2 Vigor, até o mínimo de zero.
lvl 3 → Uma vez por movimento físico elegível, reduza seu custo em 3 Vigor, até o mínimo de zero.
lvl 4 → Uma vez por movimento físico elegível, reduza seu custo em 4 Vigor, até o mínimo de zero.
lvl 5 → Uma vez por movimento físico elegível, reduza seu custo em 5 Vigor, até o mínimo de zero.
```

### 2. Salto Aprimorado · `salto_aprimorado` — aprovado

**Função:** ampliar um único salto sem conceder movimento adicional.

**Regra:** horizontal e vertical não se somam no mesmo salto. Exige trajetória livre e destino válido, usa a oportunidade normal de movimento e paga Vigor pela distância real. No estágio 5, arredonde o custo reduzido para cima. Não acumula outro aumento de distância no mesmo salto.

```text
lvl 1 → Aumente em 1 casa a distância horizontal de um salto válido.
lvl 2 → Escolha aumentar o salto em 1 casa horizontal ou 1 casa vertical.
lvl 3 → Escolha aumentar o salto em 2 casas horizontais ou 1 casa vertical.
lvl 4 → Escolha aumentar o salto em 2 casas horizontais ou 2 casas verticais.
lvl 5 → Escolha aumentar o salto em 3 casas horizontais ou 2 casas verticais e pague metade do Vigor desse salto, arredondando para cima.
```

### 3. Treinamento de Mensageiro · `treinamento_de_menssageiro` — aprovado com dependência de bentô

**Função:** reduzir o tempo de entregas, viagens e fugas prolongadas realizadas por uma rota transitável.

**Regra:** o benefício complementa o efeito de um bentô de viagem compatível, cujo consumo é obrigatório para ativá-lo. Treinamento de Mensageiro reduz o tempo; o bentô fornece a autonomia do trecho; Fôlego de Mensageiro melhora o rendimento do bentô. Não reduz Vigor, alimentação ou descanso e não aumenta movimento em combate.

```text
lvl 1 → Ao consumir um bentô de viagem compatível para o trecho, reduza em 10% o tempo necessário para percorrê-lo.
lvl 2 → Ao consumir um bentô de viagem compatível para o trecho, reduza em 20% o tempo necessário para percorrê-lo.
lvl 3 → Ao consumir um bentô de viagem compatível para o trecho, reduza em 30% o tempo necessário para percorrê-lo.
lvl 4 → Ao consumir um bentô de viagem compatível para o trecho, reduza em 40% o tempo necessário para percorrê-lo.
lvl 5 → Ao consumir um bentô de viagem compatível para o trecho, reduza em 50% o tempo necessário para percorrê-lo.
```

### 4. Consumo Reduzido · `consumo_reduzido` — aguardando escala de tempo

Não definir seus níveis antes de cruzar alimentação, bentôs, viagens e a escala provisória registrada em `docs/escala-tempo-aventuras.md`.

### 5. Consumo Otimizado · `consumo_otimizado` — aprovado

**Regra:** ao ingerir um consumível benéfico compatível, aumente somente sua recuperação numérica. Arredonde para baixo. Não aumenta dano, bônus de combate, duração, veneno ou efeitos negativos. Aplique uma vez por item e não multiplique outros bônus.

```text
lvl 1 → Aumente em 5% a recuperação numérica de um consumível benéfico ingerido.
lvl 2 → Aumente em 10% a recuperação numérica de um consumível benéfico ingerido.
lvl 3 → Aumente em 15% a recuperação numérica de um consumível benéfico ingerido.
lvl 4 → Aumente em 20% a recuperação numérica de um consumível benéfico ingerido.
lvl 5 → Aumente em 25% a recuperação numérica de um consumível benéfico ingerido.
```

### 6. Fôlego de Mensageiro · `treinado_com_pesos` — aprovado e publicado

**Regra:** em entrega ou fuga prolongada, um bentô de viagem rende como o próximo rank somente para autonomia. Use um bentô por trecho. Não aumenta velocidade, cura ou Vigor.

```text
lvl 1 → Um bentô de viagem rank E rende, em autonomia, como um rank D.
lvl 2 → Um bentô de viagem rank D rende, em autonomia, como um rank C.
lvl 3 → Um bentô de viagem rank C rende, em autonomia, como um rank B.
lvl 4 → Um bentô de viagem rank B rende, em autonomia, como um rank A.
lvl 5 → Um bentô de viagem rank A rende, em autonomia, como um rank S.
```

### 7. Resistência Corporal · `resistencia_corporal` — aprovado

**Regra:** mitigação passiva aplicada a cada impacto físico, inclusive impacto reforçado por jutsu. Não reduz fogo direto, veneno, doença ou efeitos sem impacto físico.

```text
lvl 1 → Reduza 2 de dano de cada impacto físico recebido.
lvl 2 → Reduza 4 de dano de cada impacto físico recebido.
lvl 3 → Reduza 6 de dano de cada impacto físico recebido.
lvl 4 → Reduza 8 de dano de cada impacto físico recebido.
lvl 5 → Reduza 10 de dano de cada impacto físico recebido.
```

### 9. Estamina Olímpica · `estamina_olimpica` — aprovado e publicado

**Regra:** reduza o Vigor gasto em deslocamento prolongado fora de combate. Não vale para jutsu e não acumula outro desconto equivalente na mesma cobrança; aplique apenas o maior.

```text
lvl 1 → Reduza em 5% o Vigor gasto em deslocamento prolongado fora de combate.
lvl 2 → Reduza em 10% o Vigor gasto em deslocamento prolongado fora de combate.
lvl 3 → Reduza em 15% o Vigor gasto em deslocamento prolongado fora de combate.
lvl 4 → Reduza em 20% o Vigor gasto em deslocamento prolongado fora de combate.
lvl 5 → Reduza em 25% o Vigor gasto em deslocamento prolongado fora de combate.
```

### 10. Regeneração Básica · `regeneracao_basica` — aprovado

**Regra:** durante uma ação de concentração, recupere 5% do HP máximo e pague uma porcentagem decrescente do Chakra máximo. Recupera HP e ferimentos superficiais, mas não encerra sangramento profundo, veneno, doença, queimadura grave ou dano a órgão. Não funciona junto de outra concentração.

```text
lvl 1 → Recupere 5% do HP máximo e gaste 18% do Chakra máximo.
lvl 2 → Recupere 5% do HP máximo e gaste 16% do Chakra máximo.
lvl 3 → Recupere 5% do HP máximo e gaste 14% do Chakra máximo.
lvl 4 → Recupere 5% do HP máximo e gaste 12% do Chakra máximo.
lvl 5 → Recupere 5% do HP máximo e gaste 10% do Chakra máximo.
```

### 8. Levantamento de Peso · `levantamento_de_peso` — aprovado

**Carga normal:** `50% do peso corporal + 1 kg para cada 2 pontos completos de FOR`. Arredonde qualquer resultado fracionário para baixo. A Skill aumenta essa referência somente para erguer e sustentar objetos; não aumenta carga de viagem, FOR, dano, agarrão ou capacidade de usar uma mão.

**Exemplo preservado:** personagem de 70 kg e FOR 30 possui carga normal de `35 + 15 = 50 kg`. Seus limites com a Skill são 55 / 60 / 65 / 70 / 75 kg.

```text
lvl 1 → Aumente em 10% seu limite normal para erguer ou sustentar objetos, arredondando para baixo.
lvl 2 → Aumente em 20% seu limite normal para erguer ou sustentar objetos, arredondando para baixo.
lvl 3 → Aumente em 30% seu limite normal para erguer ou sustentar objetos, arredondando para baixo.
lvl 4 → Aumente em 40% seu limite normal para erguer ou sustentar objetos, arredondando para baixo.
lvl 5 → Aumente em 50% seu limite normal para erguer ou sustentar objetos, arredondando para baixo.
```

### 11. Vitalidade Contínua · `vitalidade_continua` — aprovado

**Regra:** ao final do seu turno, recupere HP se não recebeu dano desde o final do turno anterior. Veneno, doença, sangramento, queimadura ou maldição suspendem o efeito. A recuperação fora de combate permanece pendente até fecharmos a escala temporal.

```text
lvl 1 → Recupere 1% do HP máximo ao cumprir a condição.
lvl 2 → Recupere 2% do HP máximo ao cumprir a condição.
lvl 3 → Recupere 3% do HP máximo ao cumprir a condição.
lvl 4 → Recupere 4% do HP máximo ao cumprir a condição.
lvl 5 → Recupere 5% do HP máximo ao cumprir a condição.
```

**Evolução:** Regeneração do Sábio será revisada como versão mais poderosa desta linha.

### 12. Recuperação de Fôlego · `recuperacao_folego` — aprovado

**Regra:** declare no começo do turno, use a ação principal inteira e permaneça sem atacar, usar jutsu ou se deslocar. Ao fim do turno, se a concentração não foi interrompida, pague Chakra e recupere Vigor. Se for interrompido, não paga nem recupera. Não ultrapassa o máximo nem acumula outra conversão ativa no mesmo turno. Arredonde custos e recuperações para baixo.

```text
lvl 1 → Gaste 14% do Chakra máximo para recuperar 11% do Vigor máximo.
lvl 2 → Gaste 13% do Chakra máximo para recuperar 12% do Vigor máximo.
lvl 3 → Gaste 12% do Chakra máximo para recuperar 13% do Vigor máximo.
lvl 4 → Gaste 11% do Chakra máximo para recuperar 14% do Vigor máximo.
lvl 5 → Gaste 10% do Chakra máximo para recuperar 15% do Vigor máximo.
```

**Exemplo preservado:** no estágio 3, com 100 Chakra máximo e 200 Vigor máximo, gaste 12 Chakra e recupere 26 Vigor. Se estiver em 185/200, chega a 200 e ainda paga o custo integral.

### 13A. Adaptação à Energia Natural · `adaptacao_energia_natural` — aprovada em conceito

**Posição:** Skill intermediária separada. Exige Vitalidade Contínua 5 e Mestre do Senjutsu 5. Prepara o corpo para a Regeneração do Sábio, acrescenta cinco pontos reais ao caminho e não recupera HP.

```text
lvl 1 · Compatibilidade Natural → No primeiro turno em que aplicar Senjutsu no próprio corpo, não sofra dano, perda de ação ou perda de controle apenas pela rejeição inicial. Custos, excesso de energia e outras consequências continuam válidos.
lvl 2 · Equilíbrio em Movimento → Depois de estabilizar a energia, realize seu movimento normal sem interromper a manutenção do Senjutsu. Não absorva energia natural nova enquanto se move, salvo permissão expressa de outro efeito.
lvl 3 · Ancoragem Natural → Uma vez por cena, quando o dano sofrido quebraria a concentração ou expulsaria a energia natural, mantenha o Senjutsu. Receba o dano integralmente; inconsciência, selamento e outras interrupções continuam válidas.
lvl 4 · Circulação Tríplice → Realize uma ação ofensiva, defensiva ou lance um Jutsu que não exija outra concentração enquanto mantém o Senjutsu no próprio corpo. Não concede ação adicional e todos os custos são pagos normalmente.
lvl 5 · Homeostase Sábia → Dentro da capacidade segura da técnica, não sofra rejeição, dano interno ou perda de controle apenas pela manutenção normal da energia natural. Excesso, selamento, inconsciência, técnica inimiga e quebra externa ainda podem encerrar o efeito. Habilita Regeneração do Sábio.
```

Não concede Modo Sábio, geração ou absorção de energia natural, aumento de dano, defesa, alcance, ação extra ou duas concentrações simultâneas.

### 13B. Regeneração do Sábio · `regeneracao_do_sabio` — estrutura aprovada; texto final pendente

**Pré-requisito:** Adaptação à Energia Natural 5. Uma vez por cena, ativa automaticamente quando o personagem vivo chega a 20% ou menos do HP máximo. Dura três turnos, inclusive se o personagem continuar recebendo dano. O Chakra gasto equivale a 50% do HP efetivamente recuperado, arredondado para baixo.

```text
lvl 1 · personagem nível 25 → Recupere 5% do HP máximo por turno durante três turnos.
lvl 2 · personagem nível 26 → Recupere 7% do HP máximo por turno durante três turnos.
lvl 3 · personagem nível 27 → Recupere 9% do HP máximo por turno durante três turnos.
lvl 4 · personagem nível 28 → Recupere 12% do HP máximo por turno durante três turnos.
lvl 5 · personagem nível 30 → Recupere 15% do HP máximo por turno durante três turnos.
```

O tratamento progressivo de sangramentos, queimaduras, fraturas e órgãos ainda precisa ser distribuído entre os cinco estágios. Não cura veneno, doença, maldição ou efeito mental; não ressuscita nem recria membros completamente perdidos. A reconstrução de membros fica reservada para uma evolução futura.

### 14. Força nos Ombros · `forca_nos_ombros` — proposta com usos

**Função:** erguer do chão e sustentar por uma cena curta pessoas ou objetos que não sejam carga de viagem. Exemplos: retirar um aliado de escombros, segurar uma porta ou portão, sustentar uma viga, carregar um ferido por uma cena ou impedir a queda de um objeto. Uma criatura consciente e resistente exige primeiro o confronto apropriado de agarrão. Não permite arremessar, erguer acima da cabeça ou atacar com a mão ocupada.

```text
lvl 1 → Sustente até 100% do seu peso corporal com duas mãos ou 50% com uma.
lvl 2 → Sustente até 110% do seu peso corporal com duas mãos ou 55% com uma.
lvl 3 → Sustente até 120% do seu peso corporal com duas mãos ou 60% com uma.
lvl 4 → Sustente até 130% do seu peso corporal com duas mãos ou 65% com uma.
lvl 5 → Sustente até 140% do seu peso corporal com duas mãos ou 70% com uma.
```

Arredonde sempre para baixo. Mantém o requisito atual de Levantamento de Peso 3.

### 15. O Exibido · `o_exibido` — proposta corrigida

**Pré-requisito:** Força nos Ombros 5. Permite erguer e manter a carga acima da cabeça, pagando metade do Vigor normalmente exigido. Não concede arremesso nem ação adicional.

```text
lvl 1 → Erga acima da cabeça até 210% do seu peso com duas mãos ou 105% com uma.
lvl 2 → Erga acima da cabeça até 220% do seu peso com duas mãos ou 110% com uma.
lvl 3 → Erga acima da cabeça até 230% do seu peso com duas mãos ou 115% com uma.
lvl 4 → Erga acima da cabeça até 240% do seu peso com duas mãos ou 120% com uma.
lvl 5 → Erga acima da cabeça até 250% do seu peso com duas mãos ou 125% com uma.
```

Arredonde peso e custo para baixo. Enquanto mantém a carga, as mãos usadas permanecem ocupadas.

### 16. O Grande Golias · `o_grande_golias` — proposta com arremesso

**Função:** reforçar músculos e palmas com Chakra para erguer cargas extremas e permitir seu arremesso como objeto de cenário. Exige O Exibido 5, concentração e duas mãos.

**Economia de ações:** erguer usa uma ação; sustentar exige manutenção; arremessar usa outra ação. Nunca permite erguer e arremessar gratuitamente na mesma ação. O arremesso segue linha livre, alcance, acerto, área e dano definidos pela regra de objetos pesados da Wiki; o peso sozinho não garante acerto ou destruição automática.

```text
lvl 1 → Erga até 500% do seu peso e pague 18% do Chakra máximo por turno de sustentação.
lvl 2 → Erga até 510% do seu peso e pague 16% do Chakra máximo por turno de sustentação.
lvl 3 → Erga até 520% do seu peso e pague 14% do Chakra máximo por turno de sustentação.
lvl 4 → Erga até 530% do seu peso e pague 12% do Chakra máximo por turno de sustentação.
lvl 5 → Erga até 540% do seu peso e pague 10% do Chakra máximo por turno de sustentação.
```

**Exemplos para a Wiki:** arrancar e lançar uma rocha; erguer uma carroça para liberar alguém; retirar uma viga de uma passagem; sustentar uma muralha durante uma evacuação; lançar um objeto pesado para bloquear uma rota. Não permite arrancar do cenário algo estruturalmente impossível sem antes vencer a resistência do material.

### 17. Resistência de Aço · `resistencia_de_aco` — aprovado

**Regra:** compare o dano direto pós-mitigação com o limiar. Dentro do limite, o personagem ainda perde HP, mas o dano sozinho não quebra postura nem concentração. Empurrão, arremesso, queda e controles explícitos continuam funcionando.

```text
lvl 1 → Dano direto de até 5 HP não interrompe sua concentração nem desfaz sua postura por dano somente.
lvl 2 → Dano direto de até 10 HP não interrompe sua concentração nem desfaz sua postura por dano somente.
lvl 3 → Dano direto de até 15 HP não interrompe sua concentração nem desfaz sua postura por dano somente.
lvl 4 → Dano direto de até 20 HP não interrompe sua concentração nem desfaz sua postura por dano somente.
lvl 5 → Dano direto de até 25 HP não interrompe sua concentração nem desfaz sua postura por dano somente.
```

**Wiki:** listar Skills físicas revisadas que usam concentração, como Regeneração Básica, Recuperação de Fôlego, Pele de Chakra e O Grande Golias. A lista definitiva deve vir das Skills publicadas para não ficar desatualizada.

**Evolução futura:** avaliar uma sucessora direta depois de revisar Pele de Chakra e Postura Estoica, sem repetir mitigação de dano ou fixação ao solo.

### 18. Pele de Chakra · `pele_de_chakra` — publicada, funcionamento esclarecido

**Ativação:** usa a ação principal e custa 10 Chakra. Depois de ativada, pode permanecer durante a luta pagando 5 Chakra no início de cada turno. A manutenção não consome ação; o usuário pode atacar, mover-se e usar jutsus que não exijam outra concentração.

**Concentração:** não funciona junto de outra Skill ou jutsu que ocupe concentração. Tomar dano pode quebrá-la conforme o confronto aplicável; Resistência de Aço pode impedir a interrupção quando o dano pós-mitigação estiver dentro do seu limiar.

Perder a concentração encerra apenas a Pele de Chakra e não remove automaticamente a ação ou o turno do personagem. Atordoamento, inconsciência, paralisia e condições semelhantes aplicam suas próprias consequências separadamente. A regra-base e os exemplos ficam em `docs/regra-concentracao.md`.

**Efeito:** reduz somente o primeiro dano direto recebido em cada rodada em 2 / 4 / 6 / 8 / 10 HP. O dano restante é recebido normalmente.

**Evolução futura:** avaliar uma Armadura de Chakra após Pele de Chakra 5, possivelmente protegendo mais de um impacto, mas com custo e incompatibilidades próprios. Não criar antes de revisar Corpo de Chakra: Tanque de Guerra para evitar duplicação.

### 19. Postura Estoica · `postura_estoica` — proposta corrigida

**Ativação especial:** custa 10% do Chakra máximo e usa uma ação adicional exclusiva da própria Postura; não consome a ação principal. O personagem ainda pode atacar ou lançar um jutsu no mesmo turno, desde que permaneça exatamente no mesmo local e o outro efeito não exija concentração concorrente.

**Manutenção:** 5% do Chakra máximo por turno. Enquanto mantida, impede deslocamento forçado cujo dano direto pós-mitigação esteja dentro do limiar. Não reduz o dano.

```text
lvl 1 → Não seja deslocado por um impacto de até 15% do seu HP máximo.
lvl 2 → Não seja deslocado por um impacto de até 18% do seu HP máximo.
lvl 3 → Não seja deslocado por um impacto de até 22% do seu HP máximo.
lvl 4 → Não seja deslocado por um impacto de até 25% do seu HP máximo.
lvl 5 → Não seja deslocado por um impacto de até 30% do seu HP máximo.
```

Exige solo firme e concentração. Termina se o personagem mudar de local, perder a concentração, não pagar a manutenção ou se o apoio for destruído/removido.

### 20. Pegada Básica · `pegada_basica` — refazer benefício

A proposta apenas concedia proficiência e não tornou clara a evolução. A nova versão precisa explicar o ganho mecânico de cada estágio e sua interação com FOR, mãos ocupadas, manutenção e tentativa de fuga.

### 21. Imobilização · `imobilizacao` — adendo narrativo obrigatório

No estágio 5, “contenção completa” nunca é absoluta apenas por estar escrita na Skill. O efeito depende da posição narrada e das partes efetivamente presas. Prender os pés e derrubar o alvo não impede o uso das mãos; prender braços não impede automaticamente técnicas que não usem braços; boca, visão e selos precisam estar fisicamente controlados para serem negados. A Wiki deve trazer exemplos e exigir coerência entre narração, posição e efeito.

### 22. El Macho · `el_macho` — reformulado como contenção reforçada

**Pré-requisitos:** Imobilização 4 e Resistência de Aço 2. **Ativação:** 30 Vigor, uma vez por cena. Durante a investida, reduza em 40% o dano direto recebido; controles ainda são resolvidos por confronto.

**Duração da investida:** 2 / 3 / 4 / 5 / 6 turnos. Não concede deslocamento gratuito. Termina ao agarrar o alvo, desistir, esgotar a duração ou ser impedido de continuar.

**Ao agarrar:** o usuário não fica paralisado. A investida termina e começa uma contenção reforçada de dois turnos. O usuário fica ocupado mantendo o alvo, mas pode realizar ações compatíveis com a posição narrada. Depois dos dois turnos, a contenção passa a seguir Imobilização normal se ainda estiver mantida.

**Escapar durante a contenção reforçada:**

1. **Técnica:** confronto de Skill de agarrão/escape contra Imobilização, usando FOR como atributo físico pertinente.
2. **Força bruta:** sem técnica apropriada, o alvo precisa possuir pelo menos o dobro da FOR do usuário para tentar romper diretamente; ainda realiza o confronto aplicável.

Selamentos, agarrões e técnicas de controle contra a investida usam confronto de Skill contra Skill com FOR quando pertinente. A redução de dano não concede imunidade ao controle.

**Wiki:** incluir uma luta completa com valores de FOR, níveis das Skills, posições, mãos ocupadas, tentativa técnica e tentativa por força bruta.

### 23. Imobilização Dolorosa · `imobilizacao_dolorosa` — aprovada

Enquanto mantém uma Imobilização válida, o usuário pode empregar uma **ação bônus** e gastar **10 Vigor** para aplicar pressão dolorosa. Causa 2 / 4 / 6 / 8 / 10 de dano físico conforme o nível.

Exige uma posição capaz de pressionar articulação, musculatura ou ponto vulnerável. Segurar somente roupa ou equipamento solto não basta. A Imobilização continua sendo mantida normalmente; se o alvo escapar antes da aplicação, não há dano. Armadura externa comum não protege do ponto pressionado, mas resistência física pertinente ainda pode reduzir o dano.

Não acumula, na mesma oportunidade, com Quebra de Defesa Parcial: o usuário escolhe entre causar a dor desta Skill ou desestabilizar a defesa.

**Wiki:** exemplos de chave de braço, estrangulamento coerente, alvo de armadura, pegada apenas na roupa, resistência física e escolha entre dano ou Quebra de Defesa Parcial.

### 24. Atordoamento por Supressão · `atordoamento_por_supressao` — refazer com modificadores oficiais

A proposta anterior de aplicar “−1/−2 na ação” foi descartada porque confundia uma penalidade solta com a escala oficial de modificadores. O confronto deve usar primeiro os modificadores dos atributos-base: FOR para impor a supressão e CON ou ESP como resposta plausível para suportar a pressão ou manter a vontade. A tabela-base vigente é a de `docs/Atributos_modificadores_e_confronto_base.md`; a escala diferente registrada em `docs/Ponto_MDA_Escala_Modificadores_e_Simulacoes_Shogun_Jidai.md` continua sendo material de debate, não referência operacional.

O custo de 15 Vigor foi aceito. Efeito, progressão e margem exata continuam pendentes porque a tabela definitiva de margens ainda não foi fechada.

### 25. Punho Escanor · `punho_escanor` — aprovado e detalhado na Wiki

**Pré-requisitos propostos:** Imobilização 4 e Imobilização Dolorosa 2. A Skill permite manter um membro coerente do alvo usando apenas uma mão, depois de obter a pegada e vencer o confronto aplicável. A outra mão fica livre para ações compatíveis.

Prender um braço afeta aquele braço; prender uma perna não inutiliza as mãos; prender o pescoço não sufoca nem silencia automaticamente. A antiga progressão de “conceder +1 a +5” foi retirada por não explicar a natureza do bônus e por poder conflitar com a escala de modificadores. A progressão dos cinco níveis ainda precisa ser refeita.

### 26. Imobilização Negra · `imobilizacao_negra` — aprovada e detalhada na Wiki

A Skill troca os apoios de uma contenção já existente — por exemplo, transfere o controle de um braço das mãos para as pernas a fim de liberar as mãos. Não cria uma segunda imobilização e não prende outro membro gratuitamente. A troca consome uma ação compatível, abre uma reação ao alvo e precisa ser fisicamente possível. A progressão ainda precisa ser apresentada com exemplos antes da aprovação.

### 27. Imobilização Acrobática · `imobilizacao_acrobatica` — aprovada

Permite tentar uma Imobilização ao concluir um salto ou deslocamento acrobático a 1 / 2 / 3 / 4 / 5 casas conforme o nível. A distância não é gratuita: todo deslocamento e salto é pago normalmente. Exige trajetória, espaço, apoio e ponto de chegada válidos.

Até o próximo turno, o usuário fica com a guarda aberta contra terceiros. Se falhar no confronto de Imobilização, termina em posição desfavorável. A entrada acrobática não concede acerto automático nem ignora a reação do alvo.

**Wiki:** exemplos de entrada válida, obstáculo na trajetória, salto insuficiente, ataque de terceiro durante a abertura e falha na pegada.

### 28. Imobilização Aérea · `imobilizacao_aerea` — ampliar proposta

A interceptação de um salto simples foi considerada válida, mas insuficiente como Skill completa. A próxima versão deve desenvolver captura aérea, controle da aterrissagem e uma finalização própria sem copiar Projeção e Arremessos nem conceder queda ou dano automático.

### 29. Quebra de Defesa Parcial · `quebra_de_defesa_parcial` — aprovada com exclusão

Depois de manter uma Imobilização válida, o usuário pode escolher desestabilizar uma parte da postura do alvo. A penalidade técnica proposta é −1 / −2 / −3 / −4 / −5 conforme o nível, aplicada somente à defesa fisicamente comprometida e como ajuste posterior ao comparador de atributos — não altera os pontos nem o modificador-base do atributo.

Não acumula, na mesma oportunidade, com Imobilização Dolorosa. O usuário escolhe **causar dor/dano** ou **quebrar parcialmente a defesa**. Prender o braço de guarda pode prejudicar aquela guarda; não impede uma esquiva possível com as pernas nem outra defesa independente.

**Wiki:** exemplos com guarda de braço presa, esquiva ainda disponível, membro não comprometido, escolha entre esta Skill e Imobilização Dolorosa e término do efeito quando a contenção acaba.

### 30. Mamilos Doloridos · `mamilos_doloridos` — aprovada; nome preservado

Após uma Imobilização válida e um confronto pertinente, o usuário aplica uma torção dolorosa que compromete a movimentação seguinte. O nome original será mantido.

```text
lvl 1 → Reduza em 1 casa o próximo deslocamento do alvo.
lvl 2 → Reduza em 2 casas o próximo deslocamento do alvo.
lvl 3 → Reduza em 3 casas o próximo deslocamento do alvo.
lvl 4 → O alvo perde sua ação de movimento no próximo turno.
lvl 5 → O alvo perde sua ação de movimento e sua ação extra no próximo turno.
```

O efeito não remove a ação principal, não atordoa e não se acumula consigo mesmo. Exige acesso físico coerente e dura somente até o fim do próximo turno do alvo.

**Wiki:** exemplos em grid para os níveis 1–3, diferença entre movimento, ação extra e ação principal nos níveis 4–5, falha por roupa/armadura inacessível e repetição sem acúmulo.

### 31. Quebra de Defesa Completa · `quebra_de_defesa_completa` — aprovada

**Pré-requisito:** Mamilos Doloridos 5. Enquanto mantém uma contenção coerente, ignora 20% / 40% / 60% / 80% / 100% do bônus concedido pela guarda fisicamente comprometida, sempre arredondando para baixo.

Mesmo no nível 5, não elimina armadura, resistência corporal, esquiva ainda possível, reação sobrenatural ou defesa realizada por outro membro livre. “Completa” significa romper completamente **aquela guarda comprometida**, não retirar toda defesa do personagem.

**Wiki:** exemplos numéricos de bônus de guarda ímpar e arredondamento para baixo, guarda dependente do braço preso, esquiva preservada, armadura preservada e situação em que a posição narrada não compromete a guarda.

### 32. Projeção e Arremessos · `projecao_arremesso` — aprovada

Depois de obter uma pegada válida, use uma ação e vença o confronto aplicável para lançar o alvo. A distância máxima é 1 / 2 / 4 / 5 / 6 casas conforme o nível.

O alvo precisa estar dentro do limite de peso que o personagem consegue erguer. O destino e a trajetória precisam ser válidos. Queda, colisão e terreno definem o dano da projeção. Uma aterrissagem segura reduz em 50% o dano calculado; qualquer outra aterrissagem recebe o dano integral. Falhar gasta a ação, mas não desfaz automaticamente a pegada anterior.

**Wiki:** exemplo com alvo dentro do peso, alvo pesado demais, trajetória bloqueada, destino perigoso e falha que preserva a pegada.

### 33. Contra-Golpe de Arremesso · `contra_golpe_de_arremesso` — aprovada

Depois de bloquear completamente um ataque físico corpo a corpo, a próxima Projeção contra aquele atacante recebe +1 / +2 / +3 / +4 / +5 casas conforme o nível. O bônus precisa ser usado até o fim do próximo turno.

Não concede pegada, ação, reação ou arremesso automático. Não ativa após esquiva ou bloqueio parcial. Se a Projeção falhar ou o prazo terminar, o bônus é perdido.

**Wiki:** exemplo de bloqueio completo seguido de Projeção, bloqueio parcial, tentativa contra outro alvo e expiração do bônus.

### 34. El Luchador · `el_luchador` — aprovada

**Pré-requisitos:** Pegada Básica 5 e Projeção e Arremessos 3. Ao projetar deliberadamente o alvo contra chão sólido, acrescente 2 / 4 / 6 / 8 / 10 ao dano do impacto conforme o nível, uma única vez.

Não aumenta distância nem peso suportado. Água profunda, lama, vegetação macia ou outro amortecimento podem impedir o bônus. Parede, objeto e outra criatura usam suas próprias regras de colisão e não recebem esse bônus automaticamente.

**Wiki:** exemplo numérico contra chão, aterrissagem amortecida, projeção apenas para reposicionar e colisão com parede.

### 35. Uchi Mata · `uchi_mata` — removida como Skill comprável

Uchi Mata descreve uma forma de executar uma projeção, não uma capacidade mecânica distinta. Deve sair da árvore comprável e permanecer na Wiki como exemplo de manobra/estilo permitido por Projeção e Arremessos quando houver apoio, base corporal e posição adequados.

### 36. Chutes Pesados · `chutes_pesados` — aprovada

```text
lvl 1 → Some 2 ao dano físico de um chute que acertar.
lvl 2 → Inicie um chute com avanço contra alvo a até 2 casas, pagando o deslocamento necessário.
lvl 3 → O bônus de dano dos chutes passa a 4.
lvl 4 → O chute com avanço alcança alvo a até 3 casas, pagando o deslocamento.
lvl 5 → Desbloqueie Chute Giratório: +6 de dano total e custo adicional de 2 Vigor.
```

O avanço não concede movimento gratuito. O bônus entra uma vez por chute que efetivamente acertar.

### 37. Pés Marciais · `pes_marciais` — aprovada

```text
lvl 1 → Um chute básico não abre automaticamente sua guarda.
lvl 2 → Execute chutes mesmo com as duas mãos ocupadas, se houver apoio válido.
lvl 3 → Depois de acertar um chute, reposicione-se 1 casa sem custo de movimento.
lvl 4 → Troque apoio e direção durante uma sequência de chutes compatível.
lvl 5 → Depois de errar um chute, retorne à guarda se ainda possuir apoio válido.
```

O reposicionamento gratuito do nível 3 ocorre uma vez por ação de chute e não gera ataque, reação ou novo deslocamento. Precisa terminar em casa válida e livre.

### 38. Pés de Chakra: Esmagamento · `pes_de_chakra_esmagamento` — aprovada

**Pré-requisito:** Pés Marciais 4. Declare antes do chute e pague 5 Chakra. Ao acertar, acrescente 2 / 4 / 6 / 8 / 10 ao dano e reduza em igual quantidade a mitigação de um bloqueio compatível, até o mínimo de zero.

O dano adicional existe mesmo quando o alvo não bloqueia; a redução de mitigação só existe contra proteção compatível. Esquiva completa continua válida. Cada valor entra uma única vez no mesmo chute.

### 39. Punho Básico · `socos_pesados` — aprovada com interação de múltiplos golpes

Some 1 / 2 / 3 / 4 / 5 ao dano-base de cada soco permitido. Normalmente o bônus entra uma vez porque existe um único soco por ação. Se outra Skill ou habilidade permitir explicitamente dois socos no turno, aplique o bônus a cada soco efetivamente permitido e resolvido; a narração de vários golpes não multiplica o bônus sozinha.

### 40. Sequência de Punhos · `pugilista_agil` — aprovada

Use uma ação principal e gaste 10 Vigor para realizar dois socos contra o mesmo alvo adjacente. Resolva os golpes separadamente; não há movimento entre eles. O segundo soco causa 20% / 40% / 60% / 80% / 100% do dano normal conforme o nível, arredondando para baixo.

Punho Básico aplica seu bônus a cada soco permitido. Outros bônus limitados a uma vez por ação entram apenas uma vez, salvo texto expresso. Se o alvo sair do alcance ou ficar indisponível depois do primeiro golpe, o segundo é perdido.

### 41. Punho Perfurante · `punhos_de_chakra_perfuracao` — aprovada

Declare antes do ataque e pague 5 Chakra. Ao acertar proteção compatível, reduza sua mitigação em 1 / 2 / 3 / 4 / 5, até o mínimo de zero. Não aumenta dano contra alvo sem proteção; esquiva e bloqueio total continuam válidos. Punho Básico pode complementar o soco uma vez por golpe efetivamente permitido.

### 42. Reflexos de Combate · `reflexos_de_combate` — aprovada

Skill passiva de leitura defensiva. PER é o primeiro comparador para perceber e interpretar uma ameaça visível; Reflexos de Combate 1–5 funciona como proficiência técnica quando os modificadores estiverem iguais ou próximos. Depois da leitura, o personagem ainda precisa escolher e possuir uma resposta defensiva válida.

Não concede reação, movimento, bloqueio ou esquiva adicional e não detecta ameaça verdadeiramente imperceptível sem outra capacidade apropriada.

### 43. Aparo de Mãos Nuas · `aparo_de_maos_nuas` — aprovada

Resposta defensiva contra ataque físico desarmado corpo a corpo. Custa 5% do Vigor máximo por tentativa. Compare AGI e as Skills pertinentes.

- Vitória: desvie completamente o golpe.
- Empate: receba 50% do dano.
- Derrota: receba o dano reduzido em 5% / 10% / 15% / 20% / 25% conforme o nível.

Arredonde para baixo. Esta Skill não causa dano ao atacante.

### 44. Aparo Avançado · `aparo_avancado` — aprovada

**Pré-requisito:** Aparo de Mãos Nuas 5. Ao vencer o aparo contra golpe desarmado, cause ao membro atacante um contra-impacto de 10% / 20% / 30% / 40% / 50% do dano do seu ataque desarmado básico, arredondando para baixo.

Punho Básico aumenta normalmente o dano-base usado nesse cálculo. Bônus de técnicas, jutsus e manobras especiais não entram. Não custa ação ofensiva adicional e não ocorre em empate ou derrota.

### 45. Aparar o Aço · `aparar_o_aco` — aprovada

**Pré-requisito:** Aparo Avançado 5. Custa 8% do Vigor máximo por tentativa. Permite desviar arma corpo a corpo atingindo sua lateral, haste ou região segura.

- Em empate ou derrota, receba o dano integral.
- Em vitória, desvie o ataque e receba 50% / 40% / 30% / 20% / 10% de dano residual conforme o nível.

Não funciona contra ataque de área, arma flexível fora de controle, energia contínua ou arma grande demais para ser desviada.

### 46. Punhos de Chakra: Aparar · `punhos_de_chakra_aparar` — aprovada

**Pré-requisitos:** Aparar o Aço 5 e Fluxo de Chakra 3. Aplique Chakra somente durante a resposta. O custo é 10% / 9% / 8% / 7% / 6% do Chakra máximo conforme o nível.

Em sucesso, elimine o dano residual de Aparar o Aço e permita contato seguro com lâminas e armas compatíveis. Não quebra nem desarma automaticamente. Em empate ou derrota, o ataque ainda causa o dano normal. Não exige concentração sustentada.

### 47. Aparar Projéteis · `aparar_projeteis` — aprovada

**Pré-requisito:** Punhos de Chakra: Aparar 1. Custa 8% do Vigor máximo por resposta e permite desviar 2 / 3 / 4 / 5 / 6 projéteis físicos leves pertencentes à mesma ação conforme o nível.

Use AGI e a Skill contra o atributo e a técnica do disparo. Os projéteis seguem para uma direção segura; não podem ser redirecionados contra outro alvo. Explosivos, gigantes, energéticos e efeitos de área não são elegíveis.

### 48. Repelimento Contínuo · `repelimento_continuo` — aprovada

**Pré-requisito:** Aparar Projéteis 5. Ative com ação bônus, ocupe concentração e pague 10% / 9% / 8% / 7% / 6% do Vigor máximo por turno conforme o nível.

Enquanto estiver ativo, a manutenção substitui os custos individuais de Vigor de Aparo de Mãos Nuas, Aparar o Aço e Aparar Projéteis. Não cobre Punhos de Chakra: Aparar, que continua consumindo Chakra. Não concede respostas adicionais; cada aparo ainda utiliza uma resposta disponível e precisa vencer seu confronto.

### 49. Repelimento Pesado · `repelimento_pesado` — aprovada

**Pré-requisito:** Aparar Projéteis 1. Gaste 10% do Chakra máximo por tentativa para desviar projétil físico médio ou pesado de até 20% / 40% / 60% / 80% / 100% da sua capacidade normal de erguer conforme o nível.

Compare FOR contra FOR, POT ou atributo pertinente do lançamento e as Skills envolvidas. Em sucesso, mude a trajetória para uma direção segura. Não devolve o objeto ao atacante e não interrompe automaticamente explosivos.

### 50. Repelimento de Ninjutsu · `repelimento_de_ninjutsu` — aprovada

**Pré-requisito:** Repelimento Pesado 3. Para tentar desviar, pague pelo menos 50% do custo de Chakra registrado no Jutsu, arredondando para cima. Propriedades específicas podem exigir custo maior.

```text
lvl 1 → Jutsu compacto até rank E.
lvl 2 → Jutsu compacto até rank D.
lvl 3 → Jutsu compacto até rank C.
lvl 4 → Jutsu compacto até rank B.
lvl 5 → Jutsu compacto até rank A.
```

Compare FOR contra POT e as Skills, Rank, domínio e propriedades envolvidos. Não funciona contra técnicas cortantes, perfurantes, explosivas, de área, contínuas, gasosas, envolventes ou sem núcleo físico desviável. Em sucesso, muda a direção para um local seguro; não aponta contra outro alvo nem dissipa automaticamente.

## Controle integral da revisão

Legenda: `[x]` aprovada nesta revisão; `[P]` já publicada com carrossel; `[ ]` pendente. Uma Skill publicada ainda pode ser reaberta se a revisão encontrar conflito.

### Aprimoramentos Físicos · 19

- [x] Reforço Muscular · `reforco_muscular`
- [x] Salto Aprimorado · `salto_aprimorado`
- [x] Treinamento de Mensageiro · `treinamento_de_menssageiro` — exige bentô
- [x] Consumo Reduzido · `consumo_reduzido` — fechado com intervalos de comida e água
- [x] Consumo Otimizado · `consumo_otimizado`
- [x] Fôlego de Mensageiro · `treinado_com_pesos` — publicado
- [x] Resistência Corporal · `resistencia_corporal`
- [x] Levantamento de Peso · `levantamento_de_peso`
- [x] Estamina Olímpica · `estamina_olimpica` — publicada
- [x] Regeneração Básica · `regeneracao_basica`
- [x] Vitalidade Contínua · `vitalidade_continua` — parte externa ainda depende da escala
- [x] Recuperação de Fôlego · `recuperacao_folego`
- [x] Regeneração do Sábio · `regeneracao_do_sabio`
- [x] Força nos Ombros · `forca_nos_ombros`
- [x] O Exibido · `o_exibido`
- [x] O Grande Golias · `o_grande_golias`
- [x] Resistência de Aço · `resistencia_de_aco`
- [x] Pele de Chakra · `pele_de_chakra` — publicada; funcionamento esclarecido
- [x] Postura Estoica · `postura_estoica`

### Movimentação Ofensiva · 22

- [x] Pegada Básica · `pegada_basica`
- [x] Imobilização · `imobilizacao`
- [x] El Macho · `el_macho`
- [x] Imobilização Dolorosa · `imobilizacao_dolorosa`
- [x] Atordoamento por Supressão · `atordoamento_por_supressao`
- [x] Punho Escanor · `punho_escanor`
- [x] Imobilização Negra · `imobilizacao_negra`
- [x] Imobilização Acrobática · `imobilizacao_acrobatica`
- [x] Imobilização Aérea · `imobilizacao_aerea`
- [x] Quebra de Defesa Parcial · `quebra_de_defesa_parcial`
- [x] Mamilos Doloridos · `mamilos_doloridos`
- [x] Quebra de Defesa Completa · `quebra_de_defesa_completa`
- [x] Projeção e Arremessos · `projecao_arremesso`
- [x] Contra-Golpe de Arremesso · `contra_golpe_de_arremesso`
- [x] El Luchador · `el_luchador`
- [R] Uchi Mata · `uchi_mata` — removida da árvore; exemplo de manobra na Wiki
- [x] Chutes Pesados · `chutes_pesados`
- [x] Pés Marciais · `pes_marciais`
- [x] Pés de Chakra: Esmagamento · `pes_de_chakra_esmagamento`
- [x] Punho Básico · `socos_pesados`
- [x] Sequência de Punhos · `pugilista_agil`
- [x] Punho Perfurante · `punhos_de_chakra_perfuracao`

### Movimentação Defensiva · 23

- [x] Reflexos de Combate · `reflexos_de_combate`
- [x] Aparo de Mãos Nuas · `aparo_de_maos_nuas`
- [x] Aparo Avançado · `aparo_avancado`
- [x] Aparar o Aço · `aparar_o_aco`
- [x] Punhos de Chakra: Aparar · `punhos_de_chakra_aparar`
- [x] Aparar Projéteis · `aparar_projeteis`
- [x] Repelimento Contínuo · `repelimento_continuo`
- [x] Repelimento Pesado · `repelimento_pesado`
- [x] Repelimento de Ninjutsu · `repelimento_de_ninjutsu`
- [P] Defesa Básica · `defesa_basica`
- [P] Mantendo a Guarda · `mantendo_a_guarda`
- [x] Punhos de Chakra: Bloqueio · `punhos_de_chakra_bloqueio`
- [x] Corpo de Chakra: Tanque de Guerra · `corpo_de_chakra_tanque_de_guerra`
- [x] Esquiva Ágil · `esquiva_agil`
- [x] Esquiva Acrobática · `esquiva_acrobatica`
- [x] Ás dos Ares · `as_dos_ares`
- [x] Pé Alado · `pe_alado`
- [x] Esquiva Terrestre · `esquiva_terrestre`
- [x] Derrapando · `derrapando`
- [x] Jogo de Pés · `jogo_de_pes`
- [x] Aceleração · `aceleracao`
- [x] Mergulhador · `mergulhador`
- [x] Guerreiro das Profundezas · `guerreiro_das_profundezas`

### Bukijutsu · 15

- [x] Estocada e Perfuração · `estocada_perfucao`
- [x] Agulhada · `agulhada`
- [x] Estocada Distante · `estocada_distante`
- [x] Guarda Básica · `guarda_basica`
- [x] Ambidestria · `ambidestresia`
- [x] Aparar com Armas · `aparar_com_armas`
- [x] Passos de Duelista · `passos_duelista`
- [x] Manuseio de Haste · `manuseio_haste`
- [x] Cacetada · `cacetada`
- [x] Impulso Circular · `impulso_circular`
- [P] Movimentos de Corte · `movimento_corte` — estágios fechados
- [P] Lâmina Longa · `lamina_longa` — estágios fechados
- [P] Lâmina Pequena · `lamina_pequena` — estágios fechados
- [x] Revestimento de Chakra · `revestimento_chakra`
- [x] Atribuição de Característica · `atibuicao_caracteristica` — efeitos específicos dependem da árvore Elemental

### Shurikenjutsu · 17

- [x] Arremesso com Chakra · `shurikenjutsu_com_chakra`
- [x] Impulso de Projétil · `aceleracao_de_chakra`
- [P] Imbuição de Projétil · `imbuir_caracteristicas` — estrutura aprovada; propriedades dependem da árvore Elemental
- [x] Arremessos Múltiplos · `tiros_multiplos`
- [P] Saraivada · `saraivada` — geometria e exemplo visual fechados
- [P] Tempestade de Aço · `tempestade_de_aco` — texto final fechado
- [x] Precisão · `precisao`
- [x] Mira Básica · `mira_basica`
- [x] Mira Intermediária · `mira_intermediaria`
- [x] Compensação do Ambiente · `compensacao_do_ambiente`
- [x] Interceptar Projéteis · `interceptar_projeteis`
- [x] Precisão Indireta · `precisao_indireta`
- [P] Mira Avançada · `mira_avancada` — texto final fechado
- [x] Ponto Vital: Assassinato · `ponto_vital_assassinato`
- [x] Ponto Vital: Perseguição · `ponto_vital_perseguicao`
- [x] Ponto Vital: Massacre · `ponto_vital_massacre`
- [x] Fios do Arsenal · `fios_do_arsenal`

## Nova proposta para Shurikenjutsu

### Fios do Arsenal · `fios_do_arsenal` — controle tático com fios ninja

**Posição sugerida:** filha direta de Shurikenjutsu, abrindo um ramo de utilidade e controle de campo separado de Precisão e Arremessos Múltiplos.

O usuário aprende a preparar kunais ou shurikens com fios ninja antes do arremesso. O fio precisa estar no inventário, possuir comprimento suficiente e permanecer fisicamente conectado. Cortar, queimar, soltar ou bloquear o fio encerra seu efeito. A Skill não cria fios, projéteis ou deslocamento gratuito.

```text
lvl 1 → Prenda um fio ninja a um projétil compatível. Depois do arremesso, use uma ação para recuperar o projétil desimpedido ou puxar até você um objeto leve preso a ele.
lvl 2 → Durante o arremesso, use o fio para alterar uma vez a trajetória ao redor de um apoio visível. Isso não ignora cobertura total nem concede acerto automático.
lvl 3 → Fixe o projétil numa superfície válida e deixe uma linha de fio preparada entre dois pontos. Quem atravessar a linha sem percebê-la sofre o efeito narrativo compatível, como tropeçar ou revelar sua posição, após o confronto aplicável.
lvl 4 → Como reação, tensione um fio já preparado para desviar levemente um projétil próprio ligado a ele ou retirar um objeto leve de uma área ameaçada. Não intercepta ataques automaticamente.
lvl 5 → Controle simultaneamente até três fios preparados. Uma vez por rodada, use uma única ação para tensioná-los em conjunto, desde que todos tenham sido posicionados anteriormente e suas trajetórias estejam livres.
```

**Limites:** prender um fio diretamente a um personagem exige um acerto ou uma pegada válida; a Skill não imobiliza automaticamente. Puxar uma criatura, derrubá-la ou disputar um objeto exige confronto com os atributos e Skills pertinentes. O nível 2 altera uma trajetória por fio, mas não substitui Precisão Indireta para ricochetes ou ataques fora da linha de visão.

**Wiki:** incluir exemplos de recuperação de kunai, curva ao redor de uma árvore, linha de tropeço, fio percebido pelo alvo, tentativa de puxar uma arma empunhada e corte do fio por um oponente.
