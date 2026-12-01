# Manual definitivo — Sistema P.E.I.C. v4.0

## 1. Arquitetura do sistema

O sistema opera estritamente em duas camadas:

Camada Estática (Ficha Base PEIC v4.0): Mede o Jutsu em um vácuo neutro. Define o Rank da Fonte (oficial), o Rank no RPG (calculado via PEIC v4), custos brutos, alcance, dano/efeito base e requisitos. Nenhuma Perk ou Skill altera o Rank PEIC da técnica.

Camada Dinâmica (Ficha do Ninja — Perks, Skills & MDA): Aplica os modificadores do personagem durante a cena (descontos de chakra, redução de selos/preparação, ampliação de alcance, resistência à interrupção e bônus de empilhamento).

## 2. Gatilhos rígidos

Antes de rodar a soma numérica dos pilares, o algoritmo passa pelo Filtro de Gatilhos Sensíveis. Se o texto do jutsu contiver qualquer uma das palavras-chave abaixo, a sobregravação é acionada e o jutsu recebe um piso mínimo e notas fixas de complexidade/impacto:

```text
┌─────────────────────────────────────────────────────────────────────────────────────────────┐
│                             ENGINE DE SOBREGRAVAÇÃO RÍGIDA v4.0                             │
├───────────────────────────────────────┬──────────────┬──────────────┬───────────────────────┤
│ Gatilho / Palavra-Chave Detectada     │ P1 (Compl.)  │ P3 (Impacto) │ Piso Mínimo de Rank   │
├───────────────────────────────────────┼──────────────┼──────────────┼───────────────────────┤
│ Selamento Bijuu / Jinchūriki / Alma   │ 5 Pontos     │ 5 Pontos     │ Rank S (17-20 pts)    │
│ (ex: Hakkefuuin, Shiki Fūjin)         │              │              │                       │
├───────────────────────────────────────┼──────────────┼──────────────┼───────────────────────┤
│ Kekkei Tōta / Poder do Rikudou        │ 5 Pontos     │ 5 Pontos     │ Rank S (19-20 pts)    │
│ (ex: Jinton, Mutsu Ryūjin, Gudōdama)  │              │              │                       │
├───────────────────────────────────────┼──────────────┼──────────────┼───────────────────────┤
│ Ninjutsu Espaço-Tempo / Alma / Mente  │ 5 Pontos     │ 4 Pontos     │ Rank A (16-18 pts)    │
│ (ex: Kamui, Hiraishin, Kotoamatsukami)│              │              │                       │
├───────────────────────────────────────┼──────────────┼──────────────┼───────────────────────┤
│ Kinjutsu com Morte do Usuário         │ 4 Pontos     │ 5 Pontos     │ Rank S (20 pts)       │
├───────────────────────────────────────┼──────────────┼──────────────┼───────────────────────┤
│ Kekkei Genkai Elementar / Hiden       │ 4 Pontos     │ 3 Pontos     │ Rank B (13-15 pts)*   │
└───────────────────────────────────────┴──────────────┴──────────────┴───────────────────────┘
```


*Exceção: Jutsus catalogados como "treino infantil/iniciante de clã" descritos nas fontes caem para Rank C.


## 3. Matriz e fallbacks

A pontuação é calculada pela soma:
$$\text{Pontuação PEIC} = \mathbf{P1} + \mathbf{P2} + \mathbf{P3} + \mathbf{P4}$$

Pilares de Pontuação (1 a 5 Pontos Cada):

P1 · Complexidade Técnica: 1 (Sem elemento/Taijutsu básico) | 2 (1 Elemento básico) | 3 (Forma avançada/infusão) | 4 (Hiden/Kekkai/Kyuuin) | 5 (Kekkei Genkai/Tōta/Senjutsu/Dōjutsu/Espaço-Tempo/Bijuu).

P2 · Escala e Alcance: 1 (Corporal 1m) | 2 (Curto 1–5m) | 3 (Médio 5–20m) | 4 (Longo 20–50m) | 5 (Massivo 50m+).

P3 · Impacto e Letalidade: 1 (Utilitário/Sem dano) | 2 (Dano Leve/Golpe comum) | 3 (Dano Moderado/Controle) | 4 (Dano Alto/Incapacitação/Tenketsu) | 5 (Aniquilação/Selamento Bijuu ou Alma/Morte).

P4 · Custo e Risco ao Usuário: 1 (Irrisório) | 2 (Baixo/Padrão) | 3 (Moderado) | 4 (Alto/Exaustão) | 5 (Kinjutsu/Cegueira/Morte do Usuário).

Regras Absolutas de Fallback para Fontes Omissas:Se a descrição da Wiki for vaga, o scanner DEVE travar nos seguintes valores padrão (proibido gerar faixas como 6–17):

P1 Omisso: 1 Elemento básico sem fusão = 2 pts; sem elemento = 1 pt.

P2 Omisso: Seguir a Infobox (Curto = 2 pts; Médio = 3 pts; Longo = 4 pts). Se sem Infobox = 2 pts.

P3 Omisso: Sem menção explícita de mutilação, paralisia ou destruição de área no texto = 2 pts (Dano Padrão).

P4 Omisso: Sem as palavras Kinjutsu, Morte ou Cegueira no texto = 2 pts (Custo Padrão).

## 4. Conversão automática

Assim que o Rank PEIC é definido (de 4 a 20 pontos), a tabela abaixo preenche automaticamente todos os campos mecânicos da ficha:

| Atributo | E · 4–6 | D · 7–9 | C · 10–12 | B · 13–15 | A · 16–18 | S · 19–20 |
|---|---:|---:|---:|---:|---:|---:|
| Ativação (CK) | 5 | 10 | 25 | 50 | 100 | 200 |
| Manutenção (CK/turno) | 2 | 4 | 10 | 20 | 40 | 80 |
| Duração | Instantâneo | 1–2 turnos | 2–3 turnos | 3–4 turnos | 4–5 turnos | Sustentado |
| Defesa | Fácil | Normal | Difícil | Superior | Esquiva Perfeita | Inesquivável / Kekkai |
| Recarga (turnos) | 0 | 1 | 2 | 3 | 4 | 6 |
| Atributo mínimo (pontos) | 10 | 25 | 50 | 100 | 175 | 250 |


## 5. Transformações sustentadas

Técnicas que atuam como estados de poder progressivos utilizam tabelas fixas no sistema:

A) Oito Portões Internos (Hachimon Tonkō)

1º Portão (Kaimon) & 2º (Kyūmon): Rank C (10-11 pts) | Custo: 5 a 10 HP + 5 CK/turno | Buff: +20% Velocidade/Força.

3º Portão (Seimon) & 4º (Shōmon): Rank B (13-14 pts) | Custo: 15 a 25 HP/turno | Buff: +40% Atributos Físicos.

5º Portão (Tōmon) & 6º (Keimon): Rank A (16-17 pts) | Custo: 40 a 60 HP/turno | Buff: +70% Atributos Físicos + Asa de Ar.

7º Portão (Kyōmon): Rank S (19 pts) | Custo: 100 HP/turno | Buff: +100% Atributos Físicos + Suor de Sangue.

8º Portão (Shimon): Rank S Absolute (20 pts) | Custo: Consome todo o HP | Gatilho Kinjutsu: Morte inevitável ao fim da cena.

B) Marca da Maldição (Juinjutsu de Orochimaru)

Estágio 1 (Marcas no Corpo): Rank B (13 pts) | Custo: 15 CK/turno + Teste de Vontade por turno | Buff: +30% Ninjutsu/Taijutsu + Acesso a Senjutsu.

Estágio 2 (Transformação Corporal): Rank A (16 pts) | Custo: 30 CK/turno + Dano estrutural de 10 HP/turno ao desativar | Buff: +60% Atributos Globais + Alteração de Forma/Voo.

C) Estágios Jinchūriki (Chakra da Bijuu)

Vazamento Inicial: Rank C (11 pts) | Custo: 10 CK Bijuu/turno | Garras, Olhos Feral, Cura Leve.

Versão 1 (Manto Vermelho / 1–3 Caudas): Rank B (14 pts) | Custo: 25 CK Bijuu/turno | Braços de Chakra estendidos, Mão de Energia.

Versão 2 (Manto de Sangue / Exoesqueleto): Rank A (17 pts) | Custo: 50 CK Bijuu + 10 HP/turno (Corrosão) | Alta densidade, Mini-Bijūdama.

Modo Bijuu Completo / Avatar: Rank S (20 pts) | Custo: 100 CK Bijuu/turno | Manifestação Real/Avatar, Bijūdama Total.

## 6. Lote de referência



1. Ataque Instantâneo: Estilo Fogo: Técnica da Grande Bola de Fogo

### Estilo Fogo: Técnica da Grande Bola de Fogo (Katon: Gōkakyū no Jutsu)
- Classificação: Ninjutsu (Ofensivo)
- Elemento: Katon (Fogo)
- Classificação de Ação: Ofensivo

#### 1. Métricas de Nível
- Rank na Fonte: Rank C
- Rank no RPG (PEIC): Rank C (10 Pontos PEIC: P1=2, P2=3, P3=3, P4=2)

#### 2. Custos e Ativação
- Custo de Ativação: 25 CK
- Custo de Manutenção: Nenhum (Instantâneo)
- Tempo de Preparação: 6 Selos Manuais (Cobra → Javali → Cavalo → Tigre → Macaco → Cavalo → Tigre)
- Requisitos: 50 pts em Ninjutsu/Controle, Afinidade Katon

#### 3. Alcance, Área e Combate
- Alcance: Médio (5 a 15 metros)
- Área e Formato: Leque Expansivo / Esfera de Fogo
- Efeito Base: Dano térmico pesado de Fogo na área de impacto.

#### 4. Resposta Defensiva e Resolução
- Defesa Permitida: Teste Difícil de Agilidade / Esquiva
- Interação Elemental: Mitigado por Suiton de Rank C+; fortalecido se combinado com Fūton.
- Cooldown: 2 Turnos


2. Ataque Sustentado: Estilo Água: Chicote do Fluxo de Água

### Estilo Água: Chicote do Fluxo de Água (Suiton: Mizuame Naburi)
- Classificação: Ninjutsu (Ofensivo / Controle)
- Elemento: Suiton (Água)
- Classificação de Ação: Ofensivo

#### 1. Métricas de Nível
- Rank na Fonte: Não consta
- Rank no RPG (PEIC): Rank D (8 Pontos PEIC: P1=2, P2=2, P3=2, P4=2 — Fallbacks Aplicados)

#### 2. Custos e Ativação
- Custo de Ativação: 10 CK
- Custo de Manutenção: 4 CK/turno
- Tempo de Preparação: 2 Selos (Cobra → Tigre)
- Requisitos: 25 pts em Ninjutsu/Controle, Afinidade Suiton

#### 3. Alcance, Área e Combate
- Alcance: Curto (1 a 5 metros)
- Área e Formato: Linha Flexível / Chicotada Fisiológica
- Efeito Base: Dano físico/aquático contínuo por turno e retenção corporal de movimento do alvo.

#### 4. Resposta Defensiva e Resolução
- Defesa Permitida: Teste Normal de Agilidade / Esquiva
- Resolução de Quebra: Quebrado se o usuário sofrer dano de interrupção superior a 15 HP.
- Cooldown: 1 Turno


3. Barreira Defensiva: Estilo Água: Formação da Parede de Água

### Estilo Água: Formação da Parede de Água (Suiton: Suijinheki)
- Classificação: Kekkai Ninjutsu / Ninjutsu (Defensivo)
- Elemento: Suiton (Água)
- Classificação de Ação: Defensivo

#### 1. Métricas de Nível
- Rank na Fonte: Rank B
- Rank no RPG (PEIC): Rank B (11 Pontos PEIC — Sobregravação Kekkai: P1=2, P2=2, P3=4, P4=3)

#### 2. Custos e Ativação
- Custo de Ativação: 50 CK
- Custo de Manutenção: 20 CK/turno
- Tempo de Preparação: 5 Selos (Completo) ou 1 Selo (Tobirama/Mestres)
- Requisitos: 100 pts em Ninjutsu/Controle, Fonte de Água ou Maestria Suiton

#### 3. Alcance, Área e Combate
- Alcance: Curto (1 a 5 metros em torno do usuário)
- Área e Formato: Cúpula / Muralha Circular 360°
- Efeito Base: Absorve até 150 HP de dano vindo do exterior; anula jutsus de Katon completamente.

#### 4. Resposta Defensiva e Resolução
- Defesa Permitida: Inesquivável (Estrutura Protetora)
- Resolução de Quebra: Destruída se a durabilidade (HP da parede) for zerada por Raiton ou força física de Rank A+.
- Cooldown: 3 Turnos


4. Efeito de Controle: Flauta Demoníaca: Correntes Ilusórias de Som

### Flauta Demoníaca: Correntes Ilusórias de Som (Mateki: Gensōzuri)
- Classificação: Genjutsu / Sound Ninjutsu (Controle)
- Elemento: Inton / Som
- Classificação de Ação: Controle / Suplementar

#### 1. Métricas de Nível
- Rank na Fonte: Rank B
- Rank no RPG (PEIC): Rank B (13 Pontos PEIC: P1=4, P2=3, P3=3, P4=3)

#### 2. Custos e Ativação
- Custo de Ativação: 50 CK
- Custo de Manutenção: 20 CK/turno
- Tempo de Preparação: Tocar a melodia na Flauta (Sem selos manuais)
- Requisitos: 100 pts em Genjutsu/Controle, Instrumento (Flauta Demoníaca)

#### 3. Alcance, Área e Combate
- Alcance: Médio (5 a 20 metros auditivo)
- Área e Formato: Onda Sonora Circular / Esfera Acústica
- Efeito Base: Imobilização mental ilusória (alvo sente os membros amarrados por cordas pesadas).

#### 4. Resposta Defensiva e Resolução
- Defesa Permitida: Teste Superior de Resistência MENTAL / Controle de Chakra
- Resolução de Quebra: Cancelado via Kaijutsu de Rank B+, dor física grave autoimposta (10 HP) ou interrupção do tocador.
- Cooldown: 3 Turnos


## 7. Fórmula do Selo de Oito Trigramas

Com a Engine de Gatilhos Rígidos v4.0, o teste do Hakkefuuin roda assim:

Detecção de Palavras-Chave: Sela Bijuu / Nove-Caudas / Kurama / Jinchūriki.

Ativação da Sobregravação: P1 é cravado em 5, P3 é cravado em 5, P4 é cravado em 5.

Cálculo PEIC: P1(5) + P2(2) + P3(5) + P4(5) = 17 Pontos + Gatilho Bijuu.

Resultado Final: RANK S (Cravado - 200 CK de Custo, Ritual Rígido).

## Aplicação no catálogo

- O maior piso aplicável prevalece. Em empate, a engine aplica nesta ordem selamento, Tōta/Rikudou e morte inevitável. Morte inevitável também fixa P4 = 5. A soma registra os pilares efetivos, mesmo quando o piso eleva o Rank.
- Para evitar disparos por semelhança, a engine procura o efeito do próprio jutsu, a classificação ou nomes identificadores. Uma menção isolada a alma ou jinchūriki não basta. A sobregravação B da Parede de Água é específica do exemplo.
- Os quatro arquétipos e Hakkefuuin usam as pontuações expressas no manual. A Bola de Fogo conserva a sequência escrita de sete entradas para revisão da contagem de seis. Na Wiki, o japonês da Flauta e do Chicote continua associado aos verbetes de origem, enquanto os rótulos deste manual ficam registrados acima.
- O painel exibe as tabelas dos Portões e do Modo de Chakra do Nove-Caudas nas fichas correspondentes. Os estágios da Marca da Maldição ficam documentados aqui, pois as fichas existentes de ataques com selo não correspondem aos estados de transformação. A tabela de estágio prevalece para aquela forma específica.
- O Rank da fonte, a decisão manual da staff e seu histórico têm campos próprios. A nova versão substitui a avaliação calculada.
- Reprocesse com `python -B tools/classify-wiki-peic.py <ZIP> <JSON privado>` e publique a saída com `node tools/publish-wiki-peic.cjs <JSON privado> <pasta firebase-tools>`.
