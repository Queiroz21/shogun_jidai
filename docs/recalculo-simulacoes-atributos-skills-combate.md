# Recálculo das simulações · atributos, Skills e combate — histórico

> **Documento desatualizado:** os cálculos de Skills desta versão usam 3 pontos por avanço. A progressão oficial usa 2: nível 25 = 48, nível 50 = 98 e nível 100 = 198 pontos. As builds e conclusões de orçamento abaixo permanecem apenas como registro histórico.

Data: 7 de dezembro de 2026. Este documento reúne o recálculo que substitui **as conclusões de orçamento** dos testes antigos. Os relatos de rodada anteriores continuam como registros do que foi ensaiado, mas usavam hipóteses de Skill e movimento diferentes. Nenhuma ficha de jogador, Skill ou Jutsu do portal foi alterada.

## Premissas corretas

| Nível | Atributos: 100 + 8 × (nível − 1) | Skills: 3 × (nível − 1) |
|---:|---:|---:|
| 1 | 100 | 0 |
| 25 | 292 | 72 |
| 50 | 492 | 147 |
| 100 | 892 | 297 |

Os recursos atuais seguem `HP = 3 × (FOR + CON)`, `CH = 2 × (ESP + INT)`, `VIG = 2 × (ESP + CON)` e `TEC = PER + AGI`, conforme `ficha-base.js`. O orçamento experimental de **200 Skills no nível 100** não equivale aos pontos de atributo nem à progressão implementada. Os duelos originais de Sora e Nami tinham 50 pontos de Skill comprados, o que é uma build legal com **22 pontos não usados** no nível 25, mas não representa a capacidade máxima das fichas atuais.

## Árvore inteira recalculada

Foram reprocessados os 573 nós do snapshot de `game_data/skills_v1` de **3/12/2026**, incluindo pré-requisitos, ramos completos e combinações. Detalhes por nó: [nível 25](simulacao-integral-arvore-nivel-25.md), [nível 50](simulacao-integral-arvore-nivel-50.md) e [nível 100](simulacao-integral-arvore-nivel-100.md). Os arquivos são reproduzidos por `tools/audit-skill-specializations.py --level 25|50|100`.

| Medida | Nível 25 · 72 Skills | Nível 50 · 147 Skills | Nível 100 · 297 Skills |
|---|---:|---:|---:|
| Ramo Físico completo | 486; faltam 414 | 486; faltam 339 | 486; faltam 189 |
| Movimentação Ofensiva completa | 110; faltam 38 | 110; sobram 37 | 110; sobram 187 |
| Movimentação Defensiva completa | 121; faltam 49 | 121; sobram 26 | 121; sobram 176 |
| Chakra Elemental completo | 165; faltam 93 | 165; faltam 18 | 165; sobram 132 |
| Forja completa | 40; sobram 32 | 40; sobram 107 | 40; sobram 257 |
| Duplas de ramos que cabem, sem eliminar acessos condicionais | 72 de 290 | 197 de 290 | 284 de 290 |
| Trincas de ramos que cabem, sem eliminar acessos condicionais | 15 de 2.090 | 698 de 2.090 | 1.896 de 2.090 |

**Consequência de balanceamento:** com 297 pontos, fechar três ramos principais é comum no teste de custo. Essa contagem inclui casos condicionados a dōjutsu ou linhagem e não prova que toda combinação é legal para a mesma pessoa. Ainda assim, o orçamento atual, sozinho, não impõe a preferência de no máximo duas especializações. Também permanecem 17 compras máximas travadas por pré-requisito no snapshot; não foram tratadas como compráveis por aproximação.

## Fichas de nível 25 com orçamento igual

Mantivemos os atributos originais de Sora e Nami, que já somavam 292, e a [ficha enviada de Maykon](ficha-teste-nivel-25-maykon-juugo.md), igualmente com 292. Acrescentamos **22 pontos de Skill** a cada build antiga de Sora e Nami; a build de Maykon foi montada do zero conforme o estilo pedido de tanque elemental. As três distribuições usam 72/72 e passam no verificador de pré-requisitos do snapshot. Os arquivos de compra são [Sora](../data/simulacoes/sora-nivel-25.json), [Nami](../data/simulacoes/nami-nivel-25.json) e [Maykon](../data/simulacoes/maykon-juugo-nivel-25.json). São builds de simulação, não compras de contas reais.

| Personagem | HP | CH | VIG | TEC | Foco dos 22 pontos adicionais ou da build criada |
|---|---:|---:|---:|---:|---|
| Sora | 405 | 56 | 158 | 105 | Esquivas Terrestre e Acrobática 5, Jogo de Pés 5, Resistência de Aço 5 e Punho Perfurante de 3 a 5. |
| Nami | 111 | 154 | 140 | 58 | Líquido Pegajoso 5, Domínio do Suiton 5, Fluxo Térmico 5, Combustão Aprimorada 5 e Propagação Ígnea 2. |
| Maykon Juugo | 258 | 128 | 144 | 75 | Resistência Corporal e de Aço 5, guarda e aparos 5, Punho Básico 5, Katon/Fūton/Suiton 5 e suporte de selos, fluxo e água. |

Sora conserva o melhor modificador de AGI (**+1**). Nami tem CTR **+1** e POT **0**. Maykon tem FOR e AGI **0**, mas CTR e POT **−2**. Portanto, muitos CH e três afinidades não lhe dão, por si, a precisão de Nami. Seu maior HP torna-o mais persistente que Nami contra dano pleno, mas a defesa efetiva depende de resposta válida, cobertura e efeito das Skills. A descrição antiga de **Resistência de Aço** altera resistência a interrupção, não reduz automaticamente HP perdido; sua porcentagem ainda precisa de padronização.

## Maykon: arsenal e economia de jutsus

O [arsenal de teste](ficha-teste-nivel-25-maykon-juugo.md#afinidades-e-arsenal-de-teste) contém Grande Bola de Fogo, Palma Vendaval, Esfera de Vácuo, Chicote do Fluxo de Água e Formação da Parede de Água. Apenas Grande Bola, Chicote e Parede têm custo/dano **experimental** dos duelos anteriores. As duas opções de Vento têm Rank na fonte, mas ainda não têm ficha mecânica aprovada; foram mantidas como escolhas táticas sem custo ou dano inventado.

| Uso isolado com reservas cheias | Maykon | Nami |
|---|---:|---:|
| Grande Bola de Fogo do piloto, 25 CH | 5 conjurações em CH; sobra 3 | 6; sobra 4 |
| Grande Bola de Fogo em emergência, 63 VIG quando faltar CH | Mais 2 usos se o VIG ainda estiver cheio | Mais 2 |
| Parede de Água do piloto, 50 CH | 2 ativações em CH; sobra 28 | 3; sobra 4 |
| Rank S padrão da régua, 112 CH / 280 VIG | 1 uso em CH; 0 em VIG | 1; 0 |

Os usos por reserva são **limites isolados**, sem deslocamento, manutenção, outras técnicas ou requisito de acesso. A linha de Rank S mede apenas reserva, sem afirmar que os personagens podem executar um Rank S. Sora não aparece como lançador porque sua build não compra Katon nem Suiton. Não some as linhas como se todos os recursos fossem gastos simultaneamente. A recarga experimental da Grande Bola exige duas rodadas completas entre disparos: sete disparos possíveis por reserva de Maykon, sem outros gastos, ocupariam pelo menos as rodadas **1, 4, 7, 10, 13, 16 e 19**. Isso não prevê sete acertos.

**Sequência mista conferida para Maykon, sem resolver acertos:** R1 avança uma casa ortogonal (2 VIG) e lança Grande Bola (25 CH): **103 CH/142 VIG**. R2 prepara Parede (50 CH): **53 CH/142 VIG**. R3 libera a Parede se houver gatilho, avança uma casa (2 VIG) e ativa Chicote (10 CH): **43 CH/140 VIG**. R4 pode lançar Grande Bola novamente (25 CH): **18 CH/140 VIG**. Se os gatilhos de R2–R3 forem válidos e ele conservar o VIG, R7 e R10 permitem duas Grandes Bolas de emergência, a **63 VIG cada**, terminando com **18 CH/14 VIG**. A Parede só é liberável como resposta nessa sequência sob a hipótese explícita de preparação do [piloto híbrido](teste-combate-hibrido-acoes.md); sua ficha final ainda precisa confirmar isso. O Vento pode substituir uma ação da sequência quando a técnica estiver catalogada mecanicamente.

## Confrontos refeitos com Maykon

| Situação | Cálculo fechado | Resultado que depende da mesa |
|---|---|---|
| Sora golpeia Maykon | Soco pleno do piloto: 32 HP, 3 VIG para Sora. Em Maykon sem defesa: 258 → **226 HP**. Seriam **9 acertos plenos** para zerar 258. | Aproximação, uma resposta por rodada, guarda/aparo e mitigação. Resistência de Aço não apaga o dano. |
| Nami ataca Maykon com Chicote | Chicotada plena do piloto: 16 HP e 10 CH de ativação. Em Maykon sem defesa: 258 → **242 HP**. | Nami CTR +1 contra esquiva física AGI 0 de Maykon favorece o ataque no confronto proposto, mas linha, reação, Skill e terreno ainda importam. Laço tem resolução própria e não causa 16 HP ao fechar. |
| Maykon lança Grande Bola em Nami | Maykon 128 → **103 CH**. Se o fogo acertar plenamente, Nami 111 → **69 HP**. Três impactos plenos zerariam 111. | Maykon CTR −2, área ainda sem largura fixa, respostas de Nami e Parede de Água. Não se atribuem três acertos automáticos. |
| Maykon lança Grande Bola em Sora | Maykon 128 → **103 CH**. Se acertar plenamente, Sora 405 → **363 HP**. Dez impactos plenos seriam necessários para zerar 405; a reserva isolada de Maykon sustenta no máximo sete disparos antes de outros gastos. | Sora pode gastar sua resposta e movimento ainda disponível para sair da área; guarda corporal comum não bloqueia fogo. |
| Nami e Maykon pressionam Sora na mesma rodada | Cada um possui uma ação própria; Sora dispõe de uma resposta comum. Se um Chicote pleno de Nami e uma Grande Bola plena de Maykon acertassem, o total seria **58 HP**: 405 → **347 HP**. | Linha, intervalo dos ataques, fogo amigo, área, cobertura e Skill podem impedir um ou ambos. A segunda ameaça não concede uma segunda resposta gratuita a Sora. |

**Movimento híbrido:** se Maykon gastar sua oportunidade comum de movimento no turno, não pode dar um novo passo defensivo comum como resposta naquela rodada; ainda pode guardar/aparar quando o ataque for compatível. Se usar a resposta para mover uma casa antes do próprio turno, não poderá avançar por movimento comum depois. Seu limite de casas por turno não foi informado; o teste só usa um passo ortogonal de 2 VIG, já suficiente para comparar a troca. Palma Vendaval ou outro Jutsu de deslocamento precisa de janela e custo próprios.

### Duelo refeito · Sora × Maykon, três rodadas

Recorte **condicional** com os dois em reservas cheias, arena do duelo intensivo e movimento híbrido. Para contato, duas casas vizinhas de 2 m permitem alcançar a borda compartilhada, como nos duelos anteriores; esta convenção ainda precisa virar texto oficial. Maykon percorre no máximo duas casas neste piloto, sem declarar que essa é sua velocidade definitiva. A Grande Bola usa o cone estreito declarado antes do disparo. Em empate de FOR na guarda válida, cada um usa Defesa Básica 5 e mitiga 5 HP depois do bloqueio parcial. A Parede preparada só funciona como resposta se a Staff aprovar esse uso.

| Rodada | Ações e resolução deste ramo | Fechamento |
|---|---|---|
| 1 | Sora começa em (7,4), Maykon em (8,4). Sora soca por 3 VIG; Maykon guarda e recebe **27 HP** após mitigação. Maykon vai a (10,4) por 4 VIG e lança Grande Bola por 25 CH a 6 m. Sora ainda não se moveu: responde para (7,5) por 2 VIG, fora do cone estreito declarado, e evita o fogo **se vencer a janela de tempo**. | Sora (7,5): **405 HP / 56 CH / 153 VIG**. Maykon (10,4): **231 HP / 103 CH / 140 VIG**. |
| 2 | Sora vai de (7,5) a (10,5) por três ortogonais, 6 VIG, e soca por 3 VIG. Maykon escolhe guardar, recebe **27 HP** e preserva seu movimento. No turno dele, vai a (10,2) por duas casas, 4 VIG, e **prepara** Parede por 50 CH contra o próximo golpe. | Sora (10,5): **405 HP / 56 CH / 144 VIG**. Maykon (10,2): **204 HP / 53 CH / 136 VIG**. |
| 3 | Sora vai a (10,3) por 4 VIG e soca por 3 VIG. Maykon libera a Parede preparada como resposta: ela recebe 32 HP e fica com **28 de integridade**; Maykon não sofre o soco. Ele a encerra, vai a (8,2) por 4 VIG e ativa Chicote por 10 CH contra Sora, agora a cerca de 4,5 m. Sora já gastou seu movimento, guarda parado e recebe **11 HP** após Defesa Básica 5. | Sora (10,3): **394 HP / 56 CH / 137 VIG**. Maykon (8,2): **204 HP / 43 CH / 132 VIG**. |

O ramo fixa pagamentos, posições e o efeito de uma resposta por rodada; **não declara vencedor**. Se Sora falhar na evasão da rodada 1, termina essa rodada com **363 HP**, e os turnos seguintes precisam ser recalculados a partir desse estado. Se a Parede não puder ser preparada, a rodada 3 muda completamente. A vantagem de Sora em AGI e a baixa CTR de Maykon tornam os confrontos de tempo importantes; dano e defesa não são decididos apenas pelo tamanho das reservas. O Vento fica como alternativa de ação para o próximo recálculo quando as duas fichas escolhidas tiverem efeito e custo definidos.

### Troca refeita · Maykon × Nami, primeira rodada

Maykon começa em (3,4), Nami em (8,4), distância de 10 m. Maykon declara Grande Bola por 25 CH. Nami ainda não se moveu e usa a resposta para tentar (8,5), pagando 2 VIG. **Se** a janela e o cone estreito permitirem a saída, ela evita os 42 HP e já consumiu todo o movimento comum da rodada. No turno dela, de (8,5), lança sua Grande Bola por 25 CH contra Maykon ainda em (3,4); Maykon usa sua resposta para tentar (3,5), pagando 2 VIG. Se ambas as evasões vencerem, ninguém sofre dano: Maykon termina **258 HP / 103 CH / 142 VIG** em (3,5), e Nami **111 HP / 129 CH / 138 VIG** em (8,5). Ambos gastaram fogo e resposta, e nenhum pode usar a mesma Grande Bola nas duas rodadas seguintes do piloto. Se um deles falhar no tempo ou permanecer na área, substitua apenas seu HP por **216** (Maykon) ou **69** (Nami), respectivamente; a arbitragem deve então verificar se o dano interrompe a ação ainda pendente de Nami.

## O que permanece em revisão

1. Fixar o limite de movimento comum por ficha e a geometria de ataques em área. Os duelos antigos permitiam esquiva adicional depois de correr, comportamento removido no piloto híbrido.
2. Completar as fichas de Vento, selos, respostas, manutenção e efeito combinado antes de usá-las para calcular vitórias ou custo total.
3. Padronizar os textos antigos de resistência, concentração e porcentagens antes de somar mitigação à ficha de Maykon.
4. Repetir os duelos narrados com as builds de 72 pontos e as respostas escolhidas por jogadores/agentes. Os cálculos acima são os estados e ramos verificáveis; resultados de acerto e vencedor não são declarados sem essas decisões.

O orçamento de atributos **já estava correto** nos duelos de Sora e Nami; o erro que exigiu recálculo foi tratar a hipótese de **50 Skills no nível 25 / 200 no nível 100** como progressão atual e, em dois textos de referência, omitir os 100 atributos iniciais. As tabelas de árvore, builds comparáveis, economia de recursos e confrontos acima substituem essas conclusões.
