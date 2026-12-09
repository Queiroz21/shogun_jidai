# Refatoração da árvore de Skills · lote 01

**Estado: proposta local.** Nenhuma descrição do Firebase foi alterada. Fonte da árvore: snapshot de 2026-12-03T18:18:58.169931Z.

Este lote propõe textos para 23 Skills. O portal lê descrições no formato `lvl N → ...`; cada Skill abaixo entrega cinco linhas completas. Requisitos, IDs, pais e custo de compra permanecem os do snapshot.

## Regras de escrita aplicadas

- Cada estágio descreve uma capacidade verificável da Skill.
- A Skill não define custo, Rank, dano ou alcance de projétil de um Jutsu.
- Redução de selos não altera a janela de ação ou resposta.
- Mitigação, resistência à interrupção e cobertura são etapas distintas.
- Movimento concedido pela Skill não cria uma segunda oportunidade comum por rodada.
- Os estágios são cumulativos; o texto de um estágio não retira permissões dos anteriores.
- Em cada etapa de confronto, use a Skill pertinente mais específica como desempate; proficiências de Skills sobre a mesma etapa não se somam.

## Textos propostos

### Distribuição de Selos de Mão · `distribuicao_selo_mao`

**Função:** preparação. **Nota de revisão:** Mantém a régua 1–5. Contato pela palma e selo com uma mão permanecem permissões da técnica, não benefício automático da redução.

**Texto anterior:**

> lvl 1 → Reduza até um selo da técnica, até o mínimo de um.  
> lvl 2 → Reduza até dois selos da técnica, até o mínimo de um.  
> lvl 3 → Reduza até três selos da técnica, até o mínimo de um.  
> lvl 4 → Reduza em até quatro os selos da técnica, até o mínimo de um. Quando a ficha de uma invocação, selamento ou deslacre permitir execução por contato, você pode realizá-la encostando a palma na superfície indicada.  
> lvl 5 → Reduza até cinco selos da técnica, até o mínimo de um. Quando a técnica admitir execução com uma mão, use essa opção se restar um único selo.

**Texto proposto para o portal:**

```text
lvl 1 → Reduza até 1 selo manual de uma execução que tenha selos conhecidos, mantendo pelo menos 1. Isso não muda a ação necessária.
lvl 2 → Reduza até 2 selos manuais da execução, mantendo pelo menos 1. Isso não muda a ação necessária.
lvl 3 → Reduza até 3 selos manuais da execução, mantendo pelo menos 1. Isso não muda a ação necessária.
lvl 4 → Reduza até 4 selos manuais da execução, mantendo pelo menos 1. Contato pela palma exige permissão própria da técnica.
lvl 5 → Reduza até 5 selos manuais da execução, mantendo pelo menos 1. Um selo com uma mão exige permissão própria da técnica.
```

### Canalização Micro · `canalizacao_micro`

**Função:** aplicação direta. **Nota de revisão:** Mede somente distância de aplicação direta de Chakra fora do corpo. Não amplia projéteis, área ou percepção.

**Texto anterior:**

> lvl 1 → Se tornou capaz de canalizar seu chakra para fora de seu corpo a fim de fazer jutsus que  
> dependem de canalização externa, em uma distância de 1 quadrado (2 metros).  
> lvl 2 → Se tornou capaz de canalizar seu chakra para fora de seu corpo a fim de fazer jutsus que  
> dependem de canalização externa, em uma distância de 2 quadrado (4 metros).  
> lvl 3 → Se tornou capaz de canalizar seu chakra para fora de seu corpo a fim de fazer jutsus que  
> dependem de canalização externa, em uma distância de 3 quadrado (6 metros).  
> lvl 4 → Se tornou capaz de canalizar seu chakra para fora de seu corpo a fim de fazer jutsus que  
> dependem de canalização externa, em uma distância de 4 quadrado (8 metros).  
> lvl 5 → Se tornou capaz de canalizar seu chakra para fora de seu corpo a fim de fazer jutsus que  
> dependem de canalização externa, em uma distância de 5 quadrado (10 metros).

**Texto proposto para o portal:**

```text
lvl 1 → Aplique Chakra diretamente a até 2 m do corpo, quando houver linha e meio válidos.
lvl 2 → Aplique Chakra diretamente a até 4 m do corpo, quando houver linha e meio válidos.
lvl 3 → Aplique Chakra diretamente a até 6 m do corpo, quando houver linha e meio válidos.
lvl 4 → Aplique Chakra diretamente a até 8 m do corpo, quando houver linha e meio válidos.
lvl 5 → Aplique Chakra diretamente a até 10 m do corpo, quando houver linha e meio válidos.
```

### Fluxo de Chakra · `fluxo_chakra`

**Função:** meio de sustentação. **Nota de revisão:** Escolhe o meio em que o usuário consegue sustentar Chakra. Duração, custo, efeito e alvo permanecem na aplicação usada.

**Texto anterior:**

> lvl 1 → Sustente Chakra em uma ferramenta compatível.  
> lvl 2 → Sustente Chakra no próprio corpo, conforme a técnica.  
> lvl 3 → Sustente uma técnica contínua compatível pelo tempo previsto na ficha.  
> lvl 4 → Sustente Chakra em outro ser vivo quando a técnica permitir.  
> lvl 5 → Quando a ficha prever esse ajuste, você pode mudar o ponto de aplicação da mesma técnica no meio ou alvo já afetado.

**Texto proposto para o portal:**

```text
lvl 1 → Sustente Chakra em uma ferramenta que possa receber a aplicação.
lvl 2 → Sustente Chakra no próprio corpo, além das ferramentas compatíveis.
lvl 3 → Sustente uma aplicação externa contínua, pagando a manutenção que ela exigir.
lvl 4 → Sustente Chakra em outro ser vivo quando a aplicação permitir esse alvo.
lvl 5 → Mude o ponto de aplicação dentro do mesmo meio ou alvo já afetado, usando a ação exigida pela aplicação.
```

### Canalização Fluida · `canalizacao_fluida`

**Função:** mobilidade durante sustentação. **Nota de revisão:** Não prolonga duração, não repete dano e não cria movimento ou resposta extras.

**Texto anterior:**

> lvl 1 → Redirecione uma técnica externa sustentada a partir da sua posição.  
> lvl 2 → Faça um reposicionamento curto durante a manutenção da técnica.  
> lvl 3 → Use a primeira extensão de duração prevista pela técnica, pagando o custo de manutenção registrado na ficha.  
> lvl 4 → Mantenha a técnica enquanto se desloca normalmente, dentro dos limites dela.  
> lvl 5 → Use as extensões adicionais que a ficha permitir. A ficha indica a duração máxima, o custo e o efeito por turno.

**Texto proposto para o portal:**

```text
lvl 1 → Reoriente uma aplicação externa sustentada sem mudar de casa. A reorientação usa a ação exigida pela aplicação.
lvl 2 → Mantenha a aplicação durante até 1 casa do seu movimento comum na rodada.
lvl 3 → Mantenha a aplicação durante até 2 casas do seu movimento comum na rodada.
lvl 4 → Mantenha a aplicação durante todo o trajeto comum da rodada, se ele for contínuo e sem mudança brusca de direção.
lvl 5 → Mantenha a aplicação durante todo o trajeto comum contínuo, inclusive ao mudar de direção ou postura.
```

### Resistencia Corporal · `resistencia_corporal`

**Função:** mitigação passiva física. **Nota de revisão:** Passiva permanente, sem consumo ou limite por rodada. Vale para o impacto físico de um golpe reforçado por jutsu, mas não para bola de fogo direta, veneno ou efeitos sem impacto físico.

**Texto anterior:**

> Seus músculos se tornaram calejados e resistentes.\nPara cada nível nessa habilidade, aumente sua defesa natural em 1.

**Texto proposto para o portal:**

```text
lvl 1 → Reduza 2 de dano de cada impacto físico recebido.
lvl 2 → Reduza 4 de dano de cada impacto físico recebido.
lvl 3 → Reduza 6 de dano de cada impacto físico recebido.
lvl 4 → Reduza 8 de dano de cada impacto físico recebido.
lvl 5 → Reduza 10 de dano de cada impacto físico recebido.
```

### Reforço Muscular · `reforco_muscular`

**Texto fixado:** Aplique o desconto uma vez a cada movimento físico elegível pago em Vigor, conforme sua classe de esforço. Não aplique por casa nem por impacto. O custo do jutsu é separado e não recebe desconto, inclusive quando pago em Vigor por falta de Chakra. Os custos-base 10/15/20 continuam em teste; a classificação de caminhada, corrida e saltos ainda não foi definida.

```text
lvl 1 → A cada movimento físico pago e elegível, reduza o custo em 1 Vigor se simples, 2 se mediano ou 3 se complexo.
lvl 2 → A cada movimento físico pago e elegível, reduza o custo em 2 Vigor se simples, 3 se mediano ou 4 se complexo.
lvl 3 → A cada movimento físico pago e elegível, reduza o custo em 3 Vigor se simples, 4 se mediano ou 5 se complexo.
lvl 4 → A cada movimento físico pago e elegível, reduza o custo em 4 Vigor se simples, 5 se mediano ou 6 se complexo.
lvl 5 → A cada movimento físico pago e elegível, reduza o custo em 5 Vigor se simples, 6 se mediano ou 7 se complexo.
```

### Resistencia de Aço · `resistencia_de_aco`

**Função:** resistência à interrupção. **Nota de revisão:** Proposta de teste em inteiros. Não reduz HP; dano direto após mitigação é comparado com o limiar. Arremesso e efeitos específicos ainda podem deslocar.

**Texto anterior:**

> Seu corpo calejado está acostumado com dor e esforço.\nUm ataque que não cause 5% de sua vida máxima como dano direto não é capaz de quebrar sua concentração, te mover ou desfazer sua postura (exceto se for um arremesso), e você não demonstrará sofrimento ou esforço. (você ainda recebe o dano).\nPara cada nível, aumente o valor do dano direto a ser resistido em 3%.

**Texto proposto para o portal:**

```text
lvl 1 → Dano direto de até 5 HP não interrompe sua concentração nem desfaz sua postura por dano somente.
lvl 2 → Dano direto de até 10 HP não interrompe sua concentração nem desfaz sua postura por dano somente.
lvl 3 → Dano direto de até 15 HP não interrompe sua concentração nem desfaz sua postura por dano somente.
lvl 4 → Dano direto de até 20 HP não interrompe sua concentração nem desfaz sua postura por dano somente.
lvl 5 → Dano direto de até 25 HP não interrompe sua concentração nem desfaz sua postura por dano somente.
```

### Pele de Chakra · `pele_de_chakra`

**Função:** mitigação ativa por concentração. **Nota de revisão:** Parâmetros de teste: ativação 8 CH, manutenção 4 CH por turno; uma concentração ativa por vez. Revisar antes de publicar.

**Texto anterior:**

> Você aprendeu a concentrar seu chakra, revestindo sua pele.\nPara cada turno que estiver concentrado nessa habilidade, você gasta 10% do seu chakra total e ganha 2 pontos de defesa.\nEssa habilidade não pode ser usada em conjunto com outras habilidades que requerem concentração.\nPara cada nível nessa habilidade, o custo d chakra diminui em 1% e o ganho de defesa aumenta em 1.

**Texto proposto para o portal:**

```text
lvl 1 → Ative por 8 CH e mantenha por 4 CH por turno. Enquanto concentrado, mitigue 2 HP do primeiro dano direto recebido na rodada.
lvl 2 → Ative por 8 CH e mantenha por 4 CH por turno. Enquanto concentrado, mitigue 3 HP do primeiro dano direto recebido na rodada.
lvl 3 → Ative por 8 CH e mantenha por 4 CH por turno. Enquanto concentrado, mitigue 4 HP do primeiro dano direto recebido na rodada.
lvl 4 → Ative por 8 CH e mantenha por 4 CH por turno. Enquanto concentrado, mitigue 5 HP do primeiro dano direto recebido na rodada.
lvl 5 → Ative por 8 CH e mantenha por 4 CH por turno. Enquanto concentrado, mitigue 6 HP do primeiro dano direto recebido na rodada.
```

### Katon · `katon`

**Função:** proficiência elemental. **Nota de revisão:** Não concede automaticamente Jutsus de Fogo nem altera custo, dano, Rank, área ou quantidade de ações.

**Texto anterior:**

> FOGO INICIAL

**Texto proposto para o portal:**

```text
lvl 1 → Aprenda a moldar Fogo. Use proficiência 1 para desempatar um confronto de controle de Katon quando a Skill for pertinente.
lvl 2 → Use proficiência 2 para desempatar um confronto de controle de Katon quando a Skill for pertinente.
lvl 3 → Use proficiência 3 para desempatar um confronto de controle de Katon quando a Skill for pertinente.
lvl 4 → Use proficiência 4 para desempatar um confronto de controle de Katon quando a Skill for pertinente.
lvl 5 → Use proficiência 5 para desempatar um confronto de controle de Katon quando a Skill for pertinente.
```

### Fuuton · `fuuton`

**Função:** proficiência elemental. **Nota de revisão:** Não concede automaticamente Jutsus de Vento nem altera custo, dano, Rank, área ou quantidade de ações.

**Texto anterior:**

> Chakra Elemental do Vento

**Texto proposto para o portal:**

```text
lvl 1 → Aprenda a moldar Vento. Use proficiência 1 para desempatar um confronto de controle de Fūton quando a Skill for pertinente.
lvl 2 → Use proficiência 2 para desempatar um confronto de controle de Fūton quando a Skill for pertinente.
lvl 3 → Use proficiência 3 para desempatar um confronto de controle de Fūton quando a Skill for pertinente.
lvl 4 → Use proficiência 4 para desempatar um confronto de controle de Fūton quando a Skill for pertinente.
lvl 5 → Use proficiência 5 para desempatar um confronto de controle de Fūton quando a Skill for pertinente.
```

### Suiton · `suiton`

**Função:** proficiência elemental. **Nota de revisão:** Não concede automaticamente Jutsus de Água nem altera custo, dano, Rank, área ou quantidade de ações.

**Texto anterior:**

> Chakra Elemental da Agua

**Texto proposto para o portal:**

```text
lvl 1 → Aprenda a moldar Água. Use proficiência 1 para desempatar um confronto de controle de Suiton quando a Skill for pertinente.
lvl 2 → Use proficiência 2 para desempatar um confronto de controle de Suiton quando a Skill for pertinente.
lvl 3 → Use proficiência 3 para desempatar um confronto de controle de Suiton quando a Skill for pertinente.
lvl 4 → Use proficiência 4 para desempatar um confronto de controle de Suiton quando a Skill for pertinente.
lvl 5 → Use proficiência 5 para desempatar um confronto de controle de Suiton quando a Skill for pertinente.
```

### Dominio Suiton · `dominio_suiton`

**Função:** disputa por controle da água. **Nota de revisão:** Skill atualmente vazia. Atua só quando dois usuários disputam o mesmo volume de água já controlado; usar este estágio como desempate após CTR, sem somar também o estágio de Suiton.

**Texto anterior:**

> (vazio)

**Texto proposto para o portal:**

```text
lvl 1 → Numa disputa pelo mesmo volume de água já controlado, use Domínio 1 como desempate depois de CTR. Não cria água extra.
lvl 2 → Numa disputa pelo mesmo volume de água já controlado, use Domínio 2 como desempate depois de CTR. Não cria água extra.
lvl 3 → Numa disputa pelo mesmo volume de água já controlado, use Domínio 3 como desempate depois de CTR. Não cria água extra.
lvl 4 → Numa disputa pelo mesmo volume de água já controlado, use Domínio 4 como desempate depois de CTR. Não cria água extra.
lvl 5 → Numa disputa pelo mesmo volume de água já controlado, use Domínio 5 como desempate depois de CTR. Não cria água extra.
```

### Primeiros Socorros · `primeiros_socorros`

**Função:** estabilização de campo. **Nota de revisão:** Skill atualmente vazia. Exige tempo, acesso ao paciente e material compatível; não recupera HP nem remove estados sem regra própria.

**Texto anterior:**

> (vazio)

**Texto proposto para o portal:**

```text
lvl 1 → Avalie consciência, respiração e sangramento visível de um paciente alcançável usando sua ação.
lvl 2 → Imobilize uma lesão aparente para transportar um paciente sem agravá-la por manuseio comum.
lvl 3 → Estanque um sangramento externo sério com material de campo e uma ação de tratamento.
lvl 4 → Faça triagem de vários feridos na cena; cada tratamento continua exigindo sua própria ação e material.
lvl 5 → Estabilize temporariamente um trauma grave para transporte até cuidado avançado, se houver material e tempo. Não restaura HP.
```

### Medicina Intermediária · `medicina_intermediaria`

**Função:** tratamento clínico não cirúrgico. **Nota de revisão:** Skill atualmente vazia. A rota visual parte de Primeiros Socorros, mas o snapshot não registra requisito de compra; revisar antes de publicar.

**Texto anterior:**

> (vazio)

**Texto proposto para o portal:**

```text
lvl 1 → Reconheça sinais de fratura, infecção e lesão interna sob exame direto.
lvl 2 → Limpe e imobilize ferimentos comuns com instrumentos adequados fora da pressão do combate.
lvl 3 → Acompanhe a evolução de um paciente estabilizado e identifique piora que exija cirurgia.
lvl 4 → Prepare o paciente e os instrumentos para um procedimento cirúrgico realizado por quem tenha a Skill adequada.
lvl 5 → Estabilize temporariamente uma lesão interna para encaminhamento cirúrgico, com tempo e materiais apropriados. Não restaura HP.
```

### Cirurgião de Humanos · `cirurgiao_humanos`

**Função:** cirurgia humana. **Nota de revisão:** Skill atualmente vazia. Requer ambiente, instrumentos e tempo adequados; grau de ferimento e recuperação futura continuam em regra médica própria.

**Texto anterior:**

> (vazio)

**Texto proposto para o portal:**

```text
lvl 1 → Realize um procedimento humano simples e planejado em paciente estabilizado.
lvl 2 → Controle sangramento e feche tecido superficial durante um procedimento adequado.
lvl 3 → Repare lesão profunda localizada com instrumentos e assistência compatíveis.
lvl 4 → Conduza uma cirurgia urgente em paciente estabilizado quando o tempo for limitado.
lvl 5 → Conduza cirurgia complexa em mais de uma região afetada com equipe e ambiente adequados. Não restaura HP instantaneamente.
```

### Anatomia e Medicina Legista · `anatomia_medicina_legista`

**Função:** exame de ferimentos e vestígios. **Nota de revisão:** Skill atualmente vazia. A conclusão depende de evidência; não identifica automaticamente autor ou técnica de um ferimento.

**Texto anterior:**

> (vazio)

**Texto proposto para o portal:**

```text
lvl 1 → Descreva ferimentos externos observáveis e diferencie cortes, impacto e perfuração comuns.
lvl 2 → Identifique sinais internos acessíveis a exame apropriado e registre incertezas.
lvl 3 → Colete e preserve amostras sem contaminar vestígios comuns.
lvl 4 → Compare marcas e sequência provável de lesões quando houver evidência suficiente.
lvl 5 → Reconstrua uma hipótese técnica do trauma a partir de vários vestígios; declare hipóteses alternativas quando a prova não for conclusiva.
```

### Medicina Veterinária · `medicina_veterinaria`

**Função:** cuidado clínico animal. **Nota de revisão:** Skill atualmente vazia. Cirurgia animal continua em ramo próprio; cura em HP e efeitos de Chakra exigem regras próprias.

**Texto anterior:**

> (vazio)

**Texto proposto para o portal:**

```text
lvl 1 → Avalie respiração, ferimentos e comportamento de um animal comum alcançável.
lvl 2 → Imobilize e transporte um animal ferido sem agravamento por manuseio comum.
lvl 3 → Trate ferimentos externos de espécies conhecidas com material adequado.
lvl 4 → Identifique sinais de lesão interna ou doença e prepare encaminhamento cirúrgico quando necessário.
lvl 5 → Estabilize temporariamente um animal gravemente ferido para cuidado avançado, com tempo e material. Não restaura HP.
```

### Mestre do Molde · `moldar_chakra_4`

**Função:** maestria de moldagem. **Nota de revisão:** Preserva acesso a Rank A no estágio 1 e S no 5. Substitui bônus genérico de 20 m, 10 m e desconto de 20% em Rank A por proficiência de moldagem; não altera métricas do Jutsu.

**Texto anterior:**

> lvl 1 → Capaz de aprender Jutsus Rank A.  
> lvl 2 → Aumente o alcance de seus jutsus que afetam uma única direção em 10 quadrados (20 metros).  
> lvl 3 → Aumente o alcance de seus jutsus que afetam todas as direções em 5 quadrados (10 metros).  
> lvl 4 → Diminua o custo de técnicas rank A em 20%.  
> lvl 5 → Capaz de aprender Jutsus Rank S.

**Texto proposto para o portal:**

```text
lvl 1 → Pode aprender técnicas Rank A cujos demais requisitos cumpra. Use proficiência 1 para desempatar uma disputa de forma de Chakra.
lvl 2 → Use proficiência 2 para desempatar uma disputa de forma de Chakra. Alcance e área continuam os da aplicação.
lvl 3 → Use proficiência 3 para desempatar uma disputa de forma de Chakra. Alcance e área continuam os da aplicação.
lvl 4 → Use proficiência 4 para desempatar uma disputa de forma de Chakra. Custo e manutenção continuam os da aplicação.
lvl 5 → Pode aprender técnicas Rank S cujos demais requisitos cumpra. Use proficiência 5 para desempatar uma disputa de forma de Chakra.
```

### Esquiva Agil · `esquiva_agil`

**Função:** tempo de esquiva física. **Nota de revisão:** Texto atual é 'Sem descrição'. Não concede outra resposta ou movimento; atua no desempate da esquiva comum.

**Texto anterior:**

> Sem descrição. 

**Texto proposto para o portal:**

```text
lvl 1 → Use proficiência 1 no desempate do tempo de uma esquiva física válida. A resposta e o deslocamento comum seguem seus limites.
lvl 2 → Use proficiência 2 no desempate do tempo de uma esquiva física válida. A resposta e o deslocamento comum seguem seus limites.
lvl 3 → Use proficiência 3 no desempate do tempo de uma esquiva física válida. A resposta e o deslocamento comum seguem seus limites.
lvl 4 → Use proficiência 4 no desempate do tempo de uma esquiva física válida. A resposta e o deslocamento comum seguem seus limites.
lvl 5 → Use proficiência 5 no desempate do tempo de uma esquiva física válida. A resposta e o deslocamento comum seguem seus limites.
```

### Esquiva Terrestre  · `esquiva_terrestre`

**Função:** esquiva estacionária em solo. **Nota de revisão:** Texto atual é 'sem descrição'. Permite mudar postura dentro da própria casa contra linha física estreita; não funciona contra toda uma área nem libera movimento comum extra.

**Texto anterior:**

> sem descrição

**Texto proposto para o portal:**

```text
lvl 1 → Como resposta em solo firme, tente sair da linha de um golpe físico estreito sem mudar de casa. Use proficiência 1 no desempate.
lvl 2 → Como resposta em solo firme, tente sair da linha de um golpe físico estreito sem mudar de casa. Use proficiência 2 no desempate.
lvl 3 → Como resposta em solo firme, tente sair da linha de um golpe físico estreito sem mudar de casa. Use proficiência 3 no desempate.
lvl 4 → Como resposta em solo firme, tente sair da linha de um golpe físico estreito sem mudar de casa. Use proficiência 4 no desempate.
lvl 5 → Como resposta em solo firme, tente sair da linha de um golpe físico estreito sem mudar de casa. Use proficiência 5 no desempate.
```

### Esquiva Acrobatica · `esquiva_acrobatica`

**Função:** esquiva com obstáculo ou desnível. **Nota de revisão:** Especialização de terreno. Usa a mesma resposta; se cruzar para outra casa, consome a oportunidade de movimento comum.

**Texto anterior:**

> Aumenta a chance de esquiva e sucesso de movimentos acrobáticos

**Texto proposto para o portal:**

```text
lvl 1 → Em terreno com apoio e espaço, tente uma evasão acrobática sobre obstáculo baixo ou desnível. Use proficiência 1 no desempate.
lvl 2 → Em terreno com apoio e espaço, tente uma evasão acrobática sobre obstáculo baixo ou desnível. Use proficiência 2 no desempate.
lvl 3 → Em terreno com apoio e espaço, tente uma evasão acrobática sobre obstáculo baixo ou desnível. Use proficiência 3 no desempate.
lvl 4 → Em terreno com apoio e espaço, tente uma evasão acrobática sobre obstáculo baixo ou desnível. Use proficiência 4 no desempate.
lvl 5 → Em terreno com apoio e espaço, tente uma evasão acrobática sobre obstáculo baixo ou desnível. Use proficiência 5 no desempate.
```

### Jogo de Pés  · `jogo_de_pes`

**Função:** limite de movimento comum. **Nota de revisão:** Proposta ligada ao pedido de +1 a +5 quadrados. Custo em VIG por casa e oportunidade única de movimento continuam iguais; as simulações históricas não devem receber o bônus retroativamente.

**Texto anterior:**

> Você calcula muito bem aonde pisa ao mesmo tempo que observa os passos de seu adversário, se tornando capaz de evitar golpes corpo a corpo com mais facilidade, apenas mudando o ritmo e local de seus passos.\npara cada nível, melhore sua destreza em esquivas sem precisar se mover muito.

**Texto proposto para o portal:**

```text
lvl 1 → Aumente em 1 casa o limite do seu único trajeto de movimento comum na rodada, pagando o custo de cada casa percorrida.
lvl 2 → Aumente em 2 casas o limite do seu único trajeto de movimento comum na rodada, pagando o custo de cada casa percorrida.
lvl 3 → Aumente em 3 casas o limite do seu único trajeto de movimento comum na rodada, pagando o custo de cada casa percorrida.
lvl 4 → Aumente em 4 casas o limite do seu único trajeto de movimento comum na rodada, pagando o custo de cada casa percorrida.
lvl 5 → Aumente em 5 casas o limite do seu único trajeto de movimento comum na rodada, pagando o custo de cada casa percorrida.
```

### Aparo de Mãos Nuas · `aparo_de_maos_nuas`

**Função:** aparo de golpe desarmado. **Nota de revisão:** Remove o contra-ataque e o dano de 'metade da força' implícitos no texto antigo. Uma resposta ganha disputa de aparo e transforma o golpe em bloqueio parcial; Defesa Básica pode então mitigar.

**Texto anterior:**

> Você se tornou capaz de interceptar golpes desarmados de oponentes a curta distância, golpeando-o ao mesmo para que seus ataques se colidam.\nA manobra utiliza de sua destreza versus a destreza de seu adversário e o dano para ambos é com base na metade da força do ataque.\nQuanto maior o nível, menor o dano recebido.

**Texto proposto para o portal:**

```text
lvl 1 → Como resposta estacionária, dispute o aparo de um golpe desarmado. Use proficiência 1 no desempate; vitória gera bloqueio parcial, sem contra-ataque.
lvl 2 → Como resposta estacionária, dispute o aparo de um golpe desarmado. Use proficiência 2 no desempate; vitória gera bloqueio parcial, sem contra-ataque.
lvl 3 → Como resposta estacionária, dispute o aparo de um golpe desarmado. Use proficiência 3 no desempate; vitória gera bloqueio parcial, sem contra-ataque.
lvl 4 → Como resposta estacionária, dispute o aparo de um golpe desarmado. Use proficiência 4 no desempate; vitória gera bloqueio parcial, sem contra-ataque.
lvl 5 → Como resposta estacionária, dispute o aparo de um golpe desarmado. Use proficiência 5 no desempate; vitória gera bloqueio parcial, sem contra-ataque.
```

## Registro aprovado para o rascunho local

| Skill / ID | Texto anterior | Cinco estágios aprovados | Dependências e custo de compra | Pendências |
| --- | --- | --- | --- | --- |
| Resistência Corporal / `resistencia_corporal` | Defesa natural +1 por estágio; o rascunho intermediário reduzia 1–5 no primeiro impacto da rodada. | 2 / 4 / 6 / 8 / 10 por impacto físico, sem ativação ou limite por rodada. | Filha de Aprimoramentos Físicos. Requisitos e custo de compra não alterados. | Conferir o documento exato antes de eventual publicação. |
| Reforço Muscular / `reforco_muscular` | 15% a menos de estamina e 3% por nível no mesmo texto. | Desconto simples/mediano/complexo: 1/2/3, 2/3/4, 3/4/5, 4/5/6, 5/6/7, uma vez por movimento físico pago e elegível. Jutsu pago com Vigor não recebe desconto. | Filho de Aprimoramentos Físicos. Requisitos e custo de compra não alterados. | Custos-base 10/15/20 ainda em teste; classificar quais formas de deslocamento são elegíveis antes de mudar o piloto. |

Arquivos locais: `data/skill-refactor-v1.json`, `docs/mapa-arvore-skills.html` e este documento. Nenhuma alteração no Firebase; o destino definitivo permanece a conferir.

## Testes de Skill isolada antes de publicar

1. **Selos:** seis selos com Distribuição 5 viram um; dois selos também terminam com um. A ação não muda. Palma e uma mão seguem permissões específicas.
2. **Canalização:** Micro 3 alcança aplicação direta a 6 m. Um projétil usa alcance próprio; Fluida 3 sustenta durante até duas casas do único movimento comum da rodada.
3. **Tanque:** com 258 HP e Resistência Corporal 5, um impacto físico de 32 causa 22 antes de considerar outras fontes de redução. Com uma guarda que reduz 5, causa 17 e restam 241 HP. A passiva continua valendo contra outros impactos físicos da rodada.
4. **Pele de Chakra:** ativação 8 CH, manutenção 4 CH, mitigação de 6 HP no estágio 5 durante concentração. Confirmar acumulação e ordem com outras defesas antes de publicar.
5. **Elementos:** Katon, Fūton e Suiton 5 de Maykon dão proficiência 5 no desempate de controle apropriado; não alteram seus 128 CH, CTR 31 ou dano de Jutsu.
6. **Medicina:** Primeiros Socorros 3 pode estancar sangramento externo com material e ação. Cirurgião de Humanos 5 pode operar em condições apropriadas; nenhuma dessas compras recupera HP instantaneamente por si só.
7. **Movimento:** Jogo de Pés 5 aumenta em cinco casas o limite do trajeto comum, mas não cria um segundo trajeto ou resposta. A velocidade base precisa ser fixada antes de recalcular a distância total de Sora.
8. **Aparo:** Aparo de Mãos Nuas disputa uma resposta contra golpe desarmado. Se vencer, produz bloqueio parcial; não causa dano de retorno. Defesa Básica só mitiga depois desse resultado.

## Pendências para o lote 02

- Revisar os outros 12 nós compráveis sem descrição do snapshot. Este lote propõe texto para seis dos 18.
- Separar defesa, resistência e estados nos demais ramos; resolver pré-requisitos ausentes e ciclos antes de recalcular especializações.
- Recalcular as simulações históricas com o orçamento vigente de 2 pontos por avanço.
