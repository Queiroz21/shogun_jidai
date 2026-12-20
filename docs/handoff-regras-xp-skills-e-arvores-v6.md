# Shogun Jidai: handoff v6 de regras, progressão e revisão das árvores

**Versão:** v6, continuidade direta do handoff v5 de 17 de dezembro de 2026
**Finalidade:** levar este arquivo para outra conversa e continuar o desenho do RPG sem reconstruir o histórico.
**Escopo novo da v6:** decisões posteriores da árvore Física, especialização médica, Regeneração do Sábio, auditoria Elemental e auditoria Yin.
**Regra de segurança:** proposta não é regra publicada. Não alterar Firebase, Wiki, código ou fichas sem confirmação expressa.

---

## 1. Como ler e continuar este documento

### Estados

- **Aprovado:** decisão aceita; pode orientar texto final e implementação.
- **Aprovado em conceito:** arquitetura ou direção aceita; números/texto final ainda podem faltar.
- **Publicado:** já aparece no site ou Wiki, mas pode precisar de auditoria.
- **Parcial:** parte da regra foi aceita.
- **Proposta:** recomendação ainda não confirmada.
- **Pendente:** precisa de decisão.
- **Histórico:** preservado como registro, não como regra vigente.

### Conduta esperada do próximo assistente

1. Perguntar qual bloco será retomado.
2. Apresentar poucas decisões por vez, preferencialmente em lotes de cinco quando forem Skills.
3. Não reabrir decisões aprovadas sem apontar conflito concreto.
4. Distinguir claramente estado atual do cadastro e proposta de mudança.
5. Registrar cada aprovação neste handoff ou em documento técnico correspondente.
6. Não inventar IDs, coleções Firebase, efeitos de clã ou textos publicados.
7. Usar a escala oficial de modificadores e os oito atributos do sistema.
8. Não transformar exemplos como Tsunade ou Hashirama em pacotes obrigatórios de personagem; eles servem como referência de patamar.

---

## 2. Regras centrais aprovadas

### Nível, XP, pontos e atributos

- XP acumulado determina somente o nível.
- XP não é gasto e não compra Skill, Jutsu, dano, defesa ou alcance.
- Cada avanço concede **2 pontos de Skill**, escolhidos pelo jogador.
- Cada avanço concede **8 pontos de atributo**.
- A ficha nova começa com 100 pontos de atributo.
- Não há redistribuição de pontos por enquanto.
- Nível máximo normal: **100**.
- Contas de desenvolvimento acima de 100 são exceções de teste.
- Fichas do molde antigo são legado congelado: observáveis, mas sem XP, nível, atributo ou Skill novos.

### Curva de XP

```text
XP acumulado no nível N = 50 × N × (N − 1)
```

| Nível | XP acumulado | XP seguinte | Pontos de Skill | Atributos totais |
|---:|---:|---:|---:|---:|
| 1 | 0 | 100 | 0 | 100 |
| 10 | 4.500 | 1.000 | 18 | 172 |
| 25 | 30.000 | 2.500 | 48 | 292 |
| 30 | 43.500 | 3.000 | 58 | 332 |
| 35 | 59.500 | 3.500 | 68 | 372 |
| 50 | 122.500 | 5.000 | 98 | 492 |
| 100 | 495.000 | máximo | 198 | 892 |

### Ritmo de progressão aceito para teste

- Nível 10 em aproximadamente 10–14 dias para quem joga todos os dias.
- Perfil muito ativo usado na simulação: 12 fillers de desenvolvimento, 12 Cenas Simples de 800 XP, duas expedições B com Cena Simples e uma Cena Moderada por mês.
- Esse perfil produz aproximadamente 19.500 XP mensais e alcança o nível 100 em cerca de 2,1 anos.
- A direção foi aceita para teste; calibrar com uso real.
- Eventos permanecem fora da conta-base por enquanto.

### Modificadores oficiais

Usar somente a escala oficial:

```text
0–19 = −4
20–39 = −3
40–59 = −2
60–79 = −1
80–119 = 0
120–159 = +1
160–199 = +2
200–249 = +3
250–299 = +4
300–349 = +5
350–399 = +6
400–499 = +7
500+ = +8
```

Desconsiderar escalas paralelas antigas. Quando houver percentual, arredondar para baixo salvo exceção expressa.

---

## 3. XP narrativo herdado e aprovado

### Cenas

Não há limite de quantidade de cenas comuns. Categoria depende de impacto narrativo e faixa depende de evidências observáveis, não de estilo literário.

| Modelo | Piso | Faixa 2 | Faixa 3 | Teto | Estado |
|---|---:|---:|---:|---:|---|
| Cena | 300 | 400 | 500 | 600 | Aprovado |
| Cena Simples | 500 | 650 | 800 | 1.000 | Aprovado |
| Cena Moderada | 1.200 | 1.500 | 1.800 | 2.000 | Conceito aprovado; técnica pendente |
| Cena Marcante | 2.500 | 3.000 | 3.500 | 4.000 | Conceito aprovado; técnica pendente |

- **Cena:** participação válida sem desenvolvimento significativo.
- **Cena Simples:** desenvolve personagem ou relação sem mudar significativamente o mundo.
- **Cena Moderada:** altera de forma concreta lore, organização, assentamento ou território.
- **Cena Marcante:** acontecimento que passa a integrar a história regional ou mundial.

### Fillers

Limite de três fillers recompensados por semana.

| Tipo | XP |
|---|---:|
| Cotidiano | 150 |
| Treinamento ou aprendizado | 250 |
| Desenvolvimento de personagem | 400 |
| Criação de Jutsu | 500 |

Caça, pesca e coleta não são fillers; são expedições.

### Expedições

| Rank | Sucesso | Falha legítima | Narração |
|---|---:|---:|---|
| E | 300 | 150 | Autonarrada |
| D | 500 | 250 | Autonarrada |
| C | 750 | 375 | Autonarrada |
| B | 1.000 | 500 | Autonarrada |
| A | 2.000 | 1.000 | ADM obrigatório |
| S | 3.000 | 1.500 | ADM obrigatório |

- Sucesso validado: 100%.
- Falha legítima após cumprir o processo: 50%.
- Morte do personagem: zero.
- Objetivo + categoria narrativa podem acumular na mesma cena.
- Descoberta é individual e paga somente o maior rank novo ao final da cena.

### Crafting, construção e tutoria

- Crafting: 100% na primeira produção daquele tipo; 20% nas repetições; um tipo e uma recompensa por cena; usar o maior rank.
- Construção: XP integral somente na conclusão da obra.
- Tutoria: aprendiz recebe 100%; mestre recebe 50% uma vez por sessão; valor segue o ensinamento.
- Eventos: progressão especial definida na ocasião; revisar depois.

---

## 4. Padrão obrigatório para toda Skill

Toda Skill deve informar, quando aplicável:

1. nome e ID canônico;
2. tipo: passiva, ativa, resposta, sustentada ou guia;
3. pré-requisitos com links diretos;
4. Skills dependentes com links;
5. ativação e janela;
6. ação consumida;
7. custo e manutenção;
8. concentração;
9. duração e cooldown;
10. progressão verificável de cada estágio;
11. atributo e modificador dos confrontos;
12. acúmulo e exclusões;
13. exemplos de uso, falha e interação;
14. o que a Skill não permite.

Narração define posição, membros livres, trajetória, alvo e plausibilidade, mas não substitui regra mecânica.

---

## 5. Atualizações posteriores da árvore Física

### Reorganização de Resistência Corporal, aprovada

Resistência Corporal abre três caminhos:

```text
Resistência Corporal
├─ Força e carga: Levantamento de Peso → Força nos Ombros → demais cargas
├─ Vitalidade: Estamina Olímpica → Regeneração Básica → Vitalidade Contínua
└─ Defesa corporal: Resistência de Aço → Postura Estoica
```

Regeneração deixa de exigir passagem visual por Levantamento de Peso. Não foi criado um nó comprável chamado Vitalidade; Estamina Olímpica é a entrada.

### Adaptação à Energia Natural, aprovada em conceito

Skill nova e separada antes da Regeneração do Sábio. Exige Vitalidade Contínua 5 e Mestre do Senjutsu 5. Não cura HP.

| Estágio | Efeito aprovado para revisão final |
|---:|---|
| 1, Compatibilidade Natural | Primeiro turno de Senjutsu no próprio corpo sem rejeição inicial; excesso e custos continuam. |
| 2, Equilíbrio em Movimento | Movimento normal sem romper manutenção; não absorve energia nova em movimento salvo efeito expresso. |
| 3, Ancoragem Natural | Uma vez por cena, dano que quebraria concentração não expulsa Senjutsu; dano integral e demais interrupções continuam. |
| 4, Circulação Tríplice | Pode agir ou usar Jutsu sem segunda concentração enquanto mantém Senjutsu; sem ação extra. |
| 5, Homeostase Sábia | Dentro do limite seguro, manutenção normal não causa rejeição; libera Regeneração do Sábio. |

### Regeneração do Sábio, estrutura aprovada

- Pré-requisito: Adaptação à Energia Natural 5.
- Uma vez por cena.
- Ativa automaticamente com 20% ou menos do HP máximo.
- Dura três turnos mesmo recebendo dano.
- Custo: Chakra igual a 50% do HP efetivamente recuperado, arredondado para baixo.

| Estágio | Nível de personagem | Cura por turno | Cura total possível |
|---:|---:|---:|---:|
| 1 | 25 | 5% | 15% |
| 2 | 26 | 7% | 21% |
| 3 | 27 | 9% | 27% |
| 4 | 28 | 12% | 36% |
| 5 | 30 | 15% | 45% |

Não cura veneno, doença, maldição ou efeito mental; não ressuscita nem recria membro perdido. Distribuição de sangramentos, queimaduras, fraturas e órgãos por estágio ainda está pendente. Restauração de membros fica para evolução futura.

### Caminho de referência Hashirama

- Vitalidade atual até Regeneração do Sábio: 21 pontos no cadastro antigo.
- Senjutsu até Mestre do Senjutsu: 16 pontos.
- Aproximadamente 5 pontos são compartilhados.
- Com Adaptação, estimativa combinada: cerca de 37 pontos.
- Bloqueios de personagem impedem Regeneração do Sábio completa antes do nível 30.
- Hashirama é referência de patamar, não pacote obrigatório.

---

## 6. Especialização médica

### Erro estrutural identificado

Existe um único documento com campos invertidos:

```text
ID atual do documento: Mestre da Medicina
nome salvo: mestre_de_medicina
ID correto desejado: mestre_de_medicina
nome correto desejado: Mestre da Medicina
```

Amputamento Incisivo e Cirurgia de Guerra procuram o ID técnico inexistente. Corrigir com migração e alias temporário; não são duas Skills reais.

### Caminho médico aprovado em conceito

```text
Yang e Fluxo
→ Regeneração Superficial
→ Tecidos e Ossos
→ Regeneração Avançada
→ Domínio da Medicina de Chakra
→ Cirurgias e Amputamento
→ Mestre da Medicina, novo capstone
```

Meta: 58 pontos exclusivamente médicos para Mestre da Medicina 5, alcançando o patamar no nível 30.

### Mestre da Medicina, cinco estágios aprovados em conceito

| Estágio | Capacidade |
|---:|---|
| 1 | Diagnóstico Absoluto: ação bônus, identifica ferimentos, órgãos, hemorragias, doenças e venenos detectáveis por toque. |
| 2 | Controle Celular Perfeito: reduz 25% do Chakra de técnicas médicas, mínimo 1, sem acumular descontos. |
| 3 | Intervenção no Limite da Morte: uma vez por cena, reação estabiliza alvo vivo que cairia a zero em 1 HP por dois turnos; não reverte morte instantânea. |
| 4 | Hospital de Guerra: uma ação trata até três alvos ou três ferimentos, pagando custos separados; cirurgia sob combate exige concentração. |
| 5 | Milagre da Medicina Ninja: uma vez por cena, ação completa e toque curam até 50% do HP e reconstroem tecidos, ossos e órgãos; custo igual a 50% da cura. |

Não ressuscita, não recria membro perdido e não remove automaticamente veneno, doença, maldição ou efeito mental.

Byakugō, armazenamento, autocura e força monstruosa são Jutsus e não entram nesta árvore. Tsunade foi apenas referência de medicina excepcional.

---

## 7. Árvore geral de Chakra: estado atual

```text
Chakra
├─ Essência da Natureza
│  ├─ Canalização Micro → Canalização Fluida → Jutsu Contínuo / Manipulação Refinada
│  ├─ Fluxo de Chakra
│  ├─ Chakra nos Pés
│  ├─ Distribuição de Selos de Mão
│  └─ Moldar Chakra Básico → Intermediário → Avançado → Mestre do Molde
├─ Chakra Elemental: Doton, Fuuton, Katon, Raiton e Suiton
├─ Chakra Yang: criação/alteração, medicina, transferência e infusão
├─ Chakra Yin: molde mental, controle parasitário e Genjutsu
├─ Essência Espacial: invocação e selamento
└─ Habilidades Extrassensoriais
```

### Fundamentos com boa direção

- Canalização Micro: alcance claro de 2 a 10 metros.
- Canalização Fluida revisada: redirecionamento, movimento e extensão de duração.
- Fluxo de Chakra revisado: ferramenta, corpo, técnica contínua e outro ser vivo conforme ficha.
- Chakra nos Pés: aderência, água, outras partes, superfícies instáveis e corrida.
- Selos de Mão: redução verificável com mínimo de um selo.
- Moldes Básico, Intermediário e Avançado revisados remetem à ficha do Jutsu.

### Fundamentos problemáticos

- Jutsu Contínuo repete técnicas e reutiliza Jutsu sem selos de forma ampla demais.
- Manipulação Refinada tem apenas a frase "seus Jutsus estão na melhor forma".
- Mestre do Molde concede Rank S, alcance e desconto global com apenas 8 pontos acumulados no cadastro atual.

---

## 8. Auditoria Elemental

### Problema de velocidade

| Elemento | Custo atual do Domínio 5 | Nível aproximado atual |
|---|---:|---:|
| Raiton | 14 | 8 |
| Katon | 15 | 9 |
| Doton | 15 | 9 |
| Suiton | 17 | 10 |
| Fuuton | 21 | 12 |

Isso é cedo demais e os cinco elementos não têm profundidade equivalente.

### Princípio proposto

Separar:

- **Molde:** complexidade da forma.
- **Rank:** permissão para aprender uma técnica.
- **Domínio:** propriedades do elemento que podem ser aplicadas.

### Ranks propostos, pendentes de aprovação

| Rank | Requisito sugerido |
|---|---|
| E | Moldar Chakra Básico 1 |
| D | Básico 3 e personagem nível 3 |
| C | Intermediário 1 e personagem nível 8 |
| B | Avançado 1 e personagem nível 15 |
| A | Mestre do Molde 1 e personagem nível 25 |
| S | Mestre do Molde 5 e personagem nível 35 |

### Meta proposta de custo

| Bloco | Pontos sugeridos |
|---|---:|
| Molde completo | 20 |
| Canalização e Fluxo compartilhados | 5–10 |
| Caminho do elemento | 30–35 |
| Total com compartilhamentos | 55–65 |

### Domínio Elemental proposto

```text
Domínio 1: personagem nível 30
Domínio 2: personagem nível 31
Domínio 3: personagem nível 32
Domínio 4: personagem nível 33
Domínio 5: personagem nível 35
```

### Estrutura comum proposta

```text
Afinidade inicial
→ fundamento do elemento
→ duas especializações funcionais
→ convergência
→ Domínio 1–5
```

Domínio exige conhecimento alto das duas especializações. O jogador pode especializar-se antes sem possuir maestria completa.

### Katon

```text
Katon → Centelha Interna → Fluxo Térmico → Combustão Aprimorada
                                              ├─ Pressão Incandescente
                                              └─ Propagação Ígnea
→ Domínio exige os dois sub-ramos
```

Pendências: duração de queimadura, custo de manutenção, combustíveis, Renkei com Fuuton, retirada de KKG automática e substituição de bônus vagos.

### Fuuton

```text
Fuuton
├─ Lâmina de Vento → Corte Aprimorado
└─ Fluxo Aéreo → Pressão dos Ventos → Propagação Aérea
→ Domínio exige corte e fluxo
```

Pendências: retirar duplicação gratuita de Jutsu; diferenciar corte, empuxo e trajetória; área/deslocamento em quadrados; sinergia Katon apenas por Renkei compatível.

### Raiton

```text
Raiton → Pulso Elétrico → Condução Nervosa → Descarga Aprimorada
                                                   ├─ Penetração Relâmpago
                                                   └─ Propagação Elétrica
→ Domínio exige os dois sub-ramos
```

Pendências: confronto de paralisia, duração, críticos mensuráveis, terreno eletrificado, interação com água, retirada de KKG automática e proibição de ação extra implícita.

### Doton

```text
Doton → Conexão com o Solo
      ├─ Duro como Pedra → Criador de Muralhas
      └─ Enrijecer e Aprimorar
→ Domínio exige construção e reforço

Especialização opcional:
Enrijecer → Absorção Mineral → Aperto Vampírico
```

Pendências: retirar Rank A de Muralhas; separar massa, alcance e resistência; permanência de construção; tornar dreno opcional; limitar dreno por confronto, turno e alvo.

### Suiton

```text
Suiton → Criação de Água
       ├─ Manipulação de Correntes → Pressão Aquática, nova
       └─ Alteração de Viscosidade → Líquido Pegajoso
→ Domínio exige os dois sub-ramos
```

Pendências: escrever Domínio; definir volume, custo e fonte de água; criar pressão/corte; confronto de imobilização; separar navegação de combate; retirar KKG automática.

### Moldura comum dos cinco Domínios, proposta

| Estágio | Função |
|---:|---|
| 1 | Autoridade em confronto com o mesmo elemento, usando modificadores oficiais. |
| 2 | Eficiência elemental prevista pela ficha do Jutsu. |
| 3 | Convergência das duas especializações. |
| 4 | Uso controlado de propriedade presente no ambiente. |
| 5 | Assinatura suprema limitada, sem Rank, KKG ou duplicação gratuita. |

---

## 9. Auditoria Yin e Genjutsu

### Estado atual

```text
Controle Mental Básico
├─ Controle de Chakra Parasitário
│  ├─ Visual
│  ├─ Sonoro
│  ├─ Olfativo
│  ├─ Gustativo
│  └─ Interrogatório e Memória
└─ Molde Yin Intermediário → Avançado
```

### Problemas atuais

- Controle Parasitário 5 custa apenas 7 pontos acumulados.
- Molde Yin Avançado 5 custa apenas 11 pontos acumulados.
- Vários galhos procuram `controle_energia_parasitario`, ID inexistente; o nó real é `controle_chakra_parasitario`.
- Gustativo, Língua da Besta e Pólen Imperceptível não têm descrição funcional.
- Percentuais de Poder Mental substituem a escala oficial.
- Há reentrada automática depois de escapar.
- Há alvos ilimitados, alcance inconsistente e conversão ampla entre meios.
- Molde Yin diz causar dano real e afetar a realidade sem separar ilusão, efeito psicossomático e Yin–Yang.
- Navegação Mental não limita profundidade, confiabilidade ou confronto.

### Arquitetura proposta

```text
Chakra Yin
├─ Fundamento e Molde Yin
├─ Inserção de Chakra Mental
├─ Meio: visual, sonoro, olfativo, gustativo ou contato
├─ Disciplina: ilusão, interferência, contenção ou memória
└─ Maestria Yin, convergindo um meio e uma disciplina
```

O jogador não precisa aprender todos os meios. Versatilidade custa pontos adicionais; um especialista pode aprofundar um único meio.

### Regra-base proposta para cada Genjutsu

Toda ficha informa Rank, Molde Yin, meio, gatilho, alcance, linha de efeito, ação, custo, alvos, manutenção, confronto inicial, percepção, tentativas de escape, concentração, reaplicação, Kai, ajuda externa e natureza do dano/efeito.

### Contrajogo proposto

- Ver ou perceber o gatilho pode permitir evitar a aplicação.
- Contradição sensorial, conhecimento, aliado, sensor e Doujutsu podem abrir percepção.
- Cada Jutsu declara quando o alvo tenta escapar.
- Escapar de uma fonte mantida concede proteção temporária contra reaplicação automática da mesma instância.
- O conjurador precisa reativar, mudar o gatilho ou esperar intervalo.
- Não existe aprisionamento eterno sem janela de defesa.

### Meios

- **Visual:** exige foco visível; atributo alto não obriga olhar; aplicação unilateral é Jutsu avançado.
- **Sonoro:** separar audição de vibração; surdez protege do som, não necessariamente de contato vibratório; instrumento não substitui qualquer selo.
- **Olfativo:** exige respiração ou exposição; vento, máscara, filtro e ambiente importam; não converte qualquer visual em odor.
- **Gustativo:** exige ingestão ou contato oral; entrada difícil pode justificar persistência; precisa de texto novo.
- **Contato/interrogatório:** contato e contenção; memória não cria informação e pode ser incompleta; narrador controla conteúdo existente.

### Molde Yin proposto

- Básico: acumular e sustentar energia mental, sem resistência genérica vaga.
- Intermediário: formas ilusórias compostas, sem dano real genérico.
- Avançado: camadas sensoriais e combinação compatível, sem alvos ilimitados ou dobro de maestria.
- Mestre do Molde Yin, novo: cinco estágios entre os níveis 30 e 35, convergindo um meio e uma disciplina.

### Meta de custo proposta

| Bloco | Pontos sugeridos |
|---|---:|
| Fundamentos e Molde Yin | 20 |
| Inserção | 5–10 |
| Um meio especializado | 10–15 |
| Uma disciplina | 10–15 |
| Maestria | 5 |
| Total com compartilhamentos | 50–65 |

### Maestria Yin proposta

```text
Maestria 1: personagem nível 30
Maestria 2: personagem nível 31
Maestria 3: personagem nível 32
Maestria 4: personagem nível 33
Maestria 5: personagem nível 35
```

Rank geral de Jutsu continua vindo de Moldar Chakra. Um Genjutsu exige simultaneamente Rank, Molde Yin, meio, disciplina e requisitos particulares.

---

## 10. Questões para decidir no carro

### Bloco Elemental 1: fundamentos

1. Aprovar ou alterar os níveis de Rank E–S.
2. Aprovar Domínio 1 no nível 30 e Domínio 5 no 35.
3. Definir se o segundo elemento paga a progressão inteira, recebe desconto nos fundamentos ou exige acesso narrativo/clã.
4. Definir se Mestre do Molde permanece uma Skill de cinco estágios ou vira um capstone diferente.
5. Reconstruir Jutsu Contínuo e Manipulação Refinada.

### Bloco Elemental 2: estrutura comum

1. Cada Domínio deve exigir dois sub-ramos no máximo ou estágio 3–4?
2. Como funciona confronto entre dois usuários do mesmo elemento?
3. Como funciona vantagem elemental sem virar vitória automática?
4. Quais modificações pertencem à Skill e quais devem permanecer na ficha do Jutsu?
5. Quanto custa aplicar pressão, propagação, campo ou persistência?

### Bloco Elemental 3: ordem de revisão

1. Suiton, por estar incompleto.
2. Doton, por misturar construção e dreno.
3. Fuuton, pela duplicação gratuita.
4. Raiton, por paralisia/crítico/velocidade.
5. Katon, para fechar queimadura e campo.

### Bloco Yin 1: regra-base

1. Aprovar separação entre meio e disciplina.
2. Escolher atributos de entrada, percepção e ruptura.
3. Definir empate e frequência de tentativas.
4. Definir proteção depois de escapar da mesma fonte.
5. Definir custo e teto de alvos adicionais.

### Bloco Yin 2: fronteiras

1. Dano mental, psicossomático e físico.
2. Limites de leitura e alteração de memória.
3. Interação com Kai, dor, aliado, sensor e Doujutsu.
4. Conversão entre meios sensoriais.
5. Papel de clãs e Kekkei Genkai sem conceder árvore gratuita.

### Bloco Yin 3: conteúdo ausente

1. Escrever Genjutsu Gustativo.
2. Escrever Língua da Besta.
3. Escrever Pólen Imperceptível.
4. Reescrever Controle Parasitário.
5. Criar Mestre do Molde Yin.

---

## 11. Pendências herdadas que continuam válidas

### XP e narrativa

- validar tecnicamente Cena Moderada e Marcante;
- definir contribuição desigual, cena incompleta e capítulos;
- implementar fillers e expedições;
- definir eventos depois;
- acompanhar progressão real antes de alterar a curva.

### Físico

- concluir Regeneração do Sábio com ferimentos por estágio;
- revisar os cinco textos da Adaptação juntos;
- fechar Força nos Ombros, O Exibido, O Grande Golias e Postura Estoica;
- fechar Pegada, Imobilização, Atordoamento, Punho Escanor e variações;
- revisar restantes de Defesa, Bukijutsu e Shurikenjutsu;
- inserir links, dependentes, exemplos, custos e acumulações na Wiki.

### Medicina

- migrar o ID invertido de Mestre da Medicina;
- renomear o nó intermediário para Domínio da Medicina de Chakra;
- criar o novo capstone Mestre da Medicina;
- recalcular o caminho para 58 pontos;
- testar nos níveis 25 e 30;
- não misturar Byakugō e Jutsus pessoais na árvore universal.

### Clãs

- inventário existente: 51 entradas, 49 disponíveis, 2 bloqueadas;
- recuperar textos e fontes ausentes;
- converter bônus para os oito atributos;
- impedir pontos infinitos e bônus de árvore ambíguos;
- testar níveis 10, 25, 50 e 100;
- revisar Sem Clã como escolha válida.

### Sistemas conectados

- escala de tempo de aventuras;
- dano, defesa e margens;
- expedições e estoques;
- crafting e equipamentos;
- eventos mensais;
- mapa, rotas, vilas e facções.

---

## 12. Ordem recomendada de trabalho após esta v6

1. Aprovar Rank E–S e bloqueios de Domínio.
2. Revisar Mestre do Molde, Jutsu Contínuo e Manipulação Refinada.
3. Fechar a arquitetura comum Elemental.
4. Reconstruir Suiton Skill por Skill.
5. Revisar Doton, Fuuton, Raiton e Katon.
6. Aprovar arquitetura Yin: meio separado de disciplina.
7. Definir confronto-base de Genjutsu.
8. Reescrever Controle Parasitário e Molde Yin.
9. Criar conteúdo ausente e Mestre do Molde Yin.
10. Simular builds Elemental e Yin nos níveis 10, 25, 30, 35, 50 e 100.
11. Somente depois migrar Firebase e publicar Wiki.

---

## 13. Fontes locais desta consolidação

- handoff v5 fornecido pelo responsável do RPG;
- `docs/revisao-fisico-skill-a-skill.md`;
- `docs/revisao-arvore-chakra-elemental.md`;
- `docs/revisao-arvore-chakra-yin.md`;
- `docs/mapa-arvore-skills.html`;
- `docs/auditoria-refatoracao-skills.md`;
- `docs/refatoracao-skills-estrutura.md`;
- `docs/simulacao-integral-arvore-nivel-100.md`;
- `comparativo-skills-mindmeister-firebase.txt`;
- `docs/progressao-nivel-xp.md`;
- `docs/Atributos_modificadores_e_confronto_base.md`;
- `tools/clas/planilha.json`.

---

## 14. Avisos contra regressão

- Não usar três pontos de Skill por nível.
- Não voltar ao teto 120.
- Não comprar Skills automaticamente.
- Não usar XP como moeda ou bônus de combate.
- Não tratar caça/coleta como filler.
- Não usar escala de modificadores paralela.
- Não conceder Rank por uma Skill elemental isolada.
- Não permitir Domínio completo antes dos bloqueios aprovados.
- Não despertar KKG automaticamente por Skill comum.
- Não transformar ilusão em dano físico sem ficha compatível.
- Não retirar todas as janelas de escape de Genjutsu.
- Não converter qualquer Genjutsu entre visual, cheiro, som e gosto.
- Não publicar propostas Elemental ou Yin antes da aprovação em lotes.
- Não alterar fichas legado.

---

## 15. Ponto exato para retomar

Começar pela tabela de Rank E–S da seção 8. Confirmar ou ajustar os níveis 3, 8, 15, 25 e 35. Em seguida, decidir se Domínio Elemental 1 abre no nível 30 e Domínio 5 no 35. Depois revisar as quatro Skills compartilhadas: Moldar Chakra, Mestre do Molde, Jutsu Contínuo e Manipulação Refinada. Não iniciar os textos finais dos cinco elementos antes dessas decisões.
