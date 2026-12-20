# Simulação integral da árvore de Skills · nível 25 — histórica

> **Documento desatualizado:** esta simulação foi produzida com 3 pontos por avanço. A regra vigente concede 2, portanto o orçamento correto do nível 25 é **48 pontos**. As combinações e sobras abaixo não devem ser usadas para balanceamento atual até a simulação ser regenerada.

Snapshot de game_data/skills_v1: 2026-12-03T18:18:58.169931Z. Orçamento: **72 pontos de Skill** no nível 25, com zero na criação e 3 por avanço. A progressão de atributos é separada: 100 iniciais e 8 por avanço, ou 292 no nível 25.

Um estágio custa 1 ponto. O teste segue o campo de requisitos usado na compra e usa a posição na árvore para delimitar o ramo. Nó-guia com máximo zero não custa pontos. Para um ramo completo, entram todos os estágios compráveis do ramo e os requisitos externos alcançáveis. Acesso a dōjutsu é uma condição da ficha, conforme a visibilidade do portal. A soma não mede dano, cura ou eficácia em mesa.

## Cobertura

- 573 nós. 332 compráveis.
- 17 compras máximas travadas por pré-requisito.
- 42 ramificações com pelo menos uma compra travada.

## Famílias e ramos principais

| Ramo | ID | Compráveis | Estágios dentro do ramo | Custo completo | Resultado |
| --- | --- | --- | --- | --- | --- |
| Kekkei Genkai | KKG | 11 | 55 | — | Travado · ID ausente: pressao_dos_ventos |
| Fisico | fisico | 95 | 475 | 486 | Faltam 414 |
| Nevoa Ocultante | nevoa_ocultante | 0 | 0 | — | Sem estágios compráveis |
| Doujutsus | doujutsu | 71 | 366 | — | Travado · ID ausente: moldar_chakra |
| Jinchurikis | jinchuriki | 0 | 0 | — | Sem estágios compráveis |
| Chakra | chakra | 107 | 535 | — | Travado · ID ausente: controle_energia_parasitario; ID ausente: mestre_de_medicina; ciclo: audicao_discriminatoria → audicao_discriminatoria |
| Aptidões Mentais | mental | 48 | 240 | 240 | Faltam 168 |
| Akagan | akagan | 9 | 45 | 45 | Sobram 27 · exige akagan |
| Aprimoramentos Fisicos | aprimoramento_fisico | 19 | 95 | 104 | Faltam 32 |
| Artes Nobres | artes_nobres | 0 | 0 | — | Sem estágios compráveis |
| Artesanato | artesanato_simples | 0 | 0 | — | Sem estágios compráveis |
| Bukijutsu | bukijutsu | 15 | 75 | 83 | Faltam 11 |
| Byakugan | byakugan | 25 | 136 | 136 | Faltam 64 · exige byakugan |
| Chakra Elemental | elemental | 33 | 165 | 165 | Faltam 93 |
| Chakra Yang | yang | 19 | 95 | — | Travado · ID ausente: mestre_de_medicina |
| Chakra Yin | yin | 15 | 75 | — | Travado · ID ausente: controle_energia_parasitario |
| Colheita Feliz | colheita_feliz | 7 | 35 | 35 | Sobram 37 |
| Combinação Química Básica | combinacao_quimica_basica | 17 | 85 | 85 | Faltam 13 |
| Criaçãode Armadilhas | criacao_armadilhas | 0 | 0 | — | Sem estágios compráveis |
| Doton | doton | 7 | 35 | 35 | Sobram 37 |
| Essencia Espacial | essencia_espacial | 11 | 55 | 55 | Sobram 17 |
| Experimentos Proíbidos | experimentos_proibidos | 4 | 20 | 20 | Sobram 52 |
| Extração de Minério Básica | extracao_minerio_basica | 5 | 25 | 25 | Sobram 47 |
| Foco e Concentracao | foco_concentracao | 0 | 0 | — | Sem estágios compráveis |
| Forja | forja | 8 | 40 | 40 | Sobram 32 |
| Futton / Ebulição | futton_ebulicao | 3 | 15 | 15 | Sobram 57 |
| Fuuton | fuuton | 7 | 35 | 35 | Sobram 37 |
| Habilidades Extrasensoriais | habilidades_extrasensoriais | 18 | 90 | — | Travado · ciclo: audicao_discriminatoria → audicao_discriminatoria |
| Jinchuriki Perfeito | mm_3906625259 | 0 | 0 | — | Sem estágios compráveis |
| Jinchuuriki comum | mm_3906625231 | 0 | 0 | — | Sem estágios compráveis |
| Jinchuuriki do odio | mm_3906625213 | 0 | 0 | — | Sem estágios compráveis |
| Jiton/Magnetismo | magnetismo | 3 | 15 | — | Travado · ID ausente: pressao_dos_ventos |
| Katon | katon | 7 | 35 | 35 | Sobram 37 |
| Kekkei Genkai Elemental | mm_3917272966 | 0 | 0 | — | Sem estágios compráveis |
| Kekkei Genkai Física | mm_3923925124 | 0 | 0 | — | Sem estágios compráveis |
| Ketsuryuugan | ketsuryuugan | 8 | 40 | 40 | Sobram 32 · exige ketsuryuugan |
| Movimentação Defensiva | movimentacao_defensiva | 23 | 115 | 121 | Faltam 49 |
| Movimentação ofensiva | movimentacao_ofensiva | 22 | 110 | 110 | Faltam 38 |
| Pesquisa Basica | pesquisa_basica | 40 | 200 | 200 | Faltam 128 |
| Pesquisa Futuristica | pesquisa_futuristica | 0 | 0 | — | Sem estágios compráveis |
| Primeiros Socorros | primeiros_socorros | 7 | 35 | 35 | Sobram 37 |
| Raiton | raiton | 7 | 35 | 35 | Sobram 37 |
| Reconhecimento Terreno | reconhecimento_terreno | 0 | 0 | — | Sem estágios compráveis |
| Rinnegan | mm_3867540014 | 0 | 0 | — | Sem estágios compráveis |
| Sharingan | sharingan | 29 | 145 | — | Travado · ID ausente: moldar_chakra |
| Shurikenjutsu | shurikenjutsu | 16 | 80 | 85 | Faltam 13 |
| Suiton | suiton | 5 | 25 | 25 | Sobram 47 |
| Youton / Dissolução | youton_dissolucao | 5 | 25 | 25 | Sobram 47 |
| essencia da natureza | essencia_natureza | 11 | 55 | 55 | Sobram 17 |

## Personagens de referência

| Perfil | Pontos | Resultado |
| --- | --- | --- |
| Médico humano · Primeiros Socorros, Medicina Intermediária e Cirurgião de Humanos | 15 | Sobram 57 |
| Medicina de campo completa · Primeiros Socorros e descendentes | 35 | Sobram 37 |
| Médico de Chakra · Regeneração Avançada e descendentes | — | Travado · ID ausente: mestre_de_medicina |
| Médico de Chakra · Mestre da Medicina no cadastro atual | 34 | Sobram 38 |
| Full físico · todos os estágios compráveis | 486 | Faltam 414 |
| Lutador · Ofensiva e Resistência Corporal completas | 184 | Faltam 112 |
| Lutador · Ofensiva e Bukijutsu completos | 193 | Faltam 121 |
| Lutador · Ofensiva completa e Defesa até onde o cadastro permite | 231 | Faltam 159 |
| Físico completo até onde o cadastro permite | 486 | Faltam 414 |
| Sharingan · Mangekyō Eterno no máximo | 47 | Sobram 25 · exige sharingan |
| Byakugan · Byakugan Masterizado no máximo | 21 | Sobram 51 · exige byakugan |
| Byakugan · Fechamento de Tenketsu Avançado no máximo | 37 | Sobram 35 · exige byakugan |
| Médico e lutador · medicina de campo e ofensiva completas | 145 | Faltam 73 |
| Médico e dōjutsu · medicina de campo e Byakugan completo | 171 | Faltam 99 · exige byakugan |
| Ocular e físico · Sharingan completo e ofensiva completa | — | Travado · ID ausente: moldar_chakra |
| Ocular e físico · Mangekyō Eterno e ofensiva completa | 157 | Faltam 85 · exige sharingan |
| Ocular e físico · Tenketsu Avançado e ofensiva completa | 147 | Faltam 75 · exige byakugan |
| Carreira e dōjutsu · Byakugan, medicina de campo e Forja completas | 211 | Faltam 139 · exige byakugan |
| Três ramos · Akagan, medicina de campo e Forja completas | 120 | Faltam 48 · exige akagan |
| Contraprova médica com alias de Mestre da Medicina corrigido na simulação | 50 | Sobram 22 |

## Combinações de ramos

Foram cruzadas todas as duplas e trincas de ramos principais com estágios e compra válida. Ramos que se contêm não entram no mesmo pacote. Pré-requisitos compartilhados só são pagos uma vez. Pacotes com vários dōjutsu mostram os acessos exigidos, sem presumir que a ficha pode acumulá-los.

- 2 ramos: 290 pacotes. 72 cabem (62 sem acesso especial e 10 condicionais).
- 3 ramos: 2090 pacotes. 15 cabem (15 sem acesso especial e 0 condicionais).

### Pacotes que cabem em 72 pontos

| Ramos | Pontos | Resultado |
| --- | --- | --- |
| Experimentos Proíbidos + Futton / Ebulição | 35 | Sobram 37 |
| Extração de Minério Básica + Futton / Ebulição | 40 | Sobram 32 |
| Futton / Ebulição + Suiton | 40 | Sobram 32 |
| Futton / Ebulição + Youton / Dissolução | 40 | Sobram 32 |
| Experimentos Proíbidos + Extração de Minério Básica | 45 | Sobram 27 |
| Experimentos Proíbidos + Suiton | 45 | Sobram 27 |
| Experimentos Proíbidos + Youton / Dissolução | 45 | Sobram 27 |
| Colheita Feliz + Futton / Ebulição | 50 | Sobram 22 |
| Doton + Futton / Ebulição | 50 | Sobram 22 |
| Extração de Minério Básica + Suiton | 50 | Sobram 22 |
| Extração de Minério Básica + Youton / Dissolução | 50 | Sobram 22 |
| Futton / Ebulição + Fuuton | 50 | Sobram 22 |
| Futton / Ebulição + Katon | 50 | Sobram 22 |
| Futton / Ebulição + Primeiros Socorros | 50 | Sobram 22 |
| Futton / Ebulição + Raiton | 50 | Sobram 22 |
| Suiton + Youton / Dissolução | 50 | Sobram 22 |
| Colheita Feliz + Experimentos Proíbidos | 55 | Sobram 17 |
| Doton + Experimentos Proíbidos | 55 | Sobram 17 |
| Experimentos Proíbidos + Fuuton | 55 | Sobram 17 |
| Experimentos Proíbidos + Katon | 55 | Sobram 17 |
| Experimentos Proíbidos + Primeiros Socorros | 55 | Sobram 17 |
| Experimentos Proíbidos + Raiton | 55 | Sobram 17 |
| Forja + Futton / Ebulição | 55 | Sobram 17 |
| Futton / Ebulição + Ketsuryuugan | 55 | Sobram 17 · exige ketsuryuugan |
| Akagan + Futton / Ebulição | 60 | Sobram 12 · exige akagan |
| Colheita Feliz + Extração de Minério Básica | 60 | Sobram 12 |
| Colheita Feliz + Suiton | 60 | Sobram 12 |
| Colheita Feliz + Youton / Dissolução | 60 | Sobram 12 |
| Doton + Extração de Minério Básica | 60 | Sobram 12 |
| Doton + Suiton | 60 | Sobram 12 |
| Doton + Youton / Dissolução | 60 | Sobram 12 |
| Experimentos Proíbidos + Forja | 60 | Sobram 12 |
| Experimentos Proíbidos + Ketsuryuugan | 60 | Sobram 12 · exige ketsuryuugan |
| Extração de Minério Básica + Fuuton | 60 | Sobram 12 |
| Extração de Minério Básica + Katon | 60 | Sobram 12 |
| Extração de Minério Básica + Primeiros Socorros | 60 | Sobram 12 |
| Extração de Minério Básica + Raiton | 60 | Sobram 12 |
| Fuuton + Suiton | 60 | Sobram 12 |
| Fuuton + Youton / Dissolução | 60 | Sobram 12 |
| Katon + Suiton | 60 | Sobram 12 |
| Katon + Youton / Dissolução | 60 | Sobram 12 |
| Primeiros Socorros + Suiton | 60 | Sobram 12 |
| Primeiros Socorros + Youton / Dissolução | 60 | Sobram 12 |
| Raiton + Suiton | 60 | Sobram 12 |
| Raiton + Youton / Dissolução | 60 | Sobram 12 |
| Akagan + Experimentos Proíbidos | 65 | Sobram 7 · exige akagan |
| Extração de Minério Básica + Forja | 65 | Sobram 7 |
| Extração de Minério Básica + Ketsuryuugan | 65 | Sobram 7 · exige ketsuryuugan |
| Forja + Suiton | 65 | Sobram 7 |
| Forja + Youton / Dissolução | 65 | Sobram 7 |
| Ketsuryuugan + Suiton | 65 | Sobram 7 · exige ketsuryuugan |
| Ketsuryuugan + Youton / Dissolução | 65 | Sobram 7 · exige ketsuryuugan |
| Akagan + Extração de Minério Básica | 70 | Sobram 2 · exige akagan |
| Akagan + Suiton | 70 | Sobram 2 · exige akagan |
| Akagan + Youton / Dissolução | 70 | Sobram 2 · exige akagan |
| Colheita Feliz + Doton | 70 | Sobram 2 |
| Colheita Feliz + Fuuton | 70 | Sobram 2 |
| Colheita Feliz + Katon | 70 | Sobram 2 |
| Colheita Feliz + Primeiros Socorros | 70 | Sobram 2 |
| Colheita Feliz + Raiton | 70 | Sobram 2 |
| Doton + Fuuton | 70 | Sobram 2 |
| Doton + Katon | 70 | Sobram 2 |
| Doton + Primeiros Socorros | 70 | Sobram 2 |
| Doton + Raiton | 70 | Sobram 2 |
| Essencia Espacial + Futton / Ebulição | 70 | Sobram 2 |
| Futton / Ebulição + essencia da natureza | 70 | Sobram 2 |
| Fuuton + Katon | 70 | Sobram 2 |
| Fuuton + Primeiros Socorros | 70 | Sobram 2 |
| Fuuton + Raiton | 70 | Sobram 2 |
| Katon + Primeiros Socorros | 70 | Sobram 2 |
| Katon + Raiton | 70 | Sobram 2 |
| Primeiros Socorros + Raiton | 70 | Sobram 2 |
| Experimentos Proíbidos + Extração de Minério Básica + Futton / Ebulição | 60 | Sobram 12 |
| Experimentos Proíbidos + Futton / Ebulição + Suiton | 60 | Sobram 12 |
| Experimentos Proíbidos + Futton / Ebulição + Youton / Dissolução | 60 | Sobram 12 |
| Extração de Minério Básica + Futton / Ebulição + Suiton | 65 | Sobram 7 |
| Extração de Minério Básica + Futton / Ebulição + Youton / Dissolução | 65 | Sobram 7 |
| Futton / Ebulição + Suiton + Youton / Dissolução | 65 | Sobram 7 |
| Colheita Feliz + Experimentos Proíbidos + Futton / Ebulição | 70 | Sobram 2 |
| Doton + Experimentos Proíbidos + Futton / Ebulição | 70 | Sobram 2 |
| Experimentos Proíbidos + Extração de Minério Básica + Suiton | 70 | Sobram 2 |
| Experimentos Proíbidos + Extração de Minério Básica + Youton / Dissolução | 70 | Sobram 2 |
| Experimentos Proíbidos + Futton / Ebulição + Fuuton | 70 | Sobram 2 |
| Experimentos Proíbidos + Futton / Ebulição + Katon | 70 | Sobram 2 |
| Experimentos Proíbidos + Futton / Ebulição + Primeiros Socorros | 70 | Sobram 2 |
| Experimentos Proíbidos + Futton / Ebulição + Raiton | 70 | Sobram 2 |
| Experimentos Proíbidos + Suiton + Youton / Dissolução | 70 | Sobram 2 |

## Inventário por nó

Custo da Skill no máximo inclui seus pré-requisitos. Custo do ramo inclui o subgrafo de filhos visíveis e seus pré-requisitos.

| Skill | ID | Máximo | Skill no máximo | Situação da compra máxima | Ramo completo | Situação do ramo |
| --- | --- | --- | --- | --- | --- | --- |
| "Metal dos Seis Caminhos" (SS) | mm_3868233372 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| "Reforco Divino de Chakra"(SS) | mm_3868230296 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| A Cortesa | mm_3866205502 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Aceleração | aceleracao | 5 | 19 | Sobram 53 | 19 | Sobram 53 |
| Acessorios Nobres | mm_3866192585 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Aco Adamantino (A) | mm_3868223740 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Aco Adamantino Vermelho (S) | mm_3868228833 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Aco Damasco Ninja (B) | mm_3868222117 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Aco de Alta Qualidade (C) | mm_3868220096 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Acumulo e Conducao de Energia | mm_3895286537 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Adamantino Supremo (SS) | mm_3868225144 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Adamantite Cinzenta (A) | mm_3868223926 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Adaptacao Acelerada | mm_3913750242 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Adaptação de Estilo | adaptacao_de_estilo | 5 | 21 | Sobram 51 · exige sharingan | 21 | Sobram 51 · exige sharingan |
| Agarroes / Grappling | mm_3866031146 | 0 | — | Sem estágios compráveis | 80 | Faltam 8 |
| Agente Infectante | agente_infectante | 5 | 5 | Sobram 67 | 60 | Sobram 12 |
| Agente Necrótico | agente_necrotico | 5 | 5 | Sobram 67 | 5 | Sobram 67 |
| Agente Parasitário | agente_parasitario | 5 | 5 | Sobram 67 | 40 | Sobram 32 |
| Agente Químico X | agente_quimico_x | 5 | 5 | Sobram 67 | 30 | Sobram 42 |
| Agulhada | agulhada | 5 | 10 | Sobram 62 | 10 | Sobram 62 |
| Akagan | akagan | 0 | — | Sem estágios compráveis | 45 | Sobram 27 · exige akagan |
| Amaterasu | amaterasu | 5 | 43 | Sobram 29 · exige sharingan | 43 | Sobram 29 · exige sharingan |
| Amaterasu | mm_3867325083 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Ambidestresia | ambidestresia | 5 | 6 | Sobram 66 | 6 | Sobram 66 |
| Amputamento Incisivo | amputamento_incisivo | 5 | — | Travado · ID ausente: mestre_de_medicina | — | Travado · ID ausente: mestre_de_medicina |
| Analise de Estrutura | analise_de_estrutura | 5 | 6 | Sobram 66 · exige akagan | 11 | Sobram 61 · exige akagan |
| Analise de Estrutura | mm_3912401934 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Analitico | mm_3906616740 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Anatomia e Medicina Legista | anatomia_medicina_legista | 5 | 5 | Sobram 67 | 10 | Sobram 62 |
| Ancoragem Espacial | mm_3910246953 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Aparar com Armas | aparar_com_armas | 5 | 9 | Sobram 63 | 9 | Sobram 63 |
| Aparar com Haste | mm_3915404005 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Aparar o Aço | aparar_o_aco | 5 | 16 | Sobram 56 | 47 | Sobram 25 |
| Aparar Projeteis | aparar_projeteis | 5 | 28 | Sobram 44 | 43 | Sobram 29 |
| Aparar Projeteis com Armas | mm_3915482548 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Aparo Avançado | aparo_avancado | 5 | 11 | Sobram 61 | 47 | Sobram 25 |
| Aparo de Mãos Nuas | aparo_de_maos_nuas | 5 | 6 | Sobram 66 | 47 | Sobram 25 |
| Aparo Veloz | mm_3915344432 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Aperto Vampirico | aperto_vampirico | 5 | 10 | Sobram 62 | 10 | Sobram 62 |
| Aprendizado Acelerado de Ninjutsu | mm_3910255732 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Aprimoramento de Genjutsu | aprimoramento_de_genjutsu | 5 | 5 | Sobram 67 · exige ketsuryuugan | 40 | Sobram 32 · exige ketsuryuugan |
| Aprimoramentos Fisicos | aprimoramento_fisico | 0 | — | Sem estágios compráveis | 104 | Faltam 32 |
| Aptidões Mentais | mental | 0 | — | Sem estágios compráveis | 240 | Faltam 168 |
| Aquietar a Mente | mm_3866197625 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Areia de Ferro | areia_de_ferro | 5 | — | Travado · ID ausente: pressao_dos_ventos | — | Travado · ID ausente: pressao_dos_ventos |
| Armadilhas Terrestres Basica | mm_3868274125 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Armadilhas Terrestres Intermediarias | mm_3868274288 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Armadura de Chakra | armadura_de_chakra | 5 | — | Travado · ID ausente: moldar_chakra | — | Travado · ID ausente: moldar_chakra |
| Armazenamento Energetico Avancado | mm_3895292173 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Arquiteto Magistral | mm_3868109349 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Arquitetura intermediaria | mm_3866199914 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Arquitetura Simples | mm_3866199448 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Arquivo Biologico | mm_3913749047 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Arredar Projeteis | mm_3867623470 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Arremessando | mm_3915453201 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Arremesso com Chakra | shurikenjutsu_com_chakra | 5 | 10 | Sobram 62 | 20 | Sobram 52 |
| Arremessos Múltiplos | tiros_multiplos | 5 | 5 | Sobram 67 | 15 | Sobram 57 |
| Artes Nobres | artes_nobres | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Artesanato | artesanato_simples | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Assimilar Assinatura | assimila_assinatura | 5 | 6 | Sobram 66 | 11 | Sobram 61 |
| Ativacao Inicial | mm_3910238023 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Ativação Inicial | ativacao_inicial | 5 | 5 | Sobram 67 · exige byakugan | 136 | Faltam 64 · exige byakugan |
| Atordoamento por Supressão | atordoamento_por_supressao | 5 | 8 | Sobram 64 | 8 | Sobram 64 |
| Atribuição de Caracterista | atibuicao_caracteristica | 5 | 14 | Sobram 58 | 14 | Sobram 58 |
| Audicao Aguçada | audicao_agucado | 5 | 5 | Sobram 67 | — | Travado · ciclo: audicao_discriminatoria → audicao_discriminatoria |
| Audicao Descriminatoria | audicao_discriminatoria | 5 | — | Travado · ciclo: audicao_discriminatoria → audicao_discriminatoria | — | Travado · ciclo: audicao_discriminatoria → audicao_discriminatoria |
| Automacao Simples | mm_3895288256 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Aço Azul (Chakra-Refinado) (B) | mm_3868222480 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Barreira de Aco | mm_3915480239 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Bomba Humana | bomba_humana | 5 | 20 | Sobram 52 · exige ketsuryuugan | 20 | Sobram 52 · exige ketsuryuugan |
| Borracha Vulcânica | borracha_vulcanica | 5 | 5 | Sobram 67 | 5 | Sobram 67 |
| Bukijutsu | bukijutsu | 0 | — | Sem estágios compráveis | 83 | Faltam 11 |
| Byakugan | byakugan | 0 | — | Sem estágios compráveis | 136 | Faltam 64 · exige byakugan |
| Byakugan Aprimorado | byakugan_aprimorado | 5 | 10 | Sobram 62 · exige byakugan | 125 | Faltam 53 · exige byakugan |
| Byakugan Masterizado | byakugan_masterizado | 5 | 21 | Sobram 51 · exige byakugan | 80 | Faltam 8 · exige byakugan |
| Cacador Felino | mm_3906612926 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Cacetada | cacetada | 5 | 8 | Sobram 64 | 8 | Sobram 64 |
| Calcificação | calcificacao | 5 | 5 | Sobram 67 | 10 | Sobram 62 |
| Caminho Animal | mm_3910243617 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Caminho Ashura | mm_3910244045 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Caminho Deva | mm_3910242529 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Caminho Humano | mm_3910242641 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Caminho Naraka | mm_3910244174 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Caminho Preta | mm_3910243207 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Campo de Pressao Local | mm_3910253348 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Canalização Fluida | canalizacao_fluida | 5 | 7 | Sobram 65 | 17 | Sobram 55 |
| Canalização Micro | canalizacao_micro | 5 | 5 | Sobram 67 | 25 | Sobram 47 |
| Carpintaria | mm_3866194361 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Carpintaria Naval | mm_3924062016 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Carpintaria naval de carga | mm_3927623415 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Carpintaria naval de guerra | mm_3927623549 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Caçador amador | mm_3906612389 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Centelha Interna | centelha_interna | 5 | 6 | Sobram 66 | 35 | Sobram 37 |
| Chakra | chakra | 0 | — | Sem estágios compráveis | — | Travado · ID ausente: controle_energia_parasitario; ID ausente: mestre_de_medicina; ciclo: audicao_discriminatoria → audicao_discriminatoria |
| Chakra Elemental | elemental | 0 | — | Sem estágios compráveis | 165 | Faltam 93 |
| Chakra nos Pés | chakra_pes | 5 | 5 | Sobram 67 | 5 | Sobram 67 |
| Chakra Yang | yang | 0 | — | Sem estágios compráveis | — | Travado · ID ausente: mestre_de_medicina |
| Chakra Yin | yin | 0 | — | Sem estágios compráveis | — | Travado · ID ausente: controle_energia_parasitario |
| Chef dos Cinco Sabores | mm_3868111135 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Chutes Pesados | chutes_pesados | 5 | 5 | Sobram 67 | 15 | Sobram 57 |
| Ciclo de Chakra Estavel | mm_3912399718 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Ciclo Mental | mm_3866931446 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Cirurgia de Guerra | cirurgia_de_guerra | 5 | — | Travado · ID ausente: mestre_de_medicina | — | Travado · ID ausente: mestre_de_medicina |
| Cirurgia Isolada | cirurgia_isolada | 5 | 27 | Sobram 45 | — | Travado · ID ausente: mestre_de_medicina |
| Cirurgião de Animais | cirurgiao_animais | 5 | 5 | Sobram 67 | 5 | Sobram 67 |
| Cirurgião de Humanos | cirurgiao_humanos | 5 | 5 | Sobram 67 | 5 | Sobram 67 |
| Cobaias Animais | cobaias_animais | 5 | 5 | Sobram 67 | 5 | Sobram 67 |
| Colheita Feliz | colheita_feliz | 5 | 5 | Sobram 67 | 35 | Sobram 37 |
| Coltra Golpe de Arremesso | contra_golpe_de_arremesso | 5 | 8 | Sobram 64 | 13 | Sobram 59 |
| Combinação Química Avançada | combinacao_quimica_avancada | 5 | 5 | Sobram 67 | 15 | Sobram 57 |
| Combinação Química Básica | combinacao_quimica_basica | 5 | 5 | Sobram 67 | 85 | Faltam 13 |
| Combinação Química Intermediária | combinacao_quimica_intermediaria | 5 | 5 | Sobram 67 | 55 | Sobram 17 |
| Combustão Aprimoada | combustao_aprimorada | 5 | 8 | Sobram 64 | 27 | Sobram 45 |
| Compatibilidade Mecanica | mm_3910250512 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Compensação do Ambiente | compensacao_do_ambiente | 5 | 12 | Sobram 60 | 12 | Sobram 60 |
| Composto Necrosante V1 | composto_necrosante_v1 | 5 | 5 | Sobram 67 | 10 | Sobram 62 |
| Composto Necrosante V2 | composto_necrosante_v2 | 5 | 5 | Sobram 67 | 5 | Sobram 67 |
| Composto Necrosante V3 | composto_necrosante_v3 | 5 | 5 | Sobram 67 | 10 | Sobram 62 |
| Compostos Alucinógenos V1 | compostos_alucinogenos_v1 | 5 | 5 | Sobram 67 | 5 | Sobram 67 |
| Compostos Alucinógenos V2 | compostos_alucinogenos_v2 | 5 | 5 | Sobram 67 | 5 | Sobram 67 |
| Compostos Paralisantes V1 | compostos_paralisantes_v1 | 5 | 5 | Sobram 67 | 10 | Sobram 62 |
| Compostos Paralisantes V2 | compostos_paralisantes_v2 | 5 | 5 | Sobram 67 | 5 | Sobram 67 |
| Compostos Paralisantes V3 | compostos_paralisantes_v3 | 5 | 5 | Sobram 67 | 5 | Sobram 67 |
| Compreensão Básica do Espaço | compreensao_basica_espaco | 5 | 5 | Sobram 67 | 55 | Sobram 17 |
| Condução Nervosa | conducao_nervosa | 5 | 7 | Sobram 65 | 31 | Sobram 41 |
| Conexão com Solo | conexao_solo | 5 | 6 | Sobram 66 | 35 | Sobram 37 |
| Confecçãode Peças de Reposição | confeccao_peca_reposicao | 5 | 5 | Sobram 67 | 5 | Sobram 67 |
| Consciencia Compartilhada | mm_3910249252 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Consciencia de Conexoes | mm_3910256880 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Consciencia de Vida | consciencia_de_vida | 5 | 6 | Sobram 66 · exige akagan | 6 | Sobram 66 · exige akagan |
| Consciencia do Estado Vital | mm_3910250652 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Consciencia Espacial Ampliada | mm_3910255938 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Consciencia Territorial | mm_3910254047 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Consumo Otimizado | consumo_otimizado | 5 | 14 | Sobram 58 | 14 | Sobram 58 |
| Consumo Reduzido | consumo_reduzido | 5 | 9 | Sobram 63 | 14 | Sobram 58 |
| Contra Genjutsu - Visual | contra_genjutsu_visual | 5 | 16 | Sobram 56 · exige ketsuryuugan | 16 | Sobram 56 · exige ketsuryuugan |
| Contra-Ataque Instintivo | contra_ataque_instintivo | 5 | 20 | Sobram 52 · exige sharingan | 20 | Sobram 52 · exige sharingan |
| Controle de Chakra Parasitario | controle_chakra_parasitario | 5 | 7 | Sobram 65 | — | Travado · ID ausente: controle_energia_parasitario |
| Controle de Energia Espiritual Basica | controle_de_energia_espiritual_basica | 5 | 5 | Sobram 67 | — | Travado · ID ausente: mestre_de_medicina |
| Controle de Energia Mental Basica | controle_energia_mental_1 | 5 | 5 | Sobram 67 | — | Travado · ID ausente: controle_energia_parasitario |
| Controle de Retina | controle_retina | 5 | 9 | Sobram 63 | 9 | Sobram 63 |
| Controle do Sangue | controle_do_sangue | 5 | 10 | Sobram 62 · exige ketsuryuugan | 20 | Sobram 52 · exige ketsuryuugan |
| Controle e Regulagem de Energia | mm_3895291882 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Coordenacao Instintiva | mm_3910249337 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Copiar Selos | copiar_selos | 5 | 21 | Sobram 51 · exige sharingan | 21 | Sobram 51 · exige sharingan |
| Corpo de Chakra: Tanque de Guerra | corpo_de_chakra_tanque_de_guerra | 5 | 15 | Sobram 57 | 15 | Sobram 57 |
| Correcao Reativa | mm_3910260238 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Corrida do Ouro | corrida_ouro | 5 | 5 | Sobram 67 | 10 | Sobram 62 |
| Cortar e Talhar | mm_3915453586 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Cortar Projeteis | mm_3866033738 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Cortar Tendoes | mm_3915437377 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Corte Aprimorado | corte_aprimorado | 5 | 8 | Sobram 64 | 8 | Sobram 64 |
| Costurar Tecido Basico | costurar_tecido_basico | 5 | 8 | Sobram 64 | 18 | Sobram 54 |
| Costurar Tecido com Chakra | costurar_tecido_com_chakra | 5 | 16 | Sobram 56 | 16 | Sobram 56 |
| Cozinheiro Aprendiz | mm_3868110645 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Criacao de Agua | criacao_de_agua | 5 | 7 | Sobram 65 | 25 | Sobram 47 |
| Criador de Muralhas | criador_muralhas | 5 | 9 | Sobram 63 | 18 | Sobram 54 |
| Criação e Alteração Combinada | criacao_e_alteracao_combinada | 5 | 7 | Sobram 65 | 12 | Sobram 60 |
| Criação e Alteração Completa | criacao_e_alteracao_completa | 5 | 8 | Sobram 64 | 8 | Sobram 64 |
| Criação e Alteração Parcial | criacao_e_alteracao_parcial | 5 | 6 | Sobram 66 | 16 | Sobram 56 |
| Criação*** | mm_3867536533 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Criação*** | mm_3867536573 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Criaçãode Armadilhas | criacao_armadilhas | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Cristal Chakra Puro (S) | mm_3868225338 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Defensor | mm_3915475325 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Defesa Básica | defesa_basica | 5 | 6 | Sobram 66 | 27 | Sobram 45 |
| Demolidor de Montanhas | mm_3915456856 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Derrapando | derrapando | 5 | 16 | Sobram 56 | 16 | Sobram 56 |
| Derretimento dos Arredores | derretimento_arredores | 5 | 5 | Sobram 67 | 5 | Sobram 67 |
| Descarga Aprimorada | descarga_aprimorada | 5 | 8 | Sobram 64 | 27 | Sobram 45 |
| Destreza de Bailarina | mm_3866201681 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Destreza Rotacional | mm_3915396865 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Deteccao de Emanacoes | deteccao_de_emanacoes | 5 | 11 | Sobram 61 · exige akagan | 11 | Sobram 61 · exige akagan |
| Deteccao de Natureza | deteccao_de_natureza | 5 | 5 | Sobram 67 · exige akagan | 5 | Sobram 67 · exige akagan |
| Deteccao por Odor | deteccao_odor | 5 | 7 | Sobram 65 | 12 | Sobram 60 |
| Detecção de Micro Lesões | deteccao_de_micro_lesoes | 5 | 11 | Sobram 61 · exige byakugan | 16 | Sobram 56 · exige byakugan |
| Detecção de Perigo | deteccao_perigo | 5 | 7 | Sobram 65 | 12 | Sobram 60 |
| Determinacao Feroz | mm_3866195882 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Devoção Inabalavel | mm_3866196008 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Discipulo do Rei Macaco | mm_3915472363 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Discriminacao de Natureza | mm_3912399529 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Dispersores de Fumaca Direcionados | mm_3868461205 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Dispersores de Fumaça | mm_3868461064 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Distorcao de Chakra | distorcao_de_chakra | 5 | 8 | Sobram 64 · exige akagan | 8 | Sobram 64 · exige akagan |
| Distorção Sensorial | distorcao_sensorial | 5 | 33 | Sobram 39 · exige akagan, sharingan | 33 | Sobram 39 · exige akagan, sharingan |
| Distribuição de Selos de Mão | distribuicao_selo_mao | 5 | 5 | Sobram 67 | 5 | Sobram 67 |
| Divisor de Chamas | mm_3915436580 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Dominio de Doton | dominio_doton | 5 | 15 | Sobram 57 | 15 | Sobram 57 |
| Dominio do Fuuton | dominio_fuuton | 5 | 21 | Sobram 51 | 21 | Sobram 51 |
| Dominio do Katon | dominio_katon | 5 | 15 | Sobram 57 | 15 | Sobram 57 |
| Dominio Raiton | dominio_raiton | 5 | 14 | Sobram 58 | 14 | Sobram 58 |
| Dominio Suiton | dominio_suiton | 5 | 17 | Sobram 55 | 17 | Sobram 55 |
| Doton | doton | 5 | 5 | Sobram 67 | 35 | Sobram 37 |
| Doujutsus | doujutsu | 0 | — | Sem estágios compráveis | — | Travado · ID ausente: moldar_chakra |
| Duelo de Desarme | mm_3915523742 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Duro como Pedra | duro_como_pedra | 5 | 8 | Sobram 64 | 22 | Sobram 50 |
| Eco do Ecossistema | mm_3913751280 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Eficiencia de Chakra 1 | mm_3910241506 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Eficiencia de Chakra 2 | mm_3910251441 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| El Luchador | el_luchador | 5 | 9 | Sobram 63 | 9 | Sobram 63 |
| El Macho | el_macho | 5 | 7 | Sobram 65 | 7 | Sobram 65 |
| Eletricidade experimental | mm_3895284146 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Emendar Ossos com Itens | emendar_ossos_com_itens | 5 | 13 | Sobram 59 | — | Travado · ID ausente: mestre_de_medicina |
| Energia de Alta Densidade | mm_3895294857 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Engenharia Avancada | mm_3895273916 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Engenharia Basicas | mm_3895272684 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Engenharia Eletrica Avancada | mm_3895292675 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Engenharia Eletrica Basica | mm_3895287527 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Engenharia Eletrica Intermediaria | mm_3895288194 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Engenharia Eletrica rudimentar | mm_3895274298 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Engenharia Genetica Basica | mm_3913747915 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Engenharia Intermediaria | mm_3895273481 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Engenharia Robotica Simples | mm_3895288915 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Enrijecer e Aprimorar | enrijecer_aprimorar | 5 | 7 | Sobram 65 | 12 | Sobram 60 |
| Equilibrio Energetico | mm_3910249023 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Escultor de Chakra | mm_3868108403 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Esmaga Elmos | mm_3915420505 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Espancamento Disciplinar | mm_3915373589 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Esquiva Acrobatica | esquiva_acrobatica | 5 | 11 | Sobram 61 | 21 | Sobram 51 |
| Esquiva Agil | esquiva_agil | 5 | 6 | Sobram 66 | 51 | Sobram 21 |
| Esquiva Terrestre | esquiva_terrestre | 5 | 11 | Sobram 61 | 26 | Sobram 46 |
| essencia da natureza | essencia_natureza | 0 | — | Sem estágios compráveis | 55 | Sobram 17 |
| Essencia Espacial | essencia_espacial | 0 | — | Sem estágios compráveis | 55 | Sobram 17 |
| Estabilidade Corporal | mm_3910250730 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Estabilidade Genetica Inata | mm_3913754826 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Estabilidade Gravitacional | mm_3910246386 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Estagnacao da Dor | mm_3910255197 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Estamina Olímpica | estamina_olimpica | 5 | 6 | Sobram 66 | 34 | Sobram 38 |
| Estocada Distante | estocada_distante | 5 | 8 | Sobram 64 | 8 | Sobram 64 |
| Estocada e Perfuracao | estocada_perfucao | 5 | 5 | Sobram 67 | 15 | Sobram 57 |
| Estocada Rapida | mm_3866033741 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Estrategista Paciente | mm_3866200352 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Estrategista Relampago | mm_3866207203 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Estrutura Reforcada | mm_3910250036 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Estudo de Substância Vegetal | estudo_substancia_vegetal | 5 | 5 | Sobram 67 | 25 | Sobram 47 |
| Experimento de Guerra | experimento_guerra | 5 | 5 | Sobram 67 | 5 | Sobram 67 |
| Experimentos Proíbidos | experimentos_proibidos | 5 | 5 | Sobram 67 | 20 | Sobram 52 |
| Explorador Ardiloso | mm_3866180339 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Explorador astuto | mm_3906616732 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Explorador das Montanhas | explorador_montanhas | 5 | 5 | Sobram 67 | 5 | Sobram 67 |
| Extracao de Amostra Sutil | mm_3913754171 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Extração de Minério Básica | extracao_minerio_basica | 5 | 5 | Sobram 67 | 25 | Sobram 47 |
| Extração de Minério Intermediária | extracao_minerio_intermediaria | 5 | 10 | Sobram 62 | 25 | Sobram 47 |
| Extração de Veneno Animal | extracao_veneno_animal | 5 | 5 | Sobram 67 | 5 | Sobram 67 |
| Faro Animal | faro_animal | 5 | 9 | Sobram 63 | 9 | Sobram 63 |
| Fechamento de Tenketsu Avançado | fechamento_de_tenketsu_avancado | 5 | 37 | Sobram 35 · exige byakugan | 37 | Sobram 35 · exige byakugan |
| Fechamento de Tenketsu Basico | fechamento_de_tenketsu_basico | 5 | 16 | Sobram 56 · exige byakugan | 16 | Sobram 56 · exige byakugan |
| Fechamento de Tenketsu Intermediário | fechamento_de_tenketsu_intermediario | 5 | 27 | Sobram 45 · exige byakugan | 27 | Sobram 45 · exige byakugan |
| Ferro Negro (Kuromaru-Tetsu) (C) | mm_3868221173 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Fios de Ativacao | mm_3868273548 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Fios translucidos | mm_3868274004 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Fisico | fisico | 0 | — | Sem estágios compráveis | 486 | Faltam 414 |
| Fluxo Aereo | fluxo_aereo | 5 | 7 | Sobram 65 | 32 | Sobram 40 |
| Fluxo Chakra Visível | fluxo_chakra_visivel | 5 | 5 | Sobram 67 · exige akagan | 10 | Sobram 62 · exige akagan |
| Fluxo de Chakra | fluxo_chakra | 5 | 8 | Sobram 64 | 8 | Sobram 64 |
| Fluxo Termico | fluxo_termico | 5 | 7 | Sobram 65 | 31 | Sobram 41 |
| Foco e Concentracao | foco_concentracao | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Forca Amplificada | mm_3910250115 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Forja | forja | 0 | — | Sem estágios compráveis | 40 | Sobram 32 |
| Fornalha de Aco Médio (D) | mm_3866190480 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Fornalha de Aço Baixo Carbono (E) | fornalha_baixo_carbono | 5 | 5 | Sobram 67 | 15 | Sobram 57 |
| Fornalha de Bronze (E) | fornalha_bronze | 5 | 5 | Sobram 67 | 10 | Sobram 62 |
| Força em Ebulição | forca_ebulicao | 5 | 5 | Sobram 67 | 5 | Sobram 67 |
| Força nos Ombros | forca_nos_ombros | 5 | 9 | Sobram 63 | 19 | Sobram 53 |
| Fragmentacao Emocional | mm_3910253697 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Frenesi Assassina | mm_3866033746 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Fusao Instintiva | mm_3913754396 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Futton / Ebulição | futton_ebulicao | 5 | 5 | Sobram 67 | 15 | Sobram 57 |
| Fuuton | fuuton | 5 | 5 | Sobram 67 | 35 | Sobram 37 |
| Genjutsu Gustativo | genjutsu_gustativo | 5 | — | Travado · ID ausente: controle_energia_parasitario | — | Travado · ID ausente: controle_energia_parasitario |
| Genjutsu Intermediario | genjutsu_intermediario | 5 | 10 | Sobram 62 · exige akagan | 10 | Sobram 62 · exige akagan |
| Genjutsu Intermediario | mm_3866930681 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Genjutsu Ocular Basico | genjutsu_ocular_basico | 5 | 5 | Sobram 67 · exige akagan | 15 | Sobram 57 · exige akagan |
| Genjutsu Olfativo | genjutsu_olfativo | 5 | 5 | Sobram 67 | 15 | Sobram 57 |
| Genjutsu Sonoro | genjutsu_sonoro | 5 | — | Travado · ID ausente: controle_energia_parasitario | — | Travado · ID ausente: controle_energia_parasitario |
| Genjutsu Visual | genjutsu_visual | 5 | — | Travado · ID ausente: controle_energia_parasitario | — | Travado · ID ausente: controle_energia_parasitario |
| Genjutsu Visual Avançado | genjutsu_avancado | 5 | 30 | Sobram 42 · exige akagan, sharingan | 35 | Sobram 37 · exige akagan, sharingan |
| Genjutsu Visual Iniciante | genjutsu_visual_iniciante | 5 | 6 | Sobram 66 · exige sharingan | 6 | Sobram 66 · exige sharingan |
| Genjutsu Visual Intuitivo | genjutsu_visual_intuitivo | 5 | 63 | Sobram 9 · exige akagan, sharingan | 63 | Sobram 9 · exige akagan, sharingan |
| Guarda Basica | guarda_basica | 5 | 5 | Sobram 67 | 20 | Sobram 52 |
| Guerreiro das Profundezas | guerreiro_das_profundezas  | 5 | 15 | Sobram 57 | 15 | Sobram 57 |
| Habilidades Extrasensoriais | habilidades_extrasensoriais | 0 | — | Sem estágios compráveis | — | Travado · ciclo: audicao_discriminatoria → audicao_discriminatoria |
| Herbologia Básica | herbologia_basica | 5 | 5 | Sobram 67 | 20 | Sobram 52 |
| Hibridizador Experimental | mm_3913750039 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Identificação de Pontos de Chakra | identificacao_de_pontos_de_chakra | 5 | 11 | Sobram 61 · exige byakugan | 95 | Faltam 23 · exige byakugan |
| Ignição Falha | ignicao_falha | 5 | 5 | Sobram 67 | 5 | Sobram 67 |
| Ignorar Armadura | mm_3915372173 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Imbuição de Projétil | imbuir_caracteristicas | 5 | 12 | Sobram 60 | 12 | Sobram 60 |
| Imobilização | imobilizacao | 5 | 6 | Sobram 66 | 56 | Sobram 16 |
| Imobilização Acrobatica | imobilizacao_acrobatica | 5 | 8 | Sobram 64 | 8 | Sobram 64 |
| Imobilização Aérea | imobilizacao_aerea | 5 | 8 | Sobram 64 | 8 | Sobram 64 |
| Imobilização Dolorosa | imobilizacao_dolorosa | 5 | 7 | Sobram 65 | 17 | Sobram 55 |
| Imobilização Negra | imobilizacao_negra | 5 | 7 | Sobram 65 | 17 | Sobram 55 |
| Impulso Circular | impulso_circular | 5 | 8 | Sobram 64 | 8 | Sobram 64 |
| Impulso de Chakra Direto | impulso_de_chakra_direto | 5 | 17 | Sobram 55 · exige byakugan | 17 | Sobram 55 · exige byakugan |
| Impulso de Chakra Focal | impulso_de_chakra_focal | 5 | 12 | Sobram 60 · exige byakugan | 22 | Sobram 50 · exige byakugan |
| Impulso de Projétil | aceleracao_de_chakra | 5 | 11 | Sobram 61 | 16 | Sobram 56 |
| Imunidade a Ilusoes Visuais Simples | mm_3910256754 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Inercia Controlada | mm_3910253136 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Infusão de Chakra | infusao_de_chakra | 5 | 15 | Sobram 57 | 30 | Sobram 42 |
| Injeção de Chakra a Distância | injecao_de_chakra_a_distancia | 5 | 33 | Sobram 39 · exige byakugan | 33 | Sobram 39 · exige byakugan |
| Instinto de Enxame | mm_3910254201 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Integração Sistemica | mm_3895293368 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Interceptar Projeteis | interceptar_projeteis | 5 | 12 | Sobram 60 | 17 | Sobram 55 |
| Interrogatorio Parasitario | interrogatorio_parasitario | 5 | — | Travado · ID ausente: controle_energia_parasitario | — | Travado · ID ausente: controle_energia_parasitario |
| Investigacao de Campo | mm_3866178587 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Invocação Maior | invocacao_maior | 5 | 14 | Sobram 58 | 14 | Sobram 58 |
| Invocação Menor | invocacao_menor | 5 | 7 | Sobram 65 | 22 | Sobram 50 |
| Invocação Multipla | invocacao_multipla | 5 | 12 | Sobram 60 | 12 | Sobram 60 |
| Invocação Média | invocacao_media | 5 | 10 | Sobram 62 | 20 | Sobram 52 |
| Jinchuriki Perfeito | mm_3906625259 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Jinchurikis | jinchuriki | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Jinchuuriki comum | mm_3906625231 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Jinchuuriki do odio | mm_3906625213 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Jiton/Magnetismo | magnetismo | 5 | — | Travado · ID ausente: pressao_dos_ventos | — | Travado · ID ausente: pressao_dos_ventos |
| Jogo de Pés | jogo_de_pes | 5 | 16 | Sobram 56 | 21 | Sobram 51 |
| Juken Avançado | juken_avancado | 5 | 30 | Sobram 42 · exige byakugan | 35 | Sobram 37 · exige byakugan |
| Jutsu Continuo | jutsu_continuo | 5 | 9 | Sobram 63 | 9 | Sobram 63 |
| Kagutsuchi | Kagutsuchi | 5 | 43 | Sobram 29 · exige sharingan | 43 | Sobram 29 · exige sharingan |
| Kamui | kamui | 5 | 43 | Sobram 29 · exige sharingan | 43 | Sobram 29 · exige sharingan |
| Katon | katon | 5 | 5 | Sobram 67 | 35 | Sobram 37 |
| Kekkei Genkai | KKG | 0 | — | Sem estágios compráveis | — | Travado · ID ausente: pressao_dos_ventos |
| Kekkei Genkai Elemental | mm_3917272966 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Kekkei Genkai Física | mm_3923925124 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Ketsuryuugan | ketsuryuugan | 0 | — | Sem estágios compráveis | 40 | Sobram 32 · exige ketsuryuugan |
| Lama Corrosiva | lama_corrosiva | 5 | 5 | Sobram 67 | 20 | Sobram 52 |
| Lamina aquática | mm_3913687909 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Lamina de Vento | lamina_vento | 5 | 6 | Sobram 66 | 35 | Sobram 37 |
| Lamina Desonesta | mm_3915428347 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Lamina Longa | lamina_longa | 5 | 7 | Sobram 65 | 7 | Sobram 65 |
| Lamina Pequena | lamina_pequena | 5 | 6 | Sobram 66 | 6 | Sobram 66 |
| Lava Derretida | lava_derretida | 5 | 5 | Sobram 67 | 5 | Sobram 67 |
| Legado Genetico | mm_3913751503 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Leitura Corporal Basica | leitura_corporal_basica | 5 | 6 | Sobram 66 · exige sharingan | 6 | Sobram 66 · exige sharingan |
| Leitura de Chakra Basica | leitura_de_chakra_basica | 5 | 12 | Sobram 60 · exige sharingan | 12 | Sobram 60 · exige sharingan |
| Leitura de Fluxo | mm_3910255606 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Leitura de Reserva | mm_3910259846 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Leitura Empatica | mm_3910248273 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Leitura Sensorial de Baixo Alcance | leitura_sensorial_de_baixo_alcance | 5 | 6 | Sobram 66 · exige byakugan | 6 | Sobram 66 · exige byakugan |
| Leitura Sensorial de Medio Alcance | leitura_sensorial_de_medio_alcance | 5 | 15 | Sobram 57 · exige byakugan | 15 | Sobram 57 · exige byakugan |
| Levantamento de Peso | levantamento_de_peso | 5 | 6 | Sobram 66 | 70 | Sobram 2 |
| Liberação de Chakra por Tenketsu | liberacao_de_chakra_por_tenketsu | 5 | 16 | Sobram 56 · exige byakugan | 80 | Faltam 8 · exige byakugan |
| Liberação de Chakra por Tenketsu Extremo | liberacao_de_chakra_por_tenketsu_extremo | 5 | 26 | Sobram 46 · exige byakugan | 41 | Sobram 31 · exige byakugan |
| Liberação de Tenketsu Aprisionado Inicial | liberacao_de_tenketsu_aprisionado_inicial | 5 | 12 | Sobram 60 · exige byakugan | 12 | Sobram 60 · exige byakugan |
| Liga de Ferro com Carbono (D) | mm_3868218963 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Lingua da Besta | lingua_da_besta | 5 | — | Travado · ID ausente: controle_energia_parasitario | — | Travado · ID ausente: controle_energia_parasitario |
| Linha de Artificos de combate | mm_3868228826 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Linhagem de Armas de Combate Ninja | linha_arma_combate_ninja | 5 | 7 | Sobram 65 | 7 | Sobram 65 |
| Linhagem de Armas Pesadas | linhagem_arma_pesada | 5 | 7 | Sobram 65 | 7 | Sobram 65 |
| Linhagem de Mecanismos | linhagem_mecanismos | 5 | 8 | Sobram 64 | 8 | Sobram 64 |
| Liquido Pegajoso | liquido_pegajoso | 5 | 12 | Sobram 60 | 17 | Sobram 55 |
| Madeira de Arvores Centenarias (C) | mm_3868228829 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Madeira Endurecida por Chakra | mm_3868228828 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Madeira Milenar (A) | mm_3868228832 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Mamilos Doloridos | mamilos_doloridos | 5 | 8 | Sobram 64 | 13 | Sobram 59 |
| Mangekyou Sharingan | mangekyou_sharingan | 5 | 42 | Sobram 30 · exige sharingan | — | Travado · ID ausente: moldar_chakra |
| Mangekyou Sharingan Eterno | mangekyou_sharingan_eterno | 5 | 47 | Sobram 25 · exige sharingan | — | Travado · ID ausente: moldar_chakra |
| Manipulacao de Correntes | manipulacao_correntes | 5 | 11 | Sobram 61 | 22 | Sobram 50 |
| Manipulacao Refinada | manipulacao_refinada | 5 | 12 | Sobram 60 | 12 | Sobram 60 |
| Manobras de Apoio | mm_3915399491 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Mantendo a Guarda | mantendo_a_guarda | 5 | 7 | Sobram 65 | 23 | Sobram 49 |
| Manuseio de Haste | manuseio_haste | 5 | 5 | Sobram 67 | 15 | Sobram 57 |
| Maos Suaves | mm_3913748922 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Materiais Condutores e Isolantes | mm_3895290162 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Mecanismos Avancados | mm_3868460851 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Mecanismos Simples | mm_3868460701 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Medicina Intermediária | medicina_intermediaria | 5 | 5 | Sobram 67 | 10 | Sobram 62 |
| Medicina Veterinária | medicina_veterinaria | 5 | 5 | Sobram 67 | 10 | Sobram 62 |
| Melodia do Pesadelo | melodia_pesadelo | 5 | — | Travado · ID ausente: controle_energia_parasitario | — | Travado · ID ausente: controle_energia_parasitario |
| Melodia Infernal | mm_3866095816 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Memoria Operacional | mm_3910260537 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Memorização Instantanea | memorizacao_instantanea | 5 | 21 | Sobram 51 · exige sharingan | 21 | Sobram 51 · exige sharingan |
| Memória Sensorial | memoria_sensorial | 5 | 7 | Sobram 65 | 7 | Sobram 65 |
| Mergulhador | mergulhador | 5 | 11 | Sobram 61 | 16 | Sobram 56 |
| Mestre da Medicina | Mestre da Medicina | 5 | 34 | Sobram 38 | 34 | Sobram 38 |
| Mestre das Maldições | mestre_das_maldicoes | 5 | 16 | Sobram 56 | 16 | Sobram 56 |
| Mestre do Chakra Bijuu | mestre_do_chakra_bijuu | 5 | 16 | Sobram 56 | 16 | Sobram 56 |
| Mestre do Molde | moldar_chakra_4 | 5 | 8 | Sobram 64 | 8 | Sobram 64 |
| Mestre do Senjutsu | mestre_do_senjutsu | 5 | 16 | Sobram 56 | 16 | Sobram 56 |
| Mestre dos Temperos | mm_3868111044 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Mestre Elefante | mm_3906612959 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Metal Celeste (Ten no Hagane) (S) | mm_3868225773 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Mini Fazenda | mini_fazenda | 5 | 5 | Sobram 67 | 5 | Sobram 67 |
| Mira Avançada | mira_avancada | 5 | 16 | Sobram 56 | 16 | Sobram 56 |
| Mira Básica | mira_basica | 5 | 6 | Sobram 66 | 46 | Sobram 26 |
| Mira Intermediária | mira_intermediaria | 5 | 11 | Sobram 61 | 46 | Sobram 26 |
| Moldar Chakra Avançado | moldar_chakra_3 | 5 | 7 | Sobram 65 | 12 | Sobram 60 |
| Moldar Chakra Basico | moldar_chakra_1 | 5 | 5 | Sobram 67 | 20 | Sobram 52 |
| Moldar Chakra Intermediario | moldar_chakra_2 | 5 | 6 | Sobram 66 | 16 | Sobram 56 |
| Molde de Sangue | molde_de_sangue | 5 | 15 | Sobram 57 · exige ketsuryuugan | 20 | Sobram 52 · exige ketsuryuugan |
| Molde Yin Avnçado | molde_yin_3 | 5 | 11 | Sobram 61 | 11 | Sobram 61 |
| Molde Yin Intermediário | molde_yin_2 | 5 | 6 | Sobram 66 | 11 | Sobram 61 |
| Movimentação Defensiva | movimentacao_defensiva | 0 | — | Sem estágios compráveis | 121 | Faltam 49 |
| Movimentação ofensiva | movimentacao_ofensiva | 0 | — | Sem estágios compráveis | 110 | Faltam 38 |
| Movimentos de Corte | movimento_corte | 5 | 5 | Sobram 67 | 15 | Sobram 57 |
| Multipercepcao | mm_3910256426 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Navegacao Mental | navegacao_mental | 5 | — | Travado · ID ausente: controle_energia_parasitario | — | Travado · ID ausente: controle_energia_parasitario |
| Neutralizacao de Chakra | mm_3910248750 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Nevoa Ocultante | nevoa_ocultante | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| O Bardo | mm_3866204906 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| O Escultor | mm_3868107875 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| O Exibido | o_exibido | 5 | 12 | Sobram 60 | 17 | Sobram 55 |
| O Grande Golias | o_grande_golias | 5 | 15 | Sobram 57 | 15 | Sobram 57 |
| O Menestrel | mm_3866201020 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| O Pintor das Mil Formas | mm_3868106989 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| O Tecelao do Imperador | mm_3906614969 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Olfato Aguçado | olfato_agucado | 5 | 5 | Sobram 67 | 15 | Sobram 57 |
| Olfato Felino | mm_3906612774 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Olho Direito | olho_direito | 0 | — | Sem estágios compráveis | — | Travado · ID ausente: moldar_chakra |
| Olho do Naturalista | mm_3913748822 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Olho Esquerdo | olho_esquerdo | 0 | — | Sem estágios compráveis | 53 | Sobram 19 · exige sharingan |
| Olhos de aguia | mm_3906613667 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Ondas, Pulsos e Transmissao | mm_3895293192 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Ouro e Sangue | ouro_sangue | 5 | — | Travado · ID ausente: pressao_dos_ventos | — | Travado · ID ausente: pressao_dos_ventos |
| Ouvires do Chakra | mm_3868109868 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Paladar Aguçado | paladar_agucado | 5 | 5 | Sobram 67 | 15 | Sobram 57 |
| Paladar Universal | paladar_universal | 5 | 9 | Sobram 63 | 9 | Sobram 63 |
| Passos de Duelista | passos_duelista | 5 | 6 | Sobram 66 | 6 | Sobram 66 |
| Pedra Chakra-Condutora (B) | mm_3868228830 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Pegada Básica | pegada_basica | 5 | 5 | Sobram 67 | 80 | Faltam 8 |
| Pele Absorvente | mm_3910248932 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Pele de Chakra | pele_de_chakra | 5 | 17 | Sobram 55 | 17 | Sobram 55 |
| Penetração Relampago | penetracao_relampago | 5 | 10 | Sobram 62 | 20 | Sobram 52 |
| Percepcao Absoluta de Chakra | mm_3910255541 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Percepcao de Fraquezas Biologicas | mm_3913753462 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Percepção Aprimorada | percepcao_aprimorada | 5 | 8 | Sobram 64 · exige sharingan | — | Travado · ID ausente: moldar_chakra |
| Percepção de Fluxo Básica | percepcao_de_fluxo_basica | 5 | 6 | Sobram 66 · exige byakugan | 6 | Sobram 66 · exige byakugan |
| Percepção de Fluxo Intermediaria | percepcao_de_fluxo_intermediaria | 5 | 17 | Sobram 55 · exige byakugan | 17 | Sobram 55 · exige byakugan |
| Perfume Demoníaco | perfume_demoniaco | 5 | 5 | Sobram 67 | 5 | Sobram 67 |
| Persistencia Invocada | mm_3910254353 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Pesquisa Basica | pesquisa_basica | 0 | — | Sem estágios compráveis | 200 | Faltam 128 |
| Pesquisa Futuristica | pesquisa_futuristica | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Pintor em ascencao | mm_3868106762 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Plague Doctor V1 | plague_doctor_v1 | 5 | 5 | Sobram 67 | 5 | Sobram 67 |
| Polem Imperceptivel | polem_imperceptivel | 5 | 6 | Sobram 66 | 6 | Sobram 66 |
| Ponto Vital - Monge | mm_3866033744 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Ponto Vital - Patife | mm_3866033745 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Ponto Vital: Assassinato | ponto_vital_assassinato | 5 | 19 | Sobram 53 | 31 | Sobram 41 |
| Ponto Vital: Massacre | ponto_vital_massacre | 5 | 29 | Sobram 43 | 29 | Sobram 43 |
| Ponto Vital: Perseguição | ponto_vital_perseguicao | 5 | 23 | Sobram 49 | 30 | Sobram 42 |
| Postura Estoica | postura_estoica | 5 | 17 | Sobram 55 | 17 | Sobram 55 |
| Precisao Heroica | mm_3915428178 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Precisao Integrada | mm_3910254982 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Precisao Visual | precisao_visual | 5 | 7 | Sobram 65 | 12 | Sobram 60 |
| Precisão | precisao | 5 | 5 | Sobram 67 | 50 | Sobram 22 |
| Precisão de Golpe Interno | precisao_de_golpe_interno | 5 | 12 | Sobram 60 · exige byakugan | 81 | Faltam 9 · exige byakugan |
| Precisão Indireta | precisao_indireta | 5 | 13 | Sobram 59 | 13 | Sobram 59 |
| Precisão Visual | precisao_visual_byakugan | 5 | 6 | Sobram 66 · exige byakugan | 7 | Sobram 65 · exige byakugan |
| Predição de Movimento | predicao_de_movimento | 5 | 23 | Sobram 49 · exige sharingan | 23 | Sobram 49 · exige sharingan |
| Presenca de Julgamento | mm_3910251074 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Presença Dominante | mm_3910248317 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Presença Multipla | mm_3910249779 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Pressao Ambiental | mm_3910247458 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Pressao Dos Ventos | pressao_ventos | 5 | 8 | Sobram 64 | 28 | Sobram 44 |
| Pressao Incandescente | pressao_incandescente | 5 | 10 | Sobram 62 | 21 | Sobram 51 |
| Primeiro Tomoe | primeiro_tomoe | 5 | 5 | Sobram 67 · exige sharingan | — | Travado · ID ausente: moldar_chakra |
| Primeiros Socorros | primeiros_socorros | 5 | 5 | Sobram 67 | 35 | Sobram 37 |
| Projeção e Arremessos | projecao_arremesso | 5 | 6 | Sobram 66 | 21 | Sobram 51 |
| Propagaçao Ignea | propagacao_ignea | 5 | 9 | Sobram 63 | 9 | Sobram 63 |
| Propagação Aerea | propagacao_aerea | 5 | 10 | Sobram 62 | 25 | Sobram 47 |
| Propagação Eletrica | propagacao_eletrica | 5 | 9 | Sobram 63 | 9 | Sobram 63 |
| Proto-Gerador | mm_3895285068 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Pulso Eletrico | pulso_eletrico | 5 | 6 | Sobram 66 | 35 | Sobram 37 |
| Punho Básico | socos_pesados | 5 | 5 | Sobram 67 | 15 | Sobram 57 |
| Punho Escanor | punho_escanor | 5 | 8 | Sobram 64 | 8 | Sobram 64 |
| Punho Perfurante | punhos_de_chakra_perfuracao | 5 | 7 | Sobram 65 | 7 | Sobram 65 |
| Punhos de Chakra Aparar | punhos_de_chakra_aparar | 5 | 27 | Sobram 45 | 47 | Sobram 25 |
| Punhos de Chakra: Bloqueio | punhos_de_chakra_bloqueio | 5 | 14 | Sobram 58 | 19 | Sobram 53 |
| Purificador de Gemas | purificador_gemas | 5 | 15 | Sobram 57 | 15 | Sobram 57 |
| Pé Alado | pe_alado | 5 | 19 | Sobram 53 | 19 | Sobram 53 |
| Pés de Chakra Esmagamento | pes_de_chakra_esmagamento | 5 | 7 | Sobram 65 | 7 | Sobram 65 |
| Pés Marciais | pes_marciais | 5 | 6 | Sobram 66 | 11 | Sobram 61 |
| Pílulas Básicas | pilulas_basicas | 5 | 5 | Sobram 67 | 5 | Sobram 67 |
| Quebra de Defesa Completa | quebra_de_defesa_completa | 5 | 9 | Sobram 63 | 9 | Sobram 63 |
| Quebra de Defesa Parcial | quebra_de_defesa_parcial | 5 | 7 | Sobram 65 | 17 | Sobram 55 |
| Quebra de Ilusão Simples | quebra_de_ilusão_simples | 5 | 11 | Sobram 61 · exige ketsuryuugan | 16 | Sobram 56 · exige ketsuryuugan |
| Raiton | raiton | 5 | 5 | Sobram 67 | 35 | Sobram 37 |
| Rastreador avido | mm_3906612820 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Rebatendo | mm_3915453367 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Rebatimento de Ninjutsu | mm_3867626938 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Rebatimento pesado | mm_3867626799 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Reconhecimento Terreno | reconhecimento_terreno | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Recuperacao Gradual | mm_3912399671 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Recuperação de Folego | recuperacao_folego | 5 | 23 | Sobram 49 | 23 | Sobram 49 |
| Recuperação Ossea com Chakra | recuperacao_ossea_com_chakra | 5 | 16 | Sobram 56 | — | Travado · ID ausente: mestre_de_medicina |
| Redução do Custo de Chakra | reducao_do_custo_de_chakra | 5 | 48 | Sobram 24 · exige sharingan | 48 | Sobram 24 · exige sharingan |
| Reflexos Auditivosa | reflexos_auditivos | 5 | 7 | Sobram 65 | — | Travado · ciclo: audicao_discriminatoria → audicao_discriminatoria |
| Reflexos de Combate | reflexos_de_combate | 5 | 5 | Sobram 67 | 121 | Faltam 49 |
| Reflexos Tateis | reflexos_tateis | 5 | 7 | Sobram 65 | 12 | Sobram 60 |
| Reforço Muscular | reforco_muscular | 5 | 5 | Sobram 67 | 30 | Sobram 42 |
| Regeneração Avançada | regeneracao_avancada | 5 | 26 | Sobram 46 | — | Travado · ID ausente: mestre_de_medicina |
| Regeneração Básica | regeneracao_basica | 5 | 13 | Sobram 59 | 31 | Sobram 41 |
| Regeneração do Sabio | regeneracao_do_sabio | 5 | 21 | Sobram 51 | 21 | Sobram 51 |
| Regeneração Superficial | regeneracao_superficial | 5 | 12 | Sobram 60 | — | Travado · ID ausente: mestre_de_medicina |
| Remédio Vegetal | remedio_vegetal | 5 | 5 | Sobram 67 | 10 | Sobram 62 |
| Repelimento Continuo | repelimento_continuo | 5 | 33 | Sobram 39 | 33 | Sobram 39 |
| Repelimento de Ninjutsu | repelimento_de_ninjutsu | 5 | 32 | Sobram 40 | 32 | Sobram 40 |
| Repelimento Pesado | repelimento_pesado | 5 | 29 | Sobram 43 | 34 | Sobram 38 |
| Reserva Reativa | mm_3910253962 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Resiliencia Sincronizada | mm_3910249472 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Resistencia a Genjutsu | resistencia_a_genjutsu | 5 | 43 | Sobram 29 · exige sharingan | 43 | Sobram 29 · exige sharingan |
| Resistencia a Morte | mm_3910250838 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Resistencia a Ninjutsu | mm_3910249086 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Resistencia a Sobrecarga | mm_3910256150 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Resistencia Corporal | resistencia_corporal | 5 | 5 | Sobram 67 | 74 | Faltam 2 |
| Resistencia de Aço | resistencia_de_aco | 5 | 7 | Sobram 65 | 22 | Sobram 50 |
| Resistencia Espiritual | mm_3910248408 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Revestimento de Chakra | revestimento_chakra | 5 | 5 | Sobram 67 | 18 | Sobram 54 |
| Rinnegan | mm_3867540014 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Rinnegan (Bloq) | mm_3867534996 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Rompe Armaduras | mm_3915420598 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Salto Aprimorado | salto_aprimorado | 5 | 7 | Sobram 65 | 27 | Sobram 45 |
| Saraivada | saraivada | 5 | 6 | Sobram 66 | 11 | Sobram 61 |
| Seda e Veludo | mm_3866191477 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Segundo Tomoe | segundo_tomoe | 5 | 11 | Sobram 61 · exige sharingan | — | Travado · ID ausente: moldar_chakra |
| Selamento Avançado | selamento_3 | 5 | 20 | Sobram 52 | 20 | Sobram 52 |
| Selamento Básico | selamento_1 | 5 | 7 | Sobram 65 | 20 | Sobram 52 |
| Selamento de Chakra | selamento_chakra | 5 | 8 | Sobram 64 | 13 | Sobram 59 |
| Selamento de Energias | selamento_energias | 5 | 5 | Sobram 67 | 15 | Sobram 57 |
| Selamento Intermediario | selamento_2 | 5 | 13 | Sobram 59 | 20 | Sobram 52 |
| Selo de Confinamento | selamento_confinamento | 5 | 11 | Sobram 61 | 11 | Sobram 61 |
| Senhor da Colina | mm_3915465642 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Sensor da Natureza | mm_3906612418 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Sentido Estendido | sentido_estendido | 5 | 5 | Sobram 67 · exige akagan | 15 | Sobram 57 · exige akagan |
| Sentir Chakra | sentir_chakra | 5 | 5 | Sobram 67 | 15 | Sobram 57 |
| Sequencia de Impulso: Palmadas | sequencia_de_impulso_palmadas | 5 | 17 | Sobram 55 · exige byakugan | 17 | Sobram 55 · exige byakugan |
| Sequência de Punhos | pugilista_agil | 5 | 6 | Sobram 66 | 11 | Sobram 61 |
| Sharingan | sharingan | 0 | — | Sem estágios compráveis | — | Travado · ID ausente: moldar_chakra |
| Shikotsumyaku/Veia Ossea do Cadaver | mm_3923926426 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Shurikenjutsu | shurikenjutsu | 0 | — | Sem estágios compráveis | 85 | Faltam 13 |
| Sincronia Corpo–Chakra | mm_3910257050 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Sintese Genetica Avancada | mm_3913750512 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Souma no Kou/Gemeos Demoniacos | mm_3923926399 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Suiton | suiton | 5 | 5 | Sobram 67 | 25 | Sobram 47 |
| Supressao de Genjutsu | mm_3910255856 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Susanoo Inicial | susanoo_inicial | 5 | — | Travado · ID ausente: moldar_chakra | — | Travado · ID ausente: moldar_chakra |
| Susanoo Intermediario | susanoo_intermediario | 5 | — | Travado · ID ausente: moldar_chakra | — | Travado · ID ausente: moldar_chakra |
| Susanoo Perfeito | mm_3867331056 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Talhar Gemas | mm_3866182893 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Talhar Objeto | mm_3866183781 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Tato Aguçado | tato_agucado | 5 | 5 | Sobram 67 | 15 | Sobram 57 |
| Tecer e Costurar | mm_3866183185 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Tempestade de Aço | tempestade_de_aco | 5 | 7 | Sobram 65 | 7 | Sobram 65 |
| Teoria Avancada da Corrente | mm_3895289891 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Terceiro Tomoe | terceiro_tomoe | 5 | 19 | Sobram 53 · exige sharingan | — | Travado · ID ausente: moldar_chakra |
| Termocepcao | termocepcao | 5 | 9 | Sobram 63 | 9 | Sobram 63 |
| Testes de Sangue | testes_sangue | 5 | 5 | Sobram 67 | 10 | Sobram 62 |
| Tolerancia a Dano | mm_3910250443 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Tolerancia a Dor Sensorial | mm_3910257587 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Tolerancia a Dor Sensorial II | mm_3910756039 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Toque do Preservador | mm_3913753945 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Tranquilidade do Sabio | mm_3866206917 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Transferência de Chakra | transferencia_de_chakra | 5 | 14 | Sobram 58 | 34 | Sobram 38 |
| Treinado com Pesos | treinado_com_pesos | 5 | 9 | Sobram 63 | 9 | Sobram 63 |
| Treinamento de Menssageiro | treinamento_de_menssageiro | 5 | 8 | Sobram 64 | 23 | Sobram 49 |
| Tsukuyomi | tsukuyomi | 5 | 43 | Sobram 29 · exige sharingan | 43 | Sobram 29 · exige sharingan |
| Uchi Mata | uchi_mata | 5 | 8 | Sobram 64 | 8 | Sobram 64 |
| Veneno Gasoso | veneno_gasoso | 5 | 5 | Sobram 67 | 35 | Sobram 37 |
| Veneno Líquido | veneno_liquido | 5 | 5 | Sobram 67 | 5 | Sobram 67 |
| Vinculo De Ferramentas Basicas | vinculo_ferramenta_basica | 5 | 5 | Sobram 67 | 5 | Sobram 67 |
| Visao Corporal | visao_corporal | 5 | 7 | Sobram 65 · exige ketsuryuugan | 22 | Sobram 50 · exige ketsuryuugan |
| Visao de Chakra | visao_de_chakra | 5 | 8 | Sobram 64 · exige ketsuryuugan | 18 | Sobram 54 · exige ketsuryuugan |
| Visao do Pesadelo | visao_pesadelo | 5 | — | Travado · ID ausente: controle_energia_parasitario | — | Travado · ID ausente: controle_energia_parasitario |
| Visão Aguçada | visao_agucado | 5 | 5 | Sobram 67 | 15 | Sobram 57 |
| Visão Analitica | visao_analitica | 5 | 20 | Sobram 52 · exige sharingan | 35 | Sobram 37 · exige sharingan |
| Visão Cinetica | visao_cinetica | 5 | 14 | Sobram 58 · exige sharingan | — | Travado · ID ausente: moldar_chakra |
| Visão de Chakra Avançado | visao_de_chakra_avancado | 5 | 14 | Sobram 58 · exige byakugan | 26 | Sobram 46 · exige byakugan |
| Visão Hipersensorial | visao_hipersensorial | 5 | 49 | Sobram 23 · exige sharingan | 49 | Sobram 23 · exige sharingan |
| Visão por de Baixo da Roupa | visao_por_de_baixo_da_roupa | 1 | 6 | Sobram 66 · exige byakugan | 6 | Sobram 66 · exige byakugan |
| Vitalidade Continua | vitalidade_continua | 5 | 16 | Sobram 56 | 28 | Sobram 44 |
| Youton / Dissolução | youton_dissolucao | 5 | 5 | Sobram 67 | 25 | Sobram 47 |
| Zoom Optico | zoom_optico | 20 | 37 | Sobram 35 · exige byakugan | 37 | Sobram 35 · exige byakugan |
| Ás dos Ares | as_dos_ares | 5 | 16 | Sobram 56 | 21 | Sobram 51 |

