# Simulação integral da árvore de Skills · nível 50 — histórica

> **Documento desatualizado:** esta simulação foi produzida com 3 pontos por avanço. A regra vigente concede 2, portanto o orçamento correto do nível 50 é **98 pontos**. As combinações e sobras abaixo não devem ser usadas para balanceamento atual até a simulação ser regenerada.

Snapshot de game_data/skills_v1: 2026-12-03T18:18:58.169931Z. Orçamento: **147 pontos de Skill** no nível 50, com zero na criação e 3 por avanço. A progressão de atributos é separada: 100 iniciais e 8 por avanço, ou 492 no nível 50.

Um estágio custa 1 ponto. O teste segue o campo de requisitos usado na compra e usa a posição na árvore para delimitar o ramo. Nó-guia com máximo zero não custa pontos. Para um ramo completo, entram todos os estágios compráveis do ramo e os requisitos externos alcançáveis. Acesso a dōjutsu é uma condição da ficha, conforme a visibilidade do portal. A soma não mede dano, cura ou eficácia em mesa.

## Cobertura

- 573 nós. 332 compráveis.
- 17 compras máximas travadas por pré-requisito.
- 42 ramificações com pelo menos uma compra travada.

## Famílias e ramos principais

| Ramo | ID | Compráveis | Estágios dentro do ramo | Custo completo | Resultado |
| --- | --- | --- | --- | --- | --- |
| Kekkei Genkai | KKG | 11 | 55 | — | Travado · ID ausente: pressao_dos_ventos |
| Fisico | fisico | 95 | 475 | 486 | Faltam 339 |
| Nevoa Ocultante | nevoa_ocultante | 0 | 0 | — | Sem estágios compráveis |
| Doujutsus | doujutsu | 71 | 366 | — | Travado · ID ausente: moldar_chakra |
| Jinchurikis | jinchuriki | 0 | 0 | — | Sem estágios compráveis |
| Chakra | chakra | 107 | 535 | — | Travado · ID ausente: controle_energia_parasitario; ID ausente: mestre_de_medicina; ciclo: audicao_discriminatoria → audicao_discriminatoria |
| Aptidões Mentais | mental | 48 | 240 | 240 | Faltam 93 |
| Akagan | akagan | 9 | 45 | 45 | Sobram 102 · exige akagan |
| Aprimoramentos Fisicos | aprimoramento_fisico | 19 | 95 | 104 | Sobram 43 |
| Artes Nobres | artes_nobres | 0 | 0 | — | Sem estágios compráveis |
| Artesanato | artesanato_simples | 0 | 0 | — | Sem estágios compráveis |
| Bukijutsu | bukijutsu | 15 | 75 | 83 | Sobram 64 |
| Byakugan | byakugan | 25 | 136 | 136 | Sobram 11 · exige byakugan |
| Chakra Elemental | elemental | 33 | 165 | 165 | Faltam 18 |
| Chakra Yang | yang | 19 | 95 | — | Travado · ID ausente: mestre_de_medicina |
| Chakra Yin | yin | 15 | 75 | — | Travado · ID ausente: controle_energia_parasitario |
| Colheita Feliz | colheita_feliz | 7 | 35 | 35 | Sobram 112 |
| Combinação Química Básica | combinacao_quimica_basica | 17 | 85 | 85 | Sobram 62 |
| Criaçãode Armadilhas | criacao_armadilhas | 0 | 0 | — | Sem estágios compráveis |
| Doton | doton | 7 | 35 | 35 | Sobram 112 |
| Essencia Espacial | essencia_espacial | 11 | 55 | 55 | Sobram 92 |
| Experimentos Proíbidos | experimentos_proibidos | 4 | 20 | 20 | Sobram 127 |
| Extração de Minério Básica | extracao_minerio_basica | 5 | 25 | 25 | Sobram 122 |
| Foco e Concentracao | foco_concentracao | 0 | 0 | — | Sem estágios compráveis |
| Forja | forja | 8 | 40 | 40 | Sobram 107 |
| Futton / Ebulição | futton_ebulicao | 3 | 15 | 15 | Sobram 132 |
| Fuuton | fuuton | 7 | 35 | 35 | Sobram 112 |
| Habilidades Extrasensoriais | habilidades_extrasensoriais | 18 | 90 | — | Travado · ciclo: audicao_discriminatoria → audicao_discriminatoria |
| Jinchuriki Perfeito | mm_3906625259 | 0 | 0 | — | Sem estágios compráveis |
| Jinchuuriki comum | mm_3906625231 | 0 | 0 | — | Sem estágios compráveis |
| Jinchuuriki do odio | mm_3906625213 | 0 | 0 | — | Sem estágios compráveis |
| Jiton/Magnetismo | magnetismo | 3 | 15 | — | Travado · ID ausente: pressao_dos_ventos |
| Katon | katon | 7 | 35 | 35 | Sobram 112 |
| Kekkei Genkai Elemental | mm_3917272966 | 0 | 0 | — | Sem estágios compráveis |
| Kekkei Genkai Física | mm_3923925124 | 0 | 0 | — | Sem estágios compráveis |
| Ketsuryuugan | ketsuryuugan | 8 | 40 | 40 | Sobram 107 · exige ketsuryuugan |
| Movimentação Defensiva | movimentacao_defensiva | 23 | 115 | 121 | Sobram 26 |
| Movimentação ofensiva | movimentacao_ofensiva | 22 | 110 | 110 | Sobram 37 |
| Pesquisa Basica | pesquisa_basica | 40 | 200 | 200 | Faltam 53 |
| Pesquisa Futuristica | pesquisa_futuristica | 0 | 0 | — | Sem estágios compráveis |
| Primeiros Socorros | primeiros_socorros | 7 | 35 | 35 | Sobram 112 |
| Raiton | raiton | 7 | 35 | 35 | Sobram 112 |
| Reconhecimento Terreno | reconhecimento_terreno | 0 | 0 | — | Sem estágios compráveis |
| Rinnegan | mm_3867540014 | 0 | 0 | — | Sem estágios compráveis |
| Sharingan | sharingan | 29 | 145 | — | Travado · ID ausente: moldar_chakra |
| Shurikenjutsu | shurikenjutsu | 16 | 80 | 85 | Sobram 62 |
| Suiton | suiton | 5 | 25 | 25 | Sobram 122 |
| Youton / Dissolução | youton_dissolucao | 5 | 25 | 25 | Sobram 122 |
| essencia da natureza | essencia_natureza | 11 | 55 | 55 | Sobram 92 |

## Personagens de referência

| Perfil | Pontos | Resultado |
| --- | --- | --- |
| Médico humano · Primeiros Socorros, Medicina Intermediária e Cirurgião de Humanos | 15 | Sobram 132 |
| Medicina de campo completa · Primeiros Socorros e descendentes | 35 | Sobram 112 |
| Médico de Chakra · Regeneração Avançada e descendentes | — | Travado · ID ausente: mestre_de_medicina |
| Médico de Chakra · Mestre da Medicina no cadastro atual | 34 | Sobram 113 |
| Full físico · todos os estágios compráveis | 486 | Faltam 339 |
| Lutador · Ofensiva e Resistência Corporal completas | 184 | Faltam 37 |
| Lutador · Ofensiva e Bukijutsu completos | 193 | Faltam 46 |
| Lutador · Ofensiva completa e Defesa até onde o cadastro permite | 231 | Faltam 84 |
| Físico completo até onde o cadastro permite | 486 | Faltam 339 |
| Sharingan · Mangekyō Eterno no máximo | 47 | Sobram 100 · exige sharingan |
| Byakugan · Byakugan Masterizado no máximo | 21 | Sobram 126 · exige byakugan |
| Byakugan · Fechamento de Tenketsu Avançado no máximo | 37 | Sobram 110 · exige byakugan |
| Médico e lutador · medicina de campo e ofensiva completas | 145 | Sobram 2 |
| Médico e dōjutsu · medicina de campo e Byakugan completo | 171 | Faltam 24 · exige byakugan |
| Ocular e físico · Sharingan completo e ofensiva completa | — | Travado · ID ausente: moldar_chakra |
| Ocular e físico · Mangekyō Eterno e ofensiva completa | 157 | Faltam 10 · exige sharingan |
| Ocular e físico · Tenketsu Avançado e ofensiva completa | 147 | Sobram 0 · exige byakugan |
| Carreira e dōjutsu · Byakugan, medicina de campo e Forja completas | 211 | Faltam 64 · exige byakugan |
| Três ramos · Akagan, medicina de campo e Forja completas | 120 | Sobram 27 · exige akagan |
| Contraprova médica com alias de Mestre da Medicina corrigido na simulação | 50 | Sobram 97 |

## Combinações de ramos

Foram cruzadas todas as duplas e trincas de ramos principais com estágios e compra válida. Ramos que se contêm não entram no mesmo pacote. Pré-requisitos compartilhados só são pagos uma vez. Pacotes com vários dōjutsu mostram os acessos exigidos, sem presumir que a ficha pode acumulá-los.

- 2 ramos: 290 pacotes. 197 cabem (161 sem acesso especial e 36 condicionais).
- 3 ramos: 2090 pacotes. 698 cabem (495 sem acesso especial e 203 condicionais).

### Pacotes que cabem em 147 pontos

| Ramos | Pontos | Resultado |
| --- | --- | --- |
| Experimentos Proíbidos + Futton / Ebulição | 35 | Sobram 112 |
| Extração de Minério Básica + Futton / Ebulição | 40 | Sobram 107 |
| Futton / Ebulição + Suiton | 40 | Sobram 107 |
| Futton / Ebulição + Youton / Dissolução | 40 | Sobram 107 |
| Experimentos Proíbidos + Extração de Minério Básica | 45 | Sobram 102 |
| Experimentos Proíbidos + Suiton | 45 | Sobram 102 |
| Experimentos Proíbidos + Youton / Dissolução | 45 | Sobram 102 |
| Colheita Feliz + Futton / Ebulição | 50 | Sobram 97 |
| Doton + Futton / Ebulição | 50 | Sobram 97 |
| Extração de Minério Básica + Suiton | 50 | Sobram 97 |
| Extração de Minério Básica + Youton / Dissolução | 50 | Sobram 97 |
| Futton / Ebulição + Fuuton | 50 | Sobram 97 |
| Futton / Ebulição + Katon | 50 | Sobram 97 |
| Futton / Ebulição + Primeiros Socorros | 50 | Sobram 97 |
| Futton / Ebulição + Raiton | 50 | Sobram 97 |
| Suiton + Youton / Dissolução | 50 | Sobram 97 |
| Colheita Feliz + Experimentos Proíbidos | 55 | Sobram 92 |
| Doton + Experimentos Proíbidos | 55 | Sobram 92 |
| Experimentos Proíbidos + Fuuton | 55 | Sobram 92 |
| Experimentos Proíbidos + Katon | 55 | Sobram 92 |
| Experimentos Proíbidos + Primeiros Socorros | 55 | Sobram 92 |
| Experimentos Proíbidos + Raiton | 55 | Sobram 92 |
| Forja + Futton / Ebulição | 55 | Sobram 92 |
| Futton / Ebulição + Ketsuryuugan | 55 | Sobram 92 · exige ketsuryuugan |
| Akagan + Futton / Ebulição | 60 | Sobram 87 · exige akagan |
| Colheita Feliz + Extração de Minério Básica | 60 | Sobram 87 |
| Colheita Feliz + Suiton | 60 | Sobram 87 |
| Colheita Feliz + Youton / Dissolução | 60 | Sobram 87 |
| Doton + Extração de Minério Básica | 60 | Sobram 87 |
| Doton + Suiton | 60 | Sobram 87 |
| Doton + Youton / Dissolução | 60 | Sobram 87 |
| Experimentos Proíbidos + Forja | 60 | Sobram 87 |
| Experimentos Proíbidos + Ketsuryuugan | 60 | Sobram 87 · exige ketsuryuugan |
| Extração de Minério Básica + Fuuton | 60 | Sobram 87 |
| Extração de Minério Básica + Katon | 60 | Sobram 87 |
| Extração de Minério Básica + Primeiros Socorros | 60 | Sobram 87 |
| Extração de Minério Básica + Raiton | 60 | Sobram 87 |
| Fuuton + Suiton | 60 | Sobram 87 |
| Fuuton + Youton / Dissolução | 60 | Sobram 87 |
| Katon + Suiton | 60 | Sobram 87 |
| Katon + Youton / Dissolução | 60 | Sobram 87 |
| Primeiros Socorros + Suiton | 60 | Sobram 87 |
| Primeiros Socorros + Youton / Dissolução | 60 | Sobram 87 |
| Raiton + Suiton | 60 | Sobram 87 |
| Raiton + Youton / Dissolução | 60 | Sobram 87 |
| Akagan + Experimentos Proíbidos | 65 | Sobram 82 · exige akagan |
| Extração de Minério Básica + Forja | 65 | Sobram 82 |
| Extração de Minério Básica + Ketsuryuugan | 65 | Sobram 82 · exige ketsuryuugan |
| Forja + Suiton | 65 | Sobram 82 |
| Forja + Youton / Dissolução | 65 | Sobram 82 |
| Ketsuryuugan + Suiton | 65 | Sobram 82 · exige ketsuryuugan |
| Ketsuryuugan + Youton / Dissolução | 65 | Sobram 82 · exige ketsuryuugan |
| Akagan + Extração de Minério Básica | 70 | Sobram 77 · exige akagan |
| Akagan + Suiton | 70 | Sobram 77 · exige akagan |
| Akagan + Youton / Dissolução | 70 | Sobram 77 · exige akagan |
| Colheita Feliz + Doton | 70 | Sobram 77 |
| Colheita Feliz + Fuuton | 70 | Sobram 77 |
| Colheita Feliz + Katon | 70 | Sobram 77 |
| Colheita Feliz + Primeiros Socorros | 70 | Sobram 77 |
| Colheita Feliz + Raiton | 70 | Sobram 77 |
| Doton + Fuuton | 70 | Sobram 77 |
| Doton + Katon | 70 | Sobram 77 |
| Doton + Primeiros Socorros | 70 | Sobram 77 |
| Doton + Raiton | 70 | Sobram 77 |
| Essencia Espacial + Futton / Ebulição | 70 | Sobram 77 |
| Futton / Ebulição + essencia da natureza | 70 | Sobram 77 |
| Fuuton + Katon | 70 | Sobram 77 |
| Fuuton + Primeiros Socorros | 70 | Sobram 77 |
| Fuuton + Raiton | 70 | Sobram 77 |
| Katon + Primeiros Socorros | 70 | Sobram 77 |
| Katon + Raiton | 70 | Sobram 77 |
| Primeiros Socorros + Raiton | 70 | Sobram 77 |
| Colheita Feliz + Forja | 75 | Sobram 72 |
| Colheita Feliz + Ketsuryuugan | 75 | Sobram 72 · exige ketsuryuugan |
| Doton + Forja | 75 | Sobram 72 |
| Doton + Ketsuryuugan | 75 | Sobram 72 · exige ketsuryuugan |
| Essencia Espacial + Experimentos Proíbidos | 75 | Sobram 72 |
| Experimentos Proíbidos + essencia da natureza | 75 | Sobram 72 |
| Forja + Fuuton | 75 | Sobram 72 |
| Forja + Katon | 75 | Sobram 72 |
| Forja + Primeiros Socorros | 75 | Sobram 72 |
| Forja + Raiton | 75 | Sobram 72 |
| Fuuton + Ketsuryuugan | 75 | Sobram 72 · exige ketsuryuugan |
| Katon + Ketsuryuugan | 75 | Sobram 72 · exige ketsuryuugan |
| Ketsuryuugan + Primeiros Socorros | 75 | Sobram 72 · exige ketsuryuugan |
| Ketsuryuugan + Raiton | 75 | Sobram 72 · exige ketsuryuugan |
| Akagan + Colheita Feliz | 80 | Sobram 67 · exige akagan |
| Akagan + Doton | 80 | Sobram 67 · exige akagan |
| Akagan + Fuuton | 80 | Sobram 67 · exige akagan |
| Akagan + Katon | 80 | Sobram 67 · exige akagan |
| Akagan + Primeiros Socorros | 80 | Sobram 67 · exige akagan |
| Akagan + Raiton | 80 | Sobram 67 · exige akagan |
| Essencia Espacial + Extração de Minério Básica | 80 | Sobram 67 |
| Essencia Espacial + Suiton | 80 | Sobram 67 |
| Essencia Espacial + Youton / Dissolução | 80 | Sobram 67 |
| Extração de Minério Básica + essencia da natureza | 80 | Sobram 67 |
| Forja + Ketsuryuugan | 80 | Sobram 67 · exige ketsuryuugan |
| Suiton + essencia da natureza | 80 | Sobram 67 |
| Youton / Dissolução + essencia da natureza | 80 | Sobram 67 |
| Akagan + Forja | 85 | Sobram 62 · exige akagan |
| Akagan + Ketsuryuugan | 85 | Sobram 62 · exige akagan, ketsuryuugan |
| Colheita Feliz + Essencia Espacial | 90 | Sobram 57 |
| Colheita Feliz + essencia da natureza | 90 | Sobram 57 |
| Doton + Essencia Espacial | 90 | Sobram 57 |
| Doton + essencia da natureza | 90 | Sobram 57 |
| Essencia Espacial + Fuuton | 90 | Sobram 57 |
| Essencia Espacial + Katon | 90 | Sobram 57 |
| Essencia Espacial + Primeiros Socorros | 90 | Sobram 57 |
| Essencia Espacial + Raiton | 90 | Sobram 57 |
| Fuuton + essencia da natureza | 90 | Sobram 57 |
| Katon + essencia da natureza | 90 | Sobram 57 |
| Primeiros Socorros + essencia da natureza | 90 | Sobram 57 |
| Raiton + essencia da natureza | 90 | Sobram 57 |
| Essencia Espacial + Forja | 95 | Sobram 52 |
| Essencia Espacial + Ketsuryuugan | 95 | Sobram 52 · exige ketsuryuugan |
| Forja + essencia da natureza | 95 | Sobram 52 |
| Ketsuryuugan + essencia da natureza | 95 | Sobram 52 · exige ketsuryuugan |
| Bukijutsu + Futton / Ebulição | 98 | Sobram 49 |
| Akagan + Essencia Espacial | 100 | Sobram 47 · exige akagan |
| Akagan + essencia da natureza | 100 | Sobram 47 · exige akagan |
| Combinação Química Básica + Futton / Ebulição | 100 | Sobram 47 |
| Futton / Ebulição + Shurikenjutsu | 100 | Sobram 47 |
| Bukijutsu + Experimentos Proíbidos | 103 | Sobram 44 |
| Combinação Química Básica + Experimentos Proíbidos | 105 | Sobram 42 |
| Experimentos Proíbidos + Shurikenjutsu | 105 | Sobram 42 |
| Bukijutsu + Extração de Minério Básica | 108 | Sobram 39 |
| Bukijutsu + Suiton | 108 | Sobram 39 |
| Bukijutsu + Youton / Dissolução | 108 | Sobram 39 |
| Combinação Química Básica + Extração de Minério Básica | 110 | Sobram 37 |
| Combinação Química Básica + Suiton | 110 | Sobram 37 |
| Combinação Química Básica + Youton / Dissolução | 110 | Sobram 37 |
| Essencia Espacial + essencia da natureza | 110 | Sobram 37 |
| Extração de Minério Básica + Shurikenjutsu | 110 | Sobram 37 |
| Shurikenjutsu + Suiton | 110 | Sobram 37 |
| Shurikenjutsu + Youton / Dissolução | 110 | Sobram 37 |
| Bukijutsu + Colheita Feliz | 118 | Sobram 29 |
| Bukijutsu + Doton | 118 | Sobram 29 |
| Bukijutsu + Fuuton | 118 | Sobram 29 |
| Bukijutsu + Katon | 118 | Sobram 29 |
| Bukijutsu + Primeiros Socorros | 118 | Sobram 29 |
| Bukijutsu + Raiton | 118 | Sobram 29 |
| Aprimoramentos Fisicos + Futton / Ebulição | 119 | Sobram 28 |
| Colheita Feliz + Combinação Química Básica | 120 | Sobram 27 |
| Colheita Feliz + Shurikenjutsu | 120 | Sobram 27 |
| Combinação Química Básica + Doton | 120 | Sobram 27 |
| Combinação Química Básica + Fuuton | 120 | Sobram 27 |
| Combinação Química Básica + Katon | 120 | Sobram 27 |
| Combinação Química Básica + Primeiros Socorros | 120 | Sobram 27 |
| Combinação Química Básica + Raiton | 120 | Sobram 27 |
| Doton + Shurikenjutsu | 120 | Sobram 27 |
| Fuuton + Shurikenjutsu | 120 | Sobram 27 |
| Katon + Shurikenjutsu | 120 | Sobram 27 |
| Primeiros Socorros + Shurikenjutsu | 120 | Sobram 27 |
| Raiton + Shurikenjutsu | 120 | Sobram 27 |
| Bukijutsu + Forja | 123 | Sobram 24 |
| Bukijutsu + Ketsuryuugan | 123 | Sobram 24 · exige ketsuryuugan |
| Aprimoramentos Fisicos + Experimentos Proíbidos | 124 | Sobram 23 |
| Combinação Química Básica + Forja | 125 | Sobram 22 |
| Combinação Química Básica + Ketsuryuugan | 125 | Sobram 22 · exige ketsuryuugan |
| Forja + Shurikenjutsu | 125 | Sobram 22 |
| Futton / Ebulição + Movimentação ofensiva | 125 | Sobram 22 |
| Ketsuryuugan + Shurikenjutsu | 125 | Sobram 22 · exige ketsuryuugan |
| Akagan + Bukijutsu | 128 | Sobram 19 · exige akagan |
| Aprimoramentos Fisicos + Extração de Minério Básica | 129 | Sobram 18 |
| Aprimoramentos Fisicos + Suiton | 129 | Sobram 18 |
| Aprimoramentos Fisicos + Youton / Dissolução | 129 | Sobram 18 |
| Akagan + Combinação Química Básica | 130 | Sobram 17 · exige akagan |
| Akagan + Shurikenjutsu | 130 | Sobram 17 · exige akagan |
| Bukijutsu + essencia da natureza | 130 | Sobram 17 |
| Experimentos Proíbidos + Movimentação ofensiva | 130 | Sobram 17 |
| Extração de Minério Básica + Movimentação ofensiva | 135 | Sobram 12 |
| Movimentação ofensiva + Suiton | 135 | Sobram 12 |
| Movimentação ofensiva + Youton / Dissolução | 135 | Sobram 12 |
| Shurikenjutsu + essencia da natureza | 135 | Sobram 12 |
| Futton / Ebulição + Movimentação Defensiva | 136 | Sobram 11 |
| Bukijutsu + Essencia Espacial | 138 | Sobram 9 |
| Aprimoramentos Fisicos + Colheita Feliz | 139 | Sobram 8 |
| Aprimoramentos Fisicos + Doton | 139 | Sobram 8 |
| Aprimoramentos Fisicos + Fuuton | 139 | Sobram 8 |
| Aprimoramentos Fisicos + Katon | 139 | Sobram 8 |
| Aprimoramentos Fisicos + Primeiros Socorros | 139 | Sobram 8 |
| Aprimoramentos Fisicos + Raiton | 139 | Sobram 8 |
| Combinação Química Básica + Essencia Espacial | 140 | Sobram 7 |
| Combinação Química Básica + essencia da natureza | 140 | Sobram 7 |
| Essencia Espacial + Shurikenjutsu | 140 | Sobram 7 |
| Experimentos Proíbidos + Movimentação Defensiva | 141 | Sobram 6 |
| Aprimoramentos Fisicos + Forja | 144 | Sobram 3 |
| Aprimoramentos Fisicos + Ketsuryuugan | 144 | Sobram 3 · exige ketsuryuugan |
| Colheita Feliz + Movimentação ofensiva | 145 | Sobram 2 |
| Doton + Movimentação ofensiva | 145 | Sobram 2 |
| Fuuton + Movimentação ofensiva | 145 | Sobram 2 |
| Katon + Movimentação ofensiva | 145 | Sobram 2 |
| Movimentação ofensiva + Primeiros Socorros | 145 | Sobram 2 |
| Movimentação ofensiva + Raiton | 145 | Sobram 2 |
| Extração de Minério Básica + Movimentação Defensiva | 146 | Sobram 1 |
| Movimentação Defensiva + Suiton | 146 | Sobram 1 |
| Movimentação Defensiva + Youton / Dissolução | 146 | Sobram 1 |
| Experimentos Proíbidos + Extração de Minério Básica + Futton / Ebulição | 60 | Sobram 87 |
| Experimentos Proíbidos + Futton / Ebulição + Suiton | 60 | Sobram 87 |
| Experimentos Proíbidos + Futton / Ebulição + Youton / Dissolução | 60 | Sobram 87 |
| Extração de Minério Básica + Futton / Ebulição + Suiton | 65 | Sobram 82 |
| Extração de Minério Básica + Futton / Ebulição + Youton / Dissolução | 65 | Sobram 82 |
| Futton / Ebulição + Suiton + Youton / Dissolução | 65 | Sobram 82 |
| Colheita Feliz + Experimentos Proíbidos + Futton / Ebulição | 70 | Sobram 77 |
| Doton + Experimentos Proíbidos + Futton / Ebulição | 70 | Sobram 77 |
| Experimentos Proíbidos + Extração de Minério Básica + Suiton | 70 | Sobram 77 |
| Experimentos Proíbidos + Extração de Minério Básica + Youton / Dissolução | 70 | Sobram 77 |
| Experimentos Proíbidos + Futton / Ebulição + Fuuton | 70 | Sobram 77 |
| Experimentos Proíbidos + Futton / Ebulição + Katon | 70 | Sobram 77 |
| Experimentos Proíbidos + Futton / Ebulição + Primeiros Socorros | 70 | Sobram 77 |
| Experimentos Proíbidos + Futton / Ebulição + Raiton | 70 | Sobram 77 |
| Experimentos Proíbidos + Suiton + Youton / Dissolução | 70 | Sobram 77 |
| Colheita Feliz + Extração de Minério Básica + Futton / Ebulição | 75 | Sobram 72 |
| Colheita Feliz + Futton / Ebulição + Suiton | 75 | Sobram 72 |
| Colheita Feliz + Futton / Ebulição + Youton / Dissolução | 75 | Sobram 72 |
| Doton + Extração de Minério Básica + Futton / Ebulição | 75 | Sobram 72 |
| Doton + Futton / Ebulição + Suiton | 75 | Sobram 72 |
| Doton + Futton / Ebulição + Youton / Dissolução | 75 | Sobram 72 |
| Experimentos Proíbidos + Forja + Futton / Ebulição | 75 | Sobram 72 |
| Experimentos Proíbidos + Futton / Ebulição + Ketsuryuugan | 75 | Sobram 72 · exige ketsuryuugan |
| Extração de Minério Básica + Futton / Ebulição + Fuuton | 75 | Sobram 72 |
| Extração de Minério Básica + Futton / Ebulição + Katon | 75 | Sobram 72 |
| Extração de Minério Básica + Futton / Ebulição + Primeiros Socorros | 75 | Sobram 72 |
| Extração de Minério Básica + Futton / Ebulição + Raiton | 75 | Sobram 72 |
| Extração de Minério Básica + Suiton + Youton / Dissolução | 75 | Sobram 72 |
| Futton / Ebulição + Fuuton + Suiton | 75 | Sobram 72 |
| Futton / Ebulição + Fuuton + Youton / Dissolução | 75 | Sobram 72 |
| Futton / Ebulição + Katon + Suiton | 75 | Sobram 72 |
| Futton / Ebulição + Katon + Youton / Dissolução | 75 | Sobram 72 |
| Futton / Ebulição + Primeiros Socorros + Suiton | 75 | Sobram 72 |
| Futton / Ebulição + Primeiros Socorros + Youton / Dissolução | 75 | Sobram 72 |
| Futton / Ebulição + Raiton + Suiton | 75 | Sobram 72 |
| Futton / Ebulição + Raiton + Youton / Dissolução | 75 | Sobram 72 |
| Akagan + Experimentos Proíbidos + Futton / Ebulição | 80 | Sobram 67 · exige akagan |
| Colheita Feliz + Experimentos Proíbidos + Extração de Minério Básica | 80 | Sobram 67 |
| Colheita Feliz + Experimentos Proíbidos + Suiton | 80 | Sobram 67 |
| Colheita Feliz + Experimentos Proíbidos + Youton / Dissolução | 80 | Sobram 67 |
| Doton + Experimentos Proíbidos + Extração de Minério Básica | 80 | Sobram 67 |
| Doton + Experimentos Proíbidos + Suiton | 80 | Sobram 67 |
| Doton + Experimentos Proíbidos + Youton / Dissolução | 80 | Sobram 67 |
| Experimentos Proíbidos + Extração de Minério Básica + Fuuton | 80 | Sobram 67 |
| Experimentos Proíbidos + Extração de Minério Básica + Katon | 80 | Sobram 67 |
| Experimentos Proíbidos + Extração de Minério Básica + Primeiros Socorros | 80 | Sobram 67 |
| Experimentos Proíbidos + Extração de Minério Básica + Raiton | 80 | Sobram 67 |
| Experimentos Proíbidos + Fuuton + Suiton | 80 | Sobram 67 |
| Experimentos Proíbidos + Fuuton + Youton / Dissolução | 80 | Sobram 67 |
| Experimentos Proíbidos + Katon + Suiton | 80 | Sobram 67 |
| Experimentos Proíbidos + Katon + Youton / Dissolução | 80 | Sobram 67 |
| Experimentos Proíbidos + Primeiros Socorros + Suiton | 80 | Sobram 67 |
| Experimentos Proíbidos + Primeiros Socorros + Youton / Dissolução | 80 | Sobram 67 |
| Experimentos Proíbidos + Raiton + Suiton | 80 | Sobram 67 |
| Experimentos Proíbidos + Raiton + Youton / Dissolução | 80 | Sobram 67 |
| Extração de Minério Básica + Forja + Futton / Ebulição | 80 | Sobram 67 |
| Extração de Minério Básica + Futton / Ebulição + Ketsuryuugan | 80 | Sobram 67 · exige ketsuryuugan |
| Forja + Futton / Ebulição + Suiton | 80 | Sobram 67 |
| Forja + Futton / Ebulição + Youton / Dissolução | 80 | Sobram 67 |
| Futton / Ebulição + Ketsuryuugan + Suiton | 80 | Sobram 67 · exige ketsuryuugan |
| Futton / Ebulição + Ketsuryuugan + Youton / Dissolução | 80 | Sobram 67 · exige ketsuryuugan |
| Akagan + Extração de Minério Básica + Futton / Ebulição | 85 | Sobram 62 · exige akagan |
| Akagan + Futton / Ebulição + Suiton | 85 | Sobram 62 · exige akagan |
| Akagan + Futton / Ebulição + Youton / Dissolução | 85 | Sobram 62 · exige akagan |
| Colheita Feliz + Doton + Futton / Ebulição | 85 | Sobram 62 |
| Colheita Feliz + Extração de Minério Básica + Suiton | 85 | Sobram 62 |
| Colheita Feliz + Extração de Minério Básica + Youton / Dissolução | 85 | Sobram 62 |
| Colheita Feliz + Futton / Ebulição + Fuuton | 85 | Sobram 62 |
| Colheita Feliz + Futton / Ebulição + Katon | 85 | Sobram 62 |
| Colheita Feliz + Futton / Ebulição + Primeiros Socorros | 85 | Sobram 62 |
| Colheita Feliz + Futton / Ebulição + Raiton | 85 | Sobram 62 |
| Colheita Feliz + Suiton + Youton / Dissolução | 85 | Sobram 62 |
| Doton + Extração de Minério Básica + Suiton | 85 | Sobram 62 |
| Doton + Extração de Minério Básica + Youton / Dissolução | 85 | Sobram 62 |
| Doton + Futton / Ebulição + Fuuton | 85 | Sobram 62 |
| Doton + Futton / Ebulição + Katon | 85 | Sobram 62 |
| Doton + Futton / Ebulição + Primeiros Socorros | 85 | Sobram 62 |
| Doton + Futton / Ebulição + Raiton | 85 | Sobram 62 |
| Doton + Suiton + Youton / Dissolução | 85 | Sobram 62 |
| Experimentos Proíbidos + Extração de Minério Básica + Forja | 85 | Sobram 62 |
| Experimentos Proíbidos + Extração de Minério Básica + Ketsuryuugan | 85 | Sobram 62 · exige ketsuryuugan |
| Experimentos Proíbidos + Forja + Suiton | 85 | Sobram 62 |
| Experimentos Proíbidos + Forja + Youton / Dissolução | 85 | Sobram 62 |
| Experimentos Proíbidos + Ketsuryuugan + Suiton | 85 | Sobram 62 · exige ketsuryuugan |
| Experimentos Proíbidos + Ketsuryuugan + Youton / Dissolução | 85 | Sobram 62 · exige ketsuryuugan |
| Extração de Minério Básica + Fuuton + Suiton | 85 | Sobram 62 |
| Extração de Minério Básica + Fuuton + Youton / Dissolução | 85 | Sobram 62 |
| Extração de Minério Básica + Katon + Suiton | 85 | Sobram 62 |
| Extração de Minério Básica + Katon + Youton / Dissolução | 85 | Sobram 62 |
| Extração de Minério Básica + Primeiros Socorros + Suiton | 85 | Sobram 62 |
| Extração de Minério Básica + Primeiros Socorros + Youton / Dissolução | 85 | Sobram 62 |
| Extração de Minério Básica + Raiton + Suiton | 85 | Sobram 62 |
| Extração de Minério Básica + Raiton + Youton / Dissolução | 85 | Sobram 62 |
| Futton / Ebulição + Fuuton + Katon | 85 | Sobram 62 |
| Futton / Ebulição + Fuuton + Primeiros Socorros | 85 | Sobram 62 |
| Futton / Ebulição + Fuuton + Raiton | 85 | Sobram 62 |
| Futton / Ebulição + Katon + Primeiros Socorros | 85 | Sobram 62 |
| Futton / Ebulição + Katon + Raiton | 85 | Sobram 62 |
| Futton / Ebulição + Primeiros Socorros + Raiton | 85 | Sobram 62 |
| Fuuton + Suiton + Youton / Dissolução | 85 | Sobram 62 |
| Katon + Suiton + Youton / Dissolução | 85 | Sobram 62 |
| Primeiros Socorros + Suiton + Youton / Dissolução | 85 | Sobram 62 |
| Raiton + Suiton + Youton / Dissolução | 85 | Sobram 62 |
| Akagan + Experimentos Proíbidos + Extração de Minério Básica | 90 | Sobram 57 · exige akagan |
| Akagan + Experimentos Proíbidos + Suiton | 90 | Sobram 57 · exige akagan |
| Akagan + Experimentos Proíbidos + Youton / Dissolução | 90 | Sobram 57 · exige akagan |
| Colheita Feliz + Doton + Experimentos Proíbidos | 90 | Sobram 57 |
| Colheita Feliz + Experimentos Proíbidos + Fuuton | 90 | Sobram 57 |
| Colheita Feliz + Experimentos Proíbidos + Katon | 90 | Sobram 57 |
| Colheita Feliz + Experimentos Proíbidos + Primeiros Socorros | 90 | Sobram 57 |
| Colheita Feliz + Experimentos Proíbidos + Raiton | 90 | Sobram 57 |
| Colheita Feliz + Forja + Futton / Ebulição | 90 | Sobram 57 |
| Colheita Feliz + Futton / Ebulição + Ketsuryuugan | 90 | Sobram 57 · exige ketsuryuugan |
| Doton + Experimentos Proíbidos + Fuuton | 90 | Sobram 57 |
| Doton + Experimentos Proíbidos + Katon | 90 | Sobram 57 |
| Doton + Experimentos Proíbidos + Primeiros Socorros | 90 | Sobram 57 |
| Doton + Experimentos Proíbidos + Raiton | 90 | Sobram 57 |
| Doton + Forja + Futton / Ebulição | 90 | Sobram 57 |
| Doton + Futton / Ebulição + Ketsuryuugan | 90 | Sobram 57 · exige ketsuryuugan |
| Essencia Espacial + Experimentos Proíbidos + Futton / Ebulição | 90 | Sobram 57 |
| Experimentos Proíbidos + Futton / Ebulição + essencia da natureza | 90 | Sobram 57 |
| Experimentos Proíbidos + Fuuton + Katon | 90 | Sobram 57 |
| Experimentos Proíbidos + Fuuton + Primeiros Socorros | 90 | Sobram 57 |
| Experimentos Proíbidos + Fuuton + Raiton | 90 | Sobram 57 |
| Experimentos Proíbidos + Katon + Primeiros Socorros | 90 | Sobram 57 |
| Experimentos Proíbidos + Katon + Raiton | 90 | Sobram 57 |
| Experimentos Proíbidos + Primeiros Socorros + Raiton | 90 | Sobram 57 |
| Extração de Minério Básica + Forja + Suiton | 90 | Sobram 57 |
| Extração de Minério Básica + Forja + Youton / Dissolução | 90 | Sobram 57 |
| Extração de Minério Básica + Ketsuryuugan + Suiton | 90 | Sobram 57 · exige ketsuryuugan |
| Extração de Minério Básica + Ketsuryuugan + Youton / Dissolução | 90 | Sobram 57 · exige ketsuryuugan |
| Forja + Futton / Ebulição + Fuuton | 90 | Sobram 57 |
| Forja + Futton / Ebulição + Katon | 90 | Sobram 57 |
| Forja + Futton / Ebulição + Primeiros Socorros | 90 | Sobram 57 |
| Forja + Futton / Ebulição + Raiton | 90 | Sobram 57 |
| Forja + Suiton + Youton / Dissolução | 90 | Sobram 57 |
| Futton / Ebulição + Fuuton + Ketsuryuugan | 90 | Sobram 57 · exige ketsuryuugan |
| Futton / Ebulição + Katon + Ketsuryuugan | 90 | Sobram 57 · exige ketsuryuugan |
| Futton / Ebulição + Ketsuryuugan + Primeiros Socorros | 90 | Sobram 57 · exige ketsuryuugan |
| Futton / Ebulição + Ketsuryuugan + Raiton | 90 | Sobram 57 · exige ketsuryuugan |
| Ketsuryuugan + Suiton + Youton / Dissolução | 90 | Sobram 57 · exige ketsuryuugan |
| Akagan + Colheita Feliz + Futton / Ebulição | 95 | Sobram 52 · exige akagan |
| Akagan + Doton + Futton / Ebulição | 95 | Sobram 52 · exige akagan |
| Akagan + Extração de Minério Básica + Suiton | 95 | Sobram 52 · exige akagan |
| Akagan + Extração de Minério Básica + Youton / Dissolução | 95 | Sobram 52 · exige akagan |
| Akagan + Futton / Ebulição + Fuuton | 95 | Sobram 52 · exige akagan |
| Akagan + Futton / Ebulição + Katon | 95 | Sobram 52 · exige akagan |
| Akagan + Futton / Ebulição + Primeiros Socorros | 95 | Sobram 52 · exige akagan |
| Akagan + Futton / Ebulição + Raiton | 95 | Sobram 52 · exige akagan |
| Akagan + Suiton + Youton / Dissolução | 95 | Sobram 52 · exige akagan |
| Colheita Feliz + Doton + Extração de Minério Básica | 95 | Sobram 52 |
| Colheita Feliz + Doton + Suiton | 95 | Sobram 52 |
| Colheita Feliz + Doton + Youton / Dissolução | 95 | Sobram 52 |
| Colheita Feliz + Experimentos Proíbidos + Forja | 95 | Sobram 52 |
| Colheita Feliz + Experimentos Proíbidos + Ketsuryuugan | 95 | Sobram 52 · exige ketsuryuugan |
| Colheita Feliz + Extração de Minério Básica + Fuuton | 95 | Sobram 52 |
| Colheita Feliz + Extração de Minério Básica + Katon | 95 | Sobram 52 |
| Colheita Feliz + Extração de Minério Básica + Primeiros Socorros | 95 | Sobram 52 |
| Colheita Feliz + Extração de Minério Básica + Raiton | 95 | Sobram 52 |
| Colheita Feliz + Fuuton + Suiton | 95 | Sobram 52 |
| Colheita Feliz + Fuuton + Youton / Dissolução | 95 | Sobram 52 |
| Colheita Feliz + Katon + Suiton | 95 | Sobram 52 |
| Colheita Feliz + Katon + Youton / Dissolução | 95 | Sobram 52 |
| Colheita Feliz + Primeiros Socorros + Suiton | 95 | Sobram 52 |
| Colheita Feliz + Primeiros Socorros + Youton / Dissolução | 95 | Sobram 52 |
| Colheita Feliz + Raiton + Suiton | 95 | Sobram 52 |
| Colheita Feliz + Raiton + Youton / Dissolução | 95 | Sobram 52 |
| Doton + Experimentos Proíbidos + Forja | 95 | Sobram 52 |
| Doton + Experimentos Proíbidos + Ketsuryuugan | 95 | Sobram 52 · exige ketsuryuugan |
| Doton + Extração de Minério Básica + Fuuton | 95 | Sobram 52 |
| Doton + Extração de Minério Básica + Katon | 95 | Sobram 52 |
| Doton + Extração de Minério Básica + Primeiros Socorros | 95 | Sobram 52 |
| Doton + Extração de Minério Básica + Raiton | 95 | Sobram 52 |
| Doton + Fuuton + Suiton | 95 | Sobram 52 |
| Doton + Fuuton + Youton / Dissolução | 95 | Sobram 52 |
| Doton + Katon + Suiton | 95 | Sobram 52 |
| Doton + Katon + Youton / Dissolução | 95 | Sobram 52 |
| Doton + Primeiros Socorros + Suiton | 95 | Sobram 52 |
| Doton + Primeiros Socorros + Youton / Dissolução | 95 | Sobram 52 |
| Doton + Raiton + Suiton | 95 | Sobram 52 |
| Doton + Raiton + Youton / Dissolução | 95 | Sobram 52 |
| Essencia Espacial + Extração de Minério Básica + Futton / Ebulição | 95 | Sobram 52 |
| Essencia Espacial + Futton / Ebulição + Suiton | 95 | Sobram 52 |
| Essencia Espacial + Futton / Ebulição + Youton / Dissolução | 95 | Sobram 52 |
| Experimentos Proíbidos + Forja + Fuuton | 95 | Sobram 52 |
| Experimentos Proíbidos + Forja + Katon | 95 | Sobram 52 |
| Experimentos Proíbidos + Forja + Primeiros Socorros | 95 | Sobram 52 |
| Experimentos Proíbidos + Forja + Raiton | 95 | Sobram 52 |
| Experimentos Proíbidos + Fuuton + Ketsuryuugan | 95 | Sobram 52 · exige ketsuryuugan |
| Experimentos Proíbidos + Katon + Ketsuryuugan | 95 | Sobram 52 · exige ketsuryuugan |
| Experimentos Proíbidos + Ketsuryuugan + Primeiros Socorros | 95 | Sobram 52 · exige ketsuryuugan |
| Experimentos Proíbidos + Ketsuryuugan + Raiton | 95 | Sobram 52 · exige ketsuryuugan |
| Extração de Minério Básica + Futton / Ebulição + essencia da natureza | 95 | Sobram 52 |
| Extração de Minério Básica + Fuuton + Katon | 95 | Sobram 52 |
| Extração de Minério Básica + Fuuton + Primeiros Socorros | 95 | Sobram 52 |
| Extração de Minério Básica + Fuuton + Raiton | 95 | Sobram 52 |
| Extração de Minério Básica + Katon + Primeiros Socorros | 95 | Sobram 52 |
| Extração de Minério Básica + Katon + Raiton | 95 | Sobram 52 |
| Extração de Minério Básica + Primeiros Socorros + Raiton | 95 | Sobram 52 |
| Forja + Futton / Ebulição + Ketsuryuugan | 95 | Sobram 52 · exige ketsuryuugan |
| Futton / Ebulição + Suiton + essencia da natureza | 95 | Sobram 52 |
| Futton / Ebulição + Youton / Dissolução + essencia da natureza | 95 | Sobram 52 |
| Fuuton + Katon + Suiton | 95 | Sobram 52 |
| Fuuton + Katon + Youton / Dissolução | 95 | Sobram 52 |
| Fuuton + Primeiros Socorros + Suiton | 95 | Sobram 52 |
| Fuuton + Primeiros Socorros + Youton / Dissolução | 95 | Sobram 52 |
| Fuuton + Raiton + Suiton | 95 | Sobram 52 |
| Fuuton + Raiton + Youton / Dissolução | 95 | Sobram 52 |
| Katon + Primeiros Socorros + Suiton | 95 | Sobram 52 |
| Katon + Primeiros Socorros + Youton / Dissolução | 95 | Sobram 52 |
| Katon + Raiton + Suiton | 95 | Sobram 52 |
| Katon + Raiton + Youton / Dissolução | 95 | Sobram 52 |
| Primeiros Socorros + Raiton + Suiton | 95 | Sobram 52 |
| Primeiros Socorros + Raiton + Youton / Dissolução | 95 | Sobram 52 |
| Akagan + Colheita Feliz + Experimentos Proíbidos | 100 | Sobram 47 · exige akagan |
| Akagan + Doton + Experimentos Proíbidos | 100 | Sobram 47 · exige akagan |
| Akagan + Experimentos Proíbidos + Fuuton | 100 | Sobram 47 · exige akagan |
| Akagan + Experimentos Proíbidos + Katon | 100 | Sobram 47 · exige akagan |
| Akagan + Experimentos Proíbidos + Primeiros Socorros | 100 | Sobram 47 · exige akagan |
| Akagan + Experimentos Proíbidos + Raiton | 100 | Sobram 47 · exige akagan |
| Akagan + Forja + Futton / Ebulição | 100 | Sobram 47 · exige akagan |
| Akagan + Futton / Ebulição + Ketsuryuugan | 100 | Sobram 47 · exige akagan, ketsuryuugan |
| Colheita Feliz + Extração de Minério Básica + Forja | 100 | Sobram 47 |
| Colheita Feliz + Extração de Minério Básica + Ketsuryuugan | 100 | Sobram 47 · exige ketsuryuugan |
| Colheita Feliz + Forja + Suiton | 100 | Sobram 47 |
| Colheita Feliz + Forja + Youton / Dissolução | 100 | Sobram 47 |
| Colheita Feliz + Ketsuryuugan + Suiton | 100 | Sobram 47 · exige ketsuryuugan |
| Colheita Feliz + Ketsuryuugan + Youton / Dissolução | 100 | Sobram 47 · exige ketsuryuugan |
| Doton + Extração de Minério Básica + Forja | 100 | Sobram 47 |
| Doton + Extração de Minério Básica + Ketsuryuugan | 100 | Sobram 47 · exige ketsuryuugan |
| Doton + Forja + Suiton | 100 | Sobram 47 |
| Doton + Forja + Youton / Dissolução | 100 | Sobram 47 |
| Doton + Ketsuryuugan + Suiton | 100 | Sobram 47 · exige ketsuryuugan |
| Doton + Ketsuryuugan + Youton / Dissolução | 100 | Sobram 47 · exige ketsuryuugan |
| Essencia Espacial + Experimentos Proíbidos + Extração de Minério Básica | 100 | Sobram 47 |
| Essencia Espacial + Experimentos Proíbidos + Suiton | 100 | Sobram 47 |
| Essencia Espacial + Experimentos Proíbidos + Youton / Dissolução | 100 | Sobram 47 |
| Experimentos Proíbidos + Extração de Minério Básica + essencia da natureza | 100 | Sobram 47 |
| Experimentos Proíbidos + Forja + Ketsuryuugan | 100 | Sobram 47 · exige ketsuryuugan |
| Experimentos Proíbidos + Suiton + essencia da natureza | 100 | Sobram 47 |
| Experimentos Proíbidos + Youton / Dissolução + essencia da natureza | 100 | Sobram 47 |
| Extração de Minério Básica + Forja + Fuuton | 100 | Sobram 47 |
| Extração de Minério Básica + Forja + Katon | 100 | Sobram 47 |
| Extração de Minério Básica + Forja + Primeiros Socorros | 100 | Sobram 47 |
| Extração de Minério Básica + Forja + Raiton | 100 | Sobram 47 |
| Extração de Minério Básica + Fuuton + Ketsuryuugan | 100 | Sobram 47 · exige ketsuryuugan |
| Extração de Minério Básica + Katon + Ketsuryuugan | 100 | Sobram 47 · exige ketsuryuugan |
| Extração de Minério Básica + Ketsuryuugan + Primeiros Socorros | 100 | Sobram 47 · exige ketsuryuugan |
| Extração de Minério Básica + Ketsuryuugan + Raiton | 100 | Sobram 47 · exige ketsuryuugan |
| Forja + Fuuton + Suiton | 100 | Sobram 47 |
| Forja + Fuuton + Youton / Dissolução | 100 | Sobram 47 |
| Forja + Katon + Suiton | 100 | Sobram 47 |
| Forja + Katon + Youton / Dissolução | 100 | Sobram 47 |
| Forja + Primeiros Socorros + Suiton | 100 | Sobram 47 |
| Forja + Primeiros Socorros + Youton / Dissolução | 100 | Sobram 47 |
| Forja + Raiton + Suiton | 100 | Sobram 47 |
| Forja + Raiton + Youton / Dissolução | 100 | Sobram 47 |
| Fuuton + Ketsuryuugan + Suiton | 100 | Sobram 47 · exige ketsuryuugan |
| Fuuton + Ketsuryuugan + Youton / Dissolução | 100 | Sobram 47 · exige ketsuryuugan |
| Katon + Ketsuryuugan + Suiton | 100 | Sobram 47 · exige ketsuryuugan |
| Katon + Ketsuryuugan + Youton / Dissolução | 100 | Sobram 47 · exige ketsuryuugan |
| Ketsuryuugan + Primeiros Socorros + Suiton | 100 | Sobram 47 · exige ketsuryuugan |
| Ketsuryuugan + Primeiros Socorros + Youton / Dissolução | 100 | Sobram 47 · exige ketsuryuugan |
| Ketsuryuugan + Raiton + Suiton | 100 | Sobram 47 · exige ketsuryuugan |
| Ketsuryuugan + Raiton + Youton / Dissolução | 100 | Sobram 47 · exige ketsuryuugan |
| Akagan + Colheita Feliz + Extração de Minério Básica | 105 | Sobram 42 · exige akagan |
| Akagan + Colheita Feliz + Suiton | 105 | Sobram 42 · exige akagan |
| Akagan + Colheita Feliz + Youton / Dissolução | 105 | Sobram 42 · exige akagan |
| Akagan + Doton + Extração de Minério Básica | 105 | Sobram 42 · exige akagan |
| Akagan + Doton + Suiton | 105 | Sobram 42 · exige akagan |
| Akagan + Doton + Youton / Dissolução | 105 | Sobram 42 · exige akagan |
| Akagan + Experimentos Proíbidos + Forja | 105 | Sobram 42 · exige akagan |
| Akagan + Experimentos Proíbidos + Ketsuryuugan | 105 | Sobram 42 · exige akagan, ketsuryuugan |
| Akagan + Extração de Minério Básica + Fuuton | 105 | Sobram 42 · exige akagan |
| Akagan + Extração de Minério Básica + Katon | 105 | Sobram 42 · exige akagan |
| Akagan + Extração de Minério Básica + Primeiros Socorros | 105 | Sobram 42 · exige akagan |
| Akagan + Extração de Minério Básica + Raiton | 105 | Sobram 42 · exige akagan |
| Akagan + Fuuton + Suiton | 105 | Sobram 42 · exige akagan |
| Akagan + Fuuton + Youton / Dissolução | 105 | Sobram 42 · exige akagan |
| Akagan + Katon + Suiton | 105 | Sobram 42 · exige akagan |
| Akagan + Katon + Youton / Dissolução | 105 | Sobram 42 · exige akagan |
| Akagan + Primeiros Socorros + Suiton | 105 | Sobram 42 · exige akagan |
| Akagan + Primeiros Socorros + Youton / Dissolução | 105 | Sobram 42 · exige akagan |
| Akagan + Raiton + Suiton | 105 | Sobram 42 · exige akagan |
| Akagan + Raiton + Youton / Dissolução | 105 | Sobram 42 · exige akagan |
| Colheita Feliz + Doton + Fuuton | 105 | Sobram 42 |
| Colheita Feliz + Doton + Katon | 105 | Sobram 42 |
| Colheita Feliz + Doton + Primeiros Socorros | 105 | Sobram 42 |
| Colheita Feliz + Doton + Raiton | 105 | Sobram 42 |
| Colheita Feliz + Essencia Espacial + Futton / Ebulição | 105 | Sobram 42 |
| Colheita Feliz + Futton / Ebulição + essencia da natureza | 105 | Sobram 42 |
| Colheita Feliz + Fuuton + Katon | 105 | Sobram 42 |
| Colheita Feliz + Fuuton + Primeiros Socorros | 105 | Sobram 42 |
| Colheita Feliz + Fuuton + Raiton | 105 | Sobram 42 |
| Colheita Feliz + Katon + Primeiros Socorros | 105 | Sobram 42 |
| Colheita Feliz + Katon + Raiton | 105 | Sobram 42 |
| Colheita Feliz + Primeiros Socorros + Raiton | 105 | Sobram 42 |
| Doton + Essencia Espacial + Futton / Ebulição | 105 | Sobram 42 |
| Doton + Futton / Ebulição + essencia da natureza | 105 | Sobram 42 |
| Doton + Fuuton + Katon | 105 | Sobram 42 |
| Doton + Fuuton + Primeiros Socorros | 105 | Sobram 42 |
| Doton + Fuuton + Raiton | 105 | Sobram 42 |
| Doton + Katon + Primeiros Socorros | 105 | Sobram 42 |
| Doton + Katon + Raiton | 105 | Sobram 42 |
| Doton + Primeiros Socorros + Raiton | 105 | Sobram 42 |
| Essencia Espacial + Extração de Minério Básica + Suiton | 105 | Sobram 42 |
| Essencia Espacial + Extração de Minério Básica + Youton / Dissolução | 105 | Sobram 42 |
| Essencia Espacial + Futton / Ebulição + Fuuton | 105 | Sobram 42 |
| Essencia Espacial + Futton / Ebulição + Katon | 105 | Sobram 42 |
| Essencia Espacial + Futton / Ebulição + Primeiros Socorros | 105 | Sobram 42 |
| Essencia Espacial + Futton / Ebulição + Raiton | 105 | Sobram 42 |
| Essencia Espacial + Suiton + Youton / Dissolução | 105 | Sobram 42 |
| Extração de Minério Básica + Forja + Ketsuryuugan | 105 | Sobram 42 · exige ketsuryuugan |
| Extração de Minério Básica + Suiton + essencia da natureza | 105 | Sobram 42 |
| Extração de Minério Básica + Youton / Dissolução + essencia da natureza | 105 | Sobram 42 |
| Forja + Ketsuryuugan + Suiton | 105 | Sobram 42 · exige ketsuryuugan |
| Forja + Ketsuryuugan + Youton / Dissolução | 105 | Sobram 42 · exige ketsuryuugan |
| Futton / Ebulição + Fuuton + essencia da natureza | 105 | Sobram 42 |
| Futton / Ebulição + Katon + essencia da natureza | 105 | Sobram 42 |
| Futton / Ebulição + Primeiros Socorros + essencia da natureza | 105 | Sobram 42 |
| Futton / Ebulição + Raiton + essencia da natureza | 105 | Sobram 42 |
| Fuuton + Katon + Primeiros Socorros | 105 | Sobram 42 |
| Fuuton + Katon + Raiton | 105 | Sobram 42 |
| Fuuton + Primeiros Socorros + Raiton | 105 | Sobram 42 |
| Katon + Primeiros Socorros + Raiton | 105 | Sobram 42 |
| Suiton + Youton / Dissolução + essencia da natureza | 105 | Sobram 42 |
| Akagan + Extração de Minério Básica + Forja | 110 | Sobram 37 · exige akagan |
| Akagan + Extração de Minério Básica + Ketsuryuugan | 110 | Sobram 37 · exige akagan, ketsuryuugan |
| Akagan + Forja + Suiton | 110 | Sobram 37 · exige akagan |
| Akagan + Forja + Youton / Dissolução | 110 | Sobram 37 · exige akagan |
| Akagan + Ketsuryuugan + Suiton | 110 | Sobram 37 · exige akagan, ketsuryuugan |
| Akagan + Ketsuryuugan + Youton / Dissolução | 110 | Sobram 37 · exige akagan, ketsuryuugan |
| Colheita Feliz + Doton + Forja | 110 | Sobram 37 |
| Colheita Feliz + Doton + Ketsuryuugan | 110 | Sobram 37 · exige ketsuryuugan |
| Colheita Feliz + Essencia Espacial + Experimentos Proíbidos | 110 | Sobram 37 |
| Colheita Feliz + Experimentos Proíbidos + essencia da natureza | 110 | Sobram 37 |
| Colheita Feliz + Forja + Fuuton | 110 | Sobram 37 |
| Colheita Feliz + Forja + Katon | 110 | Sobram 37 |
| Colheita Feliz + Forja + Primeiros Socorros | 110 | Sobram 37 |
| Colheita Feliz + Forja + Raiton | 110 | Sobram 37 |
| Colheita Feliz + Fuuton + Ketsuryuugan | 110 | Sobram 37 · exige ketsuryuugan |
| Colheita Feliz + Katon + Ketsuryuugan | 110 | Sobram 37 · exige ketsuryuugan |
| Colheita Feliz + Ketsuryuugan + Primeiros Socorros | 110 | Sobram 37 · exige ketsuryuugan |
| Colheita Feliz + Ketsuryuugan + Raiton | 110 | Sobram 37 · exige ketsuryuugan |
| Doton + Essencia Espacial + Experimentos Proíbidos | 110 | Sobram 37 |
| Doton + Experimentos Proíbidos + essencia da natureza | 110 | Sobram 37 |
| Doton + Forja + Fuuton | 110 | Sobram 37 |
| Doton + Forja + Katon | 110 | Sobram 37 |
| Doton + Forja + Primeiros Socorros | 110 | Sobram 37 |
| Doton + Forja + Raiton | 110 | Sobram 37 |
| Doton + Fuuton + Ketsuryuugan | 110 | Sobram 37 · exige ketsuryuugan |
| Doton + Katon + Ketsuryuugan | 110 | Sobram 37 · exige ketsuryuugan |
| Doton + Ketsuryuugan + Primeiros Socorros | 110 | Sobram 37 · exige ketsuryuugan |
| Doton + Ketsuryuugan + Raiton | 110 | Sobram 37 · exige ketsuryuugan |
| Essencia Espacial + Experimentos Proíbidos + Fuuton | 110 | Sobram 37 |
| Essencia Espacial + Experimentos Proíbidos + Katon | 110 | Sobram 37 |
| Essencia Espacial + Experimentos Proíbidos + Primeiros Socorros | 110 | Sobram 37 |
| Essencia Espacial + Experimentos Proíbidos + Raiton | 110 | Sobram 37 |
| Essencia Espacial + Forja + Futton / Ebulição | 110 | Sobram 37 |
| Essencia Espacial + Futton / Ebulição + Ketsuryuugan | 110 | Sobram 37 · exige ketsuryuugan |
| Experimentos Proíbidos + Fuuton + essencia da natureza | 110 | Sobram 37 |
| Experimentos Proíbidos + Katon + essencia da natureza | 110 | Sobram 37 |
| Experimentos Proíbidos + Primeiros Socorros + essencia da natureza | 110 | Sobram 37 |
| Experimentos Proíbidos + Raiton + essencia da natureza | 110 | Sobram 37 |
| Forja + Futton / Ebulição + essencia da natureza | 110 | Sobram 37 |
| Forja + Fuuton + Katon | 110 | Sobram 37 |
| Forja + Fuuton + Primeiros Socorros | 110 | Sobram 37 |
| Forja + Fuuton + Raiton | 110 | Sobram 37 |
| Forja + Katon + Primeiros Socorros | 110 | Sobram 37 |
| Forja + Katon + Raiton | 110 | Sobram 37 |
| Forja + Primeiros Socorros + Raiton | 110 | Sobram 37 |
| Futton / Ebulição + Ketsuryuugan + essencia da natureza | 110 | Sobram 37 · exige ketsuryuugan |
| Fuuton + Katon + Ketsuryuugan | 110 | Sobram 37 · exige ketsuryuugan |
| Fuuton + Ketsuryuugan + Primeiros Socorros | 110 | Sobram 37 · exige ketsuryuugan |
| Fuuton + Ketsuryuugan + Raiton | 110 | Sobram 37 · exige ketsuryuugan |
| Katon + Ketsuryuugan + Primeiros Socorros | 110 | Sobram 37 · exige ketsuryuugan |
| Katon + Ketsuryuugan + Raiton | 110 | Sobram 37 · exige ketsuryuugan |
| Ketsuryuugan + Primeiros Socorros + Raiton | 110 | Sobram 37 · exige ketsuryuugan |
| Akagan + Colheita Feliz + Doton | 115 | Sobram 32 · exige akagan |
| Akagan + Colheita Feliz + Fuuton | 115 | Sobram 32 · exige akagan |
| Akagan + Colheita Feliz + Katon | 115 | Sobram 32 · exige akagan |
| Akagan + Colheita Feliz + Primeiros Socorros | 115 | Sobram 32 · exige akagan |
| Akagan + Colheita Feliz + Raiton | 115 | Sobram 32 · exige akagan |
| Akagan + Doton + Fuuton | 115 | Sobram 32 · exige akagan |
| Akagan + Doton + Katon | 115 | Sobram 32 · exige akagan |
| Akagan + Doton + Primeiros Socorros | 115 | Sobram 32 · exige akagan |
| Akagan + Doton + Raiton | 115 | Sobram 32 · exige akagan |
| Akagan + Essencia Espacial + Futton / Ebulição | 115 | Sobram 32 · exige akagan |
| Akagan + Futton / Ebulição + essencia da natureza | 115 | Sobram 32 · exige akagan |
| Akagan + Fuuton + Katon | 115 | Sobram 32 · exige akagan |
| Akagan + Fuuton + Primeiros Socorros | 115 | Sobram 32 · exige akagan |
| Akagan + Fuuton + Raiton | 115 | Sobram 32 · exige akagan |
| Akagan + Katon + Primeiros Socorros | 115 | Sobram 32 · exige akagan |
| Akagan + Katon + Raiton | 115 | Sobram 32 · exige akagan |
| Akagan + Primeiros Socorros + Raiton | 115 | Sobram 32 · exige akagan |
| Colheita Feliz + Essencia Espacial + Extração de Minério Básica | 115 | Sobram 32 |
| Colheita Feliz + Essencia Espacial + Suiton | 115 | Sobram 32 |
| Colheita Feliz + Essencia Espacial + Youton / Dissolução | 115 | Sobram 32 |
| Colheita Feliz + Extração de Minério Básica + essencia da natureza | 115 | Sobram 32 |
| Colheita Feliz + Forja + Ketsuryuugan | 115 | Sobram 32 · exige ketsuryuugan |
| Colheita Feliz + Suiton + essencia da natureza | 115 | Sobram 32 |
| Colheita Feliz + Youton / Dissolução + essencia da natureza | 115 | Sobram 32 |
| Doton + Essencia Espacial + Extração de Minério Básica | 115 | Sobram 32 |
| Doton + Essencia Espacial + Suiton | 115 | Sobram 32 |
| Doton + Essencia Espacial + Youton / Dissolução | 115 | Sobram 32 |
| Doton + Extração de Minério Básica + essencia da natureza | 115 | Sobram 32 |
| Doton + Forja + Ketsuryuugan | 115 | Sobram 32 · exige ketsuryuugan |
| Doton + Suiton + essencia da natureza | 115 | Sobram 32 |
| Doton + Youton / Dissolução + essencia da natureza | 115 | Sobram 32 |
| Essencia Espacial + Experimentos Proíbidos + Forja | 115 | Sobram 32 |
| Essencia Espacial + Experimentos Proíbidos + Ketsuryuugan | 115 | Sobram 32 · exige ketsuryuugan |
| Essencia Espacial + Extração de Minério Básica + Fuuton | 115 | Sobram 32 |
| Essencia Espacial + Extração de Minério Básica + Katon | 115 | Sobram 32 |
| Essencia Espacial + Extração de Minério Básica + Primeiros Socorros | 115 | Sobram 32 |
| Essencia Espacial + Extração de Minério Básica + Raiton | 115 | Sobram 32 |
| Essencia Espacial + Fuuton + Suiton | 115 | Sobram 32 |
| Essencia Espacial + Fuuton + Youton / Dissolução | 115 | Sobram 32 |
| Essencia Espacial + Katon + Suiton | 115 | Sobram 32 |
| Essencia Espacial + Katon + Youton / Dissolução | 115 | Sobram 32 |
| Essencia Espacial + Primeiros Socorros + Suiton | 115 | Sobram 32 |
| Essencia Espacial + Primeiros Socorros + Youton / Dissolução | 115 | Sobram 32 |
| Essencia Espacial + Raiton + Suiton | 115 | Sobram 32 |
| Essencia Espacial + Raiton + Youton / Dissolução | 115 | Sobram 32 |
| Experimentos Proíbidos + Forja + essencia da natureza | 115 | Sobram 32 |
| Experimentos Proíbidos + Ketsuryuugan + essencia da natureza | 115 | Sobram 32 · exige ketsuryuugan |
| Extração de Minério Básica + Fuuton + essencia da natureza | 115 | Sobram 32 |
| Extração de Minério Básica + Katon + essencia da natureza | 115 | Sobram 32 |
| Extração de Minério Básica + Primeiros Socorros + essencia da natureza | 115 | Sobram 32 |
| Extração de Minério Básica + Raiton + essencia da natureza | 115 | Sobram 32 |
| Forja + Fuuton + Ketsuryuugan | 115 | Sobram 32 · exige ketsuryuugan |
| Forja + Katon + Ketsuryuugan | 115 | Sobram 32 · exige ketsuryuugan |
| Forja + Ketsuryuugan + Primeiros Socorros | 115 | Sobram 32 · exige ketsuryuugan |
| Forja + Ketsuryuugan + Raiton | 115 | Sobram 32 · exige ketsuryuugan |
| Fuuton + Suiton + essencia da natureza | 115 | Sobram 32 |
| Fuuton + Youton / Dissolução + essencia da natureza | 115 | Sobram 32 |
| Katon + Suiton + essencia da natureza | 115 | Sobram 32 |
| Katon + Youton / Dissolução + essencia da natureza | 115 | Sobram 32 |
| Primeiros Socorros + Suiton + essencia da natureza | 115 | Sobram 32 |
| Primeiros Socorros + Youton / Dissolução + essencia da natureza | 115 | Sobram 32 |
| Raiton + Suiton + essencia da natureza | 115 | Sobram 32 |
| Raiton + Youton / Dissolução + essencia da natureza | 115 | Sobram 32 |
| Bukijutsu + Experimentos Proíbidos + Futton / Ebulição | 118 | Sobram 29 |
| Akagan + Colheita Feliz + Forja | 120 | Sobram 27 · exige akagan |
| Akagan + Colheita Feliz + Ketsuryuugan | 120 | Sobram 27 · exige akagan, ketsuryuugan |
| Akagan + Doton + Forja | 120 | Sobram 27 · exige akagan |
| Akagan + Doton + Ketsuryuugan | 120 | Sobram 27 · exige akagan, ketsuryuugan |
| Akagan + Essencia Espacial + Experimentos Proíbidos | 120 | Sobram 27 · exige akagan |
| Akagan + Experimentos Proíbidos + essencia da natureza | 120 | Sobram 27 · exige akagan |
| Akagan + Forja + Fuuton | 120 | Sobram 27 · exige akagan |
| Akagan + Forja + Katon | 120 | Sobram 27 · exige akagan |
| Akagan + Forja + Primeiros Socorros | 120 | Sobram 27 · exige akagan |
| Akagan + Forja + Raiton | 120 | Sobram 27 · exige akagan |
| Akagan + Fuuton + Ketsuryuugan | 120 | Sobram 27 · exige akagan, ketsuryuugan |
| Akagan + Katon + Ketsuryuugan | 120 | Sobram 27 · exige akagan, ketsuryuugan |
| Akagan + Ketsuryuugan + Primeiros Socorros | 120 | Sobram 27 · exige akagan, ketsuryuugan |
| Akagan + Ketsuryuugan + Raiton | 120 | Sobram 27 · exige akagan, ketsuryuugan |
| Combinação Química Básica + Experimentos Proíbidos + Futton / Ebulição | 120 | Sobram 27 |
| Essencia Espacial + Extração de Minério Básica + Forja | 120 | Sobram 27 |
| Essencia Espacial + Extração de Minério Básica + Ketsuryuugan | 120 | Sobram 27 · exige ketsuryuugan |
| Essencia Espacial + Forja + Suiton | 120 | Sobram 27 |
| Essencia Espacial + Forja + Youton / Dissolução | 120 | Sobram 27 |
| Essencia Espacial + Ketsuryuugan + Suiton | 120 | Sobram 27 · exige ketsuryuugan |
| Essencia Espacial + Ketsuryuugan + Youton / Dissolução | 120 | Sobram 27 · exige ketsuryuugan |
| Experimentos Proíbidos + Futton / Ebulição + Shurikenjutsu | 120 | Sobram 27 |
| Extração de Minério Básica + Forja + essencia da natureza | 120 | Sobram 27 |
| Extração de Minério Básica + Ketsuryuugan + essencia da natureza | 120 | Sobram 27 · exige ketsuryuugan |
| Forja + Suiton + essencia da natureza | 120 | Sobram 27 |
| Forja + Youton / Dissolução + essencia da natureza | 120 | Sobram 27 |
| Ketsuryuugan + Suiton + essencia da natureza | 120 | Sobram 27 · exige ketsuryuugan |
| Ketsuryuugan + Youton / Dissolução + essencia da natureza | 120 | Sobram 27 · exige ketsuryuugan |
| Bukijutsu + Extração de Minério Básica + Futton / Ebulição | 123 | Sobram 24 |
| Bukijutsu + Futton / Ebulição + Suiton | 123 | Sobram 24 |
| Bukijutsu + Futton / Ebulição + Youton / Dissolução | 123 | Sobram 24 |
| Akagan + Essencia Espacial + Extração de Minério Básica | 125 | Sobram 22 · exige akagan |
| Akagan + Essencia Espacial + Suiton | 125 | Sobram 22 · exige akagan |
| Akagan + Essencia Espacial + Youton / Dissolução | 125 | Sobram 22 · exige akagan |
| Akagan + Extração de Minério Básica + essencia da natureza | 125 | Sobram 22 · exige akagan |
| Akagan + Forja + Ketsuryuugan | 125 | Sobram 22 · exige akagan, ketsuryuugan |
| Akagan + Suiton + essencia da natureza | 125 | Sobram 22 · exige akagan |
| Akagan + Youton / Dissolução + essencia da natureza | 125 | Sobram 22 · exige akagan |
| Colheita Feliz + Doton + Essencia Espacial | 125 | Sobram 22 |
| Colheita Feliz + Doton + essencia da natureza | 125 | Sobram 22 |
| Colheita Feliz + Essencia Espacial + Fuuton | 125 | Sobram 22 |
| Colheita Feliz + Essencia Espacial + Katon | 125 | Sobram 22 |
| Colheita Feliz + Essencia Espacial + Primeiros Socorros | 125 | Sobram 22 |
| Colheita Feliz + Essencia Espacial + Raiton | 125 | Sobram 22 |
| Colheita Feliz + Fuuton + essencia da natureza | 125 | Sobram 22 |
| Colheita Feliz + Katon + essencia da natureza | 125 | Sobram 22 |
| Colheita Feliz + Primeiros Socorros + essencia da natureza | 125 | Sobram 22 |
| Colheita Feliz + Raiton + essencia da natureza | 125 | Sobram 22 |
| Combinação Química Básica + Extração de Minério Básica + Futton / Ebulição | 125 | Sobram 22 |
| Combinação Química Básica + Futton / Ebulição + Suiton | 125 | Sobram 22 |
| Combinação Química Básica + Futton / Ebulição + Youton / Dissolução | 125 | Sobram 22 |
| Doton + Essencia Espacial + Fuuton | 125 | Sobram 22 |
| Doton + Essencia Espacial + Katon | 125 | Sobram 22 |
| Doton + Essencia Espacial + Primeiros Socorros | 125 | Sobram 22 |
| Doton + Essencia Espacial + Raiton | 125 | Sobram 22 |
| Doton + Fuuton + essencia da natureza | 125 | Sobram 22 |
| Doton + Katon + essencia da natureza | 125 | Sobram 22 |
| Doton + Primeiros Socorros + essencia da natureza | 125 | Sobram 22 |
| Doton + Raiton + essencia da natureza | 125 | Sobram 22 |
| Essencia Espacial + Futton / Ebulição + essencia da natureza | 125 | Sobram 22 |
| Essencia Espacial + Fuuton + Katon | 125 | Sobram 22 |
| Essencia Espacial + Fuuton + Primeiros Socorros | 125 | Sobram 22 |
| Essencia Espacial + Fuuton + Raiton | 125 | Sobram 22 |
| Essencia Espacial + Katon + Primeiros Socorros | 125 | Sobram 22 |
| Essencia Espacial + Katon + Raiton | 125 | Sobram 22 |
| Essencia Espacial + Primeiros Socorros + Raiton | 125 | Sobram 22 |
| Extração de Minério Básica + Futton / Ebulição + Shurikenjutsu | 125 | Sobram 22 |
| Futton / Ebulição + Shurikenjutsu + Suiton | 125 | Sobram 22 |
| Futton / Ebulição + Shurikenjutsu + Youton / Dissolução | 125 | Sobram 22 |
| Fuuton + Katon + essencia da natureza | 125 | Sobram 22 |
| Fuuton + Primeiros Socorros + essencia da natureza | 125 | Sobram 22 |
| Fuuton + Raiton + essencia da natureza | 125 | Sobram 22 |
| Katon + Primeiros Socorros + essencia da natureza | 125 | Sobram 22 |
| Katon + Raiton + essencia da natureza | 125 | Sobram 22 |
| Primeiros Socorros + Raiton + essencia da natureza | 125 | Sobram 22 |
| Bukijutsu + Experimentos Proíbidos + Extração de Minério Básica | 128 | Sobram 19 |
| Bukijutsu + Experimentos Proíbidos + Suiton | 128 | Sobram 19 |
| Bukijutsu + Experimentos Proíbidos + Youton / Dissolução | 128 | Sobram 19 |
| Colheita Feliz + Essencia Espacial + Forja | 130 | Sobram 17 |
| Colheita Feliz + Essencia Espacial + Ketsuryuugan | 130 | Sobram 17 · exige ketsuryuugan |
| Colheita Feliz + Forja + essencia da natureza | 130 | Sobram 17 |
| Colheita Feliz + Ketsuryuugan + essencia da natureza | 130 | Sobram 17 · exige ketsuryuugan |
| Combinação Química Básica + Experimentos Proíbidos + Extração de Minério Básica | 130 | Sobram 17 |
| Combinação Química Básica + Experimentos Proíbidos + Suiton | 130 | Sobram 17 |
| Combinação Química Básica + Experimentos Proíbidos + Youton / Dissolução | 130 | Sobram 17 |
| Doton + Essencia Espacial + Forja | 130 | Sobram 17 |
| Doton + Essencia Espacial + Ketsuryuugan | 130 | Sobram 17 · exige ketsuryuugan |
| Doton + Forja + essencia da natureza | 130 | Sobram 17 |
| Doton + Ketsuryuugan + essencia da natureza | 130 | Sobram 17 · exige ketsuryuugan |
| Essencia Espacial + Experimentos Proíbidos + essencia da natureza | 130 | Sobram 17 |
| Essencia Espacial + Forja + Fuuton | 130 | Sobram 17 |
| Essencia Espacial + Forja + Katon | 130 | Sobram 17 |
| Essencia Espacial + Forja + Primeiros Socorros | 130 | Sobram 17 |
| Essencia Espacial + Forja + Raiton | 130 | Sobram 17 |
| Essencia Espacial + Fuuton + Ketsuryuugan | 130 | Sobram 17 · exige ketsuryuugan |
| Essencia Espacial + Katon + Ketsuryuugan | 130 | Sobram 17 · exige ketsuryuugan |
| Essencia Espacial + Ketsuryuugan + Primeiros Socorros | 130 | Sobram 17 · exige ketsuryuugan |
| Essencia Espacial + Ketsuryuugan + Raiton | 130 | Sobram 17 · exige ketsuryuugan |
| Experimentos Proíbidos + Extração de Minério Básica + Shurikenjutsu | 130 | Sobram 17 |
| Experimentos Proíbidos + Shurikenjutsu + Suiton | 130 | Sobram 17 |
| Experimentos Proíbidos + Shurikenjutsu + Youton / Dissolução | 130 | Sobram 17 |
| Forja + Fuuton + essencia da natureza | 130 | Sobram 17 |
| Forja + Katon + essencia da natureza | 130 | Sobram 17 |
| Forja + Primeiros Socorros + essencia da natureza | 130 | Sobram 17 |
| Forja + Raiton + essencia da natureza | 130 | Sobram 17 |
| Fuuton + Ketsuryuugan + essencia da natureza | 130 | Sobram 17 · exige ketsuryuugan |
| Katon + Ketsuryuugan + essencia da natureza | 130 | Sobram 17 · exige ketsuryuugan |
| Ketsuryuugan + Primeiros Socorros + essencia da natureza | 130 | Sobram 17 · exige ketsuryuugan |
| Ketsuryuugan + Raiton + essencia da natureza | 130 | Sobram 17 · exige ketsuryuugan |
| Bukijutsu + Colheita Feliz + Futton / Ebulição | 133 | Sobram 14 |
| Bukijutsu + Doton + Futton / Ebulição | 133 | Sobram 14 |
| Bukijutsu + Extração de Minério Básica + Suiton | 133 | Sobram 14 |
| Bukijutsu + Extração de Minério Básica + Youton / Dissolução | 133 | Sobram 14 |
| Bukijutsu + Futton / Ebulição + Fuuton | 133 | Sobram 14 |
| Bukijutsu + Futton / Ebulição + Katon | 133 | Sobram 14 |
| Bukijutsu + Futton / Ebulição + Primeiros Socorros | 133 | Sobram 14 |
| Bukijutsu + Futton / Ebulição + Raiton | 133 | Sobram 14 |
| Bukijutsu + Suiton + Youton / Dissolução | 133 | Sobram 14 |
| Akagan + Colheita Feliz + Essencia Espacial | 135 | Sobram 12 · exige akagan |
| Akagan + Colheita Feliz + essencia da natureza | 135 | Sobram 12 · exige akagan |
| Akagan + Doton + Essencia Espacial | 135 | Sobram 12 · exige akagan |
| Akagan + Doton + essencia da natureza | 135 | Sobram 12 · exige akagan |
| Akagan + Essencia Espacial + Fuuton | 135 | Sobram 12 · exige akagan |
| Akagan + Essencia Espacial + Katon | 135 | Sobram 12 · exige akagan |
| Akagan + Essencia Espacial + Primeiros Socorros | 135 | Sobram 12 · exige akagan |
| Akagan + Essencia Espacial + Raiton | 135 | Sobram 12 · exige akagan |
| Akagan + Fuuton + essencia da natureza | 135 | Sobram 12 · exige akagan |
| Akagan + Katon + essencia da natureza | 135 | Sobram 12 · exige akagan |
| Akagan + Primeiros Socorros + essencia da natureza | 135 | Sobram 12 · exige akagan |
| Akagan + Raiton + essencia da natureza | 135 | Sobram 12 · exige akagan |
| Colheita Feliz + Combinação Química Básica + Futton / Ebulição | 135 | Sobram 12 |
| Colheita Feliz + Futton / Ebulição + Shurikenjutsu | 135 | Sobram 12 |
| Combinação Química Básica + Doton + Futton / Ebulição | 135 | Sobram 12 |
| Combinação Química Básica + Extração de Minério Básica + Suiton | 135 | Sobram 12 |
| Combinação Química Básica + Extração de Minério Básica + Youton / Dissolução | 135 | Sobram 12 |
| Combinação Química Básica + Futton / Ebulição + Fuuton | 135 | Sobram 12 |
| Combinação Química Básica + Futton / Ebulição + Katon | 135 | Sobram 12 |
| Combinação Química Básica + Futton / Ebulição + Primeiros Socorros | 135 | Sobram 12 |
| Combinação Química Básica + Futton / Ebulição + Raiton | 135 | Sobram 12 |
| Combinação Química Básica + Suiton + Youton / Dissolução | 135 | Sobram 12 |
| Doton + Futton / Ebulição + Shurikenjutsu | 135 | Sobram 12 |
| Essencia Espacial + Extração de Minério Básica + essencia da natureza | 135 | Sobram 12 |
| Essencia Espacial + Forja + Ketsuryuugan | 135 | Sobram 12 · exige ketsuryuugan |
| Essencia Espacial + Suiton + essencia da natureza | 135 | Sobram 12 |
| Essencia Espacial + Youton / Dissolução + essencia da natureza | 135 | Sobram 12 |
| Extração de Minério Básica + Shurikenjutsu + Suiton | 135 | Sobram 12 |
| Extração de Minério Básica + Shurikenjutsu + Youton / Dissolução | 135 | Sobram 12 |
| Forja + Ketsuryuugan + essencia da natureza | 135 | Sobram 12 · exige ketsuryuugan |
| Futton / Ebulição + Fuuton + Shurikenjutsu | 135 | Sobram 12 |
| Futton / Ebulição + Katon + Shurikenjutsu | 135 | Sobram 12 |
| Futton / Ebulição + Primeiros Socorros + Shurikenjutsu | 135 | Sobram 12 |
| Futton / Ebulição + Raiton + Shurikenjutsu | 135 | Sobram 12 |
| Shurikenjutsu + Suiton + Youton / Dissolução | 135 | Sobram 12 |
| Bukijutsu + Colheita Feliz + Experimentos Proíbidos | 138 | Sobram 9 |
| Bukijutsu + Doton + Experimentos Proíbidos | 138 | Sobram 9 |
| Bukijutsu + Experimentos Proíbidos + Fuuton | 138 | Sobram 9 |
| Bukijutsu + Experimentos Proíbidos + Katon | 138 | Sobram 9 |
| Bukijutsu + Experimentos Proíbidos + Primeiros Socorros | 138 | Sobram 9 |
| Bukijutsu + Experimentos Proíbidos + Raiton | 138 | Sobram 9 |
| Bukijutsu + Forja + Futton / Ebulição | 138 | Sobram 9 |
| Bukijutsu + Futton / Ebulição + Ketsuryuugan | 138 | Sobram 9 · exige ketsuryuugan |
| Aprimoramentos Fisicos + Experimentos Proíbidos + Futton / Ebulição | 139 | Sobram 8 |
| Akagan + Essencia Espacial + Forja | 140 | Sobram 7 · exige akagan |
| Akagan + Essencia Espacial + Ketsuryuugan | 140 | Sobram 7 · exige akagan, ketsuryuugan |
| Akagan + Forja + essencia da natureza | 140 | Sobram 7 · exige akagan |
| Akagan + Ketsuryuugan + essencia da natureza | 140 | Sobram 7 · exige akagan, ketsuryuugan |
| Colheita Feliz + Combinação Química Básica + Experimentos Proíbidos | 140 | Sobram 7 |
| Colheita Feliz + Experimentos Proíbidos + Shurikenjutsu | 140 | Sobram 7 |
| Combinação Química Básica + Doton + Experimentos Proíbidos | 140 | Sobram 7 |
| Combinação Química Básica + Experimentos Proíbidos + Fuuton | 140 | Sobram 7 |
| Combinação Química Básica + Experimentos Proíbidos + Katon | 140 | Sobram 7 |
| Combinação Química Básica + Experimentos Proíbidos + Primeiros Socorros | 140 | Sobram 7 |
| Combinação Química Básica + Experimentos Proíbidos + Raiton | 140 | Sobram 7 |
| Combinação Química Básica + Forja + Futton / Ebulição | 140 | Sobram 7 |
| Combinação Química Básica + Futton / Ebulição + Ketsuryuugan | 140 | Sobram 7 · exige ketsuryuugan |
| Doton + Experimentos Proíbidos + Shurikenjutsu | 140 | Sobram 7 |
| Experimentos Proíbidos + Fuuton + Shurikenjutsu | 140 | Sobram 7 |
| Experimentos Proíbidos + Katon + Shurikenjutsu | 140 | Sobram 7 |
| Experimentos Proíbidos + Primeiros Socorros + Shurikenjutsu | 140 | Sobram 7 |
| Experimentos Proíbidos + Raiton + Shurikenjutsu | 140 | Sobram 7 |
| Forja + Futton / Ebulição + Shurikenjutsu | 140 | Sobram 7 |
| Futton / Ebulição + Ketsuryuugan + Shurikenjutsu | 140 | Sobram 7 · exige ketsuryuugan |
| Akagan + Bukijutsu + Futton / Ebulição | 143 | Sobram 4 · exige akagan |
| Bukijutsu + Colheita Feliz + Extração de Minério Básica | 143 | Sobram 4 |
| Bukijutsu + Colheita Feliz + Suiton | 143 | Sobram 4 |
| Bukijutsu + Colheita Feliz + Youton / Dissolução | 143 | Sobram 4 |
| Bukijutsu + Doton + Extração de Minério Básica | 143 | Sobram 4 |
| Bukijutsu + Doton + Suiton | 143 | Sobram 4 |
| Bukijutsu + Doton + Youton / Dissolução | 143 | Sobram 4 |
| Bukijutsu + Experimentos Proíbidos + Forja | 143 | Sobram 4 |
| Bukijutsu + Experimentos Proíbidos + Ketsuryuugan | 143 | Sobram 4 · exige ketsuryuugan |
| Bukijutsu + Extração de Minério Básica + Fuuton | 143 | Sobram 4 |
| Bukijutsu + Extração de Minério Básica + Katon | 143 | Sobram 4 |
| Bukijutsu + Extração de Minério Básica + Primeiros Socorros | 143 | Sobram 4 |
| Bukijutsu + Extração de Minério Básica + Raiton | 143 | Sobram 4 |
| Bukijutsu + Fuuton + Suiton | 143 | Sobram 4 |
| Bukijutsu + Fuuton + Youton / Dissolução | 143 | Sobram 4 |
| Bukijutsu + Katon + Suiton | 143 | Sobram 4 |
| Bukijutsu + Katon + Youton / Dissolução | 143 | Sobram 4 |
| Bukijutsu + Primeiros Socorros + Suiton | 143 | Sobram 4 |
| Bukijutsu + Primeiros Socorros + Youton / Dissolução | 143 | Sobram 4 |
| Bukijutsu + Raiton + Suiton | 143 | Sobram 4 |
| Bukijutsu + Raiton + Youton / Dissolução | 143 | Sobram 4 |
| Aprimoramentos Fisicos + Extração de Minério Básica + Futton / Ebulição | 144 | Sobram 3 |
| Aprimoramentos Fisicos + Futton / Ebulição + Suiton | 144 | Sobram 3 |
| Aprimoramentos Fisicos + Futton / Ebulição + Youton / Dissolução | 144 | Sobram 3 |
| Akagan + Combinação Química Básica + Futton / Ebulição | 145 | Sobram 2 · exige akagan |
| Akagan + Futton / Ebulição + Shurikenjutsu | 145 | Sobram 2 · exige akagan |
| Bukijutsu + Futton / Ebulição + essencia da natureza | 145 | Sobram 2 |
| Colheita Feliz + Combinação Química Básica + Extração de Minério Básica | 145 | Sobram 2 |
| Colheita Feliz + Combinação Química Básica + Suiton | 145 | Sobram 2 |
| Colheita Feliz + Combinação Química Básica + Youton / Dissolução | 145 | Sobram 2 |
| Colheita Feliz + Essencia Espacial + essencia da natureza | 145 | Sobram 2 |
| Colheita Feliz + Extração de Minério Básica + Shurikenjutsu | 145 | Sobram 2 |
| Colheita Feliz + Shurikenjutsu + Suiton | 145 | Sobram 2 |
| Colheita Feliz + Shurikenjutsu + Youton / Dissolução | 145 | Sobram 2 |
| Combinação Química Básica + Doton + Extração de Minério Básica | 145 | Sobram 2 |
| Combinação Química Básica + Doton + Suiton | 145 | Sobram 2 |
| Combinação Química Básica + Doton + Youton / Dissolução | 145 | Sobram 2 |
| Combinação Química Básica + Experimentos Proíbidos + Forja | 145 | Sobram 2 |
| Combinação Química Básica + Experimentos Proíbidos + Ketsuryuugan | 145 | Sobram 2 · exige ketsuryuugan |
| Combinação Química Básica + Extração de Minério Básica + Fuuton | 145 | Sobram 2 |
| Combinação Química Básica + Extração de Minério Básica + Katon | 145 | Sobram 2 |
| Combinação Química Básica + Extração de Minério Básica + Primeiros Socorros | 145 | Sobram 2 |
| Combinação Química Básica + Extração de Minério Básica + Raiton | 145 | Sobram 2 |
| Combinação Química Básica + Fuuton + Suiton | 145 | Sobram 2 |
| Combinação Química Básica + Fuuton + Youton / Dissolução | 145 | Sobram 2 |
| Combinação Química Básica + Katon + Suiton | 145 | Sobram 2 |
| Combinação Química Básica + Katon + Youton / Dissolução | 145 | Sobram 2 |
| Combinação Química Básica + Primeiros Socorros + Suiton | 145 | Sobram 2 |
| Combinação Química Básica + Primeiros Socorros + Youton / Dissolução | 145 | Sobram 2 |
| Combinação Química Básica + Raiton + Suiton | 145 | Sobram 2 |
| Combinação Química Básica + Raiton + Youton / Dissolução | 145 | Sobram 2 |
| Doton + Essencia Espacial + essencia da natureza | 145 | Sobram 2 |
| Doton + Extração de Minério Básica + Shurikenjutsu | 145 | Sobram 2 |
| Doton + Shurikenjutsu + Suiton | 145 | Sobram 2 |
| Doton + Shurikenjutsu + Youton / Dissolução | 145 | Sobram 2 |
| Essencia Espacial + Fuuton + essencia da natureza | 145 | Sobram 2 |
| Essencia Espacial + Katon + essencia da natureza | 145 | Sobram 2 |
| Essencia Espacial + Primeiros Socorros + essencia da natureza | 145 | Sobram 2 |
| Essencia Espacial + Raiton + essencia da natureza | 145 | Sobram 2 |
| Experimentos Proíbidos + Forja + Shurikenjutsu | 145 | Sobram 2 |
| Experimentos Proíbidos + Futton / Ebulição + Movimentação ofensiva | 145 | Sobram 2 |
| Experimentos Proíbidos + Ketsuryuugan + Shurikenjutsu | 145 | Sobram 2 · exige ketsuryuugan |
| Extração de Minério Básica + Fuuton + Shurikenjutsu | 145 | Sobram 2 |
| Extração de Minério Básica + Katon + Shurikenjutsu | 145 | Sobram 2 |
| Extração de Minério Básica + Primeiros Socorros + Shurikenjutsu | 145 | Sobram 2 |
| Extração de Minério Básica + Raiton + Shurikenjutsu | 145 | Sobram 2 |
| Fuuton + Shurikenjutsu + Suiton | 145 | Sobram 2 |
| Fuuton + Shurikenjutsu + Youton / Dissolução | 145 | Sobram 2 |
| Katon + Shurikenjutsu + Suiton | 145 | Sobram 2 |
| Katon + Shurikenjutsu + Youton / Dissolução | 145 | Sobram 2 |
| Primeiros Socorros + Shurikenjutsu + Suiton | 145 | Sobram 2 |
| Primeiros Socorros + Shurikenjutsu + Youton / Dissolução | 145 | Sobram 2 |
| Raiton + Shurikenjutsu + Suiton | 145 | Sobram 2 |
| Raiton + Shurikenjutsu + Youton / Dissolução | 145 | Sobram 2 |

## Inventário por nó

Custo da Skill no máximo inclui seus pré-requisitos. Custo do ramo inclui o subgrafo de filhos visíveis e seus pré-requisitos.

| Skill | ID | Máximo | Skill no máximo | Situação da compra máxima | Ramo completo | Situação do ramo |
| --- | --- | --- | --- | --- | --- | --- |
| "Metal dos Seis Caminhos" (SS) | mm_3868233372 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| "Reforco Divino de Chakra"(SS) | mm_3868230296 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| A Cortesa | mm_3866205502 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Aceleração | aceleracao | 5 | 19 | Sobram 128 | 19 | Sobram 128 |
| Acessorios Nobres | mm_3866192585 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Aco Adamantino (A) | mm_3868223740 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Aco Adamantino Vermelho (S) | mm_3868228833 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Aco Damasco Ninja (B) | mm_3868222117 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Aco de Alta Qualidade (C) | mm_3868220096 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Acumulo e Conducao de Energia | mm_3895286537 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Adamantino Supremo (SS) | mm_3868225144 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Adamantite Cinzenta (A) | mm_3868223926 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Adaptacao Acelerada | mm_3913750242 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Adaptação de Estilo | adaptacao_de_estilo | 5 | 21 | Sobram 126 · exige sharingan | 21 | Sobram 126 · exige sharingan |
| Agarroes / Grappling | mm_3866031146 | 0 | — | Sem estágios compráveis | 80 | Sobram 67 |
| Agente Infectante | agente_infectante | 5 | 5 | Sobram 142 | 60 | Sobram 87 |
| Agente Necrótico | agente_necrotico | 5 | 5 | Sobram 142 | 5 | Sobram 142 |
| Agente Parasitário | agente_parasitario | 5 | 5 | Sobram 142 | 40 | Sobram 107 |
| Agente Químico X | agente_quimico_x | 5 | 5 | Sobram 142 | 30 | Sobram 117 |
| Agulhada | agulhada | 5 | 10 | Sobram 137 | 10 | Sobram 137 |
| Akagan | akagan | 0 | — | Sem estágios compráveis | 45 | Sobram 102 · exige akagan |
| Amaterasu | amaterasu | 5 | 43 | Sobram 104 · exige sharingan | 43 | Sobram 104 · exige sharingan |
| Amaterasu | mm_3867325083 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Ambidestresia | ambidestresia | 5 | 6 | Sobram 141 | 6 | Sobram 141 |
| Amputamento Incisivo | amputamento_incisivo | 5 | — | Travado · ID ausente: mestre_de_medicina | — | Travado · ID ausente: mestre_de_medicina |
| Analise de Estrutura | analise_de_estrutura | 5 | 6 | Sobram 141 · exige akagan | 11 | Sobram 136 · exige akagan |
| Analise de Estrutura | mm_3912401934 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Analitico | mm_3906616740 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Anatomia e Medicina Legista | anatomia_medicina_legista | 5 | 5 | Sobram 142 | 10 | Sobram 137 |
| Ancoragem Espacial | mm_3910246953 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Aparar com Armas | aparar_com_armas | 5 | 9 | Sobram 138 | 9 | Sobram 138 |
| Aparar com Haste | mm_3915404005 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Aparar o Aço | aparar_o_aco | 5 | 16 | Sobram 131 | 47 | Sobram 100 |
| Aparar Projeteis | aparar_projeteis | 5 | 28 | Sobram 119 | 43 | Sobram 104 |
| Aparar Projeteis com Armas | mm_3915482548 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Aparo Avançado | aparo_avancado | 5 | 11 | Sobram 136 | 47 | Sobram 100 |
| Aparo de Mãos Nuas | aparo_de_maos_nuas | 5 | 6 | Sobram 141 | 47 | Sobram 100 |
| Aparo Veloz | mm_3915344432 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Aperto Vampirico | aperto_vampirico | 5 | 10 | Sobram 137 | 10 | Sobram 137 |
| Aprendizado Acelerado de Ninjutsu | mm_3910255732 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Aprimoramento de Genjutsu | aprimoramento_de_genjutsu | 5 | 5 | Sobram 142 · exige ketsuryuugan | 40 | Sobram 107 · exige ketsuryuugan |
| Aprimoramentos Fisicos | aprimoramento_fisico | 0 | — | Sem estágios compráveis | 104 | Sobram 43 |
| Aptidões Mentais | mental | 0 | — | Sem estágios compráveis | 240 | Faltam 93 |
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
| Arremesso com Chakra | shurikenjutsu_com_chakra | 5 | 10 | Sobram 137 | 20 | Sobram 127 |
| Arremessos Múltiplos | tiros_multiplos | 5 | 5 | Sobram 142 | 15 | Sobram 132 |
| Artes Nobres | artes_nobres | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Artesanato | artesanato_simples | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Assimilar Assinatura | assimila_assinatura | 5 | 6 | Sobram 141 | 11 | Sobram 136 |
| Ativacao Inicial | mm_3910238023 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Ativação Inicial | ativacao_inicial | 5 | 5 | Sobram 142 · exige byakugan | 136 | Sobram 11 · exige byakugan |
| Atordoamento por Supressão | atordoamento_por_supressao | 5 | 8 | Sobram 139 | 8 | Sobram 139 |
| Atribuição de Caracterista | atibuicao_caracteristica | 5 | 14 | Sobram 133 | 14 | Sobram 133 |
| Audicao Aguçada | audicao_agucado | 5 | 5 | Sobram 142 | — | Travado · ciclo: audicao_discriminatoria → audicao_discriminatoria |
| Audicao Descriminatoria | audicao_discriminatoria | 5 | — | Travado · ciclo: audicao_discriminatoria → audicao_discriminatoria | — | Travado · ciclo: audicao_discriminatoria → audicao_discriminatoria |
| Automacao Simples | mm_3895288256 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Aço Azul (Chakra-Refinado) (B) | mm_3868222480 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Barreira de Aco | mm_3915480239 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Bomba Humana | bomba_humana | 5 | 20 | Sobram 127 · exige ketsuryuugan | 20 | Sobram 127 · exige ketsuryuugan |
| Borracha Vulcânica | borracha_vulcanica | 5 | 5 | Sobram 142 | 5 | Sobram 142 |
| Bukijutsu | bukijutsu | 0 | — | Sem estágios compráveis | 83 | Sobram 64 |
| Byakugan | byakugan | 0 | — | Sem estágios compráveis | 136 | Sobram 11 · exige byakugan |
| Byakugan Aprimorado | byakugan_aprimorado | 5 | 10 | Sobram 137 · exige byakugan | 125 | Sobram 22 · exige byakugan |
| Byakugan Masterizado | byakugan_masterizado | 5 | 21 | Sobram 126 · exige byakugan | 80 | Sobram 67 · exige byakugan |
| Cacador Felino | mm_3906612926 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Cacetada | cacetada | 5 | 8 | Sobram 139 | 8 | Sobram 139 |
| Calcificação | calcificacao | 5 | 5 | Sobram 142 | 10 | Sobram 137 |
| Caminho Animal | mm_3910243617 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Caminho Ashura | mm_3910244045 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Caminho Deva | mm_3910242529 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Caminho Humano | mm_3910242641 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Caminho Naraka | mm_3910244174 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Caminho Preta | mm_3910243207 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Campo de Pressao Local | mm_3910253348 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Canalização Fluida | canalizacao_fluida | 5 | 7 | Sobram 140 | 17 | Sobram 130 |
| Canalização Micro | canalizacao_micro | 5 | 5 | Sobram 142 | 25 | Sobram 122 |
| Carpintaria | mm_3866194361 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Carpintaria Naval | mm_3924062016 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Carpintaria naval de carga | mm_3927623415 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Carpintaria naval de guerra | mm_3927623549 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Caçador amador | mm_3906612389 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Centelha Interna | centelha_interna | 5 | 6 | Sobram 141 | 35 | Sobram 112 |
| Chakra | chakra | 0 | — | Sem estágios compráveis | — | Travado · ID ausente: controle_energia_parasitario; ID ausente: mestre_de_medicina; ciclo: audicao_discriminatoria → audicao_discriminatoria |
| Chakra Elemental | elemental | 0 | — | Sem estágios compráveis | 165 | Faltam 18 |
| Chakra nos Pés | chakra_pes | 5 | 5 | Sobram 142 | 5 | Sobram 142 |
| Chakra Yang | yang | 0 | — | Sem estágios compráveis | — | Travado · ID ausente: mestre_de_medicina |
| Chakra Yin | yin | 0 | — | Sem estágios compráveis | — | Travado · ID ausente: controle_energia_parasitario |
| Chef dos Cinco Sabores | mm_3868111135 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Chutes Pesados | chutes_pesados | 5 | 5 | Sobram 142 | 15 | Sobram 132 |
| Ciclo de Chakra Estavel | mm_3912399718 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Ciclo Mental | mm_3866931446 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Cirurgia de Guerra | cirurgia_de_guerra | 5 | — | Travado · ID ausente: mestre_de_medicina | — | Travado · ID ausente: mestre_de_medicina |
| Cirurgia Isolada | cirurgia_isolada | 5 | 27 | Sobram 120 | — | Travado · ID ausente: mestre_de_medicina |
| Cirurgião de Animais | cirurgiao_animais | 5 | 5 | Sobram 142 | 5 | Sobram 142 |
| Cirurgião de Humanos | cirurgiao_humanos | 5 | 5 | Sobram 142 | 5 | Sobram 142 |
| Cobaias Animais | cobaias_animais | 5 | 5 | Sobram 142 | 5 | Sobram 142 |
| Colheita Feliz | colheita_feliz | 5 | 5 | Sobram 142 | 35 | Sobram 112 |
| Coltra Golpe de Arremesso | contra_golpe_de_arremesso | 5 | 8 | Sobram 139 | 13 | Sobram 134 |
| Combinação Química Avançada | combinacao_quimica_avancada | 5 | 5 | Sobram 142 | 15 | Sobram 132 |
| Combinação Química Básica | combinacao_quimica_basica | 5 | 5 | Sobram 142 | 85 | Sobram 62 |
| Combinação Química Intermediária | combinacao_quimica_intermediaria | 5 | 5 | Sobram 142 | 55 | Sobram 92 |
| Combustão Aprimoada | combustao_aprimorada | 5 | 8 | Sobram 139 | 27 | Sobram 120 |
| Compatibilidade Mecanica | mm_3910250512 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Compensação do Ambiente | compensacao_do_ambiente | 5 | 12 | Sobram 135 | 12 | Sobram 135 |
| Composto Necrosante V1 | composto_necrosante_v1 | 5 | 5 | Sobram 142 | 10 | Sobram 137 |
| Composto Necrosante V2 | composto_necrosante_v2 | 5 | 5 | Sobram 142 | 5 | Sobram 142 |
| Composto Necrosante V3 | composto_necrosante_v3 | 5 | 5 | Sobram 142 | 10 | Sobram 137 |
| Compostos Alucinógenos V1 | compostos_alucinogenos_v1 | 5 | 5 | Sobram 142 | 5 | Sobram 142 |
| Compostos Alucinógenos V2 | compostos_alucinogenos_v2 | 5 | 5 | Sobram 142 | 5 | Sobram 142 |
| Compostos Paralisantes V1 | compostos_paralisantes_v1 | 5 | 5 | Sobram 142 | 10 | Sobram 137 |
| Compostos Paralisantes V2 | compostos_paralisantes_v2 | 5 | 5 | Sobram 142 | 5 | Sobram 142 |
| Compostos Paralisantes V3 | compostos_paralisantes_v3 | 5 | 5 | Sobram 142 | 5 | Sobram 142 |
| Compreensão Básica do Espaço | compreensao_basica_espaco | 5 | 5 | Sobram 142 | 55 | Sobram 92 |
| Condução Nervosa | conducao_nervosa | 5 | 7 | Sobram 140 | 31 | Sobram 116 |
| Conexão com Solo | conexao_solo | 5 | 6 | Sobram 141 | 35 | Sobram 112 |
| Confecçãode Peças de Reposição | confeccao_peca_reposicao | 5 | 5 | Sobram 142 | 5 | Sobram 142 |
| Consciencia Compartilhada | mm_3910249252 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Consciencia de Conexoes | mm_3910256880 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Consciencia de Vida | consciencia_de_vida | 5 | 6 | Sobram 141 · exige akagan | 6 | Sobram 141 · exige akagan |
| Consciencia do Estado Vital | mm_3910250652 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Consciencia Espacial Ampliada | mm_3910255938 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Consciencia Territorial | mm_3910254047 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Consumo Otimizado | consumo_otimizado | 5 | 14 | Sobram 133 | 14 | Sobram 133 |
| Consumo Reduzido | consumo_reduzido | 5 | 9 | Sobram 138 | 14 | Sobram 133 |
| Contra Genjutsu - Visual | contra_genjutsu_visual | 5 | 16 | Sobram 131 · exige ketsuryuugan | 16 | Sobram 131 · exige ketsuryuugan |
| Contra-Ataque Instintivo | contra_ataque_instintivo | 5 | 20 | Sobram 127 · exige sharingan | 20 | Sobram 127 · exige sharingan |
| Controle de Chakra Parasitario | controle_chakra_parasitario | 5 | 7 | Sobram 140 | — | Travado · ID ausente: controle_energia_parasitario |
| Controle de Energia Espiritual Basica | controle_de_energia_espiritual_basica | 5 | 5 | Sobram 142 | — | Travado · ID ausente: mestre_de_medicina |
| Controle de Energia Mental Basica | controle_energia_mental_1 | 5 | 5 | Sobram 142 | — | Travado · ID ausente: controle_energia_parasitario |
| Controle de Retina | controle_retina | 5 | 9 | Sobram 138 | 9 | Sobram 138 |
| Controle do Sangue | controle_do_sangue | 5 | 10 | Sobram 137 · exige ketsuryuugan | 20 | Sobram 127 · exige ketsuryuugan |
| Controle e Regulagem de Energia | mm_3895291882 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Coordenacao Instintiva | mm_3910249337 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Copiar Selos | copiar_selos | 5 | 21 | Sobram 126 · exige sharingan | 21 | Sobram 126 · exige sharingan |
| Corpo de Chakra: Tanque de Guerra | corpo_de_chakra_tanque_de_guerra | 5 | 15 | Sobram 132 | 15 | Sobram 132 |
| Correcao Reativa | mm_3910260238 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Corrida do Ouro | corrida_ouro | 5 | 5 | Sobram 142 | 10 | Sobram 137 |
| Cortar e Talhar | mm_3915453586 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Cortar Projeteis | mm_3866033738 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Cortar Tendoes | mm_3915437377 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Corte Aprimorado | corte_aprimorado | 5 | 8 | Sobram 139 | 8 | Sobram 139 |
| Costurar Tecido Basico | costurar_tecido_basico | 5 | 8 | Sobram 139 | 18 | Sobram 129 |
| Costurar Tecido com Chakra | costurar_tecido_com_chakra | 5 | 16 | Sobram 131 | 16 | Sobram 131 |
| Cozinheiro Aprendiz | mm_3868110645 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Criacao de Agua | criacao_de_agua | 5 | 7 | Sobram 140 | 25 | Sobram 122 |
| Criador de Muralhas | criador_muralhas | 5 | 9 | Sobram 138 | 18 | Sobram 129 |
| Criação e Alteração Combinada | criacao_e_alteracao_combinada | 5 | 7 | Sobram 140 | 12 | Sobram 135 |
| Criação e Alteração Completa | criacao_e_alteracao_completa | 5 | 8 | Sobram 139 | 8 | Sobram 139 |
| Criação e Alteração Parcial | criacao_e_alteracao_parcial | 5 | 6 | Sobram 141 | 16 | Sobram 131 |
| Criação*** | mm_3867536533 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Criação*** | mm_3867536573 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Criaçãode Armadilhas | criacao_armadilhas | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Cristal Chakra Puro (S) | mm_3868225338 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Defensor | mm_3915475325 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Defesa Básica | defesa_basica | 5 | 6 | Sobram 141 | 27 | Sobram 120 |
| Demolidor de Montanhas | mm_3915456856 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Derrapando | derrapando | 5 | 16 | Sobram 131 | 16 | Sobram 131 |
| Derretimento dos Arredores | derretimento_arredores | 5 | 5 | Sobram 142 | 5 | Sobram 142 |
| Descarga Aprimorada | descarga_aprimorada | 5 | 8 | Sobram 139 | 27 | Sobram 120 |
| Destreza de Bailarina | mm_3866201681 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Destreza Rotacional | mm_3915396865 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Deteccao de Emanacoes | deteccao_de_emanacoes | 5 | 11 | Sobram 136 · exige akagan | 11 | Sobram 136 · exige akagan |
| Deteccao de Natureza | deteccao_de_natureza | 5 | 5 | Sobram 142 · exige akagan | 5 | Sobram 142 · exige akagan |
| Deteccao por Odor | deteccao_odor | 5 | 7 | Sobram 140 | 12 | Sobram 135 |
| Detecção de Micro Lesões | deteccao_de_micro_lesoes | 5 | 11 | Sobram 136 · exige byakugan | 16 | Sobram 131 · exige byakugan |
| Detecção de Perigo | deteccao_perigo | 5 | 7 | Sobram 140 | 12 | Sobram 135 |
| Determinacao Feroz | mm_3866195882 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Devoção Inabalavel | mm_3866196008 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Discipulo do Rei Macaco | mm_3915472363 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Discriminacao de Natureza | mm_3912399529 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Dispersores de Fumaca Direcionados | mm_3868461205 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Dispersores de Fumaça | mm_3868461064 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Distorcao de Chakra | distorcao_de_chakra | 5 | 8 | Sobram 139 · exige akagan | 8 | Sobram 139 · exige akagan |
| Distorção Sensorial | distorcao_sensorial | 5 | 33 | Sobram 114 · exige akagan, sharingan | 33 | Sobram 114 · exige akagan, sharingan |
| Distribuição de Selos de Mão | distribuicao_selo_mao | 5 | 5 | Sobram 142 | 5 | Sobram 142 |
| Divisor de Chamas | mm_3915436580 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Dominio de Doton | dominio_doton | 5 | 15 | Sobram 132 | 15 | Sobram 132 |
| Dominio do Fuuton | dominio_fuuton | 5 | 21 | Sobram 126 | 21 | Sobram 126 |
| Dominio do Katon | dominio_katon | 5 | 15 | Sobram 132 | 15 | Sobram 132 |
| Dominio Raiton | dominio_raiton | 5 | 14 | Sobram 133 | 14 | Sobram 133 |
| Dominio Suiton | dominio_suiton | 5 | 17 | Sobram 130 | 17 | Sobram 130 |
| Doton | doton | 5 | 5 | Sobram 142 | 35 | Sobram 112 |
| Doujutsus | doujutsu | 0 | — | Sem estágios compráveis | — | Travado · ID ausente: moldar_chakra |
| Duelo de Desarme | mm_3915523742 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Duro como Pedra | duro_como_pedra | 5 | 8 | Sobram 139 | 22 | Sobram 125 |
| Eco do Ecossistema | mm_3913751280 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Eficiencia de Chakra 1 | mm_3910241506 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Eficiencia de Chakra 2 | mm_3910251441 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| El Luchador | el_luchador | 5 | 9 | Sobram 138 | 9 | Sobram 138 |
| El Macho | el_macho | 5 | 7 | Sobram 140 | 7 | Sobram 140 |
| Eletricidade experimental | mm_3895284146 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Emendar Ossos com Itens | emendar_ossos_com_itens | 5 | 13 | Sobram 134 | — | Travado · ID ausente: mestre_de_medicina |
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
| Enrijecer e Aprimorar | enrijecer_aprimorar | 5 | 7 | Sobram 140 | 12 | Sobram 135 |
| Equilibrio Energetico | mm_3910249023 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Escultor de Chakra | mm_3868108403 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Esmaga Elmos | mm_3915420505 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Espancamento Disciplinar | mm_3915373589 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Esquiva Acrobatica | esquiva_acrobatica | 5 | 11 | Sobram 136 | 21 | Sobram 126 |
| Esquiva Agil | esquiva_agil | 5 | 6 | Sobram 141 | 51 | Sobram 96 |
| Esquiva Terrestre | esquiva_terrestre | 5 | 11 | Sobram 136 | 26 | Sobram 121 |
| essencia da natureza | essencia_natureza | 0 | — | Sem estágios compráveis | 55 | Sobram 92 |
| Essencia Espacial | essencia_espacial | 0 | — | Sem estágios compráveis | 55 | Sobram 92 |
| Estabilidade Corporal | mm_3910250730 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Estabilidade Genetica Inata | mm_3913754826 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Estabilidade Gravitacional | mm_3910246386 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Estagnacao da Dor | mm_3910255197 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Estamina Olímpica | estamina_olimpica | 5 | 6 | Sobram 141 | 34 | Sobram 113 |
| Estocada Distante | estocada_distante | 5 | 8 | Sobram 139 | 8 | Sobram 139 |
| Estocada e Perfuracao | estocada_perfucao | 5 | 5 | Sobram 142 | 15 | Sobram 132 |
| Estocada Rapida | mm_3866033741 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Estrategista Paciente | mm_3866200352 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Estrategista Relampago | mm_3866207203 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Estrutura Reforcada | mm_3910250036 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Estudo de Substância Vegetal | estudo_substancia_vegetal | 5 | 5 | Sobram 142 | 25 | Sobram 122 |
| Experimento de Guerra | experimento_guerra | 5 | 5 | Sobram 142 | 5 | Sobram 142 |
| Experimentos Proíbidos | experimentos_proibidos | 5 | 5 | Sobram 142 | 20 | Sobram 127 |
| Explorador Ardiloso | mm_3866180339 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Explorador astuto | mm_3906616732 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Explorador das Montanhas | explorador_montanhas | 5 | 5 | Sobram 142 | 5 | Sobram 142 |
| Extracao de Amostra Sutil | mm_3913754171 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Extração de Minério Básica | extracao_minerio_basica | 5 | 5 | Sobram 142 | 25 | Sobram 122 |
| Extração de Minério Intermediária | extracao_minerio_intermediaria | 5 | 10 | Sobram 137 | 25 | Sobram 122 |
| Extração de Veneno Animal | extracao_veneno_animal | 5 | 5 | Sobram 142 | 5 | Sobram 142 |
| Faro Animal | faro_animal | 5 | 9 | Sobram 138 | 9 | Sobram 138 |
| Fechamento de Tenketsu Avançado | fechamento_de_tenketsu_avancado | 5 | 37 | Sobram 110 · exige byakugan | 37 | Sobram 110 · exige byakugan |
| Fechamento de Tenketsu Basico | fechamento_de_tenketsu_basico | 5 | 16 | Sobram 131 · exige byakugan | 16 | Sobram 131 · exige byakugan |
| Fechamento de Tenketsu Intermediário | fechamento_de_tenketsu_intermediario | 5 | 27 | Sobram 120 · exige byakugan | 27 | Sobram 120 · exige byakugan |
| Ferro Negro (Kuromaru-Tetsu) (C) | mm_3868221173 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Fios de Ativacao | mm_3868273548 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Fios translucidos | mm_3868274004 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Fisico | fisico | 0 | — | Sem estágios compráveis | 486 | Faltam 339 |
| Fluxo Aereo | fluxo_aereo | 5 | 7 | Sobram 140 | 32 | Sobram 115 |
| Fluxo Chakra Visível | fluxo_chakra_visivel | 5 | 5 | Sobram 142 · exige akagan | 10 | Sobram 137 · exige akagan |
| Fluxo de Chakra | fluxo_chakra | 5 | 8 | Sobram 139 | 8 | Sobram 139 |
| Fluxo Termico | fluxo_termico | 5 | 7 | Sobram 140 | 31 | Sobram 116 |
| Foco e Concentracao | foco_concentracao | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Forca Amplificada | mm_3910250115 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Forja | forja | 0 | — | Sem estágios compráveis | 40 | Sobram 107 |
| Fornalha de Aco Médio (D) | mm_3866190480 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Fornalha de Aço Baixo Carbono (E) | fornalha_baixo_carbono | 5 | 5 | Sobram 142 | 15 | Sobram 132 |
| Fornalha de Bronze (E) | fornalha_bronze | 5 | 5 | Sobram 142 | 10 | Sobram 137 |
| Força em Ebulição | forca_ebulicao | 5 | 5 | Sobram 142 | 5 | Sobram 142 |
| Força nos Ombros | forca_nos_ombros | 5 | 9 | Sobram 138 | 19 | Sobram 128 |
| Fragmentacao Emocional | mm_3910253697 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Frenesi Assassina | mm_3866033746 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Fusao Instintiva | mm_3913754396 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Futton / Ebulição | futton_ebulicao | 5 | 5 | Sobram 142 | 15 | Sobram 132 |
| Fuuton | fuuton | 5 | 5 | Sobram 142 | 35 | Sobram 112 |
| Genjutsu Gustativo | genjutsu_gustativo | 5 | — | Travado · ID ausente: controle_energia_parasitario | — | Travado · ID ausente: controle_energia_parasitario |
| Genjutsu Intermediario | genjutsu_intermediario | 5 | 10 | Sobram 137 · exige akagan | 10 | Sobram 137 · exige akagan |
| Genjutsu Intermediario | mm_3866930681 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Genjutsu Ocular Basico | genjutsu_ocular_basico | 5 | 5 | Sobram 142 · exige akagan | 15 | Sobram 132 · exige akagan |
| Genjutsu Olfativo | genjutsu_olfativo | 5 | 5 | Sobram 142 | 15 | Sobram 132 |
| Genjutsu Sonoro | genjutsu_sonoro | 5 | — | Travado · ID ausente: controle_energia_parasitario | — | Travado · ID ausente: controle_energia_parasitario |
| Genjutsu Visual | genjutsu_visual | 5 | — | Travado · ID ausente: controle_energia_parasitario | — | Travado · ID ausente: controle_energia_parasitario |
| Genjutsu Visual Avançado | genjutsu_avancado | 5 | 30 | Sobram 117 · exige akagan, sharingan | 35 | Sobram 112 · exige akagan, sharingan |
| Genjutsu Visual Iniciante | genjutsu_visual_iniciante | 5 | 6 | Sobram 141 · exige sharingan | 6 | Sobram 141 · exige sharingan |
| Genjutsu Visual Intuitivo | genjutsu_visual_intuitivo | 5 | 63 | Sobram 84 · exige akagan, sharingan | 63 | Sobram 84 · exige akagan, sharingan |
| Guarda Basica | guarda_basica | 5 | 5 | Sobram 142 | 20 | Sobram 127 |
| Guerreiro das Profundezas | guerreiro_das_profundezas  | 5 | 15 | Sobram 132 | 15 | Sobram 132 |
| Habilidades Extrasensoriais | habilidades_extrasensoriais | 0 | — | Sem estágios compráveis | — | Travado · ciclo: audicao_discriminatoria → audicao_discriminatoria |
| Herbologia Básica | herbologia_basica | 5 | 5 | Sobram 142 | 20 | Sobram 127 |
| Hibridizador Experimental | mm_3913750039 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Identificação de Pontos de Chakra | identificacao_de_pontos_de_chakra | 5 | 11 | Sobram 136 · exige byakugan | 95 | Sobram 52 · exige byakugan |
| Ignição Falha | ignicao_falha | 5 | 5 | Sobram 142 | 5 | Sobram 142 |
| Ignorar Armadura | mm_3915372173 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Imbuição de Projétil | imbuir_caracteristicas | 5 | 12 | Sobram 135 | 12 | Sobram 135 |
| Imobilização | imobilizacao | 5 | 6 | Sobram 141 | 56 | Sobram 91 |
| Imobilização Acrobatica | imobilizacao_acrobatica | 5 | 8 | Sobram 139 | 8 | Sobram 139 |
| Imobilização Aérea | imobilizacao_aerea | 5 | 8 | Sobram 139 | 8 | Sobram 139 |
| Imobilização Dolorosa | imobilizacao_dolorosa | 5 | 7 | Sobram 140 | 17 | Sobram 130 |
| Imobilização Negra | imobilizacao_negra | 5 | 7 | Sobram 140 | 17 | Sobram 130 |
| Impulso Circular | impulso_circular | 5 | 8 | Sobram 139 | 8 | Sobram 139 |
| Impulso de Chakra Direto | impulso_de_chakra_direto | 5 | 17 | Sobram 130 · exige byakugan | 17 | Sobram 130 · exige byakugan |
| Impulso de Chakra Focal | impulso_de_chakra_focal | 5 | 12 | Sobram 135 · exige byakugan | 22 | Sobram 125 · exige byakugan |
| Impulso de Projétil | aceleracao_de_chakra | 5 | 11 | Sobram 136 | 16 | Sobram 131 |
| Imunidade a Ilusoes Visuais Simples | mm_3910256754 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Inercia Controlada | mm_3910253136 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Infusão de Chakra | infusao_de_chakra | 5 | 15 | Sobram 132 | 30 | Sobram 117 |
| Injeção de Chakra a Distância | injecao_de_chakra_a_distancia | 5 | 33 | Sobram 114 · exige byakugan | 33 | Sobram 114 · exige byakugan |
| Instinto de Enxame | mm_3910254201 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Integração Sistemica | mm_3895293368 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Interceptar Projeteis | interceptar_projeteis | 5 | 12 | Sobram 135 | 17 | Sobram 130 |
| Interrogatorio Parasitario | interrogatorio_parasitario | 5 | — | Travado · ID ausente: controle_energia_parasitario | — | Travado · ID ausente: controle_energia_parasitario |
| Investigacao de Campo | mm_3866178587 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Invocação Maior | invocacao_maior | 5 | 14 | Sobram 133 | 14 | Sobram 133 |
| Invocação Menor | invocacao_menor | 5 | 7 | Sobram 140 | 22 | Sobram 125 |
| Invocação Multipla | invocacao_multipla | 5 | 12 | Sobram 135 | 12 | Sobram 135 |
| Invocação Média | invocacao_media | 5 | 10 | Sobram 137 | 20 | Sobram 127 |
| Jinchuriki Perfeito | mm_3906625259 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Jinchurikis | jinchuriki | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Jinchuuriki comum | mm_3906625231 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Jinchuuriki do odio | mm_3906625213 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Jiton/Magnetismo | magnetismo | 5 | — | Travado · ID ausente: pressao_dos_ventos | — | Travado · ID ausente: pressao_dos_ventos |
| Jogo de Pés | jogo_de_pes | 5 | 16 | Sobram 131 | 21 | Sobram 126 |
| Juken Avançado | juken_avancado | 5 | 30 | Sobram 117 · exige byakugan | 35 | Sobram 112 · exige byakugan |
| Jutsu Continuo | jutsu_continuo | 5 | 9 | Sobram 138 | 9 | Sobram 138 |
| Kagutsuchi | Kagutsuchi | 5 | 43 | Sobram 104 · exige sharingan | 43 | Sobram 104 · exige sharingan |
| Kamui | kamui | 5 | 43 | Sobram 104 · exige sharingan | 43 | Sobram 104 · exige sharingan |
| Katon | katon | 5 | 5 | Sobram 142 | 35 | Sobram 112 |
| Kekkei Genkai | KKG | 0 | — | Sem estágios compráveis | — | Travado · ID ausente: pressao_dos_ventos |
| Kekkei Genkai Elemental | mm_3917272966 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Kekkei Genkai Física | mm_3923925124 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Ketsuryuugan | ketsuryuugan | 0 | — | Sem estágios compráveis | 40 | Sobram 107 · exige ketsuryuugan |
| Lama Corrosiva | lama_corrosiva | 5 | 5 | Sobram 142 | 20 | Sobram 127 |
| Lamina aquática | mm_3913687909 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Lamina de Vento | lamina_vento | 5 | 6 | Sobram 141 | 35 | Sobram 112 |
| Lamina Desonesta | mm_3915428347 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Lamina Longa | lamina_longa | 5 | 7 | Sobram 140 | 7 | Sobram 140 |
| Lamina Pequena | lamina_pequena | 5 | 6 | Sobram 141 | 6 | Sobram 141 |
| Lava Derretida | lava_derretida | 5 | 5 | Sobram 142 | 5 | Sobram 142 |
| Legado Genetico | mm_3913751503 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Leitura Corporal Basica | leitura_corporal_basica | 5 | 6 | Sobram 141 · exige sharingan | 6 | Sobram 141 · exige sharingan |
| Leitura de Chakra Basica | leitura_de_chakra_basica | 5 | 12 | Sobram 135 · exige sharingan | 12 | Sobram 135 · exige sharingan |
| Leitura de Fluxo | mm_3910255606 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Leitura de Reserva | mm_3910259846 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Leitura Empatica | mm_3910248273 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Leitura Sensorial de Baixo Alcance | leitura_sensorial_de_baixo_alcance | 5 | 6 | Sobram 141 · exige byakugan | 6 | Sobram 141 · exige byakugan |
| Leitura Sensorial de Medio Alcance | leitura_sensorial_de_medio_alcance | 5 | 15 | Sobram 132 · exige byakugan | 15 | Sobram 132 · exige byakugan |
| Levantamento de Peso | levantamento_de_peso | 5 | 6 | Sobram 141 | 70 | Sobram 77 |
| Liberação de Chakra por Tenketsu | liberacao_de_chakra_por_tenketsu | 5 | 16 | Sobram 131 · exige byakugan | 80 | Sobram 67 · exige byakugan |
| Liberação de Chakra por Tenketsu Extremo | liberacao_de_chakra_por_tenketsu_extremo | 5 | 26 | Sobram 121 · exige byakugan | 41 | Sobram 106 · exige byakugan |
| Liberação de Tenketsu Aprisionado Inicial | liberacao_de_tenketsu_aprisionado_inicial | 5 | 12 | Sobram 135 · exige byakugan | 12 | Sobram 135 · exige byakugan |
| Liga de Ferro com Carbono (D) | mm_3868218963 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Lingua da Besta | lingua_da_besta | 5 | — | Travado · ID ausente: controle_energia_parasitario | — | Travado · ID ausente: controle_energia_parasitario |
| Linha de Artificos de combate | mm_3868228826 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Linhagem de Armas de Combate Ninja | linha_arma_combate_ninja | 5 | 7 | Sobram 140 | 7 | Sobram 140 |
| Linhagem de Armas Pesadas | linhagem_arma_pesada | 5 | 7 | Sobram 140 | 7 | Sobram 140 |
| Linhagem de Mecanismos | linhagem_mecanismos | 5 | 8 | Sobram 139 | 8 | Sobram 139 |
| Liquido Pegajoso | liquido_pegajoso | 5 | 12 | Sobram 135 | 17 | Sobram 130 |
| Madeira de Arvores Centenarias (C) | mm_3868228829 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Madeira Endurecida por Chakra | mm_3868228828 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Madeira Milenar (A) | mm_3868228832 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Mamilos Doloridos | mamilos_doloridos | 5 | 8 | Sobram 139 | 13 | Sobram 134 |
| Mangekyou Sharingan | mangekyou_sharingan | 5 | 42 | Sobram 105 · exige sharingan | — | Travado · ID ausente: moldar_chakra |
| Mangekyou Sharingan Eterno | mangekyou_sharingan_eterno | 5 | 47 | Sobram 100 · exige sharingan | — | Travado · ID ausente: moldar_chakra |
| Manipulacao de Correntes | manipulacao_correntes | 5 | 11 | Sobram 136 | 22 | Sobram 125 |
| Manipulacao Refinada | manipulacao_refinada | 5 | 12 | Sobram 135 | 12 | Sobram 135 |
| Manobras de Apoio | mm_3915399491 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Mantendo a Guarda | mantendo_a_guarda | 5 | 7 | Sobram 140 | 23 | Sobram 124 |
| Manuseio de Haste | manuseio_haste | 5 | 5 | Sobram 142 | 15 | Sobram 132 |
| Maos Suaves | mm_3913748922 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Materiais Condutores e Isolantes | mm_3895290162 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Mecanismos Avancados | mm_3868460851 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Mecanismos Simples | mm_3868460701 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Medicina Intermediária | medicina_intermediaria | 5 | 5 | Sobram 142 | 10 | Sobram 137 |
| Medicina Veterinária | medicina_veterinaria | 5 | 5 | Sobram 142 | 10 | Sobram 137 |
| Melodia do Pesadelo | melodia_pesadelo | 5 | — | Travado · ID ausente: controle_energia_parasitario | — | Travado · ID ausente: controle_energia_parasitario |
| Melodia Infernal | mm_3866095816 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Memoria Operacional | mm_3910260537 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Memorização Instantanea | memorizacao_instantanea | 5 | 21 | Sobram 126 · exige sharingan | 21 | Sobram 126 · exige sharingan |
| Memória Sensorial | memoria_sensorial | 5 | 7 | Sobram 140 | 7 | Sobram 140 |
| Mergulhador | mergulhador | 5 | 11 | Sobram 136 | 16 | Sobram 131 |
| Mestre da Medicina | Mestre da Medicina | 5 | 34 | Sobram 113 | 34 | Sobram 113 |
| Mestre das Maldições | mestre_das_maldicoes | 5 | 16 | Sobram 131 | 16 | Sobram 131 |
| Mestre do Chakra Bijuu | mestre_do_chakra_bijuu | 5 | 16 | Sobram 131 | 16 | Sobram 131 |
| Mestre do Molde | moldar_chakra_4 | 5 | 8 | Sobram 139 | 8 | Sobram 139 |
| Mestre do Senjutsu | mestre_do_senjutsu | 5 | 16 | Sobram 131 | 16 | Sobram 131 |
| Mestre dos Temperos | mm_3868111044 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Mestre Elefante | mm_3906612959 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Metal Celeste (Ten no Hagane) (S) | mm_3868225773 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Mini Fazenda | mini_fazenda | 5 | 5 | Sobram 142 | 5 | Sobram 142 |
| Mira Avançada | mira_avancada | 5 | 16 | Sobram 131 | 16 | Sobram 131 |
| Mira Básica | mira_basica | 5 | 6 | Sobram 141 | 46 | Sobram 101 |
| Mira Intermediária | mira_intermediaria | 5 | 11 | Sobram 136 | 46 | Sobram 101 |
| Moldar Chakra Avançado | moldar_chakra_3 | 5 | 7 | Sobram 140 | 12 | Sobram 135 |
| Moldar Chakra Basico | moldar_chakra_1 | 5 | 5 | Sobram 142 | 20 | Sobram 127 |
| Moldar Chakra Intermediario | moldar_chakra_2 | 5 | 6 | Sobram 141 | 16 | Sobram 131 |
| Molde de Sangue | molde_de_sangue | 5 | 15 | Sobram 132 · exige ketsuryuugan | 20 | Sobram 127 · exige ketsuryuugan |
| Molde Yin Avnçado | molde_yin_3 | 5 | 11 | Sobram 136 | 11 | Sobram 136 |
| Molde Yin Intermediário | molde_yin_2 | 5 | 6 | Sobram 141 | 11 | Sobram 136 |
| Movimentação Defensiva | movimentacao_defensiva | 0 | — | Sem estágios compráveis | 121 | Sobram 26 |
| Movimentação ofensiva | movimentacao_ofensiva | 0 | — | Sem estágios compráveis | 110 | Sobram 37 |
| Movimentos de Corte | movimento_corte | 5 | 5 | Sobram 142 | 15 | Sobram 132 |
| Multipercepcao | mm_3910256426 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Navegacao Mental | navegacao_mental | 5 | — | Travado · ID ausente: controle_energia_parasitario | — | Travado · ID ausente: controle_energia_parasitario |
| Neutralizacao de Chakra | mm_3910248750 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Nevoa Ocultante | nevoa_ocultante | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| O Bardo | mm_3866204906 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| O Escultor | mm_3868107875 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| O Exibido | o_exibido | 5 | 12 | Sobram 135 | 17 | Sobram 130 |
| O Grande Golias | o_grande_golias | 5 | 15 | Sobram 132 | 15 | Sobram 132 |
| O Menestrel | mm_3866201020 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| O Pintor das Mil Formas | mm_3868106989 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| O Tecelao do Imperador | mm_3906614969 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Olfato Aguçado | olfato_agucado | 5 | 5 | Sobram 142 | 15 | Sobram 132 |
| Olfato Felino | mm_3906612774 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Olho Direito | olho_direito | 0 | — | Sem estágios compráveis | — | Travado · ID ausente: moldar_chakra |
| Olho do Naturalista | mm_3913748822 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Olho Esquerdo | olho_esquerdo | 0 | — | Sem estágios compráveis | 53 | Sobram 94 · exige sharingan |
| Olhos de aguia | mm_3906613667 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Ondas, Pulsos e Transmissao | mm_3895293192 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Ouro e Sangue | ouro_sangue | 5 | — | Travado · ID ausente: pressao_dos_ventos | — | Travado · ID ausente: pressao_dos_ventos |
| Ouvires do Chakra | mm_3868109868 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Paladar Aguçado | paladar_agucado | 5 | 5 | Sobram 142 | 15 | Sobram 132 |
| Paladar Universal | paladar_universal | 5 | 9 | Sobram 138 | 9 | Sobram 138 |
| Passos de Duelista | passos_duelista | 5 | 6 | Sobram 141 | 6 | Sobram 141 |
| Pedra Chakra-Condutora (B) | mm_3868228830 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Pegada Básica | pegada_basica | 5 | 5 | Sobram 142 | 80 | Sobram 67 |
| Pele Absorvente | mm_3910248932 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Pele de Chakra | pele_de_chakra | 5 | 17 | Sobram 130 | 17 | Sobram 130 |
| Penetração Relampago | penetracao_relampago | 5 | 10 | Sobram 137 | 20 | Sobram 127 |
| Percepcao Absoluta de Chakra | mm_3910255541 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Percepcao de Fraquezas Biologicas | mm_3913753462 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Percepção Aprimorada | percepcao_aprimorada | 5 | 8 | Sobram 139 · exige sharingan | — | Travado · ID ausente: moldar_chakra |
| Percepção de Fluxo Básica | percepcao_de_fluxo_basica | 5 | 6 | Sobram 141 · exige byakugan | 6 | Sobram 141 · exige byakugan |
| Percepção de Fluxo Intermediaria | percepcao_de_fluxo_intermediaria | 5 | 17 | Sobram 130 · exige byakugan | 17 | Sobram 130 · exige byakugan |
| Perfume Demoníaco | perfume_demoniaco | 5 | 5 | Sobram 142 | 5 | Sobram 142 |
| Persistencia Invocada | mm_3910254353 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Pesquisa Basica | pesquisa_basica | 0 | — | Sem estágios compráveis | 200 | Faltam 53 |
| Pesquisa Futuristica | pesquisa_futuristica | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Pintor em ascencao | mm_3868106762 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Plague Doctor V1 | plague_doctor_v1 | 5 | 5 | Sobram 142 | 5 | Sobram 142 |
| Polem Imperceptivel | polem_imperceptivel | 5 | 6 | Sobram 141 | 6 | Sobram 141 |
| Ponto Vital - Monge | mm_3866033744 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Ponto Vital - Patife | mm_3866033745 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Ponto Vital: Assassinato | ponto_vital_assassinato | 5 | 19 | Sobram 128 | 31 | Sobram 116 |
| Ponto Vital: Massacre | ponto_vital_massacre | 5 | 29 | Sobram 118 | 29 | Sobram 118 |
| Ponto Vital: Perseguição | ponto_vital_perseguicao | 5 | 23 | Sobram 124 | 30 | Sobram 117 |
| Postura Estoica | postura_estoica | 5 | 17 | Sobram 130 | 17 | Sobram 130 |
| Precisao Heroica | mm_3915428178 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Precisao Integrada | mm_3910254982 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Precisao Visual | precisao_visual | 5 | 7 | Sobram 140 | 12 | Sobram 135 |
| Precisão | precisao | 5 | 5 | Sobram 142 | 50 | Sobram 97 |
| Precisão de Golpe Interno | precisao_de_golpe_interno | 5 | 12 | Sobram 135 · exige byakugan | 81 | Sobram 66 · exige byakugan |
| Precisão Indireta | precisao_indireta | 5 | 13 | Sobram 134 | 13 | Sobram 134 |
| Precisão Visual | precisao_visual_byakugan | 5 | 6 | Sobram 141 · exige byakugan | 7 | Sobram 140 · exige byakugan |
| Predição de Movimento | predicao_de_movimento | 5 | 23 | Sobram 124 · exige sharingan | 23 | Sobram 124 · exige sharingan |
| Presenca de Julgamento | mm_3910251074 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Presença Dominante | mm_3910248317 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Presença Multipla | mm_3910249779 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Pressao Ambiental | mm_3910247458 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Pressao Dos Ventos | pressao_ventos | 5 | 8 | Sobram 139 | 28 | Sobram 119 |
| Pressao Incandescente | pressao_incandescente | 5 | 10 | Sobram 137 | 21 | Sobram 126 |
| Primeiro Tomoe | primeiro_tomoe | 5 | 5 | Sobram 142 · exige sharingan | — | Travado · ID ausente: moldar_chakra |
| Primeiros Socorros | primeiros_socorros | 5 | 5 | Sobram 142 | 35 | Sobram 112 |
| Projeção e Arremessos | projecao_arremesso | 5 | 6 | Sobram 141 | 21 | Sobram 126 |
| Propagaçao Ignea | propagacao_ignea | 5 | 9 | Sobram 138 | 9 | Sobram 138 |
| Propagação Aerea | propagacao_aerea | 5 | 10 | Sobram 137 | 25 | Sobram 122 |
| Propagação Eletrica | propagacao_eletrica | 5 | 9 | Sobram 138 | 9 | Sobram 138 |
| Proto-Gerador | mm_3895285068 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Pulso Eletrico | pulso_eletrico | 5 | 6 | Sobram 141 | 35 | Sobram 112 |
| Punho Básico | socos_pesados | 5 | 5 | Sobram 142 | 15 | Sobram 132 |
| Punho Escanor | punho_escanor | 5 | 8 | Sobram 139 | 8 | Sobram 139 |
| Punho Perfurante | punhos_de_chakra_perfuracao | 5 | 7 | Sobram 140 | 7 | Sobram 140 |
| Punhos de Chakra Aparar | punhos_de_chakra_aparar | 5 | 27 | Sobram 120 | 47 | Sobram 100 |
| Punhos de Chakra: Bloqueio | punhos_de_chakra_bloqueio | 5 | 14 | Sobram 133 | 19 | Sobram 128 |
| Purificador de Gemas | purificador_gemas | 5 | 15 | Sobram 132 | 15 | Sobram 132 |
| Pé Alado | pe_alado | 5 | 19 | Sobram 128 | 19 | Sobram 128 |
| Pés de Chakra Esmagamento | pes_de_chakra_esmagamento | 5 | 7 | Sobram 140 | 7 | Sobram 140 |
| Pés Marciais | pes_marciais | 5 | 6 | Sobram 141 | 11 | Sobram 136 |
| Pílulas Básicas | pilulas_basicas | 5 | 5 | Sobram 142 | 5 | Sobram 142 |
| Quebra de Defesa Completa | quebra_de_defesa_completa | 5 | 9 | Sobram 138 | 9 | Sobram 138 |
| Quebra de Defesa Parcial | quebra_de_defesa_parcial | 5 | 7 | Sobram 140 | 17 | Sobram 130 |
| Quebra de Ilusão Simples | quebra_de_ilusão_simples | 5 | 11 | Sobram 136 · exige ketsuryuugan | 16 | Sobram 131 · exige ketsuryuugan |
| Raiton | raiton | 5 | 5 | Sobram 142 | 35 | Sobram 112 |
| Rastreador avido | mm_3906612820 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Rebatendo | mm_3915453367 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Rebatimento de Ninjutsu | mm_3867626938 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Rebatimento pesado | mm_3867626799 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Reconhecimento Terreno | reconhecimento_terreno | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Recuperacao Gradual | mm_3912399671 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Recuperação de Folego | recuperacao_folego | 5 | 23 | Sobram 124 | 23 | Sobram 124 |
| Recuperação Ossea com Chakra | recuperacao_ossea_com_chakra | 5 | 16 | Sobram 131 | — | Travado · ID ausente: mestre_de_medicina |
| Redução do Custo de Chakra | reducao_do_custo_de_chakra | 5 | 48 | Sobram 99 · exige sharingan | 48 | Sobram 99 · exige sharingan |
| Reflexos Auditivosa | reflexos_auditivos | 5 | 7 | Sobram 140 | — | Travado · ciclo: audicao_discriminatoria → audicao_discriminatoria |
| Reflexos de Combate | reflexos_de_combate | 5 | 5 | Sobram 142 | 121 | Sobram 26 |
| Reflexos Tateis | reflexos_tateis | 5 | 7 | Sobram 140 | 12 | Sobram 135 |
| Reforço Muscular | reforco_muscular | 5 | 5 | Sobram 142 | 30 | Sobram 117 |
| Regeneração Avançada | regeneracao_avancada | 5 | 26 | Sobram 121 | — | Travado · ID ausente: mestre_de_medicina |
| Regeneração Básica | regeneracao_basica | 5 | 13 | Sobram 134 | 31 | Sobram 116 |
| Regeneração do Sabio | regeneracao_do_sabio | 5 | 21 | Sobram 126 | 21 | Sobram 126 |
| Regeneração Superficial | regeneracao_superficial | 5 | 12 | Sobram 135 | — | Travado · ID ausente: mestre_de_medicina |
| Remédio Vegetal | remedio_vegetal | 5 | 5 | Sobram 142 | 10 | Sobram 137 |
| Repelimento Continuo | repelimento_continuo | 5 | 33 | Sobram 114 | 33 | Sobram 114 |
| Repelimento de Ninjutsu | repelimento_de_ninjutsu | 5 | 32 | Sobram 115 | 32 | Sobram 115 |
| Repelimento Pesado | repelimento_pesado | 5 | 29 | Sobram 118 | 34 | Sobram 113 |
| Reserva Reativa | mm_3910253962 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Resiliencia Sincronizada | mm_3910249472 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Resistencia a Genjutsu | resistencia_a_genjutsu | 5 | 43 | Sobram 104 · exige sharingan | 43 | Sobram 104 · exige sharingan |
| Resistencia a Morte | mm_3910250838 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Resistencia a Ninjutsu | mm_3910249086 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Resistencia a Sobrecarga | mm_3910256150 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Resistencia Corporal | resistencia_corporal | 5 | 5 | Sobram 142 | 74 | Sobram 73 |
| Resistencia de Aço | resistencia_de_aco | 5 | 7 | Sobram 140 | 22 | Sobram 125 |
| Resistencia Espiritual | mm_3910248408 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Revestimento de Chakra | revestimento_chakra | 5 | 5 | Sobram 142 | 18 | Sobram 129 |
| Rinnegan | mm_3867540014 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Rinnegan (Bloq) | mm_3867534996 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Rompe Armaduras | mm_3915420598 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Salto Aprimorado | salto_aprimorado | 5 | 7 | Sobram 140 | 27 | Sobram 120 |
| Saraivada | saraivada | 5 | 6 | Sobram 141 | 11 | Sobram 136 |
| Seda e Veludo | mm_3866191477 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Segundo Tomoe | segundo_tomoe | 5 | 11 | Sobram 136 · exige sharingan | — | Travado · ID ausente: moldar_chakra |
| Selamento Avançado | selamento_3 | 5 | 20 | Sobram 127 | 20 | Sobram 127 |
| Selamento Básico | selamento_1 | 5 | 7 | Sobram 140 | 20 | Sobram 127 |
| Selamento de Chakra | selamento_chakra | 5 | 8 | Sobram 139 | 13 | Sobram 134 |
| Selamento de Energias | selamento_energias | 5 | 5 | Sobram 142 | 15 | Sobram 132 |
| Selamento Intermediario | selamento_2 | 5 | 13 | Sobram 134 | 20 | Sobram 127 |
| Selo de Confinamento | selamento_confinamento | 5 | 11 | Sobram 136 | 11 | Sobram 136 |
| Senhor da Colina | mm_3915465642 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Sensor da Natureza | mm_3906612418 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Sentido Estendido | sentido_estendido | 5 | 5 | Sobram 142 · exige akagan | 15 | Sobram 132 · exige akagan |
| Sentir Chakra | sentir_chakra | 5 | 5 | Sobram 142 | 15 | Sobram 132 |
| Sequencia de Impulso: Palmadas | sequencia_de_impulso_palmadas | 5 | 17 | Sobram 130 · exige byakugan | 17 | Sobram 130 · exige byakugan |
| Sequência de Punhos | pugilista_agil | 5 | 6 | Sobram 141 | 11 | Sobram 136 |
| Sharingan | sharingan | 0 | — | Sem estágios compráveis | — | Travado · ID ausente: moldar_chakra |
| Shikotsumyaku/Veia Ossea do Cadaver | mm_3923926426 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Shurikenjutsu | shurikenjutsu | 0 | — | Sem estágios compráveis | 85 | Sobram 62 |
| Sincronia Corpo–Chakra | mm_3910257050 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Sintese Genetica Avancada | mm_3913750512 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Souma no Kou/Gemeos Demoniacos | mm_3923926399 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Suiton | suiton | 5 | 5 | Sobram 142 | 25 | Sobram 122 |
| Supressao de Genjutsu | mm_3910255856 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Susanoo Inicial | susanoo_inicial | 5 | — | Travado · ID ausente: moldar_chakra | — | Travado · ID ausente: moldar_chakra |
| Susanoo Intermediario | susanoo_intermediario | 5 | — | Travado · ID ausente: moldar_chakra | — | Travado · ID ausente: moldar_chakra |
| Susanoo Perfeito | mm_3867331056 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Talhar Gemas | mm_3866182893 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Talhar Objeto | mm_3866183781 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Tato Aguçado | tato_agucado | 5 | 5 | Sobram 142 | 15 | Sobram 132 |
| Tecer e Costurar | mm_3866183185 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Tempestade de Aço | tempestade_de_aco | 5 | 7 | Sobram 140 | 7 | Sobram 140 |
| Teoria Avancada da Corrente | mm_3895289891 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Terceiro Tomoe | terceiro_tomoe | 5 | 19 | Sobram 128 · exige sharingan | — | Travado · ID ausente: moldar_chakra |
| Termocepcao | termocepcao | 5 | 9 | Sobram 138 | 9 | Sobram 138 |
| Testes de Sangue | testes_sangue | 5 | 5 | Sobram 142 | 10 | Sobram 137 |
| Tolerancia a Dano | mm_3910250443 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Tolerancia a Dor Sensorial | mm_3910257587 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Tolerancia a Dor Sensorial II | mm_3910756039 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Toque do Preservador | mm_3913753945 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Tranquilidade do Sabio | mm_3866206917 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Transferência de Chakra | transferencia_de_chakra | 5 | 14 | Sobram 133 | 34 | Sobram 113 |
| Treinado com Pesos | treinado_com_pesos | 5 | 9 | Sobram 138 | 9 | Sobram 138 |
| Treinamento de Menssageiro | treinamento_de_menssageiro | 5 | 8 | Sobram 139 | 23 | Sobram 124 |
| Tsukuyomi | tsukuyomi | 5 | 43 | Sobram 104 · exige sharingan | 43 | Sobram 104 · exige sharingan |
| Uchi Mata | uchi_mata | 5 | 8 | Sobram 139 | 8 | Sobram 139 |
| Veneno Gasoso | veneno_gasoso | 5 | 5 | Sobram 142 | 35 | Sobram 112 |
| Veneno Líquido | veneno_liquido | 5 | 5 | Sobram 142 | 5 | Sobram 142 |
| Vinculo De Ferramentas Basicas | vinculo_ferramenta_basica | 5 | 5 | Sobram 142 | 5 | Sobram 142 |
| Visao Corporal | visao_corporal | 5 | 7 | Sobram 140 · exige ketsuryuugan | 22 | Sobram 125 · exige ketsuryuugan |
| Visao de Chakra | visao_de_chakra | 5 | 8 | Sobram 139 · exige ketsuryuugan | 18 | Sobram 129 · exige ketsuryuugan |
| Visao do Pesadelo | visao_pesadelo | 5 | — | Travado · ID ausente: controle_energia_parasitario | — | Travado · ID ausente: controle_energia_parasitario |
| Visão Aguçada | visao_agucado | 5 | 5 | Sobram 142 | 15 | Sobram 132 |
| Visão Analitica | visao_analitica | 5 | 20 | Sobram 127 · exige sharingan | 35 | Sobram 112 · exige sharingan |
| Visão Cinetica | visao_cinetica | 5 | 14 | Sobram 133 · exige sharingan | — | Travado · ID ausente: moldar_chakra |
| Visão de Chakra Avançado | visao_de_chakra_avancado | 5 | 14 | Sobram 133 · exige byakugan | 26 | Sobram 121 · exige byakugan |
| Visão Hipersensorial | visao_hipersensorial | 5 | 49 | Sobram 98 · exige sharingan | 49 | Sobram 98 · exige sharingan |
| Visão por de Baixo da Roupa | visao_por_de_baixo_da_roupa | 1 | 6 | Sobram 141 · exige byakugan | 6 | Sobram 141 · exige byakugan |
| Vitalidade Continua | vitalidade_continua | 5 | 16 | Sobram 131 | 28 | Sobram 119 |
| Youton / Dissolução | youton_dissolucao | 5 | 5 | Sobram 142 | 25 | Sobram 122 |
| Zoom Optico | zoom_optico | 20 | 37 | Sobram 110 · exige byakugan | 37 | Sobram 110 · exige byakugan |
| Ás dos Ares | as_dos_ares | 5 | 16 | Sobram 131 | 21 | Sobram 126 |

