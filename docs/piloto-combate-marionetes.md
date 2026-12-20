# Marionetes em combate · piloto de balanceamento

Proposta v1 para Chikamatsu, Ryuudoin e Shirogane. Os modelos e seus ranks seguem o [catálogo de receitas](../oficios.html#marionetes). Os números abaixo são para teste de mesa. As referências são a [escala de dano e HP](expedicoes-estoques-e-escala-de-combate.md#dano-defesa-e-bônus-de-atributo), os [custos de Chakra](custos_chakra_vigor_por_rank.md#tabela-de-custos-por-rank), a [matriz de Kugutsujutsu](Matriz_Universal_de_Confrontos_Shogun_Jidai.md#14-kugutsujutsu--marionetes) e o [piloto de ações e movimento](teste-combate-hibrido-acoes.md).

## Como ler as fichas

- **HP** é a integridade do corpo. Atacar a marionete reduz esse HP. A 0, ela sai da cena e perde o controle e as técnicas sustentadas. Barra de HP, Chakra e Vigor do operador seguem a ficha dele.
- **Dano** é o ataque básico em acerto pleno. Usa o valor do corpo e é neutro. Um módulo ofensivo que use Chakra segue a própria ficha, inclusive POT e natureza quando aplicáveis.
- **Ataque** mede a distância do corpo ao alvo. **Controle** mede a distância máxima do operador ao corpo. **Mov.** é o limite de casas percorridas pelo corpo no trajeto. Uma casa equivale a 2 m no piloto. Os testes usam corredores ortogonais. Os limites de diagonal e visibilidade seguem a convenção do mapa da mesa.
- **Ativar** é o custo de ligar os fios ou invocar o conjunto em combate e usa a ação principal. Os testes começam com a ativação já paga. Para Chikamatsu e Shirogane, o corpo precisa estar posicionado, acessível e ao alcance. Para Ryuudoin, a ficha usa o menor custo se o conjunto já chegou montado, ou o maior se o personagem invocar e encaixar as peças do lote reservado em combate. Esse lote segue a regra de peças do clã.
- **Comando** é o custo de um ataque básico, movimento isolado ou manobra simples do corpo. Mover e atacar com o mesmo corpo no próprio turno custa um comando. Se o ataque for de módulo, vale o custo do módulo, que já cobre o comando daquela ação. A marionete ligada e parada fica disponível sem custo por rodada. As técnicas com manutenção cobram o que a ficha delas indicar.

## Chikamatsu

Fios mais longos e maior flexibilidade de módulos. Os números usam Chakra integral como referência. A passiva registra um `+10% de chakra` limitado às técnicas de marionetismo. A forma de conceder e contabilizar esse bônus fica pendente de confirmação antes de aplicar à ficha.

| Rank | Modelo | HP | Dano | Ataque | Controle | Mov. | Ativar CH | Comando CH |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| E | Mensageira | 20 | 5 | 1 | 4 | 3 | 5 | 5 |
| D | Batedora | 45 | 10 | 1 | 5 | 4 | 5 | 5 |
| C | Guardiã de Resgate | 70 | 20 | 1 | 6 | 3 | 10 | 5 |
| B | Seladora de Contenção | 105 | 30 | 2 | 7 | 3 | 15 | 10 |
| A | Guardiã de Escolta | 150 | 40 | 2 | 8 | 3 | 25 | 15 |
| S | Seladora de Defesa | 220 | 55 | 2 | 9 | 2 | 40 | 20 |

| Módulo | Janela e regra proposta |
| --- | --- |
| Mensageira | Comando no turno para transportar ou entregar item leve. Usa o deslocamento disponível quando precisa andar. |
| Batedora | Comando no turno para observar a rota. PER do operador é usado para perceber ameaças, quando houver disputa. O corpo precisa estar em posição de observar. |
| Guardiã | Resposta do operador e custo de um comando. O ataque precisa cruzar a casa que o corpo já ocupa, antes de atingir o aliado. O dano consome HP do corpo e o excedente segue para o aliado na mesma trajetória. |
| Contenção | Ação e custo de um comando, alcance de 1 casa, uma criatura. CTR do operador × AGI para fechar a contenção. Se conseguir, o alvo pode gastar a própria ação para romper com FOR × CTR do operador. O sucesso impede o deslocamento enquanto o contato persistir, até o começo do próximo turno do operador. O ataque básico e a contenção são ações diferentes. |
| Transporte | Ação e custo de um comando para retirar um aliado adjacente. Usa um trajeto de até 2 casas, limitado também pelo movimento do corpo. |
| Seladora | Ação do operador e custo da fórmula que ele já conhece. O corpo serve de suporte. Alcance, alvo, preparação e efeito seguem a técnica de selamento e precisam respeitar o alcance de controle. |

## Ryuudoin

Configurações que dividem a mesma integridade. O custo mais baixo pressupõe que o personagem trouxe o conjunto pronto e o colocou em posição. Invocar e montar na hora exige o custo padrão de Jutsu do rank e usa as peças reservadas. Construção fora de combate continua seguindo a receita e a passiva do clã.

| Rank | Modelo | HP | Dano | Ataque | Controle | Mov. | Ativar CH pronto / montar | Comando CH |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| E | Boneco de Treino | 15 | 5 | 1 | 3 | 2 | 5 / 8 | 5 |
| D | Mensageiro de Encaixe | 35 | 10 | 1 | 4 | 3 | 10 / 16 | 5 |
| C | Sentinela Modular | 60 | 20 | 1 | 5 | 3 | 15 / 24 | 10 |
| B | Casa-armadilha | 90 | 30 | 1 | 6 | 2 | 20 / 40 | 10 |
| A | Posto de Resgate | 130 | 45 | 1 | 7 | 2 | 30 / 64 | 15 |
| S | Fortim de Encaixe | 195 | 60 | 1 | 8 | 2 | 55 / 112 | 20 |

Na configuração combatente, use o ataque básico da ficha. Em abrigo, o conjunto ocupa e protege a passagem que realmente cobre. Declara-se a entrada e as casas ocupadas ao montar. A casa-armadilha exige que o alvo entre na casa marcada. Para acionar a contenção, o operador usa a resposta, paga um comando e aplica a mesma disputa de Contenção, com **0 de dano inicial**. A cobertura da estrutura permanece enquanto o corpo estiver de pé. Para transformar, use a ação e o custo de um comando, conservando posição e HP restante. Operar uma plataforma de resgate usa a ação e o deslocamento. Uma mesma configuração só fornece as funções da sua ficha.

## Shirogane

Os ranks indicam os modelos de teste. O rank pessoal depende da construção e do espírito selado, e as marionetes NPC ficam até C. Os custos dos módulos preservam as faixas D e C da passiva.

| Rank | Modelo | HP | Dano | Ataque | Controle | Mov. | Ativar CH | Comando CH | Módulos do projeto |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| E | Vigia | 25 | 5 | 1 | 3 | 2 | 5 | 5 | — |
| D | Garras | 45 | 10 | 1 | 4 | 3 | 5 | 5 | Garras |
| D | Explosiva | 35 | 10 | 1 | 4 | 3 | 5 | 5 | Explosiva |
| C | Barreira | 75 | 15 | 1 | 5 | 2 | 10 | 5 | Barreira |
| B | Fortificada | 110 | 25 | 1 | 6 | 2 | 15 | 10 | Fortificada |
| A | Sentinela de Cerco | 150 | 35 | 1 | 7 | 2 | 25 | 15 | Garras + Barreira |
| S | Guardiã Ancestral | 205 | 50 | 1 | 8 | 2 | 40 | 20 | Fortificada + Barreira |

| Módulo | Custo CH | Dano, alcance e janela |
| --- | ---: | --- |
| Garras | 16 | Ação. **25 HP base** em um alvo, com `+2 × mod(POT)` e arredondamento do piloto. Alcance de **1 casa**, ou **2 casas na Sentinela de Cerco A** por causa do braço extensível do projeto. |
| Explosiva | 16 | Ação. **20 HP base** ajustados por POT. Atinge as casas ortogonais adjacentes ao corpo, inclusive aliados nessas casas. O corpo termina a 0 HP e consome a ativação mesmo se o alvo se esquivar. A área continua neutra. |
| Fortificada | 16 | Resposta contra ataque que atingiria o próprio corpo. Absorve até **20 HP daquele impacto**. HP do corpo fica onde estava até o dano excedente ser aplicado. |
| Barreira | 24 | Ação ou resposta da marionete que já está posicionada. Escolha uma borda adjacente ao corpo. A barreira fica nela e tem **45 HP próprios**. Intercepta uma vez cada ataque que cruza a borda, com excedente seguindo para o alvo na trajetória. O módulo cai se o corpo sair da posição, perder controle ou for destruído. |

A Barreira conta o turno da ativação como o primeiro. Se acionada como resposta, conta o próximo turno do operador como o primeiro. No início do quarto turno ativo e a cada três turnos seguintes, pague **24 CH** para conservar a barreira com a integridade restante. Quando ela se rompe, uma nova ativação usa a ação ou a resposta disponível. Se um golpe foi interceptado pela Barreira, o excedente segue para o alvo sem uma segunda Fortificada no mesmo impacto. Um ataque que começa do lado protegido ou contorna a borda continua elegível para a defesa normal do alvo.

## Ações, atributos e pagamento

1. O operador e todas as marionetes compartilham **uma ação, uma resposta e um deslocamento normal por rodada**. A Skill determina quantos corpos podem ficar ligados. Se o operador correr, o corpo ainda pode atacar de onde já está, desde que continue ao alcance. Um ataque de marionete ocupa a ação que o operador usaria para um jutsu ou golpe próprio.
2. Um ataque guiado contra jogador que consiga defender compara **CTR do operador × AGI do alvo**. Numa manobra guiada contra outra marionete, o defensor pode usar o **CTR do próprio operador** quando dispõe de uma defesa compatível. **PER** identifica ameaça, linha ou mecanismo oculto quando isso está em disputa. **FOR** entra ao romper fisicamente uma contenção. **POT** entra nos módulos que declaram dano por potência. **AGI** do jogador segue governando seu próprio deslocamento e esquiva.
3. Nos recortes, um alvo se esquiva com deslocamento quando ainda tem a resposta, uma casa segura e tempo para alcançá-la. Para testar o caso disputado, dois d20 e empate para a defesa dão **47,5%** de acerto com CTR 40 × AGI 40, **52,5%** com CTR 80 e **57,25%** com CTR 120 contra a mesma AGI 40. Os recortes reportados abaixo usam acertos plenos declarados para medir dano e economia. A chance final de acerto depende da defesa, do mapa e das Skills envolvidas.
4. Comando básico, ligação de um corpo pronto e manutenção pagam **CH**. Para a invocação Ryuudoin em combate e os módulos Shirogane com custo de Jutsu, aplique o pagamento vigente de **2,5 VIG × custo inteiro em CH** quando faltar Chakra. Exemplo de Garras D com menos de 16 CH. O personagem precisa de 40 VIG para usar o módulo. A manutenção de Barreira continua exigindo CH no piloto.
5. Quebrou o alcance ou o fio por uma técnica autorizada, o corpo deixa de receber comandos e perde efeitos que dependem do controle enquanto estiver desligado. Para religar, volte ao alcance, gaste uma ação e pague a ativação do corpo pronto. O HP anterior permanece. Uma área que atinge diretamente o corpo e o operador resolve cada alvo atingido. O corpo protege somente quando a geometria da defesa ou do abrigo intercepta o ataque.

## Batalhas e recortes executados

Arena de teste com casas de 2 m. As ações seguiram uma sequência declarada. Os números isolam alcances, dois ataques na mesma rodada, custos e dano estrutural. A guardiã S enfrenta jutsus sem vantagem elemental. O teste compara esses recortes e serve como verificação inicial de balanceamento.

| Cena | Sequência | Resultado |
| --- | --- | --- |
| **E · Dois corpos ligados** | O Chikamatsu liga dois corpos antes da rodada. Move o operador e usa a ação com o primeiro corpo. | O primeiro corpo ainda pode atacar da posição onde estava. A oportunidade de deslocamento e a ação já foram consumidas quando chega a vez de considerar o segundo corpo. |
| **D · Batedora × Garras** | R1, Chikamatsu avança com o corpo. Shirogane aproxima Garras e acerta por 25. R2, Batedora acerta por 10 e recua. Shirogane precisa gastar o deslocamento no operador para estender o alcance de controle. R3, a Batedora mantém a posição e Shirogane alcança o corpo com outro golpe de 25. | Batedora desmontada. Garras com **35 HP**. Operadores com **97 CH** e **75 CH**, a partir de 112 CH cada. O recuo comprou uma rodada. |
| **D · Explosiva em grupo** | Dois inimigos e um aliado ocupam casas adjacentes ao corpo. Um quarto alvo está na diagonal. | **40 HP de dano somado aos dois inimigos**, **20 HP ao aliado** e perda do corpo. O alvo na diagonal conserva o HP. O operador termina com **91 CH** de 112. |
| **C · Barreira × dois atacantes** | No corredor, chegam um jutsu de 40 e um físico de 35 na mesma rodada, ambos cruzando a borda escolhida. A Barreira de 45 intercepta o primeiro e absorve 5 do segundo. | Operador de **258 → 228 HP**, **94 CH** restantes de 128, corpo com **75 HP**. Se o físico contornar a borda, o operador termina com **223 HP**. Com guarda comum no primeiro golpe, termina com **193 HP** e **118 CH**. No teste de manutenção, pagar 24 CH conservou a barreira já ferida com **25 HP**, sem restaurá-la. |
| **B · Casa-armadilha sob foco** | Um jutsu de 60 HP deixa o abrigo de 90 com 30. O operador usa sua ação para transformar. O físico seguinte causa 50 HP e quebra o corpo. | Operador conserva **399 HP** se os adversários escolherem mirar o conjunto. Montar e transformar despendeu **50 CH**. O conjunto trazido pronto faz a mesma sequência por **30 CH**, incluindo a ligação e a troca. |
| **S · Guardiã Ancestral cobrindo uma passagem** | R1, um golpe de 130 cruza a Barreira e entrega 85 ao corpo. R2, Fortificada absorve 20 de outro golpe de 130, deixando 110 atravessarem. R3, o terceiro golpe de 130 derruba o corpo. | A Guardiã acaba a R2 com **10 HP**. O jogador paga **80 CH** contando ativação, Barreira e Fortificada. Dois acertos fortes de **165 HP** bastam mesmo com os dois módulos em golpes diferentes. |
| **S · Economia do Fortim** | Ativação seguida de três comandos. | **172 CH** ao montar em combate, ou **115 CH** com o Fortim trazido pronto. Com 360 CH de referência, o custo cai de aproximadamente 48% para 32% da reserva. |

### Leitura dos resultados

- A maioria dos corpos suporta dois ou três acertos plenos de jutsu padrão do próprio rank antes de sair. Isso deixa espaço para investir em posicionamento e proteger o operador sem dobrar o HP dele.
- **Chikamatsu** ganha tempo com o alcance do fio e a escolha de módulo. O corpo de reconhecimento perde um duelo direto para Garras quando o adversário consegue encurtar a distância.
- **Ryuudoin** ganha flexibilidade de terreno. O ajuste de custo para conjuntos prontos recompensa preparação, especialmente no rank S. Preservar o dano na transformação impede a troca de modo de funcionar como reparo.
- **Shirogane** pode segurar um corredor por mais um ataque grande. A Barreira fica forte quando o adversário insiste no mesmo ângulo. Já a Explosiva compensa a perda do corpo sobretudo quando pega mais de um inimigo sem atingir um aliado. O [duelo aberto com dois corpos A por operador](duelo-marionetes-a-mapa-aberto.md) testa o flanco com a Barreira ativa.

O [simulador dos recortes](../tools/simular-combate-marionetes.mjs) usa os cálculos do portal. Na raiz do projeto, rode `node tools/simular-combate-marionetes.mjs --tabela` para repetir as verificações e conferir as 19 fichas.
