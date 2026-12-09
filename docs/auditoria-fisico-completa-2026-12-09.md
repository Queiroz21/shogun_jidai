# Shogun Jidai · auditoria de todo o Físico

**Fonte:** documento publicado `game_data/skills_v1`, lido em 09/12/2026. Esta auditoria não altera o Firebase.

- **132 nós** ligados ao Físico no cadastro: **95 compráveis** e **37 guias/nós sem compra**, contando a raiz.
- **17** perks têm o número correto de estágios no formato `lvl N → texto`; **78** ainda não. Um carrossel completo não garante que a regra esteja equilibrada.
- **37** textos compráveis contêm `\n` literal, e **8** estão sem descrição. Esses grupos se sobrepõem; não some as contagens.
- A última publicação alterou apenas Fôlego de Mensageiro, Estamina Olímpica, Estocada Distante, Mira Avançada e Pele de Chakra. Treinamento de Mensageiro e Fôlego de Mensageiro são nós diferentes.

## Por onde eu começaria

1. **Formatação:** converter `\n` em quebra real nas 37 descrições afetadas sem mudar a regra. Se o texto ainda não tiver cinco efeitos, ele continua em revisão após a limpeza.
2. **Aprimoramentos Físicos:** consertar Treinamento de Mensageiro e separar navegação, saciedade, autonomia do bentô, custo de Vigor e capacidade de transporte. Aplicar o texto já acordado de Resistência Corporal/Reforço Muscular como lote separado.
3. **Combate:** preencher as oito descrições ausentes, resolver `X` de El Macho/Levantamento de Peso, e definir ação, resposta, custo e alcance antes de ajustar números.
4. **Cadastro:** revisar Cacetada. Repete o texto de Manuseio de Haste e tem uma entrada de requisito sem ID legível; conferir se a entrada é um requisito de nível de personagem ou um vínculo incompleto. Não apagar a entrada sem identificar a função.
5. **Conferência:** padronizar `lvl 1 → ...` a `lvl 5 → ...`, validar o que se lê no portal e preservar os IDs e requisitos ao ajustar descrição.

## Treinamento de Mensageiro · proposta para revisar primeiro

**ID:** `treinamento_de_menssageiro` (grafia antiga do ID preservada). **Nome visível sugerido:** Treinamento de Mensageiro. **Caminho atual:** Fisico → Aprimoramentos Fisicos → Reforço Muscular → Salto Aprimorado → Treinamento de Menssageiro. **Requisito cadastrado:** Salto Aprimorado 1. **Custo próprio de uso:** nenhum nesta proposta; os custos normais de viagem permanecem. **Destino futuro:** `game_data/skills_v1.Skills`, após aprovação.

Ele deve preparar **a rota**, não substituir Estamina Olímpica ou Fôlego de Mensageiro. A sugestão abaixo usa proficiência como desempate se a mesa pedir uma disputa de navegação; não concede passagem automática, velocidade no grid, viagem grátis ou recuperação extra. Os cenários são cumulativos.

```text
lvl 1 → Antes de uma entrega por rota conhecida, identifique pontos de passagem e paradas seguras. Use proficiência 1 no desempate de navegação pertinente.
lvl 2 → Aplique também quando houver um obstáculo conhecido na rota e você puder escolher um desvio transitável. Use proficiência 2.
lvl 3 → Aplique também ao escolher entre caminhos possíveis em trecho pouco familiar, desde que tenha mapa, pistas ou referências úteis. Use proficiência 3.
lvl 4 → Aplique também para replanejar o caminho durante uma entrega ou fuga prolongada, se o trajeto original ficar inviável. Use proficiência 4.
lvl 5 → Aplique também ao conduzir um grupo pela rota planejada; a proficiência 5 resolve sua parte da navegação, não as ações individuais dos acompanhantes.
```

**Separação recomendada:** Treinamento = planejar/replanejar a rota; Consumo Reduzido = saciedade; Fôlego de Mensageiro = autonomia de um bentô em cena de viagem; Estamina Olímpica = descontar Vigor quando houver custo; Mensageiro de Carga = transportar itens (ainda proposta local).

## Índice de revisão

A coluna de ação recomendada é uma proposta, não regra aprovada. O inventário ao fim traz o texto publicado integral, com as quebras normalizadas apenas nesta cópia.

### Aprimoramentos Fisicos · 19 perks · 3 carrosséis completos

| Perk | No portal | Ação recomendada |
|---|---|---|
| Reforço Muscular | carrossel 0/5 | O desconto genérico de 15% e +3% por nível diverge do texto local aprovado: desconto por movimento pago elegível; jamais no VIG de jutsu. |
| Salto Aprimorado | `\n` literal; carrossel 0/5 | Texto em metros e salto grátis fora de combate. Separar alcance, altura, custo e salto único. Piloto local não publicado. |
| Treinamento de Menssageiro | `\n` literal; carrossel 0/5 | Nome e quebra de linha errados. O texto zera VIG em viagem leve e reduz horas de descanso sem piso. Separar navegação de descontos e refeições. |
| Consumo Reduzido | `\n` literal; carrossel 0/5 | Manter saciedade e alimentos comuns. Não aumentar distância de bentô nem duplicar Fôlego de Mensageiro. |
| Consumo Otimizado | `\n` literal; carrossel 0/5 | Separar benefícios de consumíveis, efeitos nocivos e autonomia de bentô. Definir quais efeitos podem ser multiplicados. |
| Fôlego de Mensageiro | carrossel completo | Publicado como Fôlego de Mensageiro, cinco níveis. Ainda falta uma tabela de autonomia dos bentôs por rank. |
| Resistencia Corporal | `\n` literal; carrossel 0/5 | Defesa +1 por nível ainda diverge do aprovado local: reduzir 2/4/6/8/10 HP de cada impacto físico. |
| Levantamento de Peso | `\n` literal; valor em aberto; carrossel 0/5 | O texto contém X. Usar o limite de carga como referência, mas reservar a perk para erguer e sustentar; não aumentar FOR bruta. |
| Estamina Olímpica | carrossel completo | Cinco níveis publicados. Desconto de viagem pago; viagem que já custa zero não recebe desconto. |
| Regeneração Básica | `\n` literal; carrossel 0/5 | Explicitar HP por turno, CH por turno e lista de ferimentos leves. Conferir por que a cura requer Estamina Olímpica 2. |
| Vitalidade Continua | `\n` literal; carrossel 0/5 | Separar cura de HP em combate e fora, declarar se o nível 1 já inclui o primeiro incremento. Não confundir com repouso de VIG. |
| Recuperação de Folego | `\n` literal; carrossel 0/5 | Separar conversão ativa de CH em VIG, repouso e Estamina Militar; escrever custos e acúmulo nos cinco níveis. |
| Regeneração do Sabio | `\n` literal; carrossel 0/5 | O limiar de 80% faz cura comum fechar feridas graves. Definir ferimentos elegíveis, gatilho e frequência. |
| Força nos Ombros | `\n` literal; carrossel 0/5 | Separar sustentar acima do chão, com uma mão ou duas, de carga de viagem; fechar a base percentual. |
| O Exibido | `\n` literal; carrossel 0/5 | Separar erguer acima da cabeça de transportar carga. Definir se substitui Força nos Ombros e qual custo recebe desconto. |
| O Grande Golias | `\n` literal; carrossel 0/5 | A carga multiplicada pelo peso corporal é ativa com Chakra. Definir custo, janela e o que se pode fazer além de sustentar. |
| Resistencia de Aço | `\n` literal; carrossel 0/5 | Texto legado mistura concentração, postura e deslocamento. Usar limiar pós-mitigação e não anular controles explícitos; números em revisão. |
| Pele de Chakra | carrossel completo | Cinco níveis publicados. Distinguir mitigação do primeiro dano direto de Resistência de Aço e de outros revestimentos de concentração. |
| Postura Estoica | `\n` literal; carrossel 0/5 | Fixação ao chão, não mitigação de HP. Definir solo válido, empurrão, limiar e custo de manutenção. |

### Movimentação ofensiva · 22 perks · 3 carrosséis completos

| Perk | No portal | Ação recomendada |
|---|---|---|
| Pegada Básica | carrossel 0/5 | Distinguir iniciar a pegada de imobilizar/arremessar. Explicitar janela, confronto e mão disponível. |
| Imobilização | carrossel 0/5 | Definir quando a pegada se torna contenção, o que o alvo ainda pode fazer e como ele sai. |
| El Macho | valor em aberto; carrossel 0/5 | Ainda contém X% e Chakra. Usar 10 VIG, 20% fixos e a paralisia acordada; fechar duração 1 a 5 e publicar requisitos junto. |
| Imobilização Dolorosa | carrossel 0/5 | Não diz que dano é absorvido. Definir se é pressão sobre alvo ou mitigação do usuário e a condição de sucesso. |
| Atordoamento por Supressão | carrossel 0/5 | Poder mental é indeterminado. Declarar atributo, duração e se atrasa a ação ou impede totalmente; preservar resposta defensiva quando aplicável. |
| Punho Escanor | carrossel 0/5 | Definir necessidade de pegada prévia, o que imobilizar um membro impede e quando a mão fica ocupada. |
| Imobilização Negra | carrossel 0/5 | Dar função de trocar apoio/posição já em contenção; definir quando há novo confronto e evitar virar ação grátis. |
| Imobilização Acrobatica | carrossel 0/5 | Separar aproximação por salto de contenção; definir apoio, custo de movimento e a janela de guarda exposta. |
| Imobilização Aérea | carrossel 0/5 | Definir janela contra alvo no ar, alcance, aterrissagem e quando a contenção termina. |
| Quebra de Defesa Parcial | carrossel 0/5 | Definir modificador ou permissão concreta, duração e relação com a versão completa. |
| Mamilos Doloridos | carrossel 0/5 | Renomear para Pressão Dolorosa, com efeito de atraso no grid, custo e duração; evitar descrição imprópria. |
| Quebra de Defesa Completa | sem descrição; carrossel 0/5 | Sem texto. Definir perda de guarda após sucesso, com limite; não desativar todas as respostas automaticamente. |
| Projeção e Arremessos | carrossel 0/5 | Definir distância em casas, peso elegível, destino e consequência de falha, sem confundir com agarrar. |
| Coltra Golpe de Arremesso | carrossel 0/5 | Definir se reage a bloqueio ou a uma projeção; não disparar arremesso gratuito após qualquer bloqueio. |
| El Luchador | carrossel 0/5 | Separar dano e distância de projeção. Definir requisito de pegada, ganho por estágio e se substitui bônus prévio. |
| Uchi Mata | carrossel 0/5 | Definir como especialização de projeção, com condição de apoio e resultado no grid; posição por si só não concede nova ação. |
| Chutes Pesados | sem descrição; carrossel 0/5 | Sem texto no portal. Usar progressão de dano e chute com avanço do piloto, sem inventar deslocamento grátis. |
| Pés Marciais | sem descrição; carrossel 0/5 | Sem texto. Especializar controle de distância e retorno à guarda, não repetir o bônus de Chutes Pesados. |
| Pés de Chakra Esmagamento | sem descrição; carrossel 0/5 | Sem texto. Dar identidade de impacto/revestimento e decidir custo, condição de acerto e efeito contra guarda. |
| Punho Básico | carrossel completo | Cinco níveis. Preservar bônus uma vez por ação; conferir ligação com Punho Perfurante sem contar o mesmo golpe duas vezes. |
| Sequência de Punhos | carrossel completo | Cinco níveis. Preservar desempate de execução sem criar golpe, ação ou resposta extra. |
| Punho Perfurante | carrossel completo | Cinco níveis. Preservar custo de Chakra e redução de mitigação só em proteção compatível. |

### Movimentação Defensiva · 23 perks · 3 carrosséis completos

| Perk | No portal | Ação recomendada |
|---|---|---|
| Reflexos de Combate | carrossel completo | Cinco níveis. Preservar leitura como desempate sem segunda resposta. |
| Aparo de Mãos Nuas | `\n` literal; carrossel 0/5 | Confronto ainda usa Destreza e dano de colisão sem resolver regra atual. Definir proteção e consequência para cada lado. |
| Aparo Avançado | `\n` literal; carrossel 0/5 | O ganho em destreza e 10% de força não se encaixam diretamente no confronto atual. Definir vantagem sem dano gratuito. |
| Aparar o Aço | `\n` literal; carrossel 0/5 | Metade da Destreza e soma de bônus são regras antigas. Definir quando aparo desarmado de arma é elegível. |
| Punhos de Chakra Aparar | `\n` literal; carrossel 0/5 | Separar aparo de bloqueio. Consolidar abertura, custo de Chakra e regra de dano residual. |
| Aparar Projeteis | `\n` literal; carrossel 0/5 | Definir projétil compatível e interação com uma única resposta; o 10% CH legado precisa de base e custo explícito. |
| Repelimento Continuo | `\n` literal; carrossel 0/5 | Define custo em 10% sem dizer a base ou quantidade de respostas. Fixar manutenção, limite por rodada e interrupção. |
| Repelimento Pesado | `\n` literal; carrossel 0/5 | Definir classes de projétil, custo e confronto; não usar força do arremesso sem uma referência. |
| Repelimento de Ninjutsu | `\n` literal; carrossel 0/5 | Definir jutsu elegível e resultado de sucesso. Não anular todo Ninjutsu nem presumir novo ataque ou alvo. |
| Defesa Básica | carrossel completo | Cinco níveis. A mitigação se aplica a bloqueio parcial válido, não a ataque que não pode ser bloqueado. |
| Mantendo a Guarda | carrossel completo | Cinco níveis. Não transformar recuperação da guarda em ação que o jogador ganha sem ter slot disponível. |
| Punhos de Chakra: Bloqueio | carrossel 0/5 | O texto mistura 10% CH com destreza sem escala. Definir custo, resposta de bloqueio e o que não cobre. |
| Corpo de Chakra: Tanque de Guerra | carrossel 0/5 | Definir proteção ativa contra armas/projéteis, custo e concorrência com Pele de Chakra; não presumir acúmulo. |
| Esquiva Agil | sem descrição; carrossel 0/5 | Sem texto. Separar esquiva no lugar da resposta que consome deslocamento. |
| Esquiva Acrobatica | carrossel 0/5 | Chance de sucesso sem unidade. Definir obstáculo, apoio, espaço e se a esquiva gasta deslocamento. |
| Ás dos Ares | carrossel 0/5 | Distinguir ajuste no ar de ganhar altura e de criar outro impulso; exigir aterrissagem ou condição de saída. |
| Pé Alado | carrossel 0/5 | Custo por rank C não tem valor único. Vincular a ficha de técnica ou custo próprio e definir o número de impulsos. |
| Esquiva Terrestre | sem descrição; carrossel 0/5 | Sem texto. Vincular a uma casa de saída válida, custo de VIG e economia defensiva. |
| Derrapando | carrossel 0/5 | Definir superfície e distância da manobra, custo e se deixa o personagem no chão ou só muda posição. |
| Jogo de Pés | `\n` literal; carrossel 0/5 | Tratar mudança de posição e leitura da ameaça sem criar segunda oportunidade de movimento. |
| Aceleração | carrossel 0/5 | Definir custo de Chakra, passo máximo e slot de movimento; esclarecer se é ação ou resposta. |
| Mergulhador | sem descrição; carrossel 0/5 | Sem texto. Definir manobra de esquiva em água, sem incorporar respiração ou combate submerso automaticamente. |
| Guerreiro das Profundezas | sem descrição; carrossel 0/5 | Sem texto. Diferenciar manter controle/agir debaixo d'água de apenas mergulhar ou esquivar. |

### Bukijutsu · 15 perks · 1 carrosséis completos

| Perk | No portal | Ação recomendada |
|---|---|---|
| Estocada e Perfuracao | `\n` literal; carrossel 0/5 | Definir fundamento de execução e compatibilidade de arma; não duplicar o alcance da Estocada Distante. |
| Agulhada | `\n` literal; carrossel 0/5 | Não liberar todo o catálogo de armas leves só por usar agulha. Restringir técnicas compatíveis e efeito por estágio. |
| Estocada Distante | carrossel completo | Cinco níveis publicados. O nível 5 troca deslocamento por estocada básica, sem dar um passo adicional. |
| Guarda Basica | carrossel 0/5 | Só descreve a ideia. Definir ação de assumir guarda, efeito verificável e diferença da Defesa Básica. |
| Ambidestresia | `\n` literal; carrossel 0/5 | O nível 5 tem efeito, mas 1–4 não. Escrever níveis intermediários sem conceder ataque extra com duas mãos. |
| Aparar com Armas | `\n` literal; carrossel 0/5 | Definir resposta, arma compatível e resultado; vantagem por estágio não pode virar aparos ilimitados. |
| Passos de Duelista | `\n` literal; carrossel 0/5 | Destreza e Velocidade não quantificadas. Especificar reposicionamento já permitido ou desempate, não evasão extra. |
| Manuseio de Haste | `\n` literal; carrossel 0/5 | Texto idêntico ao de Cacetada. Reservar esta para fundamentos com haste, e a outra para impacto especializado. |
| Cacetada | `\n` literal; carrossel 0/5; requisito a conferir | Texto duplicado e há requisito sem ID legível. Conferir cadastro; dar efeito diferente de Manuseio de Haste. |
| Impulso Circular | `\n` literal; carrossel 0/5 | Separar a especialização de impacto da base de haste. Definir espaço de manobra e custo; não duplicar Cacetada. |
| Movimentos de Corte | `\n` literal; carrossel 0/5 | Definir execução de corte e quais armas servem; separar de lâmina longa e pequena. |
| Lamina Longa | `\n` literal; carrossel 0/5 | Explicitar o alcance da arma no grid, requisitos de espaço e o que cada nível muda. |
| Lamina Pequena | `\n` literal; carrossel 0/5 | Definir alcance e diferença em relação à longa pela ficha da arma e pelo uso da Skill, não por velocidade genérica. |
| Revestimento de Chakra | `\n` literal; carrossel 0/5 | Decidir custo e efeito por tipo de arma; não conceder dano, crítico e força juntos sem regra. |
| Atribuição de Caracterista | `\n` literal; carrossel 0/5 | Corrigir nome/texto e explicitar propriedade compatível, efeito após acerto e custo por uso ou manutenção. |

### Shurikenjutsu · 16 perks · 7 carrosséis completos

| Perk | No portal | Ação recomendada |
|---|---|---|
| Arremesso com Chakra | carrossel completo | Cinco níveis. Manter o revestimento aplicado após acerto e não aumentar munição. |
| Impulso de Projétil | carrossel completo | Cinco níveis. O impulso segue ficha da técnica e não dá projétil adicional. |
| Imbuição de Projétil | carrossel completo | Cinco níveis. A natureza compatível não dá efeito extra fora da ficha. |
| Arremessos Múltiplos | carrossel completo | Cinco níveis. Trocar projétil(is) por singular/plural natural e testar volume por mão com munição e custo. |
| Saraivada | carrossel completo | Cinco níveis. Declarar faixa e munição sem ultrapassar o limite de Arremessos Múltiplos. |
| Tempestade de Aço | carrossel completo | Cinco níveis. Cobertura não aumenta munição nem área fora do previsto na ficha. |
| Precisão | carrossel 0/5 | Acerto garantido em alvo imóvel contradiz cobertura, oposição e distância. Definir vantagem verificável com defesa válida. |
| Mira Básica | carrossel 0/5 | Definir o benefício contra alvo em movimento. Separar precisão e crítico de volume de projéteis. |
| Mira Intermediária | carrossel 0/5 | O legado promete acertar vários alvos sem penalidade. Separar mira em movimento de volume, já coberto por Arremessos Múltiplos. |
| Compensação do Ambiente | carrossel 0/5 | 70% + 5 pontos percentuais por nível tem base ambígua. Especificar efeito de cada estágio e o que cobertura não pode ignorar. |
| Interceptar Projeteis | carrossel 0/5 | Atualizar Destreza/Força para a matriz atual, com munição, reação e resultado de interceptação. |
| Precisão Indireta | carrossel 0/5 | Distinguir ricochete/redirecionamento com outro projétil de curva da Mira Avançada. Declarar munição e janela. |
| Mira Avançada | carrossel completo | Cinco níveis publicados. Dez casas na curva são o percurso total, não um adicional à trajetória reta. |
| Ponto Vital: Assassinato | carrossel 0/5 | Definir alvo imóvel, janela e resultado no sistema de dano do RPG; sem crítico automático. |
| Ponto Vital: Perseguição | carrossel 0/5 | Distinguir alvo em movimento de Assassinação; trocar destreza/força/crítico vagos por efeito de regra. |
| Ponto Vital: Massacre | carrossel 0/5 | A preparação pode cair cedo no piso de um turno. Definir custo por alvo e o ganho dos últimos estágios. |

## Textos atuais na íntegra · 95 perks compráveis

### Reforço Muscular

- **ID:** `reforco_muscular` · **Máximo:** 5
- **Caminho:** Fisico → Aprimoramentos Fisicos → Reforço Muscular
- **Requisitos estruturados:** nenhum explícito no cadastro
- **Diagnóstico:** O desconto genérico de 15% e +3% por nível diverge do texto local aprovado: desconto por movimento pago elegível; jamais no VIG de jutsu.

```text
Seu corpo se acostumou com grandes quantidades de exercícios contínuos.
Você gasta 15% a menos de estamina.
Para cada nível, você gasta 3% a menos de estamina
```

### Salto Aprimorado

- **ID:** `salto_aprimorado` · **Máximo:** 5
- **Caminho:** Fisico → Aprimoramentos Fisicos → Reforço Muscular → Salto Aprimorado
- **Requisitos estruturados:** Reforço Muscular 2
- **Diagnóstico:** Texto em metros e salto grátis fora de combate. Separar alcance, altura, custo e salto único. Piloto local não publicado.

```text
Você foi treinado para saltar tão alto quanto os ninjas normalmente o fazem, sem precisar de muito esforço.
Capaz de pular em telhados e árvores, e saltar entre eles sem gasto de estamina caso esteja fora de combate, e em velocidade normal.
Para cada nível nessa habilidade, seu salto aumenta em 3 metros. (Salto básico tem 5 metros).
```

### Treinamento de Menssageiro

- **ID:** `treinamento_de_menssageiro` · **Máximo:** 5
- **Caminho:** Fisico → Aprimoramentos Fisicos → Reforço Muscular → Salto Aprimorado → Treinamento de Menssageiro
- **Requisitos estruturados:** Salto Aprimorado 1
- **Diagnóstico:** Nome e quebra de linha errados. O texto zera VIG em viagem leve e reduz horas de descanso sem piso. Separar navegação de descontos e refeições.

```text
Você não gasta estamina em viagens caso mantenha um ritmo leve e não esteja carregando peso em excesso, além disso, só precisa parar para descansar uma vez por dia, caso não tenha tido outros esforços além da própria viajem.
A cada nível, reduz uma hora de descanso necessário por dia a fim de manter viagem.
```

### Consumo Reduzido

- **ID:** `consumo_reduzido` · **Máximo:** 5
- **Caminho:** Fisico → Aprimoramentos Fisicos → Reforço Muscular → Salto Aprimorado → Treinamento de Menssageiro → Consumo Reduzido
- **Requisitos estruturados:** Treinamento de Menssageiro 1
- **Diagnóstico:** Manter saciedade e alimentos comuns. Não aumentar distância de bentô nem duplicar Fôlego de Mensageiro.

```text
Seu corpo foi treinado a extrair nutrientes dos alimentos de forma otimizada.
Você consegue passar um dia inteiro sem se alimentar antes de ficar faminto e exausto. E apenas precisa consumir metade daquilo que as pessoas normalmente consomem para te manter de pé. 
A cada nível, consegue ficar mais 2 horas sem se alimentar antes de ficar exausto e faminto.
```

### Consumo Otimizado

- **ID:** `consumo_otimizado` · **Máximo:** 5
- **Caminho:** Fisico → Aprimoramentos Fisicos → Reforço Muscular → Salto Aprimorado → Treinamento de Menssageiro → Consumo Reduzido → Consumo Otimizado
- **Requisitos estruturados:** Consumo Reduzido 5
- **Diagnóstico:** Separar benefícios de consumíveis, efeitos nocivos e autonomia de bentô. Definir quais efeitos podem ser multiplicados.

```text
Seu corpo foi treinado para extrair nutrientes e substâncias de forma otimizada. 
Substâncias que passam pelo seu estômago tem seus efeitos amplificados em 10% (poções, pílulas, remédios). 
Porém, você se torna 10% menos resistente a venenos e substâncias nocivas.
Para cada nível, aumente os efeitos benéficos amplificados em 1% e diminua sua fraqueza a substâncias nocivas em 1%.
```

### Fôlego de Mensageiro

- **ID:** `treinado_com_pesos` · **Máximo:** 5
- **Caminho:** Fisico → Aprimoramentos Fisicos → Reforço Muscular → Salto Aprimorado → Treinamento de Menssageiro → Fôlego de Mensageiro
- **Requisitos estruturados:** Treinamento de Menssageiro 1
- **Diagnóstico:** Publicado como Fôlego de Mensageiro, cinco níveis. Ainda falta uma tabela de autonomia dos bentôs por rank.

```text
lvl 1 → Em uma entrega ou fuga prolongada, consuma um bentô de viagem de rank E para percorrer, antes da próxima pausa ou refeição, a mesma distância que o cenário atribui a um bentô de rank D. Use só um por trecho; a vantagem muda apenas a autonomia, não a velocidade, a cura nem o Vigor do item.
lvl 2 → Em uma entrega ou fuga prolongada, consuma um bentô de viagem de rank D para percorrer, antes da próxima pausa ou refeição, a mesma distância que o cenário atribui a um bentô de rank C. Use só um por trecho; a vantagem muda apenas a autonomia, não a velocidade, a cura nem o Vigor do item. As equivalências dos níveis anteriores continuam valendo.
lvl 3 → Em uma entrega ou fuga prolongada, consuma um bentô de viagem de rank C para percorrer, antes da próxima pausa ou refeição, a mesma distância que o cenário atribui a um bentô de rank B. Use só um por trecho; a vantagem muda apenas a autonomia, não a velocidade, a cura nem o Vigor do item. As equivalências dos níveis anteriores continuam valendo.
lvl 4 → Em uma entrega ou fuga prolongada, consuma um bentô de viagem de rank B para percorrer, antes da próxima pausa ou refeição, a mesma distância que o cenário atribui a um bentô de rank A. Use só um por trecho; a vantagem muda apenas a autonomia, não a velocidade, a cura nem o Vigor do item. As equivalências dos níveis anteriores continuam valendo.
lvl 5 → Em uma entrega ou fuga prolongada, consuma um bentô de viagem de rank A para percorrer, antes da próxima pausa ou refeição, a mesma distância que o cenário atribui a um bentô de rank S. Use só um por trecho; a vantagem muda apenas a autonomia, não a velocidade, a cura nem o Vigor do item. As equivalências dos níveis anteriores continuam valendo.
```

### Resistencia Corporal

- **ID:** `resistencia_corporal` · **Máximo:** 5
- **Caminho:** Fisico → Aprimoramentos Fisicos → Resistencia Corporal
- **Requisitos estruturados:** nenhum explícito no cadastro
- **Diagnóstico:** Defesa +1 por nível ainda diverge do aprovado local: reduzir 2/4/6/8/10 HP de cada impacto físico.

```text
Seus músculos se tornaram calejados e resistentes.
Para cada nível nessa habilidade, aumente sua defesa natural em 1.
```

### Levantamento de Peso

- **ID:** `levantamento_de_peso` · **Máximo:** 5
- **Caminho:** Fisico → Aprimoramentos Fisicos → Resistencia Corporal → Levantamento de Peso
- **Requisitos estruturados:** Resistencia Corporal 1
- **Diagnóstico:** O texto contém X. Usar o limite de carga como referência, mas reservar a perk para erguer e sustentar; não aumentar FOR bruta.

```text
Você treinou levantando pesos. 
Para cada nível nessa habilidade, aumente sua força máxima em X.
```

### Estamina Olímpica

- **ID:** `estamina_olimpica` · **Máximo:** 5
- **Caminho:** Fisico → Aprimoramentos Fisicos → Resistencia Corporal → Levantamento de Peso → Estamina Olímpica
- **Requisitos estruturados:** controle_de_energia_espiritual_basica 1
- **Diagnóstico:** Cinco níveis publicados. Desconto de viagem pago; viagem que já custa zero não recebe desconto.

```text
lvl 1 → Reduza em 5% o custo de Vigor dos deslocamentos prolongados fora de combate. Não acumule dois descontos no mesmo deslocamento; aplique o maior. Não altera repouso nem vale para jutsu.
lvl 2 → Reduza em 10% o custo de Vigor dos deslocamentos prolongados fora de combate. Não acumule dois descontos no mesmo deslocamento; aplique o maior. Não altera repouso nem vale para jutsu.
lvl 3 → Reduza em 15% o custo de Vigor dos deslocamentos prolongados fora de combate. Não acumule dois descontos no mesmo deslocamento; aplique o maior. Não altera repouso nem vale para jutsu.
lvl 4 → Reduza em 20% o custo de Vigor dos deslocamentos prolongados fora de combate. Não acumule dois descontos no mesmo deslocamento; aplique o maior. Não altera repouso nem vale para jutsu.
lvl 5 → Reduza em 25% o custo de Vigor dos deslocamentos prolongados fora de combate. Não acumule dois descontos no mesmo deslocamento; aplique o maior. Não altera repouso nem vale para jutsu.
```

### Regeneração Básica

- **ID:** `regeneracao_basica` · **Máximo:** 5
- **Caminho:** Fisico → Aprimoramentos Fisicos → Resistencia Corporal → Levantamento de Peso → Estamina Olímpica → Regeneração Básica
- **Requisitos estruturados:** controle_de_energia_espiritual_basica 1; fluxo_chakra 2; Estamina Olímpica 2
- **Diagnóstico:** Explicitar HP por turno, CH por turno e lista de ferimentos leves. Conferir por que a cura requer Estamina Olímpica 2.

```text
Capaz de concentrar seu chakra para curar ferimentos leves, hematomas e arranhões. 
Cada turno concentrado nessa habilidade consome 20% de seu chakra máximo para regenerar 5% de sua vida. Porém, cortes profundos, sangramentos, venenos e queimaduras não são curados. 
Essa habilidade não pode ser usada em conjunto com outra habilidade que requer concentração.
A cada nível, diminua o custo de chakra em 2%.
```

### Vitalidade Continua

- **ID:** `vitalidade_continua` · **Máximo:** 5
- **Caminho:** Fisico → Aprimoramentos Fisicos → Resistencia Corporal → Levantamento de Peso → Estamina Olímpica → Regeneração Básica → Vitalidade Continua
- **Requisitos estruturados:** controle_de_energia_espiritual_basica 2; Regeneração Básica 2
- **Diagnóstico:** Separar cura de HP em combate e fora, declarar se o nível 1 já inclui o primeiro incremento. Não confundir com repouso de VIG.

```text
Seu corpo se tornou capaz de se regenerar rapidamente de forma natural. 
Para cada turno em combate que você não sofrer dano, recupere 1% de sua vida máxima. Para cada turno em cena fora de combate, recupere 5%
O efeito dessa habilidade é anulado por qualquer tipo de avaria (veneno, sangramento, doença, queimadura, maldição.)
Para cada nível nessa habilidade, aumente a regeneração em 1%.
```

### Recuperação de Folego

- **ID:** `recuperacao_folego` · **Máximo:** 5
- **Caminho:** Fisico → Aprimoramentos Fisicos → Resistencia Corporal → Levantamento de Peso → Estamina Olímpica → Regeneração Básica → Vitalidade Continua → Recuperação de Folego
- **Requisitos estruturados:** controle_de_energia_espiritual_basica 3; fluxo_chakra 3; Vitalidade Continua 5
- **Diagnóstico:** Separar conversão ativa de CH em VIG, repouso e Estamina Militar; escrever custos e acúmulo nos cinco níveis.

```text
Capaz de concentrar chakra para restaurar sua estamina. 
Para cada turno que permanecer concentrando, regenera 10% da sua estamina máxima em troca de 15% de seu chakra máximo. 
Essa habilidade não pode ser usada junto de outra habilidade que requer concentração. 
Essa Habilidade acumula com suas outras fontes de regeneração de estamina.
Para cada nível, aumento o ganho de estamina em 1% e diminua o gasto de chakra em 1%.
```

### Regeneração do Sabio

- **ID:** `regeneracao_do_sabio` · **Máximo:** 5
- **Caminho:** Fisico → Aprimoramentos Fisicos → Resistencia Corporal → Levantamento de Peso → Estamina Olímpica → Regeneração Básica → Vitalidade Continua → Regeneração do Sabio
- **Requisitos estruturados:** Vitalidade Continua 5
- **Diagnóstico:** O limiar de 80% faz cura comum fechar feridas graves. Definir ferimentos elegíveis, gatilho e frequência.

```text
Seu corpo se regenera com afinco sobrenatural.
Quando uma ou mais regenerações de qualquer fonte lhe recuperar para 80% ou mais de vida, seus ferimentos profundos se fecham, os sangramentos cessam, as queimaduras regeneram, e órgãos vitais são restaurados para sua forma natural. 
Venenos e doenças NÃO são curados ou expelidos. 
Para cada nível nessa habilidade, diminua o valor de vida necessário para engatilha a regeneração automática em 2,5%.
```

### Força nos Ombros

- **ID:** `forca_nos_ombros` · **Máximo:** 5
- **Caminho:** Fisico → Aprimoramentos Fisicos → Resistencia Corporal → Levantamento de Peso → Força nos Ombros
- **Requisitos estruturados:** Levantamento de Peso 3
- **Diagnóstico:** Separar sustentar acima do chão, com uma mão ou duas, de carga de viagem; fechar a base percentual.

```text
Com seu treinamento de força, você se tornou capaz de erguer com as duas mãos e manter no ar, pessoas e objetos com o mesmo peso que você, sem demonstrar esforço.
E então, metade desse valor quando utiliza apenas uma mão.
Para cada nível, aumente esse valor em 10% do peso original (o peso de seu personagem).
```

### O Exibido

- **ID:** `o_exibido` · **Máximo:** 5
- **Caminho:** Fisico → Aprimoramentos Fisicos → Resistencia Corporal → Levantamento de Peso → Força nos Ombros → O Exibido
- **Requisitos estruturados:** Força nos Ombros 3
- **Diagnóstico:** Separar erguer acima da cabeça de transportar carga. Definir se substitui Força nos Ombros e qual custo recebe desconto.

```text
Você gasta metade da estamina necessária para levantar e erguer objetos e pessoas a cima de sua cabeça.
Também se tornou capaz de erguer uma pessoa ou objeto com o dobro do seu peso usando as duas mãos, e seu peso inteiro usando uma, sem demonstrar esforço.
Para cada nível, aumente o peso a ser erguido em 10%
Pré-requisito: Força nos Ombros Nível 5
```

### O Grande Golias

- **ID:** `o_grande_golias` · **Máximo:** 5
- **Caminho:** Fisico → Aprimoramentos Fisicos → Resistencia Corporal → Levantamento de Peso → Força nos Ombros → O Exibido → O Grande Golias
- **Requisitos estruturados:** O Exibido 3
- **Diagnóstico:** A carga multiplicada pelo peso corporal é ativa com Chakra. Definir custo, janela e o que se pode fazer além de sustentar.

```text
Você se tornou capaz de incrementar seu chakra em seus músculos e nas palmas de suas mãos, te tornando capaz de erguer uma pessoa ou objeto que tenha 5 vezes seu peso a cima da cabeça, apenas usando as duas mãos.
Para cada turno que permanece erguendo algo assim, você gasta 20% de seu chakra total.
Para cada nível, aumente em 10% o peso a ser carregado, e diminua o custo de chakra em 2%
Pré-requisito: O Exibido Nível 5
```

### Resistencia de Aço

- **ID:** `resistencia_de_aco` · **Máximo:** 5
- **Caminho:** Fisico → Aprimoramentos Fisicos → Resistencia Corporal → Levantamento de Peso → Resistencia de Aço
- **Requisitos estruturados:** Levantamento de Peso 1
- **Diagnóstico:** Texto legado mistura concentração, postura e deslocamento. Usar limiar pós-mitigação e não anular controles explícitos; números em revisão.

```text
Seu corpo calejado está acostumado com dor e esforço.
Um ataque que não cause 5% de sua vida máxima como dano direto não é capaz de quebrar sua concentração, te mover ou desfazer sua postura (exceto se for um arremesso), e você não demonstrará sofrimento ou esforço. (você ainda recebe o dano).
Para cada nível, aumente o valor do dano direto a ser resistido em 3%.
```

### Pele de Chakra

- **ID:** `pele_de_chakra` · **Máximo:** 5
- **Caminho:** Fisico → Aprimoramentos Fisicos → Resistencia Corporal → Levantamento de Peso → Resistencia de Aço → Pele de Chakra
- **Requisitos estruturados:** Resistencia de Aço 5; fluxo_chakra 2
- **Diagnóstico:** Cinco níveis publicados. Distinguir mitigação do primeiro dano direto de Resistência de Aço e de outros revestimentos de concentração.

```text
lvl 1 → Pague 10 Chakra para ativar e 5 Chakra nos turnos seguintes. Enquanto sustentar a técnica, reduza em até 2 HP o primeiro dano direto recebido na rodada. A proteção termina se perder a concentração ou não pagar a manutenção.
lvl 2 → Pague 10 Chakra para ativar e 5 Chakra nos turnos seguintes. Enquanto sustentar a técnica, reduza em até 4 HP o primeiro dano direto recebido na rodada. A proteção termina se perder a concentração ou não pagar a manutenção.
lvl 3 → Pague 10 Chakra para ativar e 5 Chakra nos turnos seguintes. Enquanto sustentar a técnica, reduza em até 6 HP o primeiro dano direto recebido na rodada. A proteção termina se perder a concentração ou não pagar a manutenção.
lvl 4 → Pague 10 Chakra para ativar e 5 Chakra nos turnos seguintes. Enquanto sustentar a técnica, reduza em até 8 HP o primeiro dano direto recebido na rodada. A proteção termina se perder a concentração ou não pagar a manutenção.
lvl 5 → Pague 10 Chakra para ativar e 5 Chakra nos turnos seguintes. Enquanto sustentar a técnica, reduza em até 10 HP o primeiro dano direto recebido na rodada. A proteção termina se perder a concentração ou não pagar a manutenção.
```

### Postura Estoica

- **ID:** `postura_estoica` · **Máximo:** 5
- **Caminho:** Fisico → Aprimoramentos Fisicos → Resistencia Corporal → Levantamento de Peso → Resistencia de Aço → Postura Estoica
- **Requisitos estruturados:** Resistencia de Aço 5; fluxo_chakra 2
- **Diagnóstico:** Fixação ao chão, não mitigação de HP. Definir solo válido, empurrão, limiar e custo de manutenção.

```text
Você é capaz de concentrar chakra nos pés criando aderência para se manter firme no mesmo lugar. 
Um ataque que não destrua o solo que me que está pisando, e que não cause 15% de sua vida máxima como dano direto, não consegue tirá-lo do lugar. 
Para cada turno que se manter concentrado, consome 5% de seu chakra máximo. 
Para cada nível, aumente valor do dano necessário para te mover em 3%.
Pré-requisito: Fluxo de Chakra
```

### Pegada Básica

- **ID:** `pegada_basica` · **Máximo:** 5
- **Caminho:** Fisico → Movimentação ofensiva → Agarroes / Grappling → Pegada Básica
- **Requisitos estruturados:** nenhum explícito no cadastro
- **Diagnóstico:** Distinguir iniciar a pegada de imobilizar/arremessar. Explicitar janela, confronto e mão disponível.

```text
Você aprendeu a se aproximar e segurar seus alvos, a fim de imobilizá-los ou arremessá-los
```

### Imobilização

- **ID:** `imobilizacao` · **Máximo:** 5
- **Caminho:** Fisico → Movimentação ofensiva → Agarroes / Grappling → Pegada Básica → Imobilização
- **Requisitos estruturados:** Pegada Básica 1
- **Diagnóstico:** Definir quando a pegada se torna contenção, o que o alvo ainda pode fazer e como ele sai.

```text
Você se aperfeiçoou em imobilizar os alvos que você agarra
```

### El Macho

- **ID:** `el_macho` · **Máximo:** 5
- **Caminho:** Fisico → Movimentação ofensiva → Agarroes / Grappling → Pegada Básica → Imobilização → El Macho
- **Requisitos estruturados:** Imobilização 1
- **Diagnóstico:** Ainda contém X% e Chakra. Usar 10 VIG, 20% fixos e a paralisia acordada; fechar duração 1 a 5 e publicar requisitos junto.

```text
Concentrando seu chakra, você fica por 2 turnos estoico a ataques inimigos, a fim de se perseguir e agarrar seu alvo sem se deixar parar.
Enquanto manter essa habilidade ativa, reduza todo o dano recebido em X% e gaste uma quantidade proporcional de chakra e estamina.
```

### Imobilização Dolorosa

- **ID:** `imobilizacao_dolorosa` · **Máximo:** 5
- **Caminho:** Fisico → Movimentação ofensiva → Agarroes / Grappling → Pegada Básica → Imobilização → Imobilização Dolorosa
- **Requisitos estruturados:** Imobilização 1
- **Diagnóstico:** Não diz que dano é absorvido. Definir se é pressão sobre alvo ou mitigação do usuário e a condição de sucesso.

```text
Absorve mais do dano que receberia se conseguir imobilizar o seu oponente
```

### Atordoamento por Supressão

- **ID:** `atordoamento_por_supressao` · **Máximo:** 5
- **Caminho:** Fisico → Movimentação ofensiva → Agarroes / Grappling → Pegada Básica → Imobilização → Imobilização Dolorosa → Atordoamento por Supressão
- **Requisitos estruturados:** Imobilização Dolorosa 1
- **Diagnóstico:** Poder mental é indeterminado. Declarar atributo, duração e se atrasa a ação ou impede totalmente; preservar resposta defensiva quando aplicável.

```text
Pessoas que possuírem um poder mental menor que a sua força, demoram 1 turno para lançarem seus ataques
```

### Punho Escanor

- **ID:** `punho_escanor` · **Máximo:** 5
- **Caminho:** Fisico → Movimentação ofensiva → Agarroes / Grappling → Pegada Básica → Imobilização → Imobilização Dolorosa → Punho Escanor
- **Requisitos estruturados:** Imobilização Dolorosa 1
- **Diagnóstico:** Definir necessidade de pegada prévia, o que imobilizar um membro impede e quando a mão fica ocupada.

```text
Você consegue imobilizar um membro do inimigo (mão, braço, pescoço, perna) com até o mesmo tamanho que você utilizando uma só mão
```

### Imobilização Negra

- **ID:** `imobilizacao_negra` · **Máximo:** 5
- **Caminho:** Fisico → Movimentação ofensiva → Agarroes / Grappling → Pegada Básica → Imobilização → Imobilização Negra
- **Requisitos estruturados:** Imobilização 1
- **Diagnóstico:** Dar função de trocar apoio/posição já em contenção; definir quando há novo confronto e evitar virar ação grátis.

```text
Permite que seu corpo se mova com mais agilidade circense, como uma cobra ardilosa para capturar o inimigo de formas inusitadas (troca a mão pelos pés, os pés pela mãos)
```

### Imobilização Acrobatica

- **ID:** `imobilizacao_acrobatica` · **Máximo:** 5
- **Caminho:** Fisico → Movimentação ofensiva → Agarroes / Grappling → Pegada Básica → Imobilização → Imobilização Negra → Imobilização Acrobatica
- **Requisitos estruturados:** Imobilização Negra 1
- **Diagnóstico:** Separar aproximação por salto de contenção; definir apoio, custo de movimento e a janela de guarda exposta.

```text
Te permite saltar e cair próximo ao inimigo, pegando em pontos de surpresa com braços ou pernas, entretanto, sua guarda fica totalmente aberta para outros ataques
```

### Imobilização Aérea

- **ID:** `imobilizacao_aerea` · **Máximo:** 5
- **Caminho:** Fisico → Movimentação ofensiva → Agarroes / Grappling → Pegada Básica → Imobilização → Imobilização Negra → Imobilização Aérea
- **Requisitos estruturados:** Imobilização Negra 1
- **Diagnóstico:** Definir janela contra alvo no ar, alcance, aterrissagem e quando a contenção termina.

```text
Consegue pegar o inimigo no ar, caso seja apenas um pulo simples, como zangief
```

### Quebra de Defesa Parcial

- **ID:** `quebra_de_defesa_parcial` · **Máximo:** 5
- **Caminho:** Fisico → Movimentação ofensiva → Agarroes / Grappling → Pegada Básica → Imobilização → Quebra de Defesa Parcial
- **Requisitos estruturados:** Imobilização 1
- **Diagnóstico:** Definir modificador ou permissão concreta, duração e relação com a versão completa.

```text
Seu agarrão desestabiliza a postura de seu adversário
```

### Mamilos Doloridos

- **ID:** `mamilos_doloridos` · **Máximo:** 5
- **Caminho:** Fisico → Movimentação ofensiva → Agarroes / Grappling → Pegada Básica → Imobilização → Quebra de Defesa Parcial → Mamilos Doloridos
- **Requisitos estruturados:** Quebra de Defesa Parcial 1
- **Diagnóstico:** Renomear para Pressão Dolorosa, com efeito de atraso no grid, custo e duração; evitar descrição imprópria.

```text
Você causa o apertão/torção na pele do oponente de uma forma dolorosa que causa um choque por todo o corpo, fazendo com que ele atrase sua movimentação
```

### Quebra de Defesa Completa

- **ID:** `quebra_de_defesa_completa` · **Máximo:** 5
- **Caminho:** Fisico → Movimentação ofensiva → Agarroes / Grappling → Pegada Básica → Imobilização → Quebra de Defesa Parcial → Mamilos Doloridos → Quebra de Defesa Completa
- **Requisitos estruturados:** Mamilos Doloridos 1
- **Diagnóstico:** Sem texto. Definir perda de guarda após sucesso, com limite; não desativar todas as respostas automaticamente.

```text
Sem descrição
```

### Projeção e Arremessos

- **ID:** `projecao_arremesso` · **Máximo:** 5
- **Caminho:** Fisico → Movimentação ofensiva → Agarroes / Grappling → Pegada Básica → Projeção e Arremessos
- **Requisitos estruturados:** Pegada Básica 1
- **Diagnóstico:** Definir distância em casas, peso elegível, destino e consequência de falha, sem confundir com agarrar.

```text
Para cada nível, maior a distância de arremesso de um oponente que você consegue erguer
```

### Coltra Golpe de Arremesso

- **ID:** `contra_golpe_de_arremesso` · **Máximo:** 5
- **Caminho:** Fisico → Movimentação ofensiva → Agarroes / Grappling → Pegada Básica → Projeção e Arremessos → Coltra Golpe de Arremesso
- **Requisitos estruturados:** Projeção e Arremessos 2
- **Diagnóstico:** Definir se reage a bloqueio ou a uma projeção; não disparar arremesso gratuito após qualquer bloqueio.

```text
Capaz de agarrar oponentes que você tenha bloqueado com sucesso, a fim de instantaneamente arremessa-los
```

### El Luchador

- **ID:** `el_luchador` · **Máximo:** 5
- **Caminho:** Fisico → Movimentação ofensiva → Agarroes / Grappling → Pegada Básica → Projeção e Arremessos → Coltra Golpe de Arremesso → El Luchador
- **Requisitos estruturados:** Coltra Golpe de Arremesso 1
- **Diagnóstico:** Separar dano e distância de projeção. Definir requisito de pegada, ganho por estágio e se substitui bônus prévio.

```text
Aumenta sua força para arremessos e projeções, assim como a distância viajada pelo alvo.
```

### Uchi Mata

- **ID:** `uchi_mata` · **Máximo:** 5
- **Caminho:** Fisico → Movimentação ofensiva → Agarroes / Grappling → Pegada Básica → Projeção e Arremessos → Uchi Mata
- **Requisitos estruturados:** Projeção e Arremessos 2
- **Diagnóstico:** Definir como especialização de projeção, com condição de apoio e resultado no grid; posição por si só não concede nova ação.

```text
O personagem invade a base do inimigo, elevando parcialmente o corpo antes da projeção.
```

### Chutes Pesados

- **ID:** `chutes_pesados` · **Máximo:** 5
- **Caminho:** Fisico → Movimentação ofensiva → Chutes Pesados
- **Requisitos estruturados:** nenhum explícito no cadastro
- **Diagnóstico:** Sem texto no portal. Usar progressão de dano e chute com avanço do piloto, sem inventar deslocamento grátis.

```text
Sem descrição
```

### Pés Marciais

- **ID:** `pes_marciais` · **Máximo:** 5
- **Caminho:** Fisico → Movimentação ofensiva → Chutes Pesados → Pés Marciais
- **Requisitos estruturados:** Chutes Pesados 1
- **Diagnóstico:** Sem texto. Especializar controle de distância e retorno à guarda, não repetir o bônus de Chutes Pesados.

```text
Sem descrição
```

### Pés de Chakra Esmagamento

- **ID:** `pes_de_chakra_esmagamento` · **Máximo:** 5
- **Caminho:** Fisico → Movimentação ofensiva → Chutes Pesados → Pés Marciais → Pés de Chakra Esmagamento
- **Requisitos estruturados:** Pés Marciais 1
- **Diagnóstico:** Sem texto. Dar identidade de impacto/revestimento e decidir custo, condição de acerto e efeito contra guarda.

```text
Sem descrição
```

### Punho Básico

- **ID:** `socos_pesados` · **Máximo:** 5
- **Caminho:** Fisico → Movimentação ofensiva → Punho Básico
- **Requisitos estruturados:** nenhum explícito no cadastro
- **Diagnóstico:** Cinco níveis. Preservar bônus uma vez por ação; conferir ligação com Punho Perfurante sem contar o mesmo golpe duas vezes.

```text
lvl 1 → Ao acertar um ataque de punho, some 1 HP ao dano-base antes da defesa. Aplica-se a socos comuns e a técnicas compatíveis, incluindo Punho Perfurante. O bônus entra uma vez por ação.
lvl 2 → Ao acertar um ataque de punho, some 2 HP ao dano-base antes da defesa. Aplica-se a socos comuns e a técnicas compatíveis, incluindo Punho Perfurante. O bônus entra uma vez por ação.
lvl 3 → Ao acertar um ataque de punho, some 3 HP ao dano-base antes da defesa. Aplica-se a socos comuns e a técnicas compatíveis, incluindo Punho Perfurante. O bônus entra uma vez por ação.
lvl 4 → Ao acertar um ataque de punho, some 4 HP ao dano-base antes da defesa. Aplica-se a socos comuns e a técnicas compatíveis, incluindo Punho Perfurante. O bônus entra uma vez por ação.
lvl 5 → Ao acertar um ataque de punho, some 5 HP ao dano-base antes da defesa. Aplica-se a socos comuns e a técnicas compatíveis, incluindo Punho Perfurante. O bônus entra uma vez por ação.
```

### Sequência de Punhos

- **ID:** `pugilista_agil` · **Máximo:** 5
- **Caminho:** Fisico → Movimentação ofensiva → Punho Básico → Sequência de Punhos
- **Requisitos estruturados:** Punho Básico 1
- **Diagnóstico:** Cinco níveis. Preservar desempate de execução sem criar golpe, ação ou resposta extra.

```text
lvl 1 → Use proficiência 1 no desempate de execução de um ataque de punho quando a matriz de confronto considerar a Skill. Mantenha a guarda após resolver a ação se o efeito recebido permitir. A sequência não concede golpes ou respostas extras.
lvl 2 → Use proficiência 2 no desempate de execução de um ataque de punho quando a matriz de confronto considerar a Skill. Mantenha a guarda após resolver a ação se o efeito recebido permitir. A sequência não concede golpes ou respostas extras.
lvl 3 → Use proficiência 3 no desempate de execução de um ataque de punho quando a matriz de confronto considerar a Skill. Mantenha a guarda após resolver a ação se o efeito recebido permitir. A sequência não concede golpes ou respostas extras.
lvl 4 → Use proficiência 4 no desempate de execução de um ataque de punho quando a matriz de confronto considerar a Skill. Mantenha a guarda após resolver a ação se o efeito recebido permitir. A sequência não concede golpes ou respostas extras.
lvl 5 → Use proficiência 5 no desempate de execução de um ataque de punho quando a matriz de confronto considerar a Skill. Mantenha a guarda após resolver a ação se o efeito recebido permitir. A sequência não concede golpes ou respostas extras.
```

### Punho Perfurante

- **ID:** `punhos_de_chakra_perfuracao` · **Máximo:** 5
- **Caminho:** Fisico → Movimentação ofensiva → Punho Básico → Sequência de Punhos → Punho Perfurante
- **Requisitos estruturados:** Sequência de Punhos 1
- **Diagnóstico:** Cinco níveis. Preservar custo de Chakra e redução de mitigação só em proteção compatível.

```text
lvl 1 → Declare a técnica antes do ataque e pague 5 CH. Resolva o acerto usando os fundamentos que possuir. Em acerto contra uma proteção que permita perfuração, reduza em até 1 HP a mitigação dessa proteção, até o mínimo de zero. Esquiva e bloqueio total continuam válidos. O efeito não aumenta dano contra alvo sem proteção.
lvl 2 → Declare a técnica antes do ataque e pague 5 CH. Resolva o acerto usando os fundamentos que possuir. Em acerto contra uma proteção que permita perfuração, reduza em até 2 HP a mitigação dessa proteção, até o mínimo de zero. Esquiva e bloqueio total continuam válidos. O efeito não aumenta dano contra alvo sem proteção.
lvl 3 → Declare a técnica antes do ataque e pague 5 CH. Resolva o acerto usando os fundamentos que possuir. Em acerto contra uma proteção que permita perfuração, reduza em até 3 HP a mitigação dessa proteção, até o mínimo de zero. Esquiva e bloqueio total continuam válidos. O efeito não aumenta dano contra alvo sem proteção.
lvl 4 → Declare a técnica antes do ataque e pague 5 CH. Resolva o acerto usando os fundamentos que possuir. Em acerto contra uma proteção que permita perfuração, reduza em até 4 HP a mitigação dessa proteção, até o mínimo de zero. Esquiva e bloqueio total continuam válidos. O efeito não aumenta dano contra alvo sem proteção.
lvl 5 → Declare a técnica antes do ataque e pague 5 CH. Resolva o acerto usando os fundamentos que possuir. Em acerto contra uma proteção que permita perfuração, reduza em até 5 HP a mitigação dessa proteção, até o mínimo de zero. Esquiva e bloqueio total continuam válidos. O efeito não aumenta dano contra alvo sem proteção.
```

### Reflexos de Combate

- **ID:** `reflexos_de_combate` · **Máximo:** 5
- **Caminho:** Fisico → Movimentação Defensiva → Reflexos de Combate
- **Requisitos estruturados:** nenhum explícito no cadastro
- **Diagnóstico:** Cinco níveis. Preservar leitura como desempate sem segunda resposta.

```text
lvl 1 → Use proficiência 1 no desempate da leitura de uma ameaça quando a matriz de confronto considerar a Skill. Escolha uma resposta defensiva disponível. A leitura não concede ação extra nem soma bônus de acerto, bloqueio ou mitigação ao teste da resposta.
lvl 2 → Use proficiência 2 no desempate da leitura de uma ameaça quando a matriz de confronto considerar a Skill. Escolha uma resposta defensiva disponível. A leitura não concede ação extra nem soma bônus de acerto, bloqueio ou mitigação ao teste da resposta.
lvl 3 → Use proficiência 3 no desempate da leitura de uma ameaça quando a matriz de confronto considerar a Skill. Escolha uma resposta defensiva disponível. A leitura não concede ação extra nem soma bônus de acerto, bloqueio ou mitigação ao teste da resposta.
lvl 4 → Use proficiência 4 no desempate da leitura de uma ameaça quando a matriz de confronto considerar a Skill. Escolha uma resposta defensiva disponível. A leitura não concede ação extra nem soma bônus de acerto, bloqueio ou mitigação ao teste da resposta.
lvl 5 → Use proficiência 5 no desempate da leitura de uma ameaça quando a matriz de confronto considerar a Skill. Escolha uma resposta defensiva disponível. A leitura não concede ação extra nem soma bônus de acerto, bloqueio ou mitigação ao teste da resposta.
```

### Aparo de Mãos Nuas

- **ID:** `aparo_de_maos_nuas` · **Máximo:** 5
- **Caminho:** Fisico → Movimentação Defensiva → Reflexos de Combate → Aparo de Mãos Nuas
- **Requisitos estruturados:** Reflexos de Combate 1
- **Diagnóstico:** Confronto ainda usa Destreza e dano de colisão sem resolver regra atual. Definir proteção e consequência para cada lado.

```text
Você se tornou capaz de interceptar golpes desarmados de oponentes a curta distância, golpeando-o ao mesmo para que seus ataques se colidam.
A manobra utiliza de sua destreza versus a destreza de seu adversário e o dano para ambos é com base na metade da força do ataque.
Quanto maior o nível, menor o dano recebido.
```

### Aparo Avançado

- **ID:** `aparo_avancado` · **Máximo:** 5
- **Caminho:** Fisico → Movimentação Defensiva → Reflexos de Combate → Aparo de Mãos Nuas → Aparo Avançado
- **Requisitos estruturados:** Aparo de Mãos Nuas 5
- **Diagnóstico:** O ganho em destreza e 10% de força não se encaixam diretamente no confronto atual. Definir vantagem sem dano gratuito.

```text
Você se tornou hábil em interceptar golpes desarmados de seus oponentes, os golpeando com mais precisão para colidir seus ataques.
Para cada nível, aumente sua destreza durante a manobra de aparar, e aumente em 10% a força na hora de somar o dano no membro do oponente.
```

### Aparar o Aço

- **ID:** `aparar_o_aco` · **Máximo:** 5
- **Caminho:** Fisico → Movimentação Defensiva → Reflexos de Combate → Aparo de Mãos Nuas → Aparo Avançado → Aparar o Aço
- **Requisitos estruturados:** Aparo Avançado 5
- **Diagnóstico:** Metade da Destreza e soma de bônus são regras antigas. Definir quando aparo desarmado de arma é elegível.

```text
Você se tornou hábil a ponto de conseguir usar seu corpo para aparar armas corpo a corpo, golpeando-as com suas mãos e pés para desviar sua trajetória. 
Use metade da sua destreza, somando todos seus bônus de aparo versus a destreza e maestria de seu adversário. Em caso de empate ou falha, você leva o dano inteiro.
A cada nível, reduza 10% do prejuízo em destreza que seria aplicado a você.
```

### Punhos de Chakra Aparar

- **ID:** `punhos_de_chakra_aparar` · **Máximo:** 5
- **Caminho:** Fisico → Movimentação Defensiva → Reflexos de Combate → Aparo de Mãos Nuas → Aparo Avançado → Aparar o Aço → Punhos de Chakra Aparar
- **Requisitos estruturados:** Aparar o Aço 5; fluxo_chakra 3
- **Diagnóstico:** Separar aparo de bloqueio. Consolidar abertura, custo de Chakra e regra de dano residual.

```text
Você aprendeu a concentrar chakra e seus membros, os fortalecendo a fim de aparar golpes de armas corpo a corpo com suas mãos e pés, sem se machucar.
Somando todos os bônus de aparo e força versus a destreza e maestria de seu oponente. 
Cada aparo requer 10% de seu chakra máximo.
Para cada nível, aumente sua destreza e sua força.
Pré-requisito: Aparar o Aço nível 5, Fluxo De Chakra
```

### Aparar Projeteis

- **ID:** `aparar_projeteis` · **Máximo:** 5
- **Caminho:** Fisico → Movimentação Defensiva → Reflexos de Combate → Aparo de Mãos Nuas → Aparo Avançado → Aparar o Aço → Punhos de Chakra Aparar → Aparar Projeteis
- **Requisitos estruturados:** Punhos de Chakra Aparar 1
- **Diagnóstico:** Definir projétil compatível e interação com uma única resposta; o 10% CH legado precisa de base e custo explícito.

```text
Ao concentrar seu chakra nos membros do seu corpo, você é capaz golpear projéteis sem machucar suas mãos, desviando seus trajetos.
Cada manobra de repelir projéteis custa 10% de seu chakra máximo.
Para cada nível, maior sua destreza em repelir projéteis.
```

### Repelimento Continuo

- **ID:** `repelimento_continuo` · **Máximo:** 5
- **Caminho:** Fisico → Movimentação Defensiva → Reflexos de Combate → Aparo de Mãos Nuas → Aparo Avançado → Aparar o Aço → Punhos de Chakra Aparar → Aparar Projeteis → Repelimento Continuo
- **Requisitos estruturados:** Aparar Projeteis 5
- **Diagnóstico:** Define custo em 10% sem dizer a base ou quantidade de respostas. Fixar manutenção, limite por rodada e interrupção.

```text
Ao concentrar seu chakra nos membros do seu corpo, você se torna capaz de golpear projéteis rapidamente em sequencia, sem machucar suas mãos, desviando suas trajetórias.
Consome 10% de chakra para cada turno que ficar com essa habilidade ativada.
Para cada nível, diminua em 1% o custo de chakra máximo para todas suas habilidades de Punhos de Chakra - Aparar
```

### Repelimento Pesado

- **ID:** `repelimento_pesado` · **Máximo:** 5
- **Caminho:** Fisico → Movimentação Defensiva → Reflexos de Combate → Aparo de Mãos Nuas → Aparo Avançado → Aparar o Aço → Punhos de Chakra Aparar → Aparar Projeteis → Repelimento Pesado
- **Requisitos estruturados:** Aparar Projeteis 1
- **Diagnóstico:** Definir classes de projétil, custo e confronto; não usar força do arremesso sem uma referência.

```text
Ao concentrar seu chakra em seu corpo, você se tornou capaz de golpear projéteis médios e pesados para desviar sua trajetória sem machucar suas mãos.
Sua força versus a força do arremesso.
Para cada nível, maior sua força em repelir projéteis
```

### Repelimento de Ninjutsu

- **ID:** `repelimento_de_ninjutsu` · **Máximo:** 5
- **Caminho:** Fisico → Movimentação Defensiva → Reflexos de Combate → Aparo de Mãos Nuas → Aparo Avançado → Aparar o Aço → Punhos de Chakra Aparar → Aparar Projeteis → Repelimento Pesado → Repelimento de Ninjutsu
- **Requisitos estruturados:** Repelimento Pesado 3
- **Diagnóstico:** Definir jutsu elegível e resultado de sucesso. Não anular todo Ninjutsu nem presumir novo ataque ou alvo.

```text
Você se tornou capaz de concentrar chakra em seus membros e golpear ninjutsus que estão ao seu alncance, pare repelilos, lançando-os para outras direções
(Não funciona contra ninjutsus cortantes, perfurantes)
```

### Defesa Básica

- **ID:** `defesa_basica` · **Máximo:** 5
- **Caminho:** Fisico → Movimentação Defensiva → Reflexos de Combate → Defesa Básica
- **Requisitos estruturados:** Reflexos de Combate 1
- **Diagnóstico:** Cinco níveis. A mitigação se aplica a bloqueio parcial válido, não a ataque que não pode ser bloqueado.

```text
lvl 1 → Assuma a guarda e use a defesa compatível com o golpe. Quando o resultado permitir bloqueio parcial, mitigue mais 1 HP, limitado ao dano restante. Aplique uma vez por resposta. Se a ameaça não for bloqueável, escolha outra resposta.
lvl 2 → Assuma a guarda e use a defesa compatível com o golpe. Quando o resultado permitir bloqueio parcial, mitigue mais 2 HP, limitado ao dano restante. Aplique uma vez por resposta. Se a ameaça não for bloqueável, escolha outra resposta.
lvl 3 → Assuma a guarda e use a defesa compatível com o golpe. Quando o resultado permitir bloqueio parcial, mitigue mais 3 HP, limitado ao dano restante. Aplique uma vez por resposta. Se a ameaça não for bloqueável, escolha outra resposta.
lvl 4 → Assuma a guarda e use a defesa compatível com o golpe. Quando o resultado permitir bloqueio parcial, mitigue mais 4 HP, limitado ao dano restante. Aplique uma vez por resposta. Se a ameaça não for bloqueável, escolha outra resposta.
lvl 5 → Assuma a guarda e use a defesa compatível com o golpe. Quando o resultado permitir bloqueio parcial, mitigue mais 5 HP, limitado ao dano restante. Aplique uma vez por resposta. Se a ameaça não for bloqueável, escolha outra resposta.
```

### Mantendo a Guarda

- **ID:** `mantendo_a_guarda` · **Máximo:** 5
- **Caminho:** Fisico → Movimentação Defensiva → Reflexos de Combate → Defesa Básica → Mantendo a Guarda
- **Requisitos estruturados:** Defesa Básica 1
- **Diagnóstico:** Cinco níveis. Não transformar recuperação da guarda em ação que o jogador ganha sem ter slot disponível.

```text
lvl 1 → Ao fim do turno, use sua ação disponível para reassumir a guarda após perder a postura.
lvl 2 → Inclui perda de postura após errar um golpe, desde que haja apoio firme e uma ação disponível.
lvl 3 → Inclui reposicionamento forçado. Reassuma a guarda após resolver o deslocamento e encontrar apoio firme.
lvl 4 → Inclui sair de um agarrão. Resolva primeiro a liberação e então use a ação disponível para reassumir a guarda.
lvl 5 → Uma vez por turno, ao fim de um reposicionamento voluntário, reassuma a guarda na própria ação de movimento se estiver livre para mudar de postura.
```

### Punhos de Chakra: Bloqueio

- **ID:** `punhos_de_chakra_bloqueio` · **Máximo:** 5
- **Caminho:** Fisico → Movimentação Defensiva → Reflexos de Combate → Defesa Básica → Mantendo a Guarda → Punhos de Chakra: Bloqueio
- **Requisitos estruturados:** fluxo_chakra 3; Mantendo a Guarda 1
- **Diagnóstico:** O texto mistura 10% CH com destreza sem escala. Definir custo, resposta de bloqueio e o que não cobre.

```text
Você se tornou capaz de concentrar seu chakra, e agora, pode usufruir de seuas habilidades defensivas para bloquear golpes com armas brancas.
Cada bloqueio gasta 10% do seu chakra
para cada nível, melhor sua destreza em bloquear ataques
```

### Corpo de Chakra: Tanque de Guerra

- **ID:** `corpo_de_chakra_tanque_de_guerra` · **Máximo:** 5
- **Caminho:** Fisico → Movimentação Defensiva → Reflexos de Combate → Defesa Básica → Mantendo a Guarda → Punhos de Chakra: Bloqueio → Corpo de Chakra: Tanque de Guerra
- **Requisitos estruturados:** Punhos de Chakra: Bloqueio 1
- **Diagnóstico:** Definir proteção ativa contra armas/projéteis, custo e concorrência com Pele de Chakra; não presumir acúmulo.

```text
Você se tornou capaz de concentrar chakra ao redor do seu corpo, enquanto toma uma postura defensiva. 
Golpes de arma branca e projéteis tem dificuldade de transpor sua defesa e seu chakra.
para cada turno, com essa habilidade ativa gaste 20% do seu chakra.
Não pode usar essa habilidade junto de outra habilidade que requer concentração.
Para cada nível, diminua 1% do custo de chakra
```

### Esquiva Agil

- **ID:** `esquiva_agil` · **Máximo:** 5
- **Caminho:** Fisico → Movimentação Defensiva → Reflexos de Combate → Esquiva Agil
- **Requisitos estruturados:** Reflexos de Combate 1
- **Diagnóstico:** Sem texto. Separar esquiva no lugar da resposta que consome deslocamento.

```text
Sem descrição.
```

### Esquiva Acrobatica

- **ID:** `esquiva_acrobatica` · **Máximo:** 5
- **Caminho:** Fisico → Movimentação Defensiva → Reflexos de Combate → Esquiva Agil → Esquiva Acrobatica
- **Requisitos estruturados:** Esquiva Agil 5
- **Diagnóstico:** Chance de sucesso sem unidade. Definir obstáculo, apoio, espaço e se a esquiva gasta deslocamento.

```text
Aumenta a chance de esquiva e sucesso de movimentos acrobáticos
```

### Ás dos Ares

- **ID:** `as_dos_ares` · **Máximo:** 5
- **Caminho:** Fisico → Movimentação Defensiva → Reflexos de Combate → Esquiva Agil → Esquiva Acrobatica → Ás dos Ares
- **Requisitos estruturados:** Esquiva Acrobatica 5
- **Diagnóstico:** Distinguir ajuste no ar de ganhar altura e de criar outro impulso; exigir aterrissagem ou condição de saída.

```text
Consegue saltar com graça e desviar de ataques de forma muito mais sutil
```

### Pé Alado

- **ID:** `pe_alado` · **Máximo:** 5
- **Caminho:** Fisico → Movimentação Defensiva → Reflexos de Combate → Esquiva Agil → Esquiva Acrobatica → Ás dos Ares → Pé Alado
- **Requisitos estruturados:** Ás dos Ares 3
- **Diagnóstico:** Custo por rank C não tem valor único. Vincular a ficha de técnica ou custo próprio e definir o número de impulsos.

```text
Gastando chakra referente a um ninjutsu rank C, consegue dar um passo em meio ao ar, para aumentar a sua direção aos céus ou desviar de alguma surpresa de forma inesperada
```

### Esquiva Terrestre

- **ID:** `esquiva_terrestre` · **Máximo:** 5
- **Caminho:** Fisico → Movimentação Defensiva → Reflexos de Combate → Esquiva Agil → Esquiva Terrestre
- **Requisitos estruturados:** Esquiva Agil 5
- **Diagnóstico:** Sem texto. Vincular a uma casa de saída válida, custo de VIG e economia defensiva.

```text
sem descrição
```

### Derrapando

- **ID:** `derrapando` · **Máximo:** 5
- **Caminho:** Fisico → Movimentação Defensiva → Reflexos de Combate → Esquiva Agil → Esquiva Terrestre → Derrapando
- **Requisitos estruturados:** Esquiva Terrestre 5
- **Diagnóstico:** Definir superfície e distância da manobra, custo e se deixa o personagem no chão ou só muda posição.

```text
consegue melhorar defesas deslizando pelo solo (como carrinhos ou derrapagens)
```

### Jogo de Pés

- **ID:** `jogo_de_pes` · **Máximo:** 5
- **Caminho:** Fisico → Movimentação Defensiva → Reflexos de Combate → Esquiva Agil → Esquiva Terrestre → Jogo de Pés
- **Requisitos estruturados:** Esquiva Terrestre 5
- **Diagnóstico:** Tratar mudança de posição e leitura da ameaça sem criar segunda oportunidade de movimento.

```text
Você calcula muito bem aonde pisa ao mesmo tempo que observa os passos de seu adversário, se tornando capaz de evitar golpes corpo a corpo com mais facilidade, apenas mudando o ritmo e local de seus passos.
para cada nível, melhore sua destreza em esquivas sem precisar se mover muito.
```

### Aceleração

- **ID:** `aceleracao` · **Máximo:** 5
- **Caminho:** Fisico → Movimentação Defensiva → Reflexos de Combate → Esquiva Agil → Esquiva Terrestre → Jogo de Pés → Aceleração
- **Requisitos estruturados:** Jogo de Pés 3
- **Diagnóstico:** Definir custo de Chakra, passo máximo e slot de movimento; esclarecer se é ação ou resposta.

```text
concentrando chakra, se tornou capaz de dar passos e pisada rápidas, para evitar ser atingindo;
```

### Mergulhador

- **ID:** `mergulhador` · **Máximo:** 5
- **Caminho:** Fisico → Movimentação Defensiva → Reflexos de Combate → Esquiva Agil → Mergulhador
- **Requisitos estruturados:** Esquiva Agil 5
- **Diagnóstico:** Sem texto. Definir manobra de esquiva em água, sem incorporar respiração ou combate submerso automaticamente.

```text
sem descrição
```

### Guerreiro das Profundezas

- **ID:** `guerreiro_das_profundezas ` · **Máximo:** 5
- **Caminho:** Fisico → Movimentação Defensiva → Reflexos de Combate → Esquiva Agil → Mergulhador → Guerreiro das Profundezas
- **Requisitos estruturados:** Mergulhador 4
- **Diagnóstico:** Sem texto. Diferenciar manter controle/agir debaixo d'água de apenas mergulhar ou esquivar.

```text
sem descrição.
```

### Estocada e Perfuracao

- **ID:** `estocada_perfucao` · **Máximo:** 5
- **Caminho:** Fisico → Bukijutsu → Estocada e Perfuracao
- **Requisitos estruturados:** nenhum explícito no cadastro
- **Diagnóstico:** Definir fundamento de execução e compatibilidade de arma; não duplicar o alcance da Estocada Distante.

```text
Você aprendeu a manusear armas a fim de utilizar sua ponta para golpear seus adversários. 
Tanto armas longas quanto armas pequenas, e até mesmo armas improvisadas.
A cada nível, melhor sua velocidade e maestria no manuseio.
```

### Agulhada

- **ID:** `agulhada` · **Máximo:** 5
- **Caminho:** Fisico → Bukijutsu → Estocada e Perfuracao → Agulhada
- **Requisitos estruturados:** Estocada e Perfuracao 5
- **Diagnóstico:** Não liberar todo o catálogo de armas leves só por usar agulha. Restringir técnicas compatíveis e efeito por estágio.

```text
Você se especializou em utilizar senbons e agulhas diversas em combate corpo a corpo. 
Pode usufruir de todas as habilidades que envolvem armas leves e pequenas enquanto manuseia a agulha.
```

### Estocada Distante

- **ID:** `estocada_distante` · **Máximo:** 5
- **Caminho:** Fisico → Bukijutsu → Estocada e Perfuracao → Estocada Distante
- **Requisitos estruturados:** Estocada e Perfuracao 3
- **Diagnóstico:** Cinco níveis publicados. O nível 5 troca deslocamento por estocada básica, sem dar um passo adicional.

```text
lvl 1 → Faça estocadas com haste longa a até 2 casas.
lvl 2 → Se houver espaço para manobrar, também pode estocar um alvo adjacente. Mantém os benefícios anteriores e o custo normal da estocada.
lvl 3 → Aumente o alcance máximo da estocada com haste longa para 3 casas. Mantém os benefícios anteriores e o custo normal da estocada.
lvl 4 → Ignore cobertura leve parcial se ainda houver linha de ataque. Cobertura total continua bloqueando. Mantém os benefícios anteriores e o custo normal da estocada.
lvl 5 → Uma vez por turno, faça uma estocada básica com haste no lugar do deslocamento, preservando a ação principal. Essa troca não move, não dá reação extra e não executa técnica composta. Mantém os benefícios anteriores e o custo normal da estocada.
```

### Guarda Basica

- **ID:** `guarda_basica` · **Máximo:** 5
- **Caminho:** Fisico → Bukijutsu → Guarda Basica
- **Requisitos estruturados:** nenhum explícito no cadastro
- **Diagnóstico:** Só descreve a ideia. Definir ação de assumir guarda, efeito verificável e diferença da Defesa Básica.

```text
Você aprendeu o básico de postura defensiva enquanto empunha uma arma, seja ela real ou improvisada.
```

### Ambidestresia

- **ID:** `ambidestresia` · **Máximo:** 5
- **Caminho:** Fisico → Bukijutsu → Guarda Basica → Ambidestresia
- **Requisitos estruturados:** Guarda Basica 1
- **Diagnóstico:** O nível 5 tem efeito, mas 1–4 não. Escrever níveis intermediários sem conceder ataque extra com duas mãos.

```text
Você se tornou capaz de manusear armas com ambas as mãos, com tanto que tenha força e tamanho para manuseá-las.
Quanto maior o nível, maior a velocidade e maestria com a mão inábil. No quinto nível, ela se torna tão boa quanto a hábil.
```

### Aparar com Armas

- **ID:** `aparar_com_armas` · **Máximo:** 5
- **Caminho:** Fisico → Bukijutsu → Guarda Basica → Aparar com Armas
- **Requisitos estruturados:** Guarda Basica 4
- **Diagnóstico:** Definir resposta, arma compatível e resultado; vantagem por estágio não pode virar aparos ilimitados.

```text
Você se tornou hábil o suficiente para aparar ataques corpo a corpo enquanto manuseia uma arma, a colocando na frente do ataque de um adversário para desviar sua trajetória.
Quanto maior o nível, maior sua velocidade na hora de aparar um ataque corpo a corpo.
```

### Passos de Duelista

- **ID:** `passos_duelista` · **Máximo:** 5
- **Caminho:** Fisico → Bukijutsu → Guarda Basica → Passos de Duelista
- **Requisitos estruturados:** Guarda Basica 1
- **Diagnóstico:** Destreza e Velocidade não quantificadas. Especificar reposicionamento já permitido ou desempate, não evasão extra.

```text
Você se tornou capaz de prestar atenção nos seus passos e nos passos de seu adversário, aumentando sua chance de prever seus recuos e investidas armadas.
Para cada nível, maior sua Destreza e Velocidade para esquivas, recuos e avanços.
```

### Manuseio de Haste

- **ID:** `manuseio_haste` · **Máximo:** 5
- **Caminho:** Fisico → Bukijutsu → Manuseio de Haste
- **Requisitos estruturados:** nenhum explícito no cadastro
- **Diagnóstico:** Texto idêntico ao de Cacetada. Reservar esta para fundamentos com haste, e a outra para impacto especializado.

```text
Você aprendeu a golpear seus inimigos com o torque da haste de uma arma. 
Até mesmo de armas improvisadas.
```

### Cacetada

- **ID:** `cacetada` · **Máximo:** 5
- **Caminho:** Fisico → Bukijutsu → Manuseio de Haste → Cacetada
- **Requisitos estruturados:** Manuseio de Haste; entrada sem ID legível (a conferir)
- **Diagnóstico:** Texto duplicado e há requisito sem ID legível. Conferir cadastro; dar efeito diferente de Manuseio de Haste.

```text
Você aprendeu a golpear seus inimigos com o torque da haste de uma arma. 
Até mesmo de armas improvisadas.
```

### Impulso Circular

- **ID:** `impulso_circular` · **Máximo:** 5
- **Caminho:** Fisico → Bukijutsu → Manuseio de Haste → Impulso Circular
- **Requisitos estruturados:** Manuseio de Haste 3
- **Diagnóstico:** Separar a especialização de impacto da base de haste. Definir espaço de manobra e custo; não duplicar Cacetada.

```text
Você se especializou em aproveitar do torque da haste de sua arma para gerar velocidade e impulso. Seus movimentos consistem em rotacionar a haste em volta de seu corpo para golpear o oponente com maior velocidade e precisão.
(Apenas com armas de Haste LEVES)
A cada nível, maior velocidade e precisão.
```

### Movimentos de Corte

- **ID:** `movimento_corte` · **Máximo:** 5
- **Caminho:** Fisico → Bukijutsu → Movimentos de Corte
- **Requisitos estruturados:** nenhum explícito no cadastro
- **Diagnóstico:** Definir execução de corte e quais armas servem; separar de lâmina longa e pequena.

```text
Você aprendeu a manusear armas a fim de cortar seus adversários. Até mesmo armas improvisadas.
A cada nível, maior sua velocidade e maestria no manuseio.
```

### Lamina Longa

- **ID:** `lamina_longa` · **Máximo:** 5
- **Caminho:** Fisico → Bukijutsu → Movimentos de Corte → Lamina Longa
- **Requisitos estruturados:** Movimentos de Corte 2
- **Diagnóstico:** Explicitar o alcance da arma no grid, requisitos de espaço e o que cada nível muda.

```text
Você se especializou em cortes utilizando armas longas.
Seu alcance é maior e os cortes são mais profundos, em troca da velocidade.
A cada nível, maior a velocidade e precisão.
(Espadas longas, Katanas, etc)
```

### Lamina Pequena

- **ID:** `lamina_pequena` · **Máximo:** 5
- **Caminho:** Fisico → Bukijutsu → Movimentos de Corte → Lamina Pequena
- **Requisitos estruturados:** Movimentos de Corte 1
- **Diagnóstico:** Definir alcance e diferença em relação à longa pela ficha da arma e pelo uso da Skill, não por velocidade genérica.

```text
Você se especializou na utilização de lâminas curtas. 
Seus golpes tem um alcance menor, mas são mais ágeis e precisos.
A cada nível, maior a velocidade e precisão.
(Kunais, espadas curtas e facas)
```

### Revestimento de Chakra

- **ID:** `revestimento_chakra` · **Máximo:** 5
- **Caminho:** Fisico → Bukijutsu → Revestimento de Chakra
- **Requisitos estruturados:** nenhum explícito no cadastro
- **Diagnóstico:** Decidir custo e efeito por tipo de arma; não conceder dano, crítico e força juntos sem regra.

```text
Você se tornou capaz de colocar seu chakra em qualquer arma. Lâminas e pontas se tornam mais afiadas e penetrantes, hastes se tornam mais resistentes, e partes contundentes ficam mais duras e acertam com mais força.
Para cada nível, maior o dano, chance de crítico, e força de seus ataques.
Pré-requisito: Fluxo de Chakra
```

### Atribuição de Caracterista

- **ID:** `atibuicao_caracteristica` · **Máximo:** 5
- **Caminho:** Fisico → Bukijutsu → Revestimento de Chakra → Atribuição de Caracterista
- **Requisitos estruturados:** Revestimento de Chakra 1; fluxo_chakra 5
- **Diagnóstico:** Corrigir nome/texto e explicitar propriedade compatível, efeito após acerto e custo por uso ou manutenção.

```text
Você se tornou capaz de adicionar a característica do seu charka a arma que está empunhando.
Seus golpes e movimentos passam a levar a caraterística do seu chakra em cada um de seus movimentos. 
A cada nível, maior a magnitude de sua característica.
Pré-requisito: Fluxo de Chakra, alguma característica de chakra.
(katon, fuuton, raiton etc)
```

### Arremesso com Chakra

- **ID:** `shurikenjutsu_com_chakra` · **Máximo:** 5
- **Caminho:** Fisico → Shurikenjutsu → Arremesso com Chakra
- **Requisitos estruturados:** fluxo_chakra 2
- **Diagnóstico:** Cinco níveis. Manter o revestimento aplicado após acerto e não aumentar munição.

```text
lvl 1 → Revestir um projétil compatível exige o custo indicado na técnica. Use proficiência 1 na execução do revestimento quando a matriz considerar a Skill. Resolva o efeito do revestimento após o acerto. A quantidade de projéteis só muda com uma técnica ou Skill de arremesso múltiplo.
lvl 2 → Revestir um projétil compatível exige o custo indicado na técnica. Use proficiência 2 na execução do revestimento quando a matriz considerar a Skill. Resolva o efeito do revestimento após o acerto. A quantidade de projéteis só muda com uma técnica ou Skill de arremesso múltiplo.
lvl 3 → Revestir um projétil compatível exige o custo indicado na técnica. Use proficiência 3 na execução do revestimento quando a matriz considerar a Skill. Resolva o efeito do revestimento após o acerto. A quantidade de projéteis só muda com uma técnica ou Skill de arremesso múltiplo.
lvl 4 → Revestir um projétil compatível exige o custo indicado na técnica. Use proficiência 4 na execução do revestimento quando a matriz considerar a Skill. Resolva o efeito do revestimento após o acerto. A quantidade de projéteis só muda com uma técnica ou Skill de arremesso múltiplo.
lvl 5 → Revestir um projétil compatível exige o custo indicado na técnica. Use proficiência 5 na execução do revestimento quando a matriz considerar a Skill. Resolva o efeito do revestimento após o acerto. A quantidade de projéteis só muda com uma técnica ou Skill de arremesso múltiplo.
```

### Impulso de Projétil

- **ID:** `aceleracao_de_chakra` · **Máximo:** 5
- **Caminho:** Fisico → Shurikenjutsu → Arremesso com Chakra → Impulso de Projétil
- **Requisitos estruturados:** Arremesso com Chakra 1
- **Diagnóstico:** Cinco níveis. O impulso segue ficha da técnica e não dá projétil adicional.

```text
lvl 1 → Aplique impulso ao projétil revestido conforme a técnica. Use proficiência 1 para desempatar a execução do impulso. Velocidade, alcance e impacto seguem a ficha da técnica. O impulso não acrescenta projéteis.
lvl 2 → Aplique impulso ao projétil revestido conforme a técnica. Use proficiência 2 para desempatar a execução do impulso. Velocidade, alcance e impacto seguem a ficha da técnica. O impulso não acrescenta projéteis.
lvl 3 → Aplique impulso ao projétil revestido conforme a técnica. Use proficiência 3 para desempatar a execução do impulso. Velocidade, alcance e impacto seguem a ficha da técnica. O impulso não acrescenta projéteis.
lvl 4 → Aplique impulso ao projétil revestido conforme a técnica. Use proficiência 4 para desempatar a execução do impulso. Velocidade, alcance e impacto seguem a ficha da técnica. O impulso não acrescenta projéteis.
lvl 5 → Aplique impulso ao projétil revestido conforme a técnica. Use proficiência 5 para desempatar a execução do impulso. Velocidade, alcance e impacto seguem a ficha da técnica. O impulso não acrescenta projéteis.
```

### Imbuição de Projétil

- **ID:** `imbuir_caracteristicas` · **Máximo:** 5
- **Caminho:** Fisico → Shurikenjutsu → Arremesso com Chakra → Impulso de Projétil → Imbuição de Projétil
- **Requisitos estruturados:** Impulso de Projétil 1
- **Diagnóstico:** Cinco níveis. A natureza compatível não dá efeito extra fora da ficha.

```text
lvl 1 → Imbua um projétil revestido com uma natureza ou propriedade que o ninja controle. Declare qual efeito compatível será aplicado e pague o custo de cada projétil imbuído conforme a ficha. Use proficiência 1 no desempate da imbuição. A natureza não muda a quantidade de projéteis.
lvl 2 → Imbua um projétil revestido com uma natureza ou propriedade que o ninja controle. Declare qual efeito compatível será aplicado e pague o custo de cada projétil imbuído conforme a ficha. Use proficiência 2 no desempate da imbuição. A natureza não muda a quantidade de projéteis.
lvl 3 → Imbua um projétil revestido com uma natureza ou propriedade que o ninja controle. Declare qual efeito compatível será aplicado e pague o custo de cada projétil imbuído conforme a ficha. Use proficiência 3 no desempate da imbuição. A natureza não muda a quantidade de projéteis.
lvl 4 → Imbua um projétil revestido com uma natureza ou propriedade que o ninja controle. Declare qual efeito compatível será aplicado e pague o custo de cada projétil imbuído conforme a ficha. Use proficiência 4 no desempate da imbuição. A natureza não muda a quantidade de projéteis.
lvl 5 → Imbua um projétil revestido com uma natureza ou propriedade que o ninja controle. Declare qual efeito compatível será aplicado e pague o custo de cada projétil imbuído conforme a ficha. Use proficiência 5 no desempate da imbuição. A natureza não muda a quantidade de projéteis.
```

### Arremessos Múltiplos

- **ID:** `tiros_multiplos` · **Máximo:** 5
- **Caminho:** Fisico → Shurikenjutsu → Arremessos Múltiplos
- **Requisitos estruturados:** nenhum explícito no cadastro
- **Diagnóstico:** Cinco níveis. Trocar projétil(is) por singular/plural natural e testar volume por mão com munição e custo.

```text
lvl 1 → Faça um arremesso múltiplo com até 1 projétil(is) por mão disponível. Declare munição e distribuição antes do ataque. Use a resolução de cada projétil conforme a ficha. A habilidade aumenta o volume do arremesso, sem dar bônus de precisão nem imbuir Chakra.
lvl 2 → Faça um arremesso múltiplo com até 2 projétil(is) por mão disponível. Declare munição e distribuição antes do ataque. Use a resolução de cada projétil conforme a ficha. A habilidade aumenta o volume do arremesso, sem dar bônus de precisão nem imbuir Chakra.
lvl 3 → Faça um arremesso múltiplo com até 3 projétil(is) por mão disponível. Declare munição e distribuição antes do ataque. Use a resolução de cada projétil conforme a ficha. A habilidade aumenta o volume do arremesso, sem dar bônus de precisão nem imbuir Chakra.
lvl 4 → Faça um arremesso múltiplo com até 4 projétil(is) por mão disponível. Declare munição e distribuição antes do ataque. Use a resolução de cada projétil conforme a ficha. A habilidade aumenta o volume do arremesso, sem dar bônus de precisão nem imbuir Chakra.
lvl 5 → Faça um arremesso múltiplo com até 5 projétil(is) por mão disponível. Declare munição e distribuição antes do ataque. Use a resolução de cada projétil conforme a ficha. A habilidade aumenta o volume do arremesso, sem dar bônus de precisão nem imbuir Chakra.
```

### Saraivada

- **ID:** `saraivada` · **Máximo:** 5
- **Caminho:** Fisico → Shurikenjutsu → Arremessos Múltiplos → Saraivada
- **Requisitos estruturados:** Arremessos Múltiplos 1
- **Diagnóstico:** Cinco níveis. Declarar faixa e munição sem ultrapassar o limite de Arremessos Múltiplos.

```text
lvl 1 → Use Arremessos Múltiplos para concentrar os projéteis em uma faixa do terreno. Declare a faixa, a munição e quem pode ser atingido. Use proficiência 1 para desempatar a execução da cobertura. O limite de projéteis continua sendo o de Arremessos Múltiplos.
lvl 2 → Use Arremessos Múltiplos para concentrar os projéteis em uma faixa do terreno. Declare a faixa, a munição e quem pode ser atingido. Use proficiência 2 para desempatar a execução da cobertura. O limite de projéteis continua sendo o de Arremessos Múltiplos.
lvl 3 → Use Arremessos Múltiplos para concentrar os projéteis em uma faixa do terreno. Declare a faixa, a munição e quem pode ser atingido. Use proficiência 3 para desempatar a execução da cobertura. O limite de projéteis continua sendo o de Arremessos Múltiplos.
lvl 4 → Use Arremessos Múltiplos para concentrar os projéteis em uma faixa do terreno. Declare a faixa, a munição e quem pode ser atingido. Use proficiência 4 para desempatar a execução da cobertura. O limite de projéteis continua sendo o de Arremessos Múltiplos.
lvl 5 → Use Arremessos Múltiplos para concentrar os projéteis em uma faixa do terreno. Declare a faixa, a munição e quem pode ser atingido. Use proficiência 5 para desempatar a execução da cobertura. O limite de projéteis continua sendo o de Arremessos Múltiplos.
```

### Tempestade de Aço

- **ID:** `tempestade_de_aco` · **Máximo:** 5
- **Caminho:** Fisico → Shurikenjutsu → Arremessos Múltiplos → Saraivada → Tempestade de Aço
- **Requisitos estruturados:** Saraivada 1
- **Diagnóstico:** Cinco níveis. Cobertura não aumenta munição nem área fora do previsto na ficha.

```text
lvl 1 → Distribua uma saraivada avançada pelas direções permitidas na ficha, declarando a quantidade por direção. Use proficiência 1 no desempate da execução sob pressão. A área, as defesas e o gasto de munição seguem a ficha. A progressão não aumenta o limite de projéteis.
lvl 2 → Distribua uma saraivada avançada pelas direções permitidas na ficha, declarando a quantidade por direção. Use proficiência 2 no desempate da execução sob pressão. A área, as defesas e o gasto de munição seguem a ficha. A progressão não aumenta o limite de projéteis.
lvl 3 → Distribua uma saraivada avançada pelas direções permitidas na ficha, declarando a quantidade por direção. Use proficiência 3 no desempate da execução sob pressão. A área, as defesas e o gasto de munição seguem a ficha. A progressão não aumenta o limite de projéteis.
lvl 4 → Distribua uma saraivada avançada pelas direções permitidas na ficha, declarando a quantidade por direção. Use proficiência 4 no desempate da execução sob pressão. A área, as defesas e o gasto de munição seguem a ficha. A progressão não aumenta o limite de projéteis.
lvl 5 → Distribua uma saraivada avançada pelas direções permitidas na ficha, declarando a quantidade por direção. Use proficiência 5 no desempate da execução sob pressão. A área, as defesas e o gasto de munição seguem a ficha. A progressão não aumenta o limite de projéteis.
```

### Precisão

- **ID:** `precisao` · **Máximo:** 5
- **Caminho:** Fisico → Shurikenjutsu → Precisão
- **Requisitos estruturados:** nenhum explícito no cadastro
- **Diagnóstico:** Acerto garantido em alvo imóvel contradiz cobertura, oposição e distância. Definir vantagem verificável com defesa válida.

```text
Você se tornou capaz de sempre acertar projéteis que dispara/arremessa contra alvos IMÓVEIS.
Para cada nível, aumenta a Destreza durante disparo/arremesso.
```

### Mira Básica

- **ID:** `mira_basica` · **Máximo:** 5
- **Caminho:** Fisico → Shurikenjutsu → Precisão → Mira Básica
- **Requisitos estruturados:** Precisão 1
- **Diagnóstico:** Definir o benefício contra alvo em movimento. Separar precisão e crítico de volume de projéteis.

```text
Você se tornou capaz de focar sua atenção em alvos em movimento, conseguindo acertá-los com mais facilidade.
Para cada nível, aumenta sua destreza e chance de crítico durante os disparos.
```

### Mira Intermediária

- **ID:** `mira_intermediaria` · **Máximo:** 5
- **Caminho:** Fisico → Shurikenjutsu → Precisão → Mira Básica → Mira Intermediária
- **Requisitos estruturados:** Mira Básica 5
- **Diagnóstico:** O legado promete acertar vários alvos sem penalidade. Separar mira em movimento de volume, já coberto por Arremessos Múltiplos.

```text
Sua mira se tornou treinada e precisa, e agora você consegue disparar/arremessar projéteis em mais de um alvo ao mesmo tempo, sem nenhuma penalidade (mesmo que os alvos estejam em movimento).
Para cada nível, aumenta sua destreza e força durante o disparo.
```

### Compensação do Ambiente

- **ID:** `compensacao_do_ambiente` · **Máximo:** 5
- **Caminho:** Fisico → Shurikenjutsu → Precisão → Mira Básica → Mira Intermediária → Compensação do Ambiente
- **Requisitos estruturados:** Mira Intermediária 1
- **Diagnóstico:** 70% + 5 pontos percentuais por nível tem base ambígua. Especificar efeito de cada estágio e o que cobertura não pode ignorar.

```text
A penalidade do clima/ambiente é ignorada em 70%, aumentando em 5% para cada nível.
```

### Interceptar Projeteis

- **ID:** `interceptar_projeteis` · **Máximo:** 5
- **Caminho:** Fisico → Shurikenjutsu → Precisão → Mira Básica → Mira Intermediária → Interceptar Projeteis
- **Requisitos estruturados:** Mira Intermediária 1
- **Diagnóstico:** Atualizar Destreza/Força para a matriz atual, com munição, reação e resultado de interceptação.

```text
Sua mira treinada lhe permite arremessar projéteis a fim de interceptar outros projéteis no meio do trajeto. Para acertar é sua destreza versus a destreza de quem arremessou o outro projétil. Para interceptá-lo, usa sua força vs a força de quem arremessou o outro projétil.
Para cada nível, maior a destreza e força de seu disparo durante a manobra.
```

### Precisão Indireta

- **ID:** `precisao_indireta` · **Máximo:** 5
- **Caminho:** Fisico → Shurikenjutsu → Precisão → Mira Básica → Mira Intermediária → Interceptar Projeteis → Precisão Indireta
- **Requisitos estruturados:** Interceptar Projeteis 1
- **Diagnóstico:** Distinguir ricochete/redirecionamento com outro projétil de curva da Mira Avançada. Declarar munição e janela.

```text
Você se tornou capaz de interceptar os próprios projéteis, arremessando/disparando novos projeteis com velocidade e precisão o suficiente, para mudar a rota inicial, fazendo com que esses acertem vários alvos espalhados ao mesmo tempo, de forma quase imprevisível.
Quanto maior o nível, maior sua Destreza e chance de crítico
```

### Mira Avançada

- **ID:** `mira_avancada` · **Máximo:** 5
- **Caminho:** Fisico → Shurikenjutsu → Precisão → Mira Básica → Mira Intermediária → Mira Avançada
- **Requisitos estruturados:** Mira Intermediária 5
- **Diagnóstico:** Cinco níveis publicados. Dez casas na curva são o percurso total, não um adicional à trajetória reta.

```text
lvl 1 → Aumente em 2 casas o alcance normal de um projétil compatível.
lvl 2 → Aumente em 4 casas o alcance normal de um projétil compatível.
lvl 3 → Aumente em 6 casas o alcance normal de um projétil compatível.
lvl 4 → Aumente em 8 casas o alcance normal de um projétil compatível.
lvl 5 → Aumente em 10 casas o alcance normal de um projétil compatível. Você também pode usar uma trajetória curva de até 10 casas de percurso total, sem somar o bônus da trajetória reta. A curva exige alvo localizado e trajeto livre; não atravessa barreiras nem garante acerto.
```

### Ponto Vital: Assassinato

- **ID:** `ponto_vital_assassinato` · **Máximo:** 5
- **Caminho:** Fisico → Shurikenjutsu → Precisão → Mira Básica → Mira Intermediária → Ponto Vital: Assassinato
- **Requisitos estruturados:** Mira Avançada 3
- **Diagnóstico:** Definir alvo imóvel, janela e resultado no sistema de dano do RPG; sem crítico automático.

```text
Sua habilidade com disparos e arremessos lhe permite mirar em pontos vitais no corpo de UM alvo específico que esteja parado. 
Você consegue calcular a força, pressão e ângulo necessário para que seu projétil penetre o corpo do alvo, alcançando esse ponto específico.
Para cada nível, maior a força e chance de crítico.
```

### Ponto Vital: Perseguição

- **ID:** `ponto_vital_perseguicao` · **Máximo:** 5
- **Caminho:** Fisico → Shurikenjutsu → Precisão → Mira Básica → Mira Intermediária → Ponto Vital: Assassinato → Ponto Vital: Perseguição
- **Requisitos estruturados:** Ponto Vital: Assassinato 3; Mira Avançada 4
- **Diagnóstico:** Distinguir alvo em movimento de Assassinação; trocar destreza/força/crítico vagos por efeito de regra.

```text
Você se tornou apto a calcular o trajeto, força e pressão necessárias para acertar o ponto vital de UM oponente em movimento com seus disparos e arremessos.
Para cada nível, aumenta a destreza, força e chance de crítico.
```

### Ponto Vital: Massacre

- **ID:** `ponto_vital_massacre` · **Máximo:** 5
- **Caminho:** Fisico → Shurikenjutsu → Precisão → Mira Básica → Mira Intermediária → Ponto Vital: Assassinato → Ponto Vital: Perseguição → Ponto Vital: Massacre
- **Requisitos estruturados:** Ponto Vital: Perseguição 4; Ponto Vital: Assassinato 4; Mira Avançada 5
- **Diagnóstico:** A preparação pode cair cedo no piso de um turno. Definir custo por alvo e o ganho dos últimos estágios.

```text
Você pode gastar um turno calculando a trajetória, força e pressão de seus projéteis/disparos, a fim de acertar um ponto vital de mais de um alvo ao mesmo tempo. 
Você gasta 1 turno por alvo adicional, diminuindo em 1 para cada nível nessa Habilidade (mínimo 1).
Para cada nível, aumenta força e chance de crítico
```

## Guias e nós sem compra · 37 entradas

O limite está cadastrado como zero. Não criar carrossel de cinco níveis nesses nós sem decidir primeiro se devem virar perks compráveis. Guias com descrição vazia podem receber uma explicação de navegação. Nós de legado com nome de técnica precisam de decisão de cadastro antes de receber números.

| Guia / nó | ID | Caminho | Texto atual |
|---|---|---|---|
| Fisico | `fisico` | Fisico | Arvore guia |
| Aprimoramentos Fisicos | `aprimoramento_fisico` | Fisico → Aprimoramentos Fisicos | [Em branco] |
| Bukijutsu | `bukijutsu` | Fisico → Bukijutsu | Arvore Guia de Bukijutsu |
| Estocada Rapida | `mm_3866033741` | Fisico → Bukijutsu → Estocada e Perfuracao → Estocada Rapida | Você se especializou em acertar seu inimigo com sequencias rápidas de estocadas, utilizando especificamente a ponta de uma arma que esteja manuseando.      A cada nível, maior sua velocidade. |
| Ignorar Armadura | `mm_3915372173` | Fisico → Bukijutsu → Estocada e Perfuracao → Estocada Rapida → Ignorar Armadura | Você aprendeu a observar os pontos fracos de seu adversário, sendo assim, capaz de golpear com uma estocada o ponto cego de uma armadura, escudo ou defesa, caso haja.       Também é capaz de gastar um turno inteiro estocando com uma ponta afiada as ligas e tiras que mantem a armadura de um adversário, fazendo com que ela se desprenda de seu corpo (se essas ligas e juntas estiverem expostas). A cada nível, aumenta a precisão e velocidade. |
| Ponto Vital - Monge | `mm_3866033744` | Fisico → Bukijutsu → Estocada e Perfuracao → Estocada Rapida → Ignorar Armadura → Ponto Vital - Monge | Você consegue observar seu adversário, para golpeá-lo com uma estocada precisa em um de seus pontos vitais expostos, ou em um ponto cego em sua postura, armadura, ou defesa.       Esse golpe tem o intuito de atordoar, e não necessariamente matar.      Melhor usado com armas de ponta contundente. A cada nível, maior sua precisão. |
| Espancamento Disciplinar | `mm_3915373589` | Fisico → Bukijutsu → Estocada e Perfuracao → Estocada Rapida → Ignorar Armadura → Ponto Vital - Monge → Espancamento Disciplinar | Você aprendeu a observar seus adversários como um mestre observar seu aluno.       Abrindo mão de suas defesas, se concentra em pontos de contusão, golpeado com uma rápida sequencia os pontos vitais do adversário, com o intuito de nocauteá-lo, mas não necessariamente mata-lo.      Melhor usado com armas de ponta contundente. (A cada nível, aumenta sua velocidade e precisão.) |
| Ponto Vital - Patife | `mm_3866033745` | Fisico → Bukijutsu → Estocada e Perfuracao → Estocada Rapida → Ignorar Armadura → Ponto Vital - Patife | Você consegue observar seu adversário, para golpeá-lo com uma estocada precisa em um de seus pontos vitais expostos, ou em um ponto cego em sua postura, armadura, ou defesa.       Esse golpe tem o intuito de causar sangramento, mas não necessariamente ira atordoar.       (Melhor usado com armas de ponta afiada.)      (A cada nível, maior a precisão.) |
| Frenesi Assassina | `mm_3866033746` | Fisico → Bukijutsu → Estocada e Perfuracao → Estocada Rapida → Ignorar Armadura → Ponto Vital - Patife → Frenesi Assassina | Você aprendeu a observar seus inimigos assim como um predador observa sua caça.       Ao abrir mão de suas defesas, se concentra em atacar diversos pontos vitais do seu oponente em uma rápida sequencia de estocadas, com o intuito de fazê-lo sangrar até a morte.       (Melhor utilizado com armas de ponta afiada.) (A cada nível, melhora sua velocidade e sua precisão). |
| Aparar Projeteis com Armas | `mm_3915482548` | Fisico → Bukijutsu → Guarda Basica → Aparar com Armas → Aparar Projeteis com Armas | Você se tornou hábil o suficiente para aparar projéteis com sua arma, seja lá qual ela for.      Armas pesadas terão mais dificuldade do que armas leves, e possuem um prejuízo em velocidade.       Para cada nível, aumenta a velocidade ou diminui o prejuízo de velocidade de armas pesadas. |
| Cortar Projeteis | `mm_3866033738` | Fisico → Bukijutsu → Guarda Basica → Aparar com Armas → Aparar Projeteis com Armas → Cortar Projeteis | Ao calcular o alcance de sua arma (média ou longa), contra a velocidade e tamanho de um ou mais projéteis arremessados ao mesmo tempo contra você, consegue CORTÁ-LOS ao meio, impedido o impacto direto.       (Apenas para armas de corte, que possem lâminas longas)      Projéteis grandes ainda possuem chances de te acertar.      A cada nível, maior sua velocidade. |
| Duelo de Desarme | `mm_3915523742` | Fisico → Bukijutsu → Guarda Basica → Aparar com Armas → Duelo de Desarme | Capaz de utilizar sua arma para desarmar seu adversário. É sua maestria e velocidade versus a maestria e velocidade do alvo.      A cada nível, aumenta sua velocidade na manobra de desarmar. |
| Defensor | `mm_3915475325` | Fisico → Bukijutsu → Guarda Basica → Defensor | Você aprendeu a se defender com eficácia enquanto empunha um escudo.      Quanto maior o nível, maior sua velocidade de reação para bloquear um ataque corpo a corpo ou um projétil. |
| Barreira de Aco | `mm_3915480239` | Fisico → Bukijutsu → Guarda Basica → Defensor → Barreira de Aco | Você se tornou capaz de aplicar chakra em seu escudo, sendo assim capaz de aguentar impactos provenientes de jutsus e outras técnicas que envolvam chakra.      Dependendo da quantidade de chakra aplicado, seu escudo consegue resistir e absorver toda a pressão causada por um jutsu.      Quanto maior o nível, maior a magnitude que você é capaz de bloquear. |
| Esmaga Elmos | `mm_3915420505` | Fisico → Bukijutsu → Manuseio de Haste → Cacetada → Esmaga Elmos | Você se especializou em tirar o maior proveito possível de armas de haste com pontas pesadas e contundentes.       Em troca de velocidade e precisão, seus golpes contundentes tem chances de ignorar a armadura e amassar escudos, diminuindo a resistência de seus alvos.      Quanto maior o nível, maior a força do impacto, maior o efeito, e menor o prejuízo em precisão. |
| Arremessando | `mm_3915453201` | Fisico → Bukijutsu → Manuseio de Haste → Cacetada → Esmaga Elmos → Arremessando | Seus golpes com armas de haste de pontas pesadas e contundentes são capazes de quebrar a postura de seus oponentes e os arremessar para longe, com base na sua força atual ou a força usada no golpe desferido.      Para cada nível, aumenta a distância viajada pelo alvo arremessado |
| Demolidor de Montanhas | `mm_3915456856` | Fisico → Bukijutsu → Manuseio de Haste → Cacetada → Esmaga Elmos → Arremessando → Demolidor de Montanhas | Ao aplicar chakra em sua arma de haste com ponta pesada e contundente, seus golpes reverberam e estremecem os arredores.      Defesas são demolidas, escudos e armaduras são estilhaçados.       Aqueles que sentirem as vibrações e/ou ouvirem o estrondo de seu ataque podem perder a concentração e o equilíbrio.       Quanto maior o nível, maior a área de magnitude do efeito (quebrar armaduras, barreiras muralhas, paredes, e a reverberação da onda de choque) |
| Rebatendo | `mm_3915453367` | Fisico → Bukijutsu → Manuseio de Haste → Cacetada → Esmaga Elmos → Rebatendo | Capaz de usar a ponta pesada e contundente de uma arma de haste para rebater um jutsu para outra direção.       É necessário aplicar chakra o suficiente para rebater o jutsu em questão.      Quanto maior o nível, melhor você consegue rebater o jutsu para onde você queria. |
| Rompe Armaduras | `mm_3915420598` | Fisico → Bukijutsu → Manuseio de Haste → Cacetada → Rompe Armaduras | Você se especializou em tirar o maior proveito possível de armas de haste com pontas pesadas e cortantes.      Em troca de velocidade, você consegue desferir golpes que cravam a lâmina de sua arma na armadura ou escudo de seu alvo, os rompendo no processo.       A cada nível, maior a força e menor o prejuízo em velocidade. |
| Cortar e Talhar | `mm_3915453586` | Fisico → Bukijutsu → Manuseio de Haste → Cacetada → Rompe Armaduras → Cortar e Talhar | Caso abrir mão de suas defesas, consegue desferir golpes consecuitvos com sua arma de haste de ponta pesada e cortante, ignorando o peso e todo o prejuízo de velocidade.      Quanto maior o nível, mais rápido seus golpes. |
| Senhor da Colina | `mm_3915465642` | Fisico → Bukijutsu → Manuseio de Haste → Cacetada → Rompe Armaduras → Cortar e Talhar → Senhor da Colina | Ao aplicar chakra e arremessar sua arma de haste com ponta pesada e cortante, ela retorna para a sua mão no turno seguinte, com a mesma velocidade do seu arremesso.       A distância possível do arremesso é equivalente ao chakra aplicado. Quanto mais distante, menor a sua precisão, a não ser que possa mitigar com outra(s) habilidade(s).      Quanto maior o nível, maior o impacto do arremesso. |
| Aparar com Haste | `mm_3915404005` | Fisico → Bukijutsu → Manuseio de Haste → Impulso Circular → Aparar com Haste | Consegue aparar sequencias rápidas de projeteis girando e rotacionando a haste de sua arma a sua volta e através do eixo de seu próprio corpo,      (Apenas com armas de Haste LEVES)      A cada nível, maior a velocidade. |
| Destreza Rotacional | `mm_3915396865` | Fisico → Bukijutsu → Manuseio de Haste → Impulso Circular → Destreza Rotacional | Você aprendeu a usar a haste da sua arma a rotacionando em volta do eixo do próprio corpo, tanto para trocar a mão de apoio, quanto para aumentar o impulso, a força, e a imprevisibilidade de seus golpes.       (Apenas com armas de Haste LEVES)      A cada nível, aumenta a força e velocidade. |
| Manobras de Apoio | `mm_3915399491` | Fisico → Bukijutsu → Manuseio de Haste → Impulso Circular → Destreza Rotacional → Manobras de Apoio | Você aprendeu a utilizar a haste de sua arma como apoio para seu próprio corpo, rotacionando a haste tanto em volta quanto através de seu próprio eixo, para apoia-la em manobras de ataque ou esquiva.      (Apenas com armas de Haste LEVES)      Quanto maior o nível, maior a velocidade da manobra de esquiva, e a força dos ataques apoiados. |
| Discipulo do Rei Macaco | `mm_3915472363` | Fisico → Bukijutsu → Manuseio de Haste → Impulso Circular → Destreza Rotacional → Manobras de Apoio → Discipulo do Rei Macaco | Sua postura com armas de haste lhe permite se mover com uma destreza imprevisível e atacar com uma precisão inabalável.      (Apenas com armas de Haste LEVES)      Para cada nível, aumenta sua velocidade, precisão, chance de crítico, e dano crítico. |
| Precisao Heroica | `mm_3915428178` | Fisico → Bukijutsu → Movimentos de Corte → Lamina Longa → Precisao Heroica | Você se tornou capaz de observar a postura de combate de seu oponente, conseguindo mirar em pontos cegos de sua formação, armadura ou defesas.       Se abrir mão de seu ataque (mas não de sua defesa) durante um turno para mirar e se concentrar, seu próximo golpe visará desarmar ou decepar um membro de seu oponente.       Quanto maior o nível, maior a precisão e velocidade do ataque. |
| Divisor de Chamas | `mm_3915436580` | Fisico → Bukijutsu → Movimentos de Corte → Lamina Longa → Precisao Heroica → Divisor de Chamas | Sua maestria com espadas de lâminas médias e longas lhe permite aparar jutsus, cortando ao meio o chakra que os compõe, desviando o curso ou extinguindo a técnica.      É necessário adicionar chakra a sua arma para usar essa habilidade.      Pré-requisito: Fluxo de Chakra      (Quanto maior o nível, maior a velocidade e efetividade do seu golpe) |
| Aparo Veloz | `mm_3915344432` | Fisico → Bukijutsu → Movimentos de Corte → Lamina Pequena → Aparo Veloz | Você treinou a ponto de conseguir aparar sequencias rápidas de projéteis pequenos e leves disparados em sua direção, enquanto empunha uma arma que seja LEVE e PEQUENA.      A cada nível, maior sua velocidade |
| Lamina Desonesta | `mm_3915428347` | Fisico → Bukijutsu → Movimentos de Corte → Lamina Pequena → Lamina Desonesta | Seus movimentos se tornaram muito ágeis e imprevisíveis.       Armas pequenas e leves ficam quase escondidas ou camufladas conforme você as manuseia, lhe permitindo surpreender seu oponente com ataques e bloqueios imprevisíveis.      Quanto maior o nível, maior a velocidade e chance de acerto crítico. |
| Cortar Tendoes | `mm_3915437377` | Fisico → Bukijutsu → Movimentos de Corte → Lamina Pequena → Lamina Desonesta → Cortar Tendoes | Você se acostumou a observar a postura de seu oponente e mirar em pontos fracos.       Se estiver perto o suficiente, consegue atacar os tendões de seu adversário com armas que sejam leves e pequenas, a fim de cortá-los.      Quanto maior o nível, maior a precisão. |
| Movimentação Defensiva | `movimentacao_defensiva` | Fisico → Movimentação Defensiva | Para quem quer lutar e ser um tanque de guerra |
| Arredar Projeteis | `mm_3867623470` | Fisico → Movimentação Defensiva → Reflexos de Combate → Aparo de Mãos Nuas → Aparo Avançado → Aparar o Aço → Punhos de Chakra Aparar → Arredar Projeteis | Concentrando chakra em suas MÃOS, você se tornou capaz de apanhar projeteis no meio de sua trajetória, antes que esses te acertem ou acertem alvos próximo (ao alcance de seus braços).      Um projétil arredado pode ser arremessado de volta para seu atirador, utilizando da pressão do próprio tiro como propulsor. Suas mãos apenas mudam a trajetória e o guiam de volta para o atirador.       Cada projétil refletido consome 15% de seu chakra.   Para cada nível, aumente sua destreza para arredar projéteis. |
| Rebatimento pesado | `mm_3867626799` | Fisico → Movimentação Defensiva → Reflexos de Combate → Aparo de Mãos Nuas → Aparo Avançado → Aparar o Aço → Punhos de Chakra Aparar → Arredar Projeteis → Rebatimento pesado | Você se tornou capaz de refletir projéteis médios e pesados com sua habilidade de arredar projéteis, mas não projéteis grandes.      Para cada nível, aumente sua força. |
| Rebatimento de Ninjutsu | `mm_3867626938` | Fisico → Movimentação Defensiva → Reflexos de Combate → Aparo de Mãos Nuas → Aparo Avançado → Aparar o Aço → Punhos de Chakra Aparar → Arredar Projeteis → Rebatimento pesado → Rebatimento de Ninjutsu | O chakra concentrado nas palmas de suas mãos é capaz de interceptar um ninjutsu, e então desviar seu curso de volta para seu conjurador, ou outra direção.      Cada desvio de ninjutsu custa 25% de seu chakra máximo      Sua destreza versus a potência do jutsu disparado.      Para cada nível, aumente sua destreza e diminua o custo de chakra em 2%      NÃO FUNCIONA contra ninjutsus cortantes ou perfurantes |
| Movimentação ofensiva | `movimentacao_ofensiva` | Fisico → Movimentação ofensiva | Guia fisico para quem luta e é bom de correr |
| Agarroes / Grappling | `mm_3866031146` | Fisico → Movimentação ofensiva → Agarroes / Grappling | Descrição pendente no mapa de origem. |
| Shurikenjutsu | `shurikenjutsu` | Fisico → Shurikenjutsu | Guia de shuriken com jutsu |

## Não publicado: desenho local de movimento e mensageiros

Condicionamento, Caminhada Ninja, Corrida Ninja e Saltos Encadeados, além de Estamina Militar e Mensageiro de Carga, são propostas locais e não entram nas contagens do Firestore. Salto Aprimorado e a duração de El Macho também têm pilotos locais não publicados.
