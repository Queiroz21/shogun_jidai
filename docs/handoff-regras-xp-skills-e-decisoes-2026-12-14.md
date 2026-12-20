# Shogun Jidai — Dossiê de continuidade: regras, XP, Skills e decisões

**Data de consolidação:** 14 de dezembro de 2026
**Finalidade:** este arquivo deve ser levado a outra conversa para continuar o desenho do RPG sem reconstruir todo o histórico.
**Regra de leitura:** tudo está separado entre **aprovado**, **provisório**, **pendente** e **histórico**. Não transformar proposta em regra oficial sem confirmação do responsável pelo jogo.

---

## 1. Resumo executivo

O Shogun Jidai está migrando de fichas antigas para uma ficha nova com oito atributos, árvore de Skills comprada por pontos e progressão até o nível 100. XP não é moeda, não compra Skills e não aumenta dano, defesa ou alcance. XP acumulado determina somente o nível. Cada avanço concede dois pontos disponíveis para o jogador escolher Skills e oito pontos de atributo.

As fichas antigas que usam o molde anterior são **legado congelado**: permanecem observáveis, mas não recebem XP, níveis, atributos ou Skills. Fichas novas seguem a progressão descrita neste documento.

A revisão atual está concentrada na árvore Física. As Skills 1–50 receberam revisão individual, com estados diferentes: algumas foram aprovadas e publicadas, outras têm decisões parciais e outras precisam ser refeitas. As Skills 51–60 tiveram decisões recentes que ainda precisam ser incorporadas ao documento técnico e à Wiki.

O sistema de XP de cenas está sendo redesenhado. A direção atual é não limitar a quantidade de cenas: cada cena aprovada recebe um piso e pode avançar até o teto de sua categoria conforme qualidade e consequência. Caça, pesca e coleta não são mais fillers; pertencem a expedições e ainda precisam de XP próprio.

---

## 2. Convenções para continuar o trabalho

### 2.1 Estados

- **Aprovado:** decisão aceita; pode orientar implementação e Wiki.
- **Publicado:** aprovado e já presente em algum conteúdo do site ou Wiki; ainda deve ser auditado se houver divergência.
- **Parcial:** parte da regra foi aceita, mas faltam níveis, custo, interação ou texto final.
- **Pendente:** ainda exige decisão.
- **Removido:** não deve permanecer como Skill comprável.
- **Histórico:** documento ou simulação preservado apenas como registro; não é regra vigente.

### 2.2 Princípios de escrita das Skills

Toda Skill deve informar, quando aplicável:

1. nome e ID;
2. tipo: passiva, ativa, resposta, sustentada ou guia;
3. pré-requisitos com link direto para a Skill exigida;
4. Skills que dependem dela, também com links;
5. ativação e janela de uso;
6. ação consumida;
7. custo de Chakra, Vigor, item ou outro recurso;
8. manutenção;
9. concentração;
10. duração e cooldown;
11. progressão exata de cada nível;
12. atributo e modificador usados em confronto;
13. o que acumula e o que não acumula;
14. exemplos de uso, falha e interação na Wiki.

Descrições não devem depender apenas de “interpretação”. Cada estágio precisa mudar algo verificável. Narração continua importante para definir posição, membros livres, trajetória, alvo e plausibilidade, mas não substitui regras mecânicas.

### 2.3 Regra geral de arredondamento

Quando uma regra percentual não disser o contrário, arredondar para baixo. Exceções devem ser escritas expressamente, como custo mínimo ou custo de Repelimento de Ninjutsu arredondado para cima.

---

## 3. Progressão oficial de nível, XP, Perks e atributos

### 3.1 Regras aprovadas

- XP acumulado determina apenas o nível.
- XP não é gasto.
- XP não compra Skill, Jutsu, dano, defesa, alcance ou qualquer efeito.
- Cada avanço de nível concede **2 pontos de Perk/Skill disponíveis**.
- O jogador escolhe onde investir esses pontos; o sistema não compra Perks automaticamente.
- Cada avanço concede **8 pontos de atributo**.
- Pontos investidos não podem ser redistribuídos por enquanto.
- O nível máximo normal é **100**.
- Contas de desenvolvimento que já estavam acima de 100 permanecem como exceção de teste e não definem a progressão dos jogadores.
- Fichas legadas permanecem congeladas.

### 3.2 Curva vigente

O custo do avanço cresce em 100 XP por nível. O XP acumulado para alcançar o nível `N` é:

`XP(N) = 50 × N × (N − 1)`

| Nível | XP acumulado | XP para o próximo | Pontos de Skill acumulados | Atributos totais da ficha nova |
| ---: | ---: | ---: | ---: | ---: |
| 1 | 0 | 100 | 0 | 100 |
| 2 | 100 | 200 | 2 | 108 |
| 3 | 300 | 300 | 4 | 116 |
| 4 | 600 | 400 | 6 | 124 |
| 5 | 1.000 | 500 | 8 | 132 |
| 10 | 4.500 | 1.000 | 18 | 172 |
| 25 | 30.000 | 2.500 | 48 | 292 |
| 50 | 122.500 | 5.000 | 98 | 492 |
| 100 | 495.000 | máximo | 198 | 892 |

### 3.3 Implementação já ajustada localmente

- O código normal foi limitado ao nível 100.
- Fichas que já estavam acima de 100 foram preservadas como exceção de teste.
- Quando o Admin aprova e cadastra XP, o sistema calcula imediatamente os níveis obtidos e soma dois pontos disponíveis por avanço.
- O sistema não escolhe nem compra Skills.
- A exibição antiga de `250 + 40 por nível` foi substituída por `100 + 8 por avanço` para fichas novas.
- Documentos de simulação que usavam três pontos por nível foram marcados como históricos. Seus orçamentos de 72, 147 e 297 pontos não são válidos; os valores corretos são 48, 98 e 198 nos níveis 25, 50 e 100.

### 3.4 Meta de ritmo aceita como direção

- Nível 10 deve ser alcançável em aproximadamente **10–14 dias** por alguém que joga todos os dias.
- Não foi definido um limite de cenas por semana.
- Jogadores devem ser recompensados por qualidade e impacto, não impedidos de jogar por um teto artificial.
- Ainda é necessário decidir quanto tempo desejamos para os níveis 25, 50 e 100 antes de confirmar se a curva pós-nível 10 deve ficar mais íngreme.

### 3.5 Projeção com a curva atual

Se uma pessoa ganhar 2.500 XP por semana, sem expedições ou evento:

| Marco | Tempo aproximado |
| --- | ---: |
| Nível 10 | 13 dias |
| Nível 25 | 12 semanas, cerca de 3 meses |
| Nível 50 | 49 semanas, cerca de 11 meses |
| Nível 100 | 198 semanas, cerca de 3 anos e 10 meses |

Se uma pessoa produzir dez Cenas Simples máximas por semana, a 1.000 XP cada, ela poderia alcançar o nível 100 em aproximadamente 50 semanas, antes de fillers e eventos. Isso não foi considerado automaticamente um problema: seriam cerca de 500 cenas excelentes e aprovadas. A decisão pendente é se o nível 100 deve levar mais tempo mesmo para esse perfil extremo.

---

## 4. XP de cenas: quatro modelos em análise

### 4.1 Princípio aprovado

Não limitar a quantidade de cenas apenas para controlar XP. Cada modelo possui um piso e um teto. A cena sobe dentro da faixa pelo que executou especialmente bem; o jogador não precisa cumprir uma checklist inteira, pois isso tornaria a escrita mecânica e maçante.

O tamanho do texto, sozinho, não determina qualidade. A quantidade de participantes também não determina categoria. A categoria vem do impacto; a posição dentro da faixa vem da execução.

### 4.2 Faixas provisórias

| Modelo | Piso provisório | Teto provisório | Função |
| --- | ---: | ---: | --- |
| Cena | 300 XP | 600 XP | Participação narrativa válida, ainda sem grande desenvolvimento |
| Cena Simples | 500 XP | 1.000 XP | Desenvolvimento pessoal, social ou cotidiano; não muda o mundo |
| Cena Moderada | 1.200 XP | 2.000 XP | Mudança concreta e localizada em uma lore, grupo, projeto ou território |
| Cena Marcante | 2.500 XP | 4.000 XP | Transformação ampla, excepcional e permanente no mundo |

Esses valores são **provisórios**. A estrutura dos quatro modelos foi bem recebida; pisos, degraus internos e tetos ainda precisam de confirmação final.

### 4.3 Faixas internas sugeridas

| Modelo | Piso | Desenvolvida | Destaque | Máximo |
| --- | ---: | ---: | ---: | ---: |
| Cena | 300 | 400 | 500 | 600 |
| Simples | 500 | 650 | 800 | 1.000 |
| Moderada | 1.200 | 1.450 | 1.700 | 2.000 |
| Marcante | 2.500 | 3.000 | 3.500 | 4.000 |

### 4.4 Cena

Participação válida que ainda não construiu um arco completo ou desenvolvimento especialmente relevante.

Exemplos: apresentação, encontro breve, conversa funcional, pequena participação, preparação inicial de algo ainda não concluído.

Formas possíveis de alcançar o potencial, sem obrigação de usar todas:

- objetivo claro;
- interação efetiva;
- revelação relevante;
- decisão ou gancho final;
- uso da ambientação.

### 4.5 Cena Simples

Desenvolve os participantes, mas **não muda nada no mundo**.

Exemplos: amizade, romance, rivalidade, convivência familiar, treino amistoso, lazer, planejamento ainda não executado e discussão sem consequência externa duradoura.

Formas possíveis de alcançar o potencial:

- avançar uma relação;
- criar discordância ou reação significativa;
- dar continuidade a cenas anteriores;
- demonstrar personalidade por atitudes;
- produzir memória, promessa, conflito ou decisão;
- dar espaço real aos participantes.

Relacionamentos são relevantes e rendem XP. Uma cena romântica ou familiar não precisa de combate, risco mundial ou checklist extensa para ser excelente.

### 4.6 Cena Moderada

Algo realizado pelos personagens muda a lore de alguém ou contribui para uma expansão simples ou moderada de um grupo, território ou projeto.

Exemplos: início de uma facção, recrutamento relevante, expansão localizada, parte de uma base, rota pequena, investigação localizada, aliança limitada, ruptura que altera a história de alguém.

Formas possíveis de alcançar o potencial:

- objetivo claro;
- processo demonstrado, não apenas resultado declarado;
- pessoas afetadas participam ou são consideradas;
- riscos, dificuldades ou custos;
- mudança registrada;
- consequência para cenas futuras;
- ligação com mapa, grupo ou ficha quando aplicável.

### 4.7 Cena Marcante

Evento muito amplo e excepcional: “isso passou a fazer parte da história do mundo”.

Exemplos: fundar uma mega facção, fundar um lugar relevante, conquistar território, iniciar ou encerrar guerra, derrubar liderança importante, grande mudança política ou descoberta que transforma o cenário.

Formas possíveis de alcançar o potencial:

- construção em cenas anteriores;
- vários personagens ou grupos envolvidos;
- preparação, oposição e risco;
- consequências positivas e negativas;
- resultado verificável no mundo;
- novas histórias geradas;
- registro na Wiki, mapa ou sistema.

### 4.8 Avaliação sugerida

O avaliador escolhe a categoria pelo impacto e a faixa pela execução. A justificativa deve ser curta e concreta.

Exemplo:

> Cena Simples — Destaque: 800 XP. A relação avançou, houve participação equilibrada e a decisão final criou continuidade.

### 4.9 O que ainda falta decidir sobre cenas

1. Confirmar os quatro pisos e tetos.
2. Definir critérios mínimos para uma cena ser aprovada.
3. Definir se haverá nota individual quando a participação dos membros for muito desigual.
4. Definir como cenas incompletas, abandonadas ou interrompidas são avaliadas.
5. Definir se uma sequência de capítulos recebe XP por capítulo ou apenas por conclusão de arco.
6. Impedir que um mesmo resultado seja fragmentado artificialmente em várias Moderadas ou Marcantes.
7. Definir recurso do painel Admin para escolher modelo, faixa, justificativa e XP final.
8. Definir se o jogador recebe a justificativa da avaliação na notificação.

---

## 5. Fillers, expedições, crafting, tutoria e eventos

### 5.1 Texto histórico do Facebook

| Atividade histórica | XP histórico |
| --- | ---: |
| Filler de caça | 700 |
| Filler de coleta | 700 |
| Crafting Rank E | 500 |
| Crafting Rank D | 750 |
| Crafting Rank C | 1.000 |
| Rank adicional de crafting | +250 por rank |
| Outros fillers | 500 |
| Tutoria individual | 2.000 |
| Tutoria coletiva | 4.000 |
| Investigação | 2.500 |
| Cena Simples | 1.000 |
| Cena Moderada | 3.000 |
| Cena Marcante | 6.000 |

Essa tabela é histórica. Cena Moderada e Marcante estão sendo reconsideradas como 2.000 e 4.000 no teto; caça e coleta deixaram de ser fillers.

### 5.2 Fillers

- A conversa recente usou como hipótese **três fillers recompensados por semana**.
- O valor de referência histórico para filler comum é 500 XP.
- Ainda precisa ser confirmado se todos os fillers compartilham o mesmo limite.
- Fillers de aprendizado já foram limitados historicamente a três por semana, mas o novo processo precisa dizer se o limite é geral ou por subtipo.
- É preciso definir piso, teto e critérios de qualidade do filler, em vez de pagar automaticamente apenas pela existência do texto.

### 5.3 Expedições

Caça, pesca e coleta agora são expedições, não fillers.

Regras já registradas no projeto:

- uma rolagem não concede automaticamente dinheiro, XP ou item;
- o personagem assume função observável: rastrear, extrair, vigiar, transportar ou equivalente;
- fechamento considera lote confirmado, integridade/conservação e evidência da cena;
- falha não precisa apagar todo progresso; pode reduzir quantidade, qualidade ou exigir escolta;
- caça e pesca usam presas, grupo, horário, utensílios e transporte;
- coleta usa item, quantidade, extração, negociação e ferramenta;
- reconhecimento pode produzir rota, ponto no mapa e informação;
- expedições usam rank, região, bioma, grupo mínimo, provisões e risco.

XP de expedição ainda precisa ser decidido. Deve considerar:

1. rank;
2. distância e duração;
3. risco;
4. objetivo cumprido;
5. participação;
6. resultado e qualidade do lote;
7. descoberta ou consequência narrativa;
8. diferença entre expedição rotineira e descoberta inédita.

### 5.4 Crafting

O modelo histórico começa em 500 XP no Rank E e acrescenta 250 por rank. Ainda é necessário decidir:

- XP pela tentativa ou apenas pelo produto final;
- efeito de falha e qualidade;
- repetição do mesmo produto;
- produção em lote;
- diferença entre item pessoal, encomenda e criação inédita;
- interação com materiais e rank final determinado pelo avaliador;
- possibilidade de XP para projeto, protótipo e produto concluído sem pagar três vezes pelo mesmo resultado.

### 5.5 Tutoria e investigação

Valores históricos: 2.000 para tutoria individual, 4.000 para coletiva e 2.500 para investigação. Precisam ser comparados com os novos tetos de cena.

Decidir:

- o que prova aprendizado;
- diferença de XP entre professor e alunos;
- impedir tutoria fictícia ou repetitiva;
- quando investigação é Cena Moderada, expedição de reconhecimento ou categoria própria;
- XP parcial quando a investigação termina com evidência incompleta.

### 5.6 Grande evento mensal

Existe a intenção de um grande evento todo mês, com bastante XP e maior duração. O valor ainda não foi fechado. Uma proposta anterior usou 4.000 XP como exemplo, mas não é regra.

Decidir:

- piso por participação válida;
- teto por participação decisiva;
- se a recompensa é individual;
- se objetivos secundários concedem acréscimos;
- se o evento usa a categoria Marcante ou possui tabela própria;
- como ausências justificadas e entrada tardia são tratadas.

---

## 6. Ficha nova, atributos e recursos

### 6.1 Oito atributos-base aprovados

| Sigla | Atributo | Função |
| --- | --- | --- |
| FOR | Força | Impacto, carga, agarrões e força muscular |
| AGI | Agilidade | Coordenação, velocidade corporal, reflexos e movimento |
| PER | Percepção | Sentidos, atenção, rastreamento e leitura |
| CON | Constituição | Saúde, resistência e tolerância ao desgaste |
| INT | Intelecto | Conhecimento, raciocínio, estratégia e compreensão |
| ESP | Espírito | Vontade, estabilidade e energia interior |
| CTR | Controle de Chakra | Precisão e eficiência ao manipular Chakra |
| POT | Potência | Intensidade exteriorizada; não é quantidade de Chakra |

### 6.2 Recursos compostos aprovados

- `HP = 3 × (FOR + CON)`
- `TEC = PER + AGI`
- `CHA = 2 × (ESP + INT)`
- `VIG = 2 × (ESP + CON)`
- Carga normal em kg: `50% do peso corporal + 1 kg por cada 2 pontos completos de FOR`.

Nenhum composto forma outro composto. Clãs, linhagens, Jinchūriki e transformações podem criar exceções explícitas.

### 6.3 Escala oficial de modificadores

Esta é a única escala operacional. Escalas antigas diferentes devem ser desconsideradas.

| Pontos brutos | Modificador |
| ---: | ---: |
| 0–19 | −4 |
| 20–39 | −2 |
| 40–79 | 0 |
| 80–119 | +1 |
| 120–159 | +2 |
| 160–199 | +3 |
| 200–249 | +4 |
| 250–299 | +5 |
| 300–399 | +6 |
| 400–499 | +7 |
| 500+ | +8 |

### 6.4 Confronto-base

1. Escolher o atributo conforme o obstáculo, não conforme uma associação fixa e cega.
2. Comparar primeiro os modificadores.
3. Em proximidade ou empate, entram Skills, propriedades, rank, domínio, elemento, alcance, área, concentração, ambiente e condições pertinentes.
4. Não comparar automaticamente “nível de Skill contra nível de Skill”. A Skill só interfere conforme seu texto.
5. O personagem pode responder a um Jutsu com esquiva, resistência, barreira, interrupção, Skill física ou outra solução plausível; não precisa usar o mesmo atributo do atacante.
6. Narração define o que está fisicamente preso, livre, visível, alcançável ou bloqueado.

### 6.5 Pendências de combate

- comparadores de cada categoria de ação;
- margem definitiva de vitória;
- peso de Rank e masterização;
- vantagens elementais;
- interrupção e concentração;
- área e fuga;
- mitigação versus esquiva completa;
- dano-base físico e de armas;
- custos de movimento e diagonais;
- cooldowns e ações extras;
- interação de valores extremos e bônus de clã.

---

## 7. Economia de ações usada nos testes

Estado: piloto, ainda sujeito a ajustes.

- Uma rodada contém um turno por personagem.
- Referência atual: uma ação principal, uma oportunidade de movimento comum e uma resposta.
- Ação bônus/extra só existe quando uma regra concede.
- Movimento comum é um trajeto contínuo; não se guarda metade para criar um segundo trajeto.
- Esquiva comum exige resposta, espaço e movimento ainda disponível.
- Preparar usa ação principal; a liberação posterior usa resposta quando a técnica permitir.
- Manutenção de Chakra ou Vigor não concede automaticamente novo ataque.
- Concentração pode ser rompida por dano, perda de posição, controle, incapacidade ou condição expressamente definida.
- Exemplos completos devem constar na Wiki para Skills complexas.

---

## 8. Revisão da árvore Física: Skills 1–60

### 8.1 Aprimoramentos Físicos, Skills 1–19

| Nº | Skill | Estado | Decisão principal |
| ---: | --- | --- | --- |
| 1 | Reforço Muscular | Aprovado | Reduz 1/2/3/4/5 VIG uma vez por movimento físico elegível; não vale por casa, ataque ou Jutsu. |
| 2 | Salto Aprimorado | Aprovado | Aumenta salto horizontal/vertical conforme estágio; usa movimento normal, trajetória livre e VIG real; nível 5 paga metade, arredondando para cima. |
| 3 | Treinamento de Mensageiro | Aprovado | Exige bentô compatível; reduz em 10/20/30/40/50% o tempo do trecho. Complementa, não substitui, o bentô. |
| 4 | Consumo Reduzido | Pendente | Depende da escala de tempo, alimentação, bentôs e viagens. |
| 5 | Consumo Otimizado | Aprovado | Aumenta recuperação numérica de consumível em 5/10/15/20/25%; arredonda para baixo; não amplia dano, duração ou veneno. |
| 6 | Fôlego de Mensageiro | Aprovado e publicado | Bentô E/D/C/B/A rende autonomia do rank seguinte; não aumenta velocidade, cura ou Vigor. |
| 7 | Resistência Corporal | Aprovado | Mitiga 2/4/6/8/10 por impacto físico; não reduz fogo direto, veneno, doença ou efeito sem impacto. |
| 8 | Levantamento de Peso | Aprovado | Usa regra de carga; exemplos e arredondamento para baixo devem permanecer documentados. |
| 9 | Estamina Olímpica | Aprovado e publicado | Redução de VIG em deslocamento prolongado; não acumula desconto equivalente, usa apenas o maior. |
| 10 | Regeneração Básica | Aprovado | Cura ativa; custo e HP recuperado devem ficar explícitos, com ênfase em Chakra gasto por HP recuperado. |
| 11 | Vitalidade Contínua | Aprovado | Começa em 1%; deseja-se futura evolução/Skill superior. Parte fora de combate depende da escala de tempo. |
| 12 | Recuperação de Fôlego | Aprovado | Ação principal inteira e concentração; converte Chakra em Vigor. A ficha deve mostrar o cálculo automaticamente. |
| 13 | Regeneração do Sábio | Parcial | Detalhamento aceito como direção; precisa fechar progressão e remover brechas de interpretação. |
| 14 | Força nos Ombros | Parcial | Usabilidades e cenários precisam aparecer no texto-base e na Wiki. |
| 15 | O Exibido | Parcial | Valores anotados: nível 1 = 210 e nível 5 = 250; exige Força nos Ombros 5. Confirmar unidade, níveis intermediários e regra final. |
| 16 | O Grande Golias | Parcial | Pode arremessar carga/alvo, em estilo semelhante à Tsunade, dentro do peso e da situação; precisa de exemplos e regra final. |
| 17 | Resistência de Aço | Aprovado | Citar na Wiki Skills que exigem concentração e planejar uma evolução superior. |
| 18 | Pele de Chakra | Publicado, esclarecido | Ativa sustentada; precisa de exemplos do que rompe concentração e esclarecer se a ruptura remove apenas a pele ou também a ação/turno. |
| 19 | Postura Estoica | Parcial | HP-limiar por nível: 15/18/22/25/30%; ativação 10% CHA máximo, manutenção 5%; ação extra, permite outra ação sem sair do local; confirmar texto final. |

### 8.2 Movimentação Ofensiva, Skills 20–41

| Nº | Skill | Estado | Decisão principal |
| ---: | --- | --- | --- |
| 20 | Pegada Básica | Refazer | Benefício e evolução não ficaram claros; deve tratar entrada, mãos ocupadas, manutenção e fuga. |
| 21 | Imobilização | Parcial | Nível 5 não é absoluto; efeito depende dos membros e sentidos realmente presos. Exemplos narrativos obrigatórios. |
| 22 | El Macho | Parcial avançado | Requer Imobilização 4 e Resistência de Aço 2; ativa por 30 VIG; reduz 40% do dano na investida; contenção reforçada inicial de 2 turnos; escape técnico ou força bruta com pelo menos o dobro de FOR. |
| 23 | Imobilização Dolorosa | Aprovado | Ação bônus, 10 VIG, dano 2/4/6/8/10; exige posição coerente; não acumula com Quebra de Defesa Parcial. |
| 24 | Atordoamento por Supressão | Refazer | Custo 15 VIG aceito; abandonar −1/−2 solto; usar modificadores oficiais, FOR contra CON ou ESP plausível. |
| 25 | Punho Escanor | Parcial | Requer Imobilização 4 e Imobilização Dolorosa 2; permite conter membro com uma mão; níveis ainda precisam ser refeitos. |
| 26 | Imobilização Negra | Pendente detalhamento | Troca apoios de contenção, não cria segunda imobilização; consome ação e abre reação; precisa de exemplos. |
| 27 | Imobilização Acrobática | Aprovado | Entrada após salto/deslocamento de 1/2/3/4/5 casas, pagando movimento; falha deixa posição desfavorável. |
| 28 | Imobilização Aérea | Refazer/ampliar | Deve cobrir captura aérea, aterrissagem e finalização própria sem copiar Projeção. |
| 29 | Quebra de Defesa Parcial | Aprovado | Ajuste técnico −1/−2/−3/−4/−5 só na defesa comprometida; não altera atributo-base; exclui Imobilização Dolorosa na mesma oportunidade. |
| 30 | Mamilos Doloridos | Aprovado | Níveis 1–3 reduzem 1/2/3 casas; nível 4 remove movimento; nível 5 remove movimento e ação extra no próximo turno; não remove ação principal. |
| 31 | Quebra de Defesa Completa | Aprovado | Requer Mamilos Doloridos 5; ignora 20/40/60/80/100% do bônus da guarda fisicamente comprometida, arredondando para baixo. |
| 32 | Projeção e Arremessos | Aprovado | Distância 1/2/4/5/6 casas após pegada e confronto; aterrissagem segura reduz 50% do dano, demais recebem dano integral. |
| 33 | Contra-Golpe de Arremesso | Aprovado | Após bloqueio completo, próxima Projeção ganha +1/+2/+3/+4/+5 casas até o fim do próximo turno; não concede pegada ou ação. |
| 34 | El Luchador | Aprovado | Requer Pegada 5 e Projeção 3; contra chão sólido soma 2/4/6/8/10 ao impacto uma vez; amortecimento pode impedir. |
| 35 | Uchi Mata | Removido | É estilo/manobra de Projeção, não Skill comprável; permanece como exemplo na Wiki. |
| 36 | Chutes Pesados | Aprovado | Progressão de dano e avanço; nível 5 libera Chute Giratório com +6 total e +2 VIG. |
| 37 | Pés Marciais | Aprovado | Nível 3 dá reposicionamento de uma casa sem custo, uma vez por ação de chute; demais estágios trabalham guarda, apoio e direção. |
| 38 | Pés de Chakra: Esmagamento | Aprovado | Requer Pés Marciais 4; custa 5 CHA; soma e reduz mitigação em 2/4/6/8/10. |
| 39 | Punho Básico | Aprovado | Soma 1/2/3/4/5 por soco permitido; só multiplica se outra regra autorizar explicitamente múltiplos socos. |
| 40 | Sequência de Punhos | Aprovado | Ação principal, 10 VIG, dois socos; segundo causa 20/40/60/80/100% do normal. |
| 41 | Punho Perfurante | Aprovado | Custa 5 CHA; reduz mitigação compatível em 1/2/3/4/5; Punho Básico complementa, técnicas não são somadas indevidamente. |

### 8.3 Movimentação Defensiva, Skills 42–60

| Nº | Skill | Estado | Decisão principal |
| ---: | --- | --- | --- |
| 42 | Reflexos de Combate | Aprovado | PER lê ameaça; Skill serve como proficiência em empate/proximidade; não concede resposta ou movimento extra. |
| 43 | Aparo de Mãos Nuas | Aprovado | Resposta contra golpe desarmado; custa 5% VIG; vitória desvia, empate recebe 50%, derrota reduz 5/10/15/20/25%. |
| 44 | Aparo Avançado | Aprovado | Requer Aparo 5; contra-impacto de 10/20/30/40/50% do ataque básico; Punho Básico entra, bônus de técnicas não. |
| 45 | Aparar o Aço | Aprovado | Requer Aparo Avançado 5; custa 8% VIG; vitória deixa 50/40/30/20/10% residual; empate/derrota recebem integral. |
| 46 | Punhos de Chakra: Aparar | Aprovado com ajuste recente | Requer Aparar o Aço 5 e Fluxo 3; custo aprovado recentemente: **10/9/8/7/5% do Chakra máximo**; confirmar atualização do nível 5 no site, que antes aparecia como 6%. |
| 47 | Aparar Projéteis | Aprovado | Custa 8% VIG; desvia 2/3/4/5/6 projéteis leves da mesma ação; não redireciona contra alvo. |
| 48 | Repelimento Contínuo | Aprovado | Ativa com ação bônus e usa Vigor, não Chakra; manutenção substitui custos individuais de aparos, sem conceder respostas extras. Texto anterior usava 10/9/8/7/6%; confirmar escala final. |
| 49 | Repelimento Pesado | Aprovado | 10% CHA por tentativa; desvia objeto físico de até 20/40/60/80/100% da capacidade de erguer. |
| 50 | Repelimento de Ninjutsu | Aprovado | Requer Repelimento Pesado 3; custo mínimo de 50% do custo do Jutsu, arredondado para cima; ranks E/D/C/B/A por nível. |
| 51 | Defesa Básica | Aprovado com adendo | Passiva quando o personagem realiza bloqueio; não soma o nível da própria Skill como bônus solto. Incorporar ao texto original antes de publicar. |
| 52 | Mantendo a Guarda | Aprovado com adendo | No nível 4, ajuda a escapar de agarrão quando os modificadores relevantes dos dois lados forem iguais. Não comparar níveis abstratos. |
| 53 | Punhos de Chakra: Bloqueio | Aprovado com ajuste | Custo de Chakra: 10/9/8/7/5% conforme o nível. Confirmar ativação, ameaças compatíveis e resolução do bloqueio no texto-base. |
| 54 | Corpo de Chakra: Tanque de Guerra | Aprovado com ajuste | Ativa com Chakra e mantém com Vigor; manutenção começa em 15% e cai até 10% no nível 5. Redução já proposta foi aceita; inserir valores intermediários e custo de ativação. |
| 55 | Esquiva Ágil | Aprovado no lote | Manter texto-base; ainda precisa ser copiado e auditado no padrão da Wiki. |
| 56 | Esquiva Acrobática | Aprovado no lote | Manter texto-base; ainda precisa ser copiado e auditado no padrão da Wiki. |
| 57 | Ás dos Ares | Aprovado no lote | Manter texto-base; ainda precisa ser copiado e auditado no padrão da Wiki. |
| 58 | Pé Alado | Aprovado no lote | Manter texto-base; ainda precisa ser copiado e auditado no padrão da Wiki. |
| 59 | Esquiva Terrestre | Aprovado no lote | Manter texto-base; ainda precisa ser copiado e auditado no padrão da Wiki. |
| 60 | Derrapando | Aprovado no lote | Manter texto-base; ainda precisa ser copiado e auditado no padrão da Wiki. |

### 8.4 Skills ainda não revisadas na árvore Física

**Movimentação Defensiva:** Jogo de Pés, Aceleração, Mergulhador e Guerreiro das Profundezas.

**Bukijutsu:** Estocada e Perfuração, Agulhada, Estocada Distante, Guarda Básica, Ambidestria, Aparar com Armas, Passos de Duelista, Manuseio de Haste, Cacetada, Impulso Circular, Movimentos de Corte, Lâmina Longa, Lâmina Pequena, Revestimento de Chakra e Atribuição de Característica.

**Shurikenjutsu:** Arremesso com Chakra, Impulso de Projétil, Imbuição de Projétil, Arremessos Múltiplos, Saraivada, Tempestade de Aço, Precisão, Mira Básica, Mira Intermediária, Compensação do Ambiente, Interceptar Projéteis, Precisão Indireta, Mira Avançada, Ponto Vital: Assassinato, Ponto Vital: Perseguição e Ponto Vital: Massacre.

Nova proposta em Shurikenjutsu: **Fios do Arsenal**, voltada a controle tático com fios ninja; ainda precisa de aprovação.

---

## 9. Pendências transversais das Skills

1. Atualizar as Skills 51–60 no documento técnico e na Wiki com os textos-base completos.
2. Corrigir Punhos de Chakra: Aparar para 10/9/8/7/5%, caso essa decisão se aplique à Skill 46 e não apenas à 53; confirmar a numeração para evitar alterar a Skill errada.
3. Confirmar valores intermediários da manutenção de Corpo de Chakra: Tanque de Guerra entre 15% e 10%.
4. Fechar Pegada Básica, Imobilização, Atordoamento por Supressão, Punho Escanor, Imobilização Negra e Imobilização Aérea.
5. Fechar Regeneração do Sábio, Força nos Ombros, O Exibido, O Grande Golias e Postura Estoica.
6. Definir escala de tempo de aventuras antes de Consumo Reduzido e recuperação prolongada.
7. Criar versões superiores para Skills simples quando fizer sentido, como Vitalidade Contínua e Resistência de Aço.
8. Colocar exemplos na Wiki para concentração, agarrões, projeções, defesa, peso e arredondamento.
9. Garantir links de pré-requisitos e dependentes em todas as páginas.
10. Verificar que bônus não acumuláveis estejam escritos expressamente.
11. Exibir na ficha os cálculos das Skills e recursos já comprados.
12. Revisar custos percentuais para evitar escalada involuntária em níveis altos.

---

## 10. Escala de tempo de aventuras

Esta pauta foi aberta porque “dias” narrativos não se convertem automaticamente em tempo de processo, cooldown ou recuperação.

É necessário definir:

- duração padrão de turno, cena curta, cena longa, viagem e expedição;
- diferença entre tempo narrativo e tempo real;
- alimentação, sono e recuperação;
- duração de bentôs e provisões;
- crafting e pesquisa;
- cooldowns medidos em turnos, cenas, dias narrativos ou dias reais;
- simultaneidade de cenas;
- como cenas retroativas afetam recursos e disponibilidade;
- efeitos que duram “até a próxima cena”;
- impacto em Consumo Reduzido, Vitalidade Contínua e treinamento.

---

## 11. Clãs disponíveis para a próxima etapa

Existe uma planilha local consolidada com **51 entradas**, 49 disponíveis e 2 bloqueadas. Ela possui `id`, região, passiva, bônus de árvore, efeito e status, mas não preserva links/citações da página original. Há entradas incompletas que precisam ser reconstruídas antes de balancear.

### Água

Hoshigaki, Hōzuki, Ranmaru (bloqueado), Yuki, Terumi e Kurosuki.

### Fogo

Aburame, Sarutobi, Inuzuka, Nara, Senju, Uchiha e Hyuuga.

### Globais

Houki, Haruno, Kumanoi, Ninsõ, Sem Clã, Kajiwara, Kubisaki e Leilong.

### Pedra

Guren, Kamikaze Roxo, Tsuchigumo, Kamizuru, Akimichi, Amagiri e Gelel.

### Relâmpago

Chinoike, Kidomaru, Clã Ē, Hatake, Sakon, Yuino e Otenki.

### Ventos

Chikamatsu, Ryuudoin, Sabaku, Rinha (bloqueado), Shirogane, Amatsukõ, Yamanaka e Hayabusa.

### Zonas Errantes

Hirasaka, Shimura, Hoshi, Uzumaki, Morino, Juugo, Kaguya e Hattori.

### Pendências dos clãs

- 12 entradas sem efeito completo;
- 10 entradas sem nome de passiva;
- confirmar origem e texto canônico;
- converter bônus antigos para os oito atributos e a escala oficial;
- impedir bônus de árvore que gerem pontos infinitos ou ambíguos;
- definir se bônus de elemento concede pontos, níveis, acesso ou modificador;
- separar passiva narrativa de efeito mecânico;
- testar cada clã nos níveis 10, 25, 50 e 100;
- documentar exceções às fórmulas de HP, Chakra e Vigor;
- revisar Sem Clã para que seja escolha válida sem superar clãs especializados.

---

## 12. Ordem recomendada de decisões

### Bloco A — fechar XP antes do lançamento

1. Confirmar pisos e tetos dos quatro modelos de cena.
2. Criar exemplos de avaliação no piso, meio e teto.
3. Definir fillers e limite semanal, se houver.
4. Definir XP de expedições por rank e resultado.
5. Definir XP de crafting, tutoria, investigação e evento mensal.
6. Escolher tempo-alvo para os níveis 25, 50 e 100.
7. Simular jogador casual, ativo, muito ativo e extremo.
8. Decidir se a curva muda depois do nível 10.

### Bloco B — consolidar árvore Física

1. Incorporar Skills 51–60 ao documento e Wiki.
2. Resolver as Skills parciais 13–16, 19–22 e 24–28.
3. Revisar Jogo de Pés, Aceleração, Mergulhador e Guerreiro das Profundezas.
4. Seguir para Bukijutsu em lotes de dez.
5. Seguir para Shurikenjutsu, incluindo Fios do Arsenal.
6. Rodar auditoria de pré-requisitos, custos, links e acumulação.

### Bloco C — clãs

1. Recuperar fontes e textos ausentes.
2. Revisar três primeiros clãs de cada região.
3. Converter efeitos para a ficha nova.
4. Simular combinação com Skills, elementos e recursos.
5. Publicar somente após remover ambiguidades e bônus incompatíveis.

### Bloco D — sistemas conectados

1. Escala de tempo.
2. Dano, defesa e margens.
3. Expedições e estoques.
4. Crafting e equipamentos.
5. Eventos mensais.
6. Integração com mapa, rotas, vilas e facções.

---

## 13. Perguntas que o próximo GPT deve fazer ou ajudar a responder

1. Qual é o tempo desejado para um jogador casual, ativo e extremo alcançar os níveis 25, 50 e 100?
2. Os quatro modelos de cena permanecem com 300–600, 500–1.000, 1.200–2.000 e 2.500–4.000?
3. Quais exemplos diferenciam Cena de Cena Simples sem gerar disputa?
4. Uma cena recebe XP por participante ou uma avaliação única para todos?
5. Como avaliar contribuição desigual?
6. Qual XP de expedição E, D, C, B, A e S?
7. O rank sozinho aumenta XP ou risco/resultado também é obrigatório?
8. Como impedir dupla recompensa por expedição, descoberta, crafting e Cena Moderada ligados ao mesmo acontecimento?
9. Qual é o valor do evento mensal?
10. A curva triangular continua igual depois do nível 10?
11. Quais Skills parciais precisam ser priorizadas para o lançamento?
12. Quais clãs estão disponíveis na criação e quais devem ficar bloqueados até revisão?

---

## 14. Fontes locais usadas nesta consolidação

- `docs/revisao-fisico-skill-a-skill.md`: revisão individual das Skills físicas 1–50 e inventário do restante da árvore.
- `wiki-skills-fisico.js`: textos publicados e metadados de ativação, custo, pré-requisito e manutenção.
- `docs/progressao-nivel-xp.md`: progressão oficial de XP, nível, pontos e atributos.
- `docs/Atributos_modificadores_e_confronto_base.md`: oito atributos, recursos compostos, escala oficial e confronto-base.
- `docs/shogun-jidai-contexto-para-notebooklm.md`: contexto integrado de ficha, árvore, combate e portal.
- `docs/expedicoes-estoques-e-escala-de-combate.md`: expedições, estoques, encontros e parâmetros em teste.
- `docs/bentos-caca-pesca-oficios.md`: caça, pesca, bentôs, ofícios e logística.
- `tools/clas/planilha.json`: inventário consolidado dos 51 clãs.
- Texto histórico do Facebook fornecido pelo responsável do RPG: curva antiga de XP, fillers e categorias de cena.
- Decisões registradas na conversa de revisão até as Skills 51–60 e o desenho inicial dos quatro modelos de cena.

---

## 15. Avisos para evitar regressões

- Não voltar a usar três pontos de Skill por nível.
- Não voltar ao nível máximo 120; o teto normal é 100.
- Não dizer que o sistema “entrega Perks”; entrega apenas pontos disponíveis.
- Não tratar XP como moeda.
- Não fazer XP aumentar automaticamente dano, defesa ou alcance.
- Não tratar caça e coleta como fillers; são expedições.
- Não usar escala de modificadores diferente de `0–19 = −4` até `500+ = +8`.
- Não presumir sete níveis para caminhos ou Skills.
- Não comparar níveis abstratos de capacidades sem atributo e regra de confronto.
- Não transformar narração em checklist obrigatória.
- Não publicar Skill parcial como se estivesse fechada.
- Não alterar ficha legado.

---

## 16. Próximo ponto de retomada sugerido

Retomar pela tabela de XP dos quatro modelos de cena. Para cada modelo, criar três exemplos completos: um no piso, um intermediário e um no teto. Depois simular quatro perfis de atividade durante 12 meses e verificar os níveis 10, 25, 50 e 100. Somente então decidir se a curva triangular deve mudar depois do nível 10.
