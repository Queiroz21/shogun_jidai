# Simulação integral da árvore de Skills · nível 100 — histórica

> **Documento desatualizado:** esta simulação foi produzida com 3 pontos por avanço. A regra vigente concede 2, portanto o orçamento correto do nível 100 é **198 pontos**. As combinações e sobras abaixo não devem ser usadas para balanceamento atual até a simulação ser regenerada.

Snapshot de game_data/skills_v1: 2026-12-03T18:18:58.169931Z. Orçamento: **297 pontos de Skill** no nível 100, com zero na criação e 3 por avanço. A progressão de atributos é separada: 100 iniciais e 8 por avanço, ou 892 no nível 100.

Um estágio custa 1 ponto. O teste segue o campo de requisitos usado na compra e usa a posição na árvore para delimitar o ramo. Nó-guia com máximo zero não custa pontos. Para um ramo completo, entram todos os estágios compráveis do ramo e os requisitos externos alcançáveis. Acesso a dōjutsu é uma condição da ficha, conforme a visibilidade do portal. A soma não mede dano, cura ou eficácia em mesa.

## Cobertura

- 573 nós. 332 compráveis.
- 17 compras máximas travadas por pré-requisito.
- 42 ramificações com pelo menos uma compra travada.

## Famílias e ramos principais

| Ramo | ID | Compráveis | Estágios dentro do ramo | Custo completo | Resultado |
| --- | --- | --- | --- | --- | --- |
| Kekkei Genkai | KKG | 11 | 55 | — | Travado · ID ausente: pressao_dos_ventos |
| Fisico | fisico | 95 | 475 | 486 | Faltam 189 |
| Nevoa Ocultante | nevoa_ocultante | 0 | 0 | — | Sem estágios compráveis |
| Doujutsus | doujutsu | 71 | 366 | — | Travado · ID ausente: moldar_chakra |
| Jinchurikis | jinchuriki | 0 | 0 | — | Sem estágios compráveis |
| Chakra | chakra | 107 | 535 | — | Travado · ID ausente: controle_energia_parasitario; ID ausente: mestre_de_medicina; ciclo: audicao_discriminatoria → audicao_discriminatoria |
| Aptidões Mentais | mental | 48 | 240 | 240 | Sobram 57 |
| Akagan | akagan | 9 | 45 | 45 | Sobram 252 · exige akagan |
| Aprimoramentos Fisicos | aprimoramento_fisico | 19 | 95 | 104 | Sobram 193 |
| Artes Nobres | artes_nobres | 0 | 0 | — | Sem estágios compráveis |
| Artesanato | artesanato_simples | 0 | 0 | — | Sem estágios compráveis |
| Bukijutsu | bukijutsu | 15 | 75 | 83 | Sobram 214 |
| Byakugan | byakugan | 25 | 136 | 136 | Sobram 161 · exige byakugan |
| Chakra Elemental | elemental | 33 | 165 | 165 | Sobram 132 |
| Chakra Yang | yang | 19 | 95 | — | Travado · ID ausente: mestre_de_medicina |
| Chakra Yin | yin | 15 | 75 | — | Travado · ID ausente: controle_energia_parasitario |
| Colheita Feliz | colheita_feliz | 7 | 35 | 35 | Sobram 262 |
| Combinação Química Básica | combinacao_quimica_basica | 17 | 85 | 85 | Sobram 212 |
| Criaçãode Armadilhas | criacao_armadilhas | 0 | 0 | — | Sem estágios compráveis |
| Doton | doton | 7 | 35 | 35 | Sobram 262 |
| Essencia Espacial | essencia_espacial | 11 | 55 | 55 | Sobram 242 |
| Experimentos Proíbidos | experimentos_proibidos | 4 | 20 | 20 | Sobram 277 |
| Extração de Minério Básica | extracao_minerio_basica | 5 | 25 | 25 | Sobram 272 |
| Foco e Concentracao | foco_concentracao | 0 | 0 | — | Sem estágios compráveis |
| Forja | forja | 8 | 40 | 40 | Sobram 257 |
| Futton / Ebulição | futton_ebulicao | 3 | 15 | 15 | Sobram 282 |
| Fuuton | fuuton | 7 | 35 | 35 | Sobram 262 |
| Habilidades Extrasensoriais | habilidades_extrasensoriais | 18 | 90 | — | Travado · ciclo: audicao_discriminatoria → audicao_discriminatoria |
| Jinchuriki Perfeito | mm_3906625259 | 0 | 0 | — | Sem estágios compráveis |
| Jinchuuriki comum | mm_3906625231 | 0 | 0 | — | Sem estágios compráveis |
| Jinchuuriki do odio | mm_3906625213 | 0 | 0 | — | Sem estágios compráveis |
| Jiton/Magnetismo | magnetismo | 3 | 15 | — | Travado · ID ausente: pressao_dos_ventos |
| Katon | katon | 7 | 35 | 35 | Sobram 262 |
| Kekkei Genkai Elemental | mm_3917272966 | 0 | 0 | — | Sem estágios compráveis |
| Kekkei Genkai Física | mm_3923925124 | 0 | 0 | — | Sem estágios compráveis |
| Ketsuryuugan | ketsuryuugan | 8 | 40 | 40 | Sobram 257 · exige ketsuryuugan |
| Movimentação Defensiva | movimentacao_defensiva | 23 | 115 | 121 | Sobram 176 |
| Movimentação ofensiva | movimentacao_ofensiva | 22 | 110 | 110 | Sobram 187 |
| Pesquisa Basica | pesquisa_basica | 40 | 200 | 200 | Sobram 97 |
| Pesquisa Futuristica | pesquisa_futuristica | 0 | 0 | — | Sem estágios compráveis |
| Primeiros Socorros | primeiros_socorros | 7 | 35 | 35 | Sobram 262 |
| Raiton | raiton | 7 | 35 | 35 | Sobram 262 |
| Reconhecimento Terreno | reconhecimento_terreno | 0 | 0 | — | Sem estágios compráveis |
| Rinnegan | mm_3867540014 | 0 | 0 | — | Sem estágios compráveis |
| Sharingan | sharingan | 29 | 145 | — | Travado · ID ausente: moldar_chakra |
| Shurikenjutsu | shurikenjutsu | 16 | 80 | 85 | Sobram 212 |
| Suiton | suiton | 5 | 25 | 25 | Sobram 272 |
| Youton / Dissolução | youton_dissolucao | 5 | 25 | 25 | Sobram 272 |
| essencia da natureza | essencia_natureza | 11 | 55 | 55 | Sobram 242 |

## Personagens de referência

| Perfil | Pontos | Resultado |
| --- | --- | --- |
| Médico humano · Primeiros Socorros, Medicina Intermediária e Cirurgião de Humanos | 15 | Sobram 282 |
| Medicina de campo completa · Primeiros Socorros e descendentes | 35 | Sobram 262 |
| Médico de Chakra · Regeneração Avançada e descendentes | — | Travado · ID ausente: mestre_de_medicina |
| Médico de Chakra · Mestre da Medicina no cadastro atual | 34 | Sobram 263 |
| Full físico · todos os estágios compráveis | 486 | Faltam 189 |
| Lutador · Ofensiva e Resistência Corporal completas | 184 | Sobram 113 |
| Lutador · Ofensiva e Bukijutsu completos | 193 | Sobram 104 |
| Lutador · Ofensiva completa e Defesa até onde o cadastro permite | 231 | Sobram 66 |
| Físico completo até onde o cadastro permite | 486 | Faltam 189 |
| Sharingan · Mangekyō Eterno no máximo | 47 | Sobram 250 · exige sharingan |
| Byakugan · Byakugan Masterizado no máximo | 21 | Sobram 276 · exige byakugan |
| Byakugan · Fechamento de Tenketsu Avançado no máximo | 37 | Sobram 260 · exige byakugan |
| Médico e lutador · medicina de campo e ofensiva completas | 145 | Sobram 152 |
| Médico e dōjutsu · medicina de campo e Byakugan completo | 171 | Sobram 126 · exige byakugan |
| Ocular e físico · Sharingan completo e ofensiva completa | — | Travado · ID ausente: moldar_chakra |
| Ocular e físico · Mangekyō Eterno e ofensiva completa | 157 | Sobram 140 · exige sharingan |
| Ocular e físico · Tenketsu Avançado e ofensiva completa | 147 | Sobram 150 · exige byakugan |
| Carreira e dōjutsu · Byakugan, medicina de campo e Forja completas | 211 | Sobram 86 · exige byakugan |
| Três ramos · Akagan, medicina de campo e Forja completas | 120 | Sobram 177 · exige akagan |
| Contraprova médica com alias de Mestre da Medicina corrigido na simulação | 50 | Sobram 247 |

## Combinações de ramos

Foram cruzadas todas as duplas e trincas de ramos principais com estágios e compra válida. Ramos que se contêm não entram no mesmo pacote. Pré-requisitos compartilhados só são pagos uma vez. Pacotes com vários dōjutsu mostram os acessos exigidos, sem presumir que a ficha pode acumulá-los.

- 2 ramos: 290 pacotes. 284 cabem (217 sem acesso especial e 67 condicionais).
- 3 ramos: 2090 pacotes. 1896 cabem (1241 sem acesso especial e 655 condicionais).

### Pacotes que cabem em 297 pontos

| Ramos | Pontos | Resultado |
| --- | --- | --- |
| Experimentos Proíbidos + Futton / Ebulição | 35 | Sobram 262 |
| Extração de Minério Básica + Futton / Ebulição | 40 | Sobram 257 |
| Futton / Ebulição + Suiton | 40 | Sobram 257 |
| Futton / Ebulição + Youton / Dissolução | 40 | Sobram 257 |
| Experimentos Proíbidos + Extração de Minério Básica | 45 | Sobram 252 |
| Experimentos Proíbidos + Suiton | 45 | Sobram 252 |
| Experimentos Proíbidos + Youton / Dissolução | 45 | Sobram 252 |
| Colheita Feliz + Futton / Ebulição | 50 | Sobram 247 |
| Doton + Futton / Ebulição | 50 | Sobram 247 |
| Extração de Minério Básica + Suiton | 50 | Sobram 247 |
| Extração de Minério Básica + Youton / Dissolução | 50 | Sobram 247 |
| Futton / Ebulição + Fuuton | 50 | Sobram 247 |
| Futton / Ebulição + Katon | 50 | Sobram 247 |
| Futton / Ebulição + Primeiros Socorros | 50 | Sobram 247 |
| Futton / Ebulição + Raiton | 50 | Sobram 247 |
| Suiton + Youton / Dissolução | 50 | Sobram 247 |
| Colheita Feliz + Experimentos Proíbidos | 55 | Sobram 242 |
| Doton + Experimentos Proíbidos | 55 | Sobram 242 |
| Experimentos Proíbidos + Fuuton | 55 | Sobram 242 |
| Experimentos Proíbidos + Katon | 55 | Sobram 242 |
| Experimentos Proíbidos + Primeiros Socorros | 55 | Sobram 242 |
| Experimentos Proíbidos + Raiton | 55 | Sobram 242 |
| Forja + Futton / Ebulição | 55 | Sobram 242 |
| Futton / Ebulição + Ketsuryuugan | 55 | Sobram 242 · exige ketsuryuugan |
| Akagan + Futton / Ebulição | 60 | Sobram 237 · exige akagan |
| Colheita Feliz + Extração de Minério Básica | 60 | Sobram 237 |
| Colheita Feliz + Suiton | 60 | Sobram 237 |
| Colheita Feliz + Youton / Dissolução | 60 | Sobram 237 |
| Doton + Extração de Minério Básica | 60 | Sobram 237 |
| Doton + Suiton | 60 | Sobram 237 |
| Doton + Youton / Dissolução | 60 | Sobram 237 |
| Experimentos Proíbidos + Forja | 60 | Sobram 237 |
| Experimentos Proíbidos + Ketsuryuugan | 60 | Sobram 237 · exige ketsuryuugan |
| Extração de Minério Básica + Fuuton | 60 | Sobram 237 |
| Extração de Minério Básica + Katon | 60 | Sobram 237 |
| Extração de Minério Básica + Primeiros Socorros | 60 | Sobram 237 |
| Extração de Minério Básica + Raiton | 60 | Sobram 237 |
| Fuuton + Suiton | 60 | Sobram 237 |
| Fuuton + Youton / Dissolução | 60 | Sobram 237 |
| Katon + Suiton | 60 | Sobram 237 |
| Katon + Youton / Dissolução | 60 | Sobram 237 |
| Primeiros Socorros + Suiton | 60 | Sobram 237 |
| Primeiros Socorros + Youton / Dissolução | 60 | Sobram 237 |
| Raiton + Suiton | 60 | Sobram 237 |
| Raiton + Youton / Dissolução | 60 | Sobram 237 |
| Akagan + Experimentos Proíbidos | 65 | Sobram 232 · exige akagan |
| Extração de Minério Básica + Forja | 65 | Sobram 232 |
| Extração de Minério Básica + Ketsuryuugan | 65 | Sobram 232 · exige ketsuryuugan |
| Forja + Suiton | 65 | Sobram 232 |
| Forja + Youton / Dissolução | 65 | Sobram 232 |
| Ketsuryuugan + Suiton | 65 | Sobram 232 · exige ketsuryuugan |
| Ketsuryuugan + Youton / Dissolução | 65 | Sobram 232 · exige ketsuryuugan |
| Akagan + Extração de Minério Básica | 70 | Sobram 227 · exige akagan |
| Akagan + Suiton | 70 | Sobram 227 · exige akagan |
| Akagan + Youton / Dissolução | 70 | Sobram 227 · exige akagan |
| Colheita Feliz + Doton | 70 | Sobram 227 |
| Colheita Feliz + Fuuton | 70 | Sobram 227 |
| Colheita Feliz + Katon | 70 | Sobram 227 |
| Colheita Feliz + Primeiros Socorros | 70 | Sobram 227 |
| Colheita Feliz + Raiton | 70 | Sobram 227 |
| Doton + Fuuton | 70 | Sobram 227 |
| Doton + Katon | 70 | Sobram 227 |
| Doton + Primeiros Socorros | 70 | Sobram 227 |
| Doton + Raiton | 70 | Sobram 227 |
| Essencia Espacial + Futton / Ebulição | 70 | Sobram 227 |
| Futton / Ebulição + essencia da natureza | 70 | Sobram 227 |
| Fuuton + Katon | 70 | Sobram 227 |
| Fuuton + Primeiros Socorros | 70 | Sobram 227 |
| Fuuton + Raiton | 70 | Sobram 227 |
| Katon + Primeiros Socorros | 70 | Sobram 227 |
| Katon + Raiton | 70 | Sobram 227 |
| Primeiros Socorros + Raiton | 70 | Sobram 227 |
| Colheita Feliz + Forja | 75 | Sobram 222 |
| Colheita Feliz + Ketsuryuugan | 75 | Sobram 222 · exige ketsuryuugan |
| Doton + Forja | 75 | Sobram 222 |
| Doton + Ketsuryuugan | 75 | Sobram 222 · exige ketsuryuugan |
| Essencia Espacial + Experimentos Proíbidos | 75 | Sobram 222 |
| Experimentos Proíbidos + essencia da natureza | 75 | Sobram 222 |
| Forja + Fuuton | 75 | Sobram 222 |
| Forja + Katon | 75 | Sobram 222 |
| Forja + Primeiros Socorros | 75 | Sobram 222 |
| Forja + Raiton | 75 | Sobram 222 |
| Fuuton + Ketsuryuugan | 75 | Sobram 222 · exige ketsuryuugan |
| Katon + Ketsuryuugan | 75 | Sobram 222 · exige ketsuryuugan |
| Ketsuryuugan + Primeiros Socorros | 75 | Sobram 222 · exige ketsuryuugan |
| Ketsuryuugan + Raiton | 75 | Sobram 222 · exige ketsuryuugan |
| Akagan + Colheita Feliz | 80 | Sobram 217 · exige akagan |
| Akagan + Doton | 80 | Sobram 217 · exige akagan |
| Akagan + Fuuton | 80 | Sobram 217 · exige akagan |
| Akagan + Katon | 80 | Sobram 217 · exige akagan |
| Akagan + Primeiros Socorros | 80 | Sobram 217 · exige akagan |
| Akagan + Raiton | 80 | Sobram 217 · exige akagan |
| Essencia Espacial + Extração de Minério Básica | 80 | Sobram 217 |
| Essencia Espacial + Suiton | 80 | Sobram 217 |
| Essencia Espacial + Youton / Dissolução | 80 | Sobram 217 |
| Extração de Minério Básica + essencia da natureza | 80 | Sobram 217 |
| Forja + Ketsuryuugan | 80 | Sobram 217 · exige ketsuryuugan |
| Suiton + essencia da natureza | 80 | Sobram 217 |
| Youton / Dissolução + essencia da natureza | 80 | Sobram 217 |
| Akagan + Forja | 85 | Sobram 212 · exige akagan |
| Akagan + Ketsuryuugan | 85 | Sobram 212 · exige akagan, ketsuryuugan |
| Colheita Feliz + Essencia Espacial | 90 | Sobram 207 |
| Colheita Feliz + essencia da natureza | 90 | Sobram 207 |
| Doton + Essencia Espacial | 90 | Sobram 207 |
| Doton + essencia da natureza | 90 | Sobram 207 |
| Essencia Espacial + Fuuton | 90 | Sobram 207 |
| Essencia Espacial + Katon | 90 | Sobram 207 |
| Essencia Espacial + Primeiros Socorros | 90 | Sobram 207 |
| Essencia Espacial + Raiton | 90 | Sobram 207 |
| Fuuton + essencia da natureza | 90 | Sobram 207 |
| Katon + essencia da natureza | 90 | Sobram 207 |
| Primeiros Socorros + essencia da natureza | 90 | Sobram 207 |
| Raiton + essencia da natureza | 90 | Sobram 207 |
| Essencia Espacial + Forja | 95 | Sobram 202 |
| Essencia Espacial + Ketsuryuugan | 95 | Sobram 202 · exige ketsuryuugan |
| Forja + essencia da natureza | 95 | Sobram 202 |
| Ketsuryuugan + essencia da natureza | 95 | Sobram 202 · exige ketsuryuugan |
| Bukijutsu + Futton / Ebulição | 98 | Sobram 199 |
| Akagan + Essencia Espacial | 100 | Sobram 197 · exige akagan |
| Akagan + essencia da natureza | 100 | Sobram 197 · exige akagan |
| Combinação Química Básica + Futton / Ebulição | 100 | Sobram 197 |
| Futton / Ebulição + Shurikenjutsu | 100 | Sobram 197 |
| Bukijutsu + Experimentos Proíbidos | 103 | Sobram 194 |
| Combinação Química Básica + Experimentos Proíbidos | 105 | Sobram 192 |
| Experimentos Proíbidos + Shurikenjutsu | 105 | Sobram 192 |
| Bukijutsu + Extração de Minério Básica | 108 | Sobram 189 |
| Bukijutsu + Suiton | 108 | Sobram 189 |
| Bukijutsu + Youton / Dissolução | 108 | Sobram 189 |
| Combinação Química Básica + Extração de Minério Básica | 110 | Sobram 187 |
| Combinação Química Básica + Suiton | 110 | Sobram 187 |
| Combinação Química Básica + Youton / Dissolução | 110 | Sobram 187 |
| Essencia Espacial + essencia da natureza | 110 | Sobram 187 |
| Extração de Minério Básica + Shurikenjutsu | 110 | Sobram 187 |
| Shurikenjutsu + Suiton | 110 | Sobram 187 |
| Shurikenjutsu + Youton / Dissolução | 110 | Sobram 187 |
| Bukijutsu + Colheita Feliz | 118 | Sobram 179 |
| Bukijutsu + Doton | 118 | Sobram 179 |
| Bukijutsu + Fuuton | 118 | Sobram 179 |
| Bukijutsu + Katon | 118 | Sobram 179 |
| Bukijutsu + Primeiros Socorros | 118 | Sobram 179 |
| Bukijutsu + Raiton | 118 | Sobram 179 |
| Aprimoramentos Fisicos + Futton / Ebulição | 119 | Sobram 178 |
| Colheita Feliz + Combinação Química Básica | 120 | Sobram 177 |
| Colheita Feliz + Shurikenjutsu | 120 | Sobram 177 |
| Combinação Química Básica + Doton | 120 | Sobram 177 |
| Combinação Química Básica + Fuuton | 120 | Sobram 177 |
| Combinação Química Básica + Katon | 120 | Sobram 177 |
| Combinação Química Básica + Primeiros Socorros | 120 | Sobram 177 |
| Combinação Química Básica + Raiton | 120 | Sobram 177 |
| Doton + Shurikenjutsu | 120 | Sobram 177 |
| Fuuton + Shurikenjutsu | 120 | Sobram 177 |
| Katon + Shurikenjutsu | 120 | Sobram 177 |
| Primeiros Socorros + Shurikenjutsu | 120 | Sobram 177 |
| Raiton + Shurikenjutsu | 120 | Sobram 177 |
| Bukijutsu + Forja | 123 | Sobram 174 |
| Bukijutsu + Ketsuryuugan | 123 | Sobram 174 · exige ketsuryuugan |
| Aprimoramentos Fisicos + Experimentos Proíbidos | 124 | Sobram 173 |
| Combinação Química Básica + Forja | 125 | Sobram 172 |
| Combinação Química Básica + Ketsuryuugan | 125 | Sobram 172 · exige ketsuryuugan |
| Forja + Shurikenjutsu | 125 | Sobram 172 |
| Futton / Ebulição + Movimentação ofensiva | 125 | Sobram 172 |
| Ketsuryuugan + Shurikenjutsu | 125 | Sobram 172 · exige ketsuryuugan |
| Akagan + Bukijutsu | 128 | Sobram 169 · exige akagan |
| Aprimoramentos Fisicos + Extração de Minério Básica | 129 | Sobram 168 |
| Aprimoramentos Fisicos + Suiton | 129 | Sobram 168 |
| Aprimoramentos Fisicos + Youton / Dissolução | 129 | Sobram 168 |
| Akagan + Combinação Química Básica | 130 | Sobram 167 · exige akagan |
| Akagan + Shurikenjutsu | 130 | Sobram 167 · exige akagan |
| Bukijutsu + essencia da natureza | 130 | Sobram 167 |
| Experimentos Proíbidos + Movimentação ofensiva | 130 | Sobram 167 |
| Extração de Minério Básica + Movimentação ofensiva | 135 | Sobram 162 |
| Movimentação ofensiva + Suiton | 135 | Sobram 162 |
| Movimentação ofensiva + Youton / Dissolução | 135 | Sobram 162 |
| Shurikenjutsu + essencia da natureza | 135 | Sobram 162 |
| Futton / Ebulição + Movimentação Defensiva | 136 | Sobram 161 |
| Bukijutsu + Essencia Espacial | 138 | Sobram 159 |
| Aprimoramentos Fisicos + Colheita Feliz | 139 | Sobram 158 |
| Aprimoramentos Fisicos + Doton | 139 | Sobram 158 |
| Aprimoramentos Fisicos + Fuuton | 139 | Sobram 158 |
| Aprimoramentos Fisicos + Katon | 139 | Sobram 158 |
| Aprimoramentos Fisicos + Primeiros Socorros | 139 | Sobram 158 |
| Aprimoramentos Fisicos + Raiton | 139 | Sobram 158 |
| Combinação Química Básica + Essencia Espacial | 140 | Sobram 157 |
| Combinação Química Básica + essencia da natureza | 140 | Sobram 157 |
| Essencia Espacial + Shurikenjutsu | 140 | Sobram 157 |
| Experimentos Proíbidos + Movimentação Defensiva | 141 | Sobram 156 |
| Aprimoramentos Fisicos + Forja | 144 | Sobram 153 |
| Aprimoramentos Fisicos + Ketsuryuugan | 144 | Sobram 153 · exige ketsuryuugan |
| Colheita Feliz + Movimentação ofensiva | 145 | Sobram 152 |
| Doton + Movimentação ofensiva | 145 | Sobram 152 |
| Fuuton + Movimentação ofensiva | 145 | Sobram 152 |
| Katon + Movimentação ofensiva | 145 | Sobram 152 |
| Movimentação ofensiva + Primeiros Socorros | 145 | Sobram 152 |
| Movimentação ofensiva + Raiton | 145 | Sobram 152 |
| Extração de Minério Básica + Movimentação Defensiva | 146 | Sobram 151 |
| Movimentação Defensiva + Suiton | 146 | Sobram 151 |
| Movimentação Defensiva + Youton / Dissolução | 146 | Sobram 151 |
| Akagan + Aprimoramentos Fisicos | 149 | Sobram 148 · exige akagan |
| Forja + Movimentação ofensiva | 150 | Sobram 147 |
| Ketsuryuugan + Movimentação ofensiva | 150 | Sobram 147 · exige ketsuryuugan |
| Byakugan + Futton / Ebulição | 151 | Sobram 146 · exige byakugan |
| Aprimoramentos Fisicos + essencia da natureza | 153 | Sobram 144 |
| Akagan + Movimentação ofensiva | 155 | Sobram 142 · exige akagan |
| Byakugan + Experimentos Proíbidos | 156 | Sobram 141 · exige byakugan |
| Colheita Feliz + Movimentação Defensiva | 156 | Sobram 141 |
| Doton + Movimentação Defensiva | 156 | Sobram 141 |
| Fuuton + Movimentação Defensiva | 156 | Sobram 141 |
| Katon + Movimentação Defensiva | 156 | Sobram 141 |
| Movimentação Defensiva + Primeiros Socorros | 156 | Sobram 141 |
| Movimentação Defensiva + Raiton | 156 | Sobram 141 |
| Aprimoramentos Fisicos + Essencia Espacial | 159 | Sobram 138 |
| Byakugan + Extração de Minério Básica | 161 | Sobram 136 · exige byakugan |
| Byakugan + Suiton | 161 | Sobram 136 · exige byakugan |
| Byakugan + Youton / Dissolução | 161 | Sobram 136 · exige byakugan |
| Forja + Movimentação Defensiva | 161 | Sobram 136 |
| Ketsuryuugan + Movimentação Defensiva | 161 | Sobram 136 · exige ketsuryuugan |
| Bukijutsu + Shurikenjutsu | 163 | Sobram 134 |
| Essencia Espacial + Movimentação ofensiva | 165 | Sobram 132 |
| Movimentação ofensiva + essencia da natureza | 165 | Sobram 132 |
| Akagan + Movimentação Defensiva | 166 | Sobram 131 · exige akagan |
| Bukijutsu + Combinação Química Básica | 168 | Sobram 129 |
| Combinação Química Básica + Shurikenjutsu | 170 | Sobram 127 |
| Movimentação Defensiva + essencia da natureza | 170 | Sobram 127 |
| Byakugan + Colheita Feliz | 171 | Sobram 126 · exige byakugan |
| Byakugan + Doton | 171 | Sobram 126 · exige byakugan |
| Byakugan + Fuuton | 171 | Sobram 126 · exige byakugan |
| Byakugan + Katon | 171 | Sobram 126 · exige byakugan |
| Byakugan + Primeiros Socorros | 171 | Sobram 126 · exige byakugan |
| Byakugan + Raiton | 171 | Sobram 126 · exige byakugan |
| Byakugan + Forja | 176 | Sobram 121 · exige byakugan |
| Byakugan + Ketsuryuugan | 176 | Sobram 121 · exige byakugan, ketsuryuugan |
| Essencia Espacial + Movimentação Defensiva | 176 | Sobram 121 |
| Chakra Elemental + Futton / Ebulição | 180 | Sobram 117 |
| Akagan + Byakugan | 181 | Sobram 116 · exige akagan, byakugan |
| Aprimoramentos Fisicos + Bukijutsu | 181 | Sobram 116 |
| Aprimoramentos Fisicos + Shurikenjutsu | 184 | Sobram 113 |
| Chakra Elemental + Experimentos Proíbidos | 185 | Sobram 112 |
| Aprimoramentos Fisicos + Combinação Química Básica | 189 | Sobram 108 |
| Chakra Elemental + Extração de Minério Básica | 190 | Sobram 107 |
| Chakra Elemental + Youton / Dissolução | 190 | Sobram 107 |
| Byakugan + Essencia Espacial | 191 | Sobram 106 · exige byakugan |
| Byakugan + essencia da natureza | 191 | Sobram 106 · exige byakugan |
| Bukijutsu + Movimentação ofensiva | 193 | Sobram 104 |
| Combinação Química Básica + Movimentação ofensiva | 195 | Sobram 102 |
| Movimentação ofensiva + Shurikenjutsu | 195 | Sobram 102 |
| Bukijutsu + Movimentação Defensiva | 198 | Sobram 99 |
| Chakra Elemental + Colheita Feliz | 200 | Sobram 97 |
| Chakra Elemental + Primeiros Socorros | 200 | Sobram 97 |
| Movimentação Defensiva + Shurikenjutsu | 201 | Sobram 96 |
| Chakra Elemental + Forja | 205 | Sobram 92 |
| Chakra Elemental + Ketsuryuugan | 205 | Sobram 92 · exige ketsuryuugan |
| Combinação Química Básica + Movimentação Defensiva | 206 | Sobram 91 |
| Akagan + Chakra Elemental | 210 | Sobram 87 · exige akagan |
| Aprimoramentos Fisicos + Movimentação ofensiva | 214 | Sobram 83 |
| Futton / Ebulição + Pesquisa Basica | 215 | Sobram 82 |
| Aprimoramentos Fisicos + Movimentação Defensiva | 219 | Sobram 78 |
| Bukijutsu + Byakugan | 219 | Sobram 78 · exige byakugan |
| Chakra Elemental + Essencia Espacial | 220 | Sobram 77 |
| Chakra Elemental + essencia da natureza | 220 | Sobram 77 |
| Byakugan + Combinação Química Básica | 221 | Sobram 76 · exige byakugan |
| Byakugan + Shurikenjutsu | 221 | Sobram 76 · exige byakugan |
| Pesquisa Basica + Suiton | 225 | Sobram 72 |
| Pesquisa Basica + Youton / Dissolução | 225 | Sobram 72 |
| Movimentação Defensiva + Movimentação ofensiva | 231 | Sobram 66 |
| Doton + Pesquisa Basica | 235 | Sobram 62 |
| Fuuton + Pesquisa Basica | 235 | Sobram 62 |
| Katon + Pesquisa Basica | 235 | Sobram 62 |
| Pesquisa Basica + Raiton | 235 | Sobram 62 |
| Aprimoramentos Fisicos + Byakugan | 240 | Sobram 57 · exige byakugan |
| Forja + Pesquisa Basica | 240 | Sobram 57 |
| Ketsuryuugan + Pesquisa Basica | 240 | Sobram 57 · exige ketsuryuugan |
| Akagan + Pesquisa Basica | 245 | Sobram 52 · exige akagan |
| Byakugan + Movimentação ofensiva | 246 | Sobram 51 · exige byakugan |
| Bukijutsu + Chakra Elemental | 248 | Sobram 49 |
| Chakra Elemental + Combinação Química Básica | 250 | Sobram 47 |
| Chakra Elemental + Shurikenjutsu | 250 | Sobram 47 |
| Essencia Espacial + Pesquisa Basica | 255 | Sobram 42 |
| Pesquisa Basica + essencia da natureza | 255 | Sobram 42 |
| Byakugan + Movimentação Defensiva | 257 | Sobram 40 · exige byakugan |
| Aprimoramentos Fisicos + Chakra Elemental | 269 | Sobram 28 |
| Chakra Elemental + Movimentação ofensiva | 275 | Sobram 22 |
| Bukijutsu + Pesquisa Basica | 283 | Sobram 14 |
| Pesquisa Basica + Shurikenjutsu | 285 | Sobram 12 |
| Chakra Elemental + Movimentação Defensiva | 286 | Sobram 11 |
| Experimentos Proíbidos + Extração de Minério Básica + Futton / Ebulição | 60 | Sobram 237 |
| Experimentos Proíbidos + Futton / Ebulição + Suiton | 60 | Sobram 237 |
| Experimentos Proíbidos + Futton / Ebulição + Youton / Dissolução | 60 | Sobram 237 |
| Extração de Minério Básica + Futton / Ebulição + Suiton | 65 | Sobram 232 |
| Extração de Minério Básica + Futton / Ebulição + Youton / Dissolução | 65 | Sobram 232 |
| Futton / Ebulição + Suiton + Youton / Dissolução | 65 | Sobram 232 |
| Colheita Feliz + Experimentos Proíbidos + Futton / Ebulição | 70 | Sobram 227 |
| Doton + Experimentos Proíbidos + Futton / Ebulição | 70 | Sobram 227 |
| Experimentos Proíbidos + Extração de Minério Básica + Suiton | 70 | Sobram 227 |
| Experimentos Proíbidos + Extração de Minério Básica + Youton / Dissolução | 70 | Sobram 227 |
| Experimentos Proíbidos + Futton / Ebulição + Fuuton | 70 | Sobram 227 |
| Experimentos Proíbidos + Futton / Ebulição + Katon | 70 | Sobram 227 |
| Experimentos Proíbidos + Futton / Ebulição + Primeiros Socorros | 70 | Sobram 227 |
| Experimentos Proíbidos + Futton / Ebulição + Raiton | 70 | Sobram 227 |
| Experimentos Proíbidos + Suiton + Youton / Dissolução | 70 | Sobram 227 |
| Colheita Feliz + Extração de Minério Básica + Futton / Ebulição | 75 | Sobram 222 |
| Colheita Feliz + Futton / Ebulição + Suiton | 75 | Sobram 222 |
| Colheita Feliz + Futton / Ebulição + Youton / Dissolução | 75 | Sobram 222 |
| Doton + Extração de Minério Básica + Futton / Ebulição | 75 | Sobram 222 |
| Doton + Futton / Ebulição + Suiton | 75 | Sobram 222 |
| Doton + Futton / Ebulição + Youton / Dissolução | 75 | Sobram 222 |
| Experimentos Proíbidos + Forja + Futton / Ebulição | 75 | Sobram 222 |
| Experimentos Proíbidos + Futton / Ebulição + Ketsuryuugan | 75 | Sobram 222 · exige ketsuryuugan |
| Extração de Minério Básica + Futton / Ebulição + Fuuton | 75 | Sobram 222 |
| Extração de Minério Básica + Futton / Ebulição + Katon | 75 | Sobram 222 |
| Extração de Minério Básica + Futton / Ebulição + Primeiros Socorros | 75 | Sobram 222 |
| Extração de Minério Básica + Futton / Ebulição + Raiton | 75 | Sobram 222 |
| Extração de Minério Básica + Suiton + Youton / Dissolução | 75 | Sobram 222 |
| Futton / Ebulição + Fuuton + Suiton | 75 | Sobram 222 |
| Futton / Ebulição + Fuuton + Youton / Dissolução | 75 | Sobram 222 |
| Futton / Ebulição + Katon + Suiton | 75 | Sobram 222 |
| Futton / Ebulição + Katon + Youton / Dissolução | 75 | Sobram 222 |
| Futton / Ebulição + Primeiros Socorros + Suiton | 75 | Sobram 222 |
| Futton / Ebulição + Primeiros Socorros + Youton / Dissolução | 75 | Sobram 222 |
| Futton / Ebulição + Raiton + Suiton | 75 | Sobram 222 |
| Futton / Ebulição + Raiton + Youton / Dissolução | 75 | Sobram 222 |
| Akagan + Experimentos Proíbidos + Futton / Ebulição | 80 | Sobram 217 · exige akagan |
| Colheita Feliz + Experimentos Proíbidos + Extração de Minério Básica | 80 | Sobram 217 |
| Colheita Feliz + Experimentos Proíbidos + Suiton | 80 | Sobram 217 |
| Colheita Feliz + Experimentos Proíbidos + Youton / Dissolução | 80 | Sobram 217 |
| Doton + Experimentos Proíbidos + Extração de Minério Básica | 80 | Sobram 217 |
| Doton + Experimentos Proíbidos + Suiton | 80 | Sobram 217 |
| Doton + Experimentos Proíbidos + Youton / Dissolução | 80 | Sobram 217 |
| Experimentos Proíbidos + Extração de Minério Básica + Fuuton | 80 | Sobram 217 |
| Experimentos Proíbidos + Extração de Minério Básica + Katon | 80 | Sobram 217 |
| Experimentos Proíbidos + Extração de Minério Básica + Primeiros Socorros | 80 | Sobram 217 |
| Experimentos Proíbidos + Extração de Minério Básica + Raiton | 80 | Sobram 217 |
| Experimentos Proíbidos + Fuuton + Suiton | 80 | Sobram 217 |
| Experimentos Proíbidos + Fuuton + Youton / Dissolução | 80 | Sobram 217 |
| Experimentos Proíbidos + Katon + Suiton | 80 | Sobram 217 |
| Experimentos Proíbidos + Katon + Youton / Dissolução | 80 | Sobram 217 |
| Experimentos Proíbidos + Primeiros Socorros + Suiton | 80 | Sobram 217 |
| Experimentos Proíbidos + Primeiros Socorros + Youton / Dissolução | 80 | Sobram 217 |
| Experimentos Proíbidos + Raiton + Suiton | 80 | Sobram 217 |
| Experimentos Proíbidos + Raiton + Youton / Dissolução | 80 | Sobram 217 |
| Extração de Minério Básica + Forja + Futton / Ebulição | 80 | Sobram 217 |
| Extração de Minério Básica + Futton / Ebulição + Ketsuryuugan | 80 | Sobram 217 · exige ketsuryuugan |
| Forja + Futton / Ebulição + Suiton | 80 | Sobram 217 |
| Forja + Futton / Ebulição + Youton / Dissolução | 80 | Sobram 217 |
| Futton / Ebulição + Ketsuryuugan + Suiton | 80 | Sobram 217 · exige ketsuryuugan |
| Futton / Ebulição + Ketsuryuugan + Youton / Dissolução | 80 | Sobram 217 · exige ketsuryuugan |
| Akagan + Extração de Minério Básica + Futton / Ebulição | 85 | Sobram 212 · exige akagan |
| Akagan + Futton / Ebulição + Suiton | 85 | Sobram 212 · exige akagan |
| Akagan + Futton / Ebulição + Youton / Dissolução | 85 | Sobram 212 · exige akagan |
| Colheita Feliz + Doton + Futton / Ebulição | 85 | Sobram 212 |
| Colheita Feliz + Extração de Minério Básica + Suiton | 85 | Sobram 212 |
| Colheita Feliz + Extração de Minério Básica + Youton / Dissolução | 85 | Sobram 212 |
| Colheita Feliz + Futton / Ebulição + Fuuton | 85 | Sobram 212 |
| Colheita Feliz + Futton / Ebulição + Katon | 85 | Sobram 212 |
| Colheita Feliz + Futton / Ebulição + Primeiros Socorros | 85 | Sobram 212 |
| Colheita Feliz + Futton / Ebulição + Raiton | 85 | Sobram 212 |
| Colheita Feliz + Suiton + Youton / Dissolução | 85 | Sobram 212 |
| Doton + Extração de Minério Básica + Suiton | 85 | Sobram 212 |
| Doton + Extração de Minério Básica + Youton / Dissolução | 85 | Sobram 212 |
| Doton + Futton / Ebulição + Fuuton | 85 | Sobram 212 |
| Doton + Futton / Ebulição + Katon | 85 | Sobram 212 |
| Doton + Futton / Ebulição + Primeiros Socorros | 85 | Sobram 212 |
| Doton + Futton / Ebulição + Raiton | 85 | Sobram 212 |
| Doton + Suiton + Youton / Dissolução | 85 | Sobram 212 |
| Experimentos Proíbidos + Extração de Minério Básica + Forja | 85 | Sobram 212 |
| Experimentos Proíbidos + Extração de Minério Básica + Ketsuryuugan | 85 | Sobram 212 · exige ketsuryuugan |
| Experimentos Proíbidos + Forja + Suiton | 85 | Sobram 212 |
| Experimentos Proíbidos + Forja + Youton / Dissolução | 85 | Sobram 212 |
| Experimentos Proíbidos + Ketsuryuugan + Suiton | 85 | Sobram 212 · exige ketsuryuugan |
| Experimentos Proíbidos + Ketsuryuugan + Youton / Dissolução | 85 | Sobram 212 · exige ketsuryuugan |
| Extração de Minério Básica + Fuuton + Suiton | 85 | Sobram 212 |
| Extração de Minério Básica + Fuuton + Youton / Dissolução | 85 | Sobram 212 |
| Extração de Minério Básica + Katon + Suiton | 85 | Sobram 212 |
| Extração de Minério Básica + Katon + Youton / Dissolução | 85 | Sobram 212 |
| Extração de Minério Básica + Primeiros Socorros + Suiton | 85 | Sobram 212 |
| Extração de Minério Básica + Primeiros Socorros + Youton / Dissolução | 85 | Sobram 212 |
| Extração de Minério Básica + Raiton + Suiton | 85 | Sobram 212 |
| Extração de Minério Básica + Raiton + Youton / Dissolução | 85 | Sobram 212 |
| Futton / Ebulição + Fuuton + Katon | 85 | Sobram 212 |
| Futton / Ebulição + Fuuton + Primeiros Socorros | 85 | Sobram 212 |
| Futton / Ebulição + Fuuton + Raiton | 85 | Sobram 212 |
| Futton / Ebulição + Katon + Primeiros Socorros | 85 | Sobram 212 |
| Futton / Ebulição + Katon + Raiton | 85 | Sobram 212 |
| Futton / Ebulição + Primeiros Socorros + Raiton | 85 | Sobram 212 |
| Fuuton + Suiton + Youton / Dissolução | 85 | Sobram 212 |
| Katon + Suiton + Youton / Dissolução | 85 | Sobram 212 |
| Primeiros Socorros + Suiton + Youton / Dissolução | 85 | Sobram 212 |
| Raiton + Suiton + Youton / Dissolução | 85 | Sobram 212 |
| Akagan + Experimentos Proíbidos + Extração de Minério Básica | 90 | Sobram 207 · exige akagan |
| Akagan + Experimentos Proíbidos + Suiton | 90 | Sobram 207 · exige akagan |
| Akagan + Experimentos Proíbidos + Youton / Dissolução | 90 | Sobram 207 · exige akagan |
| Colheita Feliz + Doton + Experimentos Proíbidos | 90 | Sobram 207 |
| Colheita Feliz + Experimentos Proíbidos + Fuuton | 90 | Sobram 207 |
| Colheita Feliz + Experimentos Proíbidos + Katon | 90 | Sobram 207 |
| Colheita Feliz + Experimentos Proíbidos + Primeiros Socorros | 90 | Sobram 207 |
| Colheita Feliz + Experimentos Proíbidos + Raiton | 90 | Sobram 207 |
| Colheita Feliz + Forja + Futton / Ebulição | 90 | Sobram 207 |
| Colheita Feliz + Futton / Ebulição + Ketsuryuugan | 90 | Sobram 207 · exige ketsuryuugan |
| Doton + Experimentos Proíbidos + Fuuton | 90 | Sobram 207 |
| Doton + Experimentos Proíbidos + Katon | 90 | Sobram 207 |
| Doton + Experimentos Proíbidos + Primeiros Socorros | 90 | Sobram 207 |
| Doton + Experimentos Proíbidos + Raiton | 90 | Sobram 207 |
| Doton + Forja + Futton / Ebulição | 90 | Sobram 207 |
| Doton + Futton / Ebulição + Ketsuryuugan | 90 | Sobram 207 · exige ketsuryuugan |
| Essencia Espacial + Experimentos Proíbidos + Futton / Ebulição | 90 | Sobram 207 |
| Experimentos Proíbidos + Futton / Ebulição + essencia da natureza | 90 | Sobram 207 |
| Experimentos Proíbidos + Fuuton + Katon | 90 | Sobram 207 |
| Experimentos Proíbidos + Fuuton + Primeiros Socorros | 90 | Sobram 207 |
| Experimentos Proíbidos + Fuuton + Raiton | 90 | Sobram 207 |
| Experimentos Proíbidos + Katon + Primeiros Socorros | 90 | Sobram 207 |
| Experimentos Proíbidos + Katon + Raiton | 90 | Sobram 207 |
| Experimentos Proíbidos + Primeiros Socorros + Raiton | 90 | Sobram 207 |
| Extração de Minério Básica + Forja + Suiton | 90 | Sobram 207 |
| Extração de Minério Básica + Forja + Youton / Dissolução | 90 | Sobram 207 |
| Extração de Minério Básica + Ketsuryuugan + Suiton | 90 | Sobram 207 · exige ketsuryuugan |
| Extração de Minério Básica + Ketsuryuugan + Youton / Dissolução | 90 | Sobram 207 · exige ketsuryuugan |
| Forja + Futton / Ebulição + Fuuton | 90 | Sobram 207 |
| Forja + Futton / Ebulição + Katon | 90 | Sobram 207 |
| Forja + Futton / Ebulição + Primeiros Socorros | 90 | Sobram 207 |
| Forja + Futton / Ebulição + Raiton | 90 | Sobram 207 |
| Forja + Suiton + Youton / Dissolução | 90 | Sobram 207 |
| Futton / Ebulição + Fuuton + Ketsuryuugan | 90 | Sobram 207 · exige ketsuryuugan |
| Futton / Ebulição + Katon + Ketsuryuugan | 90 | Sobram 207 · exige ketsuryuugan |
| Futton / Ebulição + Ketsuryuugan + Primeiros Socorros | 90 | Sobram 207 · exige ketsuryuugan |
| Futton / Ebulição + Ketsuryuugan + Raiton | 90 | Sobram 207 · exige ketsuryuugan |
| Ketsuryuugan + Suiton + Youton / Dissolução | 90 | Sobram 207 · exige ketsuryuugan |
| Akagan + Colheita Feliz + Futton / Ebulição | 95 | Sobram 202 · exige akagan |
| Akagan + Doton + Futton / Ebulição | 95 | Sobram 202 · exige akagan |
| Akagan + Extração de Minério Básica + Suiton | 95 | Sobram 202 · exige akagan |
| Akagan + Extração de Minério Básica + Youton / Dissolução | 95 | Sobram 202 · exige akagan |
| Akagan + Futton / Ebulição + Fuuton | 95 | Sobram 202 · exige akagan |
| Akagan + Futton / Ebulição + Katon | 95 | Sobram 202 · exige akagan |
| Akagan + Futton / Ebulição + Primeiros Socorros | 95 | Sobram 202 · exige akagan |
| Akagan + Futton / Ebulição + Raiton | 95 | Sobram 202 · exige akagan |
| Akagan + Suiton + Youton / Dissolução | 95 | Sobram 202 · exige akagan |
| Colheita Feliz + Doton + Extração de Minério Básica | 95 | Sobram 202 |
| Colheita Feliz + Doton + Suiton | 95 | Sobram 202 |
| Colheita Feliz + Doton + Youton / Dissolução | 95 | Sobram 202 |
| Colheita Feliz + Experimentos Proíbidos + Forja | 95 | Sobram 202 |
| Colheita Feliz + Experimentos Proíbidos + Ketsuryuugan | 95 | Sobram 202 · exige ketsuryuugan |
| Colheita Feliz + Extração de Minério Básica + Fuuton | 95 | Sobram 202 |
| Colheita Feliz + Extração de Minério Básica + Katon | 95 | Sobram 202 |
| Colheita Feliz + Extração de Minério Básica + Primeiros Socorros | 95 | Sobram 202 |
| Colheita Feliz + Extração de Minério Básica + Raiton | 95 | Sobram 202 |
| Colheita Feliz + Fuuton + Suiton | 95 | Sobram 202 |
| Colheita Feliz + Fuuton + Youton / Dissolução | 95 | Sobram 202 |
| Colheita Feliz + Katon + Suiton | 95 | Sobram 202 |
| Colheita Feliz + Katon + Youton / Dissolução | 95 | Sobram 202 |
| Colheita Feliz + Primeiros Socorros + Suiton | 95 | Sobram 202 |
| Colheita Feliz + Primeiros Socorros + Youton / Dissolução | 95 | Sobram 202 |
| Colheita Feliz + Raiton + Suiton | 95 | Sobram 202 |
| Colheita Feliz + Raiton + Youton / Dissolução | 95 | Sobram 202 |
| Doton + Experimentos Proíbidos + Forja | 95 | Sobram 202 |
| Doton + Experimentos Proíbidos + Ketsuryuugan | 95 | Sobram 202 · exige ketsuryuugan |
| Doton + Extração de Minério Básica + Fuuton | 95 | Sobram 202 |
| Doton + Extração de Minério Básica + Katon | 95 | Sobram 202 |
| Doton + Extração de Minério Básica + Primeiros Socorros | 95 | Sobram 202 |
| Doton + Extração de Minério Básica + Raiton | 95 | Sobram 202 |
| Doton + Fuuton + Suiton | 95 | Sobram 202 |
| Doton + Fuuton + Youton / Dissolução | 95 | Sobram 202 |
| Doton + Katon + Suiton | 95 | Sobram 202 |
| Doton + Katon + Youton / Dissolução | 95 | Sobram 202 |
| Doton + Primeiros Socorros + Suiton | 95 | Sobram 202 |
| Doton + Primeiros Socorros + Youton / Dissolução | 95 | Sobram 202 |
| Doton + Raiton + Suiton | 95 | Sobram 202 |
| Doton + Raiton + Youton / Dissolução | 95 | Sobram 202 |
| Essencia Espacial + Extração de Minério Básica + Futton / Ebulição | 95 | Sobram 202 |
| Essencia Espacial + Futton / Ebulição + Suiton | 95 | Sobram 202 |
| Essencia Espacial + Futton / Ebulição + Youton / Dissolução | 95 | Sobram 202 |
| Experimentos Proíbidos + Forja + Fuuton | 95 | Sobram 202 |
| Experimentos Proíbidos + Forja + Katon | 95 | Sobram 202 |
| Experimentos Proíbidos + Forja + Primeiros Socorros | 95 | Sobram 202 |
| Experimentos Proíbidos + Forja + Raiton | 95 | Sobram 202 |
| Experimentos Proíbidos + Fuuton + Ketsuryuugan | 95 | Sobram 202 · exige ketsuryuugan |
| Experimentos Proíbidos + Katon + Ketsuryuugan | 95 | Sobram 202 · exige ketsuryuugan |
| Experimentos Proíbidos + Ketsuryuugan + Primeiros Socorros | 95 | Sobram 202 · exige ketsuryuugan |
| Experimentos Proíbidos + Ketsuryuugan + Raiton | 95 | Sobram 202 · exige ketsuryuugan |
| Extração de Minério Básica + Futton / Ebulição + essencia da natureza | 95 | Sobram 202 |
| Extração de Minério Básica + Fuuton + Katon | 95 | Sobram 202 |
| Extração de Minério Básica + Fuuton + Primeiros Socorros | 95 | Sobram 202 |
| Extração de Minério Básica + Fuuton + Raiton | 95 | Sobram 202 |
| Extração de Minério Básica + Katon + Primeiros Socorros | 95 | Sobram 202 |
| Extração de Minério Básica + Katon + Raiton | 95 | Sobram 202 |
| Extração de Minério Básica + Primeiros Socorros + Raiton | 95 | Sobram 202 |
| Forja + Futton / Ebulição + Ketsuryuugan | 95 | Sobram 202 · exige ketsuryuugan |
| Futton / Ebulição + Suiton + essencia da natureza | 95 | Sobram 202 |
| Futton / Ebulição + Youton / Dissolução + essencia da natureza | 95 | Sobram 202 |
| Fuuton + Katon + Suiton | 95 | Sobram 202 |
| Fuuton + Katon + Youton / Dissolução | 95 | Sobram 202 |
| Fuuton + Primeiros Socorros + Suiton | 95 | Sobram 202 |
| Fuuton + Primeiros Socorros + Youton / Dissolução | 95 | Sobram 202 |
| Fuuton + Raiton + Suiton | 95 | Sobram 202 |
| Fuuton + Raiton + Youton / Dissolução | 95 | Sobram 202 |
| Katon + Primeiros Socorros + Suiton | 95 | Sobram 202 |
| Katon + Primeiros Socorros + Youton / Dissolução | 95 | Sobram 202 |
| Katon + Raiton + Suiton | 95 | Sobram 202 |
| Katon + Raiton + Youton / Dissolução | 95 | Sobram 202 |
| Primeiros Socorros + Raiton + Suiton | 95 | Sobram 202 |
| Primeiros Socorros + Raiton + Youton / Dissolução | 95 | Sobram 202 |
| Akagan + Colheita Feliz + Experimentos Proíbidos | 100 | Sobram 197 · exige akagan |
| Akagan + Doton + Experimentos Proíbidos | 100 | Sobram 197 · exige akagan |
| Akagan + Experimentos Proíbidos + Fuuton | 100 | Sobram 197 · exige akagan |
| Akagan + Experimentos Proíbidos + Katon | 100 | Sobram 197 · exige akagan |
| Akagan + Experimentos Proíbidos + Primeiros Socorros | 100 | Sobram 197 · exige akagan |
| Akagan + Experimentos Proíbidos + Raiton | 100 | Sobram 197 · exige akagan |
| Akagan + Forja + Futton / Ebulição | 100 | Sobram 197 · exige akagan |
| Akagan + Futton / Ebulição + Ketsuryuugan | 100 | Sobram 197 · exige akagan, ketsuryuugan |
| Colheita Feliz + Extração de Minério Básica + Forja | 100 | Sobram 197 |
| Colheita Feliz + Extração de Minério Básica + Ketsuryuugan | 100 | Sobram 197 · exige ketsuryuugan |
| Colheita Feliz + Forja + Suiton | 100 | Sobram 197 |
| Colheita Feliz + Forja + Youton / Dissolução | 100 | Sobram 197 |
| Colheita Feliz + Ketsuryuugan + Suiton | 100 | Sobram 197 · exige ketsuryuugan |
| Colheita Feliz + Ketsuryuugan + Youton / Dissolução | 100 | Sobram 197 · exige ketsuryuugan |
| Doton + Extração de Minério Básica + Forja | 100 | Sobram 197 |
| Doton + Extração de Minério Básica + Ketsuryuugan | 100 | Sobram 197 · exige ketsuryuugan |
| Doton + Forja + Suiton | 100 | Sobram 197 |
| Doton + Forja + Youton / Dissolução | 100 | Sobram 197 |
| Doton + Ketsuryuugan + Suiton | 100 | Sobram 197 · exige ketsuryuugan |
| Doton + Ketsuryuugan + Youton / Dissolução | 100 | Sobram 197 · exige ketsuryuugan |
| Essencia Espacial + Experimentos Proíbidos + Extração de Minério Básica | 100 | Sobram 197 |
| Essencia Espacial + Experimentos Proíbidos + Suiton | 100 | Sobram 197 |
| Essencia Espacial + Experimentos Proíbidos + Youton / Dissolução | 100 | Sobram 197 |
| Experimentos Proíbidos + Extração de Minério Básica + essencia da natureza | 100 | Sobram 197 |
| Experimentos Proíbidos + Forja + Ketsuryuugan | 100 | Sobram 197 · exige ketsuryuugan |
| Experimentos Proíbidos + Suiton + essencia da natureza | 100 | Sobram 197 |
| Experimentos Proíbidos + Youton / Dissolução + essencia da natureza | 100 | Sobram 197 |
| Extração de Minério Básica + Forja + Fuuton | 100 | Sobram 197 |
| Extração de Minério Básica + Forja + Katon | 100 | Sobram 197 |
| Extração de Minério Básica + Forja + Primeiros Socorros | 100 | Sobram 197 |
| Extração de Minério Básica + Forja + Raiton | 100 | Sobram 197 |
| Extração de Minério Básica + Fuuton + Ketsuryuugan | 100 | Sobram 197 · exige ketsuryuugan |
| Extração de Minério Básica + Katon + Ketsuryuugan | 100 | Sobram 197 · exige ketsuryuugan |
| Extração de Minério Básica + Ketsuryuugan + Primeiros Socorros | 100 | Sobram 197 · exige ketsuryuugan |
| Extração de Minério Básica + Ketsuryuugan + Raiton | 100 | Sobram 197 · exige ketsuryuugan |
| Forja + Fuuton + Suiton | 100 | Sobram 197 |
| Forja + Fuuton + Youton / Dissolução | 100 | Sobram 197 |
| Forja + Katon + Suiton | 100 | Sobram 197 |
| Forja + Katon + Youton / Dissolução | 100 | Sobram 197 |
| Forja + Primeiros Socorros + Suiton | 100 | Sobram 197 |
| Forja + Primeiros Socorros + Youton / Dissolução | 100 | Sobram 197 |
| Forja + Raiton + Suiton | 100 | Sobram 197 |
| Forja + Raiton + Youton / Dissolução | 100 | Sobram 197 |
| Fuuton + Ketsuryuugan + Suiton | 100 | Sobram 197 · exige ketsuryuugan |
| Fuuton + Ketsuryuugan + Youton / Dissolução | 100 | Sobram 197 · exige ketsuryuugan |
| Katon + Ketsuryuugan + Suiton | 100 | Sobram 197 · exige ketsuryuugan |
| Katon + Ketsuryuugan + Youton / Dissolução | 100 | Sobram 197 · exige ketsuryuugan |
| Ketsuryuugan + Primeiros Socorros + Suiton | 100 | Sobram 197 · exige ketsuryuugan |
| Ketsuryuugan + Primeiros Socorros + Youton / Dissolução | 100 | Sobram 197 · exige ketsuryuugan |
| Ketsuryuugan + Raiton + Suiton | 100 | Sobram 197 · exige ketsuryuugan |
| Ketsuryuugan + Raiton + Youton / Dissolução | 100 | Sobram 197 · exige ketsuryuugan |
| Akagan + Colheita Feliz + Extração de Minério Básica | 105 | Sobram 192 · exige akagan |
| Akagan + Colheita Feliz + Suiton | 105 | Sobram 192 · exige akagan |
| Akagan + Colheita Feliz + Youton / Dissolução | 105 | Sobram 192 · exige akagan |
| Akagan + Doton + Extração de Minério Básica | 105 | Sobram 192 · exige akagan |
| Akagan + Doton + Suiton | 105 | Sobram 192 · exige akagan |
| Akagan + Doton + Youton / Dissolução | 105 | Sobram 192 · exige akagan |
| Akagan + Experimentos Proíbidos + Forja | 105 | Sobram 192 · exige akagan |
| Akagan + Experimentos Proíbidos + Ketsuryuugan | 105 | Sobram 192 · exige akagan, ketsuryuugan |
| Akagan + Extração de Minério Básica + Fuuton | 105 | Sobram 192 · exige akagan |
| Akagan + Extração de Minério Básica + Katon | 105 | Sobram 192 · exige akagan |
| Akagan + Extração de Minério Básica + Primeiros Socorros | 105 | Sobram 192 · exige akagan |
| Akagan + Extração de Minério Básica + Raiton | 105 | Sobram 192 · exige akagan |
| Akagan + Fuuton + Suiton | 105 | Sobram 192 · exige akagan |
| Akagan + Fuuton + Youton / Dissolução | 105 | Sobram 192 · exige akagan |
| Akagan + Katon + Suiton | 105 | Sobram 192 · exige akagan |
| Akagan + Katon + Youton / Dissolução | 105 | Sobram 192 · exige akagan |
| Akagan + Primeiros Socorros + Suiton | 105 | Sobram 192 · exige akagan |
| Akagan + Primeiros Socorros + Youton / Dissolução | 105 | Sobram 192 · exige akagan |
| Akagan + Raiton + Suiton | 105 | Sobram 192 · exige akagan |
| Akagan + Raiton + Youton / Dissolução | 105 | Sobram 192 · exige akagan |
| Colheita Feliz + Doton + Fuuton | 105 | Sobram 192 |
| Colheita Feliz + Doton + Katon | 105 | Sobram 192 |
| Colheita Feliz + Doton + Primeiros Socorros | 105 | Sobram 192 |
| Colheita Feliz + Doton + Raiton | 105 | Sobram 192 |
| Colheita Feliz + Essencia Espacial + Futton / Ebulição | 105 | Sobram 192 |
| Colheita Feliz + Futton / Ebulição + essencia da natureza | 105 | Sobram 192 |
| Colheita Feliz + Fuuton + Katon | 105 | Sobram 192 |
| Colheita Feliz + Fuuton + Primeiros Socorros | 105 | Sobram 192 |
| Colheita Feliz + Fuuton + Raiton | 105 | Sobram 192 |
| Colheita Feliz + Katon + Primeiros Socorros | 105 | Sobram 192 |
| Colheita Feliz + Katon + Raiton | 105 | Sobram 192 |
| Colheita Feliz + Primeiros Socorros + Raiton | 105 | Sobram 192 |
| Doton + Essencia Espacial + Futton / Ebulição | 105 | Sobram 192 |
| Doton + Futton / Ebulição + essencia da natureza | 105 | Sobram 192 |
| Doton + Fuuton + Katon | 105 | Sobram 192 |
| Doton + Fuuton + Primeiros Socorros | 105 | Sobram 192 |
| Doton + Fuuton + Raiton | 105 | Sobram 192 |
| Doton + Katon + Primeiros Socorros | 105 | Sobram 192 |
| Doton + Katon + Raiton | 105 | Sobram 192 |
| Doton + Primeiros Socorros + Raiton | 105 | Sobram 192 |
| Essencia Espacial + Extração de Minério Básica + Suiton | 105 | Sobram 192 |
| Essencia Espacial + Extração de Minério Básica + Youton / Dissolução | 105 | Sobram 192 |
| Essencia Espacial + Futton / Ebulição + Fuuton | 105 | Sobram 192 |
| Essencia Espacial + Futton / Ebulição + Katon | 105 | Sobram 192 |
| Essencia Espacial + Futton / Ebulição + Primeiros Socorros | 105 | Sobram 192 |
| Essencia Espacial + Futton / Ebulição + Raiton | 105 | Sobram 192 |
| Essencia Espacial + Suiton + Youton / Dissolução | 105 | Sobram 192 |
| Extração de Minério Básica + Forja + Ketsuryuugan | 105 | Sobram 192 · exige ketsuryuugan |
| Extração de Minério Básica + Suiton + essencia da natureza | 105 | Sobram 192 |
| Extração de Minério Básica + Youton / Dissolução + essencia da natureza | 105 | Sobram 192 |
| Forja + Ketsuryuugan + Suiton | 105 | Sobram 192 · exige ketsuryuugan |
| Forja + Ketsuryuugan + Youton / Dissolução | 105 | Sobram 192 · exige ketsuryuugan |
| Futton / Ebulição + Fuuton + essencia da natureza | 105 | Sobram 192 |
| Futton / Ebulição + Katon + essencia da natureza | 105 | Sobram 192 |
| Futton / Ebulição + Primeiros Socorros + essencia da natureza | 105 | Sobram 192 |
| Futton / Ebulição + Raiton + essencia da natureza | 105 | Sobram 192 |
| Fuuton + Katon + Primeiros Socorros | 105 | Sobram 192 |
| Fuuton + Katon + Raiton | 105 | Sobram 192 |
| Fuuton + Primeiros Socorros + Raiton | 105 | Sobram 192 |
| Katon + Primeiros Socorros + Raiton | 105 | Sobram 192 |
| Suiton + Youton / Dissolução + essencia da natureza | 105 | Sobram 192 |
| Akagan + Extração de Minério Básica + Forja | 110 | Sobram 187 · exige akagan |
| Akagan + Extração de Minério Básica + Ketsuryuugan | 110 | Sobram 187 · exige akagan, ketsuryuugan |
| Akagan + Forja + Suiton | 110 | Sobram 187 · exige akagan |
| Akagan + Forja + Youton / Dissolução | 110 | Sobram 187 · exige akagan |
| Akagan + Ketsuryuugan + Suiton | 110 | Sobram 187 · exige akagan, ketsuryuugan |
| Akagan + Ketsuryuugan + Youton / Dissolução | 110 | Sobram 187 · exige akagan, ketsuryuugan |
| Colheita Feliz + Doton + Forja | 110 | Sobram 187 |
| Colheita Feliz + Doton + Ketsuryuugan | 110 | Sobram 187 · exige ketsuryuugan |
| Colheita Feliz + Essencia Espacial + Experimentos Proíbidos | 110 | Sobram 187 |
| Colheita Feliz + Experimentos Proíbidos + essencia da natureza | 110 | Sobram 187 |
| Colheita Feliz + Forja + Fuuton | 110 | Sobram 187 |
| Colheita Feliz + Forja + Katon | 110 | Sobram 187 |
| Colheita Feliz + Forja + Primeiros Socorros | 110 | Sobram 187 |
| Colheita Feliz + Forja + Raiton | 110 | Sobram 187 |
| Colheita Feliz + Fuuton + Ketsuryuugan | 110 | Sobram 187 · exige ketsuryuugan |
| Colheita Feliz + Katon + Ketsuryuugan | 110 | Sobram 187 · exige ketsuryuugan |
| Colheita Feliz + Ketsuryuugan + Primeiros Socorros | 110 | Sobram 187 · exige ketsuryuugan |
| Colheita Feliz + Ketsuryuugan + Raiton | 110 | Sobram 187 · exige ketsuryuugan |
| Doton + Essencia Espacial + Experimentos Proíbidos | 110 | Sobram 187 |
| Doton + Experimentos Proíbidos + essencia da natureza | 110 | Sobram 187 |
| Doton + Forja + Fuuton | 110 | Sobram 187 |
| Doton + Forja + Katon | 110 | Sobram 187 |
| Doton + Forja + Primeiros Socorros | 110 | Sobram 187 |
| Doton + Forja + Raiton | 110 | Sobram 187 |
| Doton + Fuuton + Ketsuryuugan | 110 | Sobram 187 · exige ketsuryuugan |
| Doton + Katon + Ketsuryuugan | 110 | Sobram 187 · exige ketsuryuugan |
| Doton + Ketsuryuugan + Primeiros Socorros | 110 | Sobram 187 · exige ketsuryuugan |
| Doton + Ketsuryuugan + Raiton | 110 | Sobram 187 · exige ketsuryuugan |
| Essencia Espacial + Experimentos Proíbidos + Fuuton | 110 | Sobram 187 |
| Essencia Espacial + Experimentos Proíbidos + Katon | 110 | Sobram 187 |
| Essencia Espacial + Experimentos Proíbidos + Primeiros Socorros | 110 | Sobram 187 |
| Essencia Espacial + Experimentos Proíbidos + Raiton | 110 | Sobram 187 |
| Essencia Espacial + Forja + Futton / Ebulição | 110 | Sobram 187 |
| Essencia Espacial + Futton / Ebulição + Ketsuryuugan | 110 | Sobram 187 · exige ketsuryuugan |
| Experimentos Proíbidos + Fuuton + essencia da natureza | 110 | Sobram 187 |
| Experimentos Proíbidos + Katon + essencia da natureza | 110 | Sobram 187 |
| Experimentos Proíbidos + Primeiros Socorros + essencia da natureza | 110 | Sobram 187 |
| Experimentos Proíbidos + Raiton + essencia da natureza | 110 | Sobram 187 |
| Forja + Futton / Ebulição + essencia da natureza | 110 | Sobram 187 |
| Forja + Fuuton + Katon | 110 | Sobram 187 |
| Forja + Fuuton + Primeiros Socorros | 110 | Sobram 187 |
| Forja + Fuuton + Raiton | 110 | Sobram 187 |
| Forja + Katon + Primeiros Socorros | 110 | Sobram 187 |
| Forja + Katon + Raiton | 110 | Sobram 187 |
| Forja + Primeiros Socorros + Raiton | 110 | Sobram 187 |
| Futton / Ebulição + Ketsuryuugan + essencia da natureza | 110 | Sobram 187 · exige ketsuryuugan |
| Fuuton + Katon + Ketsuryuugan | 110 | Sobram 187 · exige ketsuryuugan |
| Fuuton + Ketsuryuugan + Primeiros Socorros | 110 | Sobram 187 · exige ketsuryuugan |
| Fuuton + Ketsuryuugan + Raiton | 110 | Sobram 187 · exige ketsuryuugan |
| Katon + Ketsuryuugan + Primeiros Socorros | 110 | Sobram 187 · exige ketsuryuugan |
| Katon + Ketsuryuugan + Raiton | 110 | Sobram 187 · exige ketsuryuugan |
| Ketsuryuugan + Primeiros Socorros + Raiton | 110 | Sobram 187 · exige ketsuryuugan |
| Akagan + Colheita Feliz + Doton | 115 | Sobram 182 · exige akagan |
| Akagan + Colheita Feliz + Fuuton | 115 | Sobram 182 · exige akagan |
| Akagan + Colheita Feliz + Katon | 115 | Sobram 182 · exige akagan |
| Akagan + Colheita Feliz + Primeiros Socorros | 115 | Sobram 182 · exige akagan |
| Akagan + Colheita Feliz + Raiton | 115 | Sobram 182 · exige akagan |
| Akagan + Doton + Fuuton | 115 | Sobram 182 · exige akagan |
| Akagan + Doton + Katon | 115 | Sobram 182 · exige akagan |
| Akagan + Doton + Primeiros Socorros | 115 | Sobram 182 · exige akagan |
| Akagan + Doton + Raiton | 115 | Sobram 182 · exige akagan |
| Akagan + Essencia Espacial + Futton / Ebulição | 115 | Sobram 182 · exige akagan |
| Akagan + Futton / Ebulição + essencia da natureza | 115 | Sobram 182 · exige akagan |
| Akagan + Fuuton + Katon | 115 | Sobram 182 · exige akagan |
| Akagan + Fuuton + Primeiros Socorros | 115 | Sobram 182 · exige akagan |
| Akagan + Fuuton + Raiton | 115 | Sobram 182 · exige akagan |
| Akagan + Katon + Primeiros Socorros | 115 | Sobram 182 · exige akagan |
| Akagan + Katon + Raiton | 115 | Sobram 182 · exige akagan |
| Akagan + Primeiros Socorros + Raiton | 115 | Sobram 182 · exige akagan |
| Colheita Feliz + Essencia Espacial + Extração de Minério Básica | 115 | Sobram 182 |
| Colheita Feliz + Essencia Espacial + Suiton | 115 | Sobram 182 |
| Colheita Feliz + Essencia Espacial + Youton / Dissolução | 115 | Sobram 182 |
| Colheita Feliz + Extração de Minério Básica + essencia da natureza | 115 | Sobram 182 |
| Colheita Feliz + Forja + Ketsuryuugan | 115 | Sobram 182 · exige ketsuryuugan |
| Colheita Feliz + Suiton + essencia da natureza | 115 | Sobram 182 |
| Colheita Feliz + Youton / Dissolução + essencia da natureza | 115 | Sobram 182 |
| Doton + Essencia Espacial + Extração de Minério Básica | 115 | Sobram 182 |
| Doton + Essencia Espacial + Suiton | 115 | Sobram 182 |
| Doton + Essencia Espacial + Youton / Dissolução | 115 | Sobram 182 |
| Doton + Extração de Minério Básica + essencia da natureza | 115 | Sobram 182 |
| Doton + Forja + Ketsuryuugan | 115 | Sobram 182 · exige ketsuryuugan |
| Doton + Suiton + essencia da natureza | 115 | Sobram 182 |
| Doton + Youton / Dissolução + essencia da natureza | 115 | Sobram 182 |
| Essencia Espacial + Experimentos Proíbidos + Forja | 115 | Sobram 182 |
| Essencia Espacial + Experimentos Proíbidos + Ketsuryuugan | 115 | Sobram 182 · exige ketsuryuugan |
| Essencia Espacial + Extração de Minério Básica + Fuuton | 115 | Sobram 182 |
| Essencia Espacial + Extração de Minério Básica + Katon | 115 | Sobram 182 |
| Essencia Espacial + Extração de Minério Básica + Primeiros Socorros | 115 | Sobram 182 |
| Essencia Espacial + Extração de Minério Básica + Raiton | 115 | Sobram 182 |
| Essencia Espacial + Fuuton + Suiton | 115 | Sobram 182 |
| Essencia Espacial + Fuuton + Youton / Dissolução | 115 | Sobram 182 |
| Essencia Espacial + Katon + Suiton | 115 | Sobram 182 |
| Essencia Espacial + Katon + Youton / Dissolução | 115 | Sobram 182 |
| Essencia Espacial + Primeiros Socorros + Suiton | 115 | Sobram 182 |
| Essencia Espacial + Primeiros Socorros + Youton / Dissolução | 115 | Sobram 182 |
| Essencia Espacial + Raiton + Suiton | 115 | Sobram 182 |
| Essencia Espacial + Raiton + Youton / Dissolução | 115 | Sobram 182 |
| Experimentos Proíbidos + Forja + essencia da natureza | 115 | Sobram 182 |
| Experimentos Proíbidos + Ketsuryuugan + essencia da natureza | 115 | Sobram 182 · exige ketsuryuugan |
| Extração de Minério Básica + Fuuton + essencia da natureza | 115 | Sobram 182 |
| Extração de Minério Básica + Katon + essencia da natureza | 115 | Sobram 182 |
| Extração de Minério Básica + Primeiros Socorros + essencia da natureza | 115 | Sobram 182 |
| Extração de Minério Básica + Raiton + essencia da natureza | 115 | Sobram 182 |
| Forja + Fuuton + Ketsuryuugan | 115 | Sobram 182 · exige ketsuryuugan |
| Forja + Katon + Ketsuryuugan | 115 | Sobram 182 · exige ketsuryuugan |
| Forja + Ketsuryuugan + Primeiros Socorros | 115 | Sobram 182 · exige ketsuryuugan |
| Forja + Ketsuryuugan + Raiton | 115 | Sobram 182 · exige ketsuryuugan |
| Fuuton + Suiton + essencia da natureza | 115 | Sobram 182 |
| Fuuton + Youton / Dissolução + essencia da natureza | 115 | Sobram 182 |
| Katon + Suiton + essencia da natureza | 115 | Sobram 182 |
| Katon + Youton / Dissolução + essencia da natureza | 115 | Sobram 182 |
| Primeiros Socorros + Suiton + essencia da natureza | 115 | Sobram 182 |
| Primeiros Socorros + Youton / Dissolução + essencia da natureza | 115 | Sobram 182 |
| Raiton + Suiton + essencia da natureza | 115 | Sobram 182 |
| Raiton + Youton / Dissolução + essencia da natureza | 115 | Sobram 182 |
| Bukijutsu + Experimentos Proíbidos + Futton / Ebulição | 118 | Sobram 179 |
| Akagan + Colheita Feliz + Forja | 120 | Sobram 177 · exige akagan |
| Akagan + Colheita Feliz + Ketsuryuugan | 120 | Sobram 177 · exige akagan, ketsuryuugan |
| Akagan + Doton + Forja | 120 | Sobram 177 · exige akagan |
| Akagan + Doton + Ketsuryuugan | 120 | Sobram 177 · exige akagan, ketsuryuugan |
| Akagan + Essencia Espacial + Experimentos Proíbidos | 120 | Sobram 177 · exige akagan |
| Akagan + Experimentos Proíbidos + essencia da natureza | 120 | Sobram 177 · exige akagan |
| Akagan + Forja + Fuuton | 120 | Sobram 177 · exige akagan |
| Akagan + Forja + Katon | 120 | Sobram 177 · exige akagan |
| Akagan + Forja + Primeiros Socorros | 120 | Sobram 177 · exige akagan |
| Akagan + Forja + Raiton | 120 | Sobram 177 · exige akagan |
| Akagan + Fuuton + Ketsuryuugan | 120 | Sobram 177 · exige akagan, ketsuryuugan |
| Akagan + Katon + Ketsuryuugan | 120 | Sobram 177 · exige akagan, ketsuryuugan |
| Akagan + Ketsuryuugan + Primeiros Socorros | 120 | Sobram 177 · exige akagan, ketsuryuugan |
| Akagan + Ketsuryuugan + Raiton | 120 | Sobram 177 · exige akagan, ketsuryuugan |
| Combinação Química Básica + Experimentos Proíbidos + Futton / Ebulição | 120 | Sobram 177 |
| Essencia Espacial + Extração de Minério Básica + Forja | 120 | Sobram 177 |
| Essencia Espacial + Extração de Minério Básica + Ketsuryuugan | 120 | Sobram 177 · exige ketsuryuugan |
| Essencia Espacial + Forja + Suiton | 120 | Sobram 177 |
| Essencia Espacial + Forja + Youton / Dissolução | 120 | Sobram 177 |
| Essencia Espacial + Ketsuryuugan + Suiton | 120 | Sobram 177 · exige ketsuryuugan |
| Essencia Espacial + Ketsuryuugan + Youton / Dissolução | 120 | Sobram 177 · exige ketsuryuugan |
| Experimentos Proíbidos + Futton / Ebulição + Shurikenjutsu | 120 | Sobram 177 |
| Extração de Minério Básica + Forja + essencia da natureza | 120 | Sobram 177 |
| Extração de Minério Básica + Ketsuryuugan + essencia da natureza | 120 | Sobram 177 · exige ketsuryuugan |
| Forja + Suiton + essencia da natureza | 120 | Sobram 177 |
| Forja + Youton / Dissolução + essencia da natureza | 120 | Sobram 177 |
| Ketsuryuugan + Suiton + essencia da natureza | 120 | Sobram 177 · exige ketsuryuugan |
| Ketsuryuugan + Youton / Dissolução + essencia da natureza | 120 | Sobram 177 · exige ketsuryuugan |
| Bukijutsu + Extração de Minério Básica + Futton / Ebulição | 123 | Sobram 174 |
| Bukijutsu + Futton / Ebulição + Suiton | 123 | Sobram 174 |
| Bukijutsu + Futton / Ebulição + Youton / Dissolução | 123 | Sobram 174 |
| Akagan + Essencia Espacial + Extração de Minério Básica | 125 | Sobram 172 · exige akagan |
| Akagan + Essencia Espacial + Suiton | 125 | Sobram 172 · exige akagan |
| Akagan + Essencia Espacial + Youton / Dissolução | 125 | Sobram 172 · exige akagan |
| Akagan + Extração de Minério Básica + essencia da natureza | 125 | Sobram 172 · exige akagan |
| Akagan + Forja + Ketsuryuugan | 125 | Sobram 172 · exige akagan, ketsuryuugan |
| Akagan + Suiton + essencia da natureza | 125 | Sobram 172 · exige akagan |
| Akagan + Youton / Dissolução + essencia da natureza | 125 | Sobram 172 · exige akagan |
| Colheita Feliz + Doton + Essencia Espacial | 125 | Sobram 172 |
| Colheita Feliz + Doton + essencia da natureza | 125 | Sobram 172 |
| Colheita Feliz + Essencia Espacial + Fuuton | 125 | Sobram 172 |
| Colheita Feliz + Essencia Espacial + Katon | 125 | Sobram 172 |
| Colheita Feliz + Essencia Espacial + Primeiros Socorros | 125 | Sobram 172 |
| Colheita Feliz + Essencia Espacial + Raiton | 125 | Sobram 172 |
| Colheita Feliz + Fuuton + essencia da natureza | 125 | Sobram 172 |
| Colheita Feliz + Katon + essencia da natureza | 125 | Sobram 172 |
| Colheita Feliz + Primeiros Socorros + essencia da natureza | 125 | Sobram 172 |
| Colheita Feliz + Raiton + essencia da natureza | 125 | Sobram 172 |
| Combinação Química Básica + Extração de Minério Básica + Futton / Ebulição | 125 | Sobram 172 |
| Combinação Química Básica + Futton / Ebulição + Suiton | 125 | Sobram 172 |
| Combinação Química Básica + Futton / Ebulição + Youton / Dissolução | 125 | Sobram 172 |
| Doton + Essencia Espacial + Fuuton | 125 | Sobram 172 |
| Doton + Essencia Espacial + Katon | 125 | Sobram 172 |
| Doton + Essencia Espacial + Primeiros Socorros | 125 | Sobram 172 |
| Doton + Essencia Espacial + Raiton | 125 | Sobram 172 |
| Doton + Fuuton + essencia da natureza | 125 | Sobram 172 |
| Doton + Katon + essencia da natureza | 125 | Sobram 172 |
| Doton + Primeiros Socorros + essencia da natureza | 125 | Sobram 172 |
| Doton + Raiton + essencia da natureza | 125 | Sobram 172 |
| Essencia Espacial + Futton / Ebulição + essencia da natureza | 125 | Sobram 172 |
| Essencia Espacial + Fuuton + Katon | 125 | Sobram 172 |
| Essencia Espacial + Fuuton + Primeiros Socorros | 125 | Sobram 172 |
| Essencia Espacial + Fuuton + Raiton | 125 | Sobram 172 |
| Essencia Espacial + Katon + Primeiros Socorros | 125 | Sobram 172 |
| Essencia Espacial + Katon + Raiton | 125 | Sobram 172 |
| Essencia Espacial + Primeiros Socorros + Raiton | 125 | Sobram 172 |
| Extração de Minério Básica + Futton / Ebulição + Shurikenjutsu | 125 | Sobram 172 |
| Futton / Ebulição + Shurikenjutsu + Suiton | 125 | Sobram 172 |
| Futton / Ebulição + Shurikenjutsu + Youton / Dissolução | 125 | Sobram 172 |
| Fuuton + Katon + essencia da natureza | 125 | Sobram 172 |
| Fuuton + Primeiros Socorros + essencia da natureza | 125 | Sobram 172 |
| Fuuton + Raiton + essencia da natureza | 125 | Sobram 172 |
| Katon + Primeiros Socorros + essencia da natureza | 125 | Sobram 172 |
| Katon + Raiton + essencia da natureza | 125 | Sobram 172 |
| Primeiros Socorros + Raiton + essencia da natureza | 125 | Sobram 172 |
| Bukijutsu + Experimentos Proíbidos + Extração de Minério Básica | 128 | Sobram 169 |
| Bukijutsu + Experimentos Proíbidos + Suiton | 128 | Sobram 169 |
| Bukijutsu + Experimentos Proíbidos + Youton / Dissolução | 128 | Sobram 169 |
| Colheita Feliz + Essencia Espacial + Forja | 130 | Sobram 167 |
| Colheita Feliz + Essencia Espacial + Ketsuryuugan | 130 | Sobram 167 · exige ketsuryuugan |
| Colheita Feliz + Forja + essencia da natureza | 130 | Sobram 167 |
| Colheita Feliz + Ketsuryuugan + essencia da natureza | 130 | Sobram 167 · exige ketsuryuugan |
| Combinação Química Básica + Experimentos Proíbidos + Extração de Minério Básica | 130 | Sobram 167 |
| Combinação Química Básica + Experimentos Proíbidos + Suiton | 130 | Sobram 167 |
| Combinação Química Básica + Experimentos Proíbidos + Youton / Dissolução | 130 | Sobram 167 |
| Doton + Essencia Espacial + Forja | 130 | Sobram 167 |
| Doton + Essencia Espacial + Ketsuryuugan | 130 | Sobram 167 · exige ketsuryuugan |
| Doton + Forja + essencia da natureza | 130 | Sobram 167 |
| Doton + Ketsuryuugan + essencia da natureza | 130 | Sobram 167 · exige ketsuryuugan |
| Essencia Espacial + Experimentos Proíbidos + essencia da natureza | 130 | Sobram 167 |
| Essencia Espacial + Forja + Fuuton | 130 | Sobram 167 |
| Essencia Espacial + Forja + Katon | 130 | Sobram 167 |
| Essencia Espacial + Forja + Primeiros Socorros | 130 | Sobram 167 |
| Essencia Espacial + Forja + Raiton | 130 | Sobram 167 |
| Essencia Espacial + Fuuton + Ketsuryuugan | 130 | Sobram 167 · exige ketsuryuugan |
| Essencia Espacial + Katon + Ketsuryuugan | 130 | Sobram 167 · exige ketsuryuugan |
| Essencia Espacial + Ketsuryuugan + Primeiros Socorros | 130 | Sobram 167 · exige ketsuryuugan |
| Essencia Espacial + Ketsuryuugan + Raiton | 130 | Sobram 167 · exige ketsuryuugan |
| Experimentos Proíbidos + Extração de Minério Básica + Shurikenjutsu | 130 | Sobram 167 |
| Experimentos Proíbidos + Shurikenjutsu + Suiton | 130 | Sobram 167 |
| Experimentos Proíbidos + Shurikenjutsu + Youton / Dissolução | 130 | Sobram 167 |
| Forja + Fuuton + essencia da natureza | 130 | Sobram 167 |
| Forja + Katon + essencia da natureza | 130 | Sobram 167 |
| Forja + Primeiros Socorros + essencia da natureza | 130 | Sobram 167 |
| Forja + Raiton + essencia da natureza | 130 | Sobram 167 |
| Fuuton + Ketsuryuugan + essencia da natureza | 130 | Sobram 167 · exige ketsuryuugan |
| Katon + Ketsuryuugan + essencia da natureza | 130 | Sobram 167 · exige ketsuryuugan |
| Ketsuryuugan + Primeiros Socorros + essencia da natureza | 130 | Sobram 167 · exige ketsuryuugan |
| Ketsuryuugan + Raiton + essencia da natureza | 130 | Sobram 167 · exige ketsuryuugan |
| Bukijutsu + Colheita Feliz + Futton / Ebulição | 133 | Sobram 164 |
| Bukijutsu + Doton + Futton / Ebulição | 133 | Sobram 164 |
| Bukijutsu + Extração de Minério Básica + Suiton | 133 | Sobram 164 |
| Bukijutsu + Extração de Minério Básica + Youton / Dissolução | 133 | Sobram 164 |
| Bukijutsu + Futton / Ebulição + Fuuton | 133 | Sobram 164 |
| Bukijutsu + Futton / Ebulição + Katon | 133 | Sobram 164 |
| Bukijutsu + Futton / Ebulição + Primeiros Socorros | 133 | Sobram 164 |
| Bukijutsu + Futton / Ebulição + Raiton | 133 | Sobram 164 |
| Bukijutsu + Suiton + Youton / Dissolução | 133 | Sobram 164 |
| Akagan + Colheita Feliz + Essencia Espacial | 135 | Sobram 162 · exige akagan |
| Akagan + Colheita Feliz + essencia da natureza | 135 | Sobram 162 · exige akagan |
| Akagan + Doton + Essencia Espacial | 135 | Sobram 162 · exige akagan |
| Akagan + Doton + essencia da natureza | 135 | Sobram 162 · exige akagan |
| Akagan + Essencia Espacial + Fuuton | 135 | Sobram 162 · exige akagan |
| Akagan + Essencia Espacial + Katon | 135 | Sobram 162 · exige akagan |
| Akagan + Essencia Espacial + Primeiros Socorros | 135 | Sobram 162 · exige akagan |
| Akagan + Essencia Espacial + Raiton | 135 | Sobram 162 · exige akagan |
| Akagan + Fuuton + essencia da natureza | 135 | Sobram 162 · exige akagan |
| Akagan + Katon + essencia da natureza | 135 | Sobram 162 · exige akagan |
| Akagan + Primeiros Socorros + essencia da natureza | 135 | Sobram 162 · exige akagan |
| Akagan + Raiton + essencia da natureza | 135 | Sobram 162 · exige akagan |
| Colheita Feliz + Combinação Química Básica + Futton / Ebulição | 135 | Sobram 162 |
| Colheita Feliz + Futton / Ebulição + Shurikenjutsu | 135 | Sobram 162 |
| Combinação Química Básica + Doton + Futton / Ebulição | 135 | Sobram 162 |
| Combinação Química Básica + Extração de Minério Básica + Suiton | 135 | Sobram 162 |
| Combinação Química Básica + Extração de Minério Básica + Youton / Dissolução | 135 | Sobram 162 |
| Combinação Química Básica + Futton / Ebulição + Fuuton | 135 | Sobram 162 |
| Combinação Química Básica + Futton / Ebulição + Katon | 135 | Sobram 162 |
| Combinação Química Básica + Futton / Ebulição + Primeiros Socorros | 135 | Sobram 162 |
| Combinação Química Básica + Futton / Ebulição + Raiton | 135 | Sobram 162 |
| Combinação Química Básica + Suiton + Youton / Dissolução | 135 | Sobram 162 |
| Doton + Futton / Ebulição + Shurikenjutsu | 135 | Sobram 162 |
| Essencia Espacial + Extração de Minério Básica + essencia da natureza | 135 | Sobram 162 |
| Essencia Espacial + Forja + Ketsuryuugan | 135 | Sobram 162 · exige ketsuryuugan |
| Essencia Espacial + Suiton + essencia da natureza | 135 | Sobram 162 |
| Essencia Espacial + Youton / Dissolução + essencia da natureza | 135 | Sobram 162 |
| Extração de Minério Básica + Shurikenjutsu + Suiton | 135 | Sobram 162 |
| Extração de Minério Básica + Shurikenjutsu + Youton / Dissolução | 135 | Sobram 162 |
| Forja + Ketsuryuugan + essencia da natureza | 135 | Sobram 162 · exige ketsuryuugan |
| Futton / Ebulição + Fuuton + Shurikenjutsu | 135 | Sobram 162 |
| Futton / Ebulição + Katon + Shurikenjutsu | 135 | Sobram 162 |
| Futton / Ebulição + Primeiros Socorros + Shurikenjutsu | 135 | Sobram 162 |
| Futton / Ebulição + Raiton + Shurikenjutsu | 135 | Sobram 162 |
| Shurikenjutsu + Suiton + Youton / Dissolução | 135 | Sobram 162 |
| Bukijutsu + Colheita Feliz + Experimentos Proíbidos | 138 | Sobram 159 |
| Bukijutsu + Doton + Experimentos Proíbidos | 138 | Sobram 159 |
| Bukijutsu + Experimentos Proíbidos + Fuuton | 138 | Sobram 159 |
| Bukijutsu + Experimentos Proíbidos + Katon | 138 | Sobram 159 |
| Bukijutsu + Experimentos Proíbidos + Primeiros Socorros | 138 | Sobram 159 |
| Bukijutsu + Experimentos Proíbidos + Raiton | 138 | Sobram 159 |
| Bukijutsu + Forja + Futton / Ebulição | 138 | Sobram 159 |
| Bukijutsu + Futton / Ebulição + Ketsuryuugan | 138 | Sobram 159 · exige ketsuryuugan |
| Aprimoramentos Fisicos + Experimentos Proíbidos + Futton / Ebulição | 139 | Sobram 158 |
| Akagan + Essencia Espacial + Forja | 140 | Sobram 157 · exige akagan |
| Akagan + Essencia Espacial + Ketsuryuugan | 140 | Sobram 157 · exige akagan, ketsuryuugan |
| Akagan + Forja + essencia da natureza | 140 | Sobram 157 · exige akagan |
| Akagan + Ketsuryuugan + essencia da natureza | 140 | Sobram 157 · exige akagan, ketsuryuugan |
| Colheita Feliz + Combinação Química Básica + Experimentos Proíbidos | 140 | Sobram 157 |
| Colheita Feliz + Experimentos Proíbidos + Shurikenjutsu | 140 | Sobram 157 |
| Combinação Química Básica + Doton + Experimentos Proíbidos | 140 | Sobram 157 |
| Combinação Química Básica + Experimentos Proíbidos + Fuuton | 140 | Sobram 157 |
| Combinação Química Básica + Experimentos Proíbidos + Katon | 140 | Sobram 157 |
| Combinação Química Básica + Experimentos Proíbidos + Primeiros Socorros | 140 | Sobram 157 |
| Combinação Química Básica + Experimentos Proíbidos + Raiton | 140 | Sobram 157 |
| Combinação Química Básica + Forja + Futton / Ebulição | 140 | Sobram 157 |
| Combinação Química Básica + Futton / Ebulição + Ketsuryuugan | 140 | Sobram 157 · exige ketsuryuugan |
| Doton + Experimentos Proíbidos + Shurikenjutsu | 140 | Sobram 157 |
| Experimentos Proíbidos + Fuuton + Shurikenjutsu | 140 | Sobram 157 |
| Experimentos Proíbidos + Katon + Shurikenjutsu | 140 | Sobram 157 |
| Experimentos Proíbidos + Primeiros Socorros + Shurikenjutsu | 140 | Sobram 157 |
| Experimentos Proíbidos + Raiton + Shurikenjutsu | 140 | Sobram 157 |
| Forja + Futton / Ebulição + Shurikenjutsu | 140 | Sobram 157 |
| Futton / Ebulição + Ketsuryuugan + Shurikenjutsu | 140 | Sobram 157 · exige ketsuryuugan |
| Akagan + Bukijutsu + Futton / Ebulição | 143 | Sobram 154 · exige akagan |
| Bukijutsu + Colheita Feliz + Extração de Minério Básica | 143 | Sobram 154 |
| Bukijutsu + Colheita Feliz + Suiton | 143 | Sobram 154 |
| Bukijutsu + Colheita Feliz + Youton / Dissolução | 143 | Sobram 154 |
| Bukijutsu + Doton + Extração de Minério Básica | 143 | Sobram 154 |
| Bukijutsu + Doton + Suiton | 143 | Sobram 154 |
| Bukijutsu + Doton + Youton / Dissolução | 143 | Sobram 154 |
| Bukijutsu + Experimentos Proíbidos + Forja | 143 | Sobram 154 |
| Bukijutsu + Experimentos Proíbidos + Ketsuryuugan | 143 | Sobram 154 · exige ketsuryuugan |
| Bukijutsu + Extração de Minério Básica + Fuuton | 143 | Sobram 154 |
| Bukijutsu + Extração de Minério Básica + Katon | 143 | Sobram 154 |
| Bukijutsu + Extração de Minério Básica + Primeiros Socorros | 143 | Sobram 154 |
| Bukijutsu + Extração de Minério Básica + Raiton | 143 | Sobram 154 |
| Bukijutsu + Fuuton + Suiton | 143 | Sobram 154 |
| Bukijutsu + Fuuton + Youton / Dissolução | 143 | Sobram 154 |
| Bukijutsu + Katon + Suiton | 143 | Sobram 154 |
| Bukijutsu + Katon + Youton / Dissolução | 143 | Sobram 154 |
| Bukijutsu + Primeiros Socorros + Suiton | 143 | Sobram 154 |
| Bukijutsu + Primeiros Socorros + Youton / Dissolução | 143 | Sobram 154 |
| Bukijutsu + Raiton + Suiton | 143 | Sobram 154 |
| Bukijutsu + Raiton + Youton / Dissolução | 143 | Sobram 154 |
| Aprimoramentos Fisicos + Extração de Minério Básica + Futton / Ebulição | 144 | Sobram 153 |
| Aprimoramentos Fisicos + Futton / Ebulição + Suiton | 144 | Sobram 153 |
| Aprimoramentos Fisicos + Futton / Ebulição + Youton / Dissolução | 144 | Sobram 153 |
| Akagan + Combinação Química Básica + Futton / Ebulição | 145 | Sobram 152 · exige akagan |
| Akagan + Futton / Ebulição + Shurikenjutsu | 145 | Sobram 152 · exige akagan |
| Bukijutsu + Futton / Ebulição + essencia da natureza | 145 | Sobram 152 |
| Colheita Feliz + Combinação Química Básica + Extração de Minério Básica | 145 | Sobram 152 |
| Colheita Feliz + Combinação Química Básica + Suiton | 145 | Sobram 152 |
| Colheita Feliz + Combinação Química Básica + Youton / Dissolução | 145 | Sobram 152 |
| Colheita Feliz + Essencia Espacial + essencia da natureza | 145 | Sobram 152 |
| Colheita Feliz + Extração de Minério Básica + Shurikenjutsu | 145 | Sobram 152 |
| Colheita Feliz + Shurikenjutsu + Suiton | 145 | Sobram 152 |
| Colheita Feliz + Shurikenjutsu + Youton / Dissolução | 145 | Sobram 152 |
| Combinação Química Básica + Doton + Extração de Minério Básica | 145 | Sobram 152 |
| Combinação Química Básica + Doton + Suiton | 145 | Sobram 152 |
| Combinação Química Básica + Doton + Youton / Dissolução | 145 | Sobram 152 |
| Combinação Química Básica + Experimentos Proíbidos + Forja | 145 | Sobram 152 |
| Combinação Química Básica + Experimentos Proíbidos + Ketsuryuugan | 145 | Sobram 152 · exige ketsuryuugan |
| Combinação Química Básica + Extração de Minério Básica + Fuuton | 145 | Sobram 152 |
| Combinação Química Básica + Extração de Minério Básica + Katon | 145 | Sobram 152 |
| Combinação Química Básica + Extração de Minério Básica + Primeiros Socorros | 145 | Sobram 152 |
| Combinação Química Básica + Extração de Minério Básica + Raiton | 145 | Sobram 152 |
| Combinação Química Básica + Fuuton + Suiton | 145 | Sobram 152 |
| Combinação Química Básica + Fuuton + Youton / Dissolução | 145 | Sobram 152 |
| Combinação Química Básica + Katon + Suiton | 145 | Sobram 152 |
| Combinação Química Básica + Katon + Youton / Dissolução | 145 | Sobram 152 |
| Combinação Química Básica + Primeiros Socorros + Suiton | 145 | Sobram 152 |
| Combinação Química Básica + Primeiros Socorros + Youton / Dissolução | 145 | Sobram 152 |
| Combinação Química Básica + Raiton + Suiton | 145 | Sobram 152 |
| Combinação Química Básica + Raiton + Youton / Dissolução | 145 | Sobram 152 |
| Doton + Essencia Espacial + essencia da natureza | 145 | Sobram 152 |
| Doton + Extração de Minério Básica + Shurikenjutsu | 145 | Sobram 152 |
| Doton + Shurikenjutsu + Suiton | 145 | Sobram 152 |
| Doton + Shurikenjutsu + Youton / Dissolução | 145 | Sobram 152 |
| Essencia Espacial + Fuuton + essencia da natureza | 145 | Sobram 152 |
| Essencia Espacial + Katon + essencia da natureza | 145 | Sobram 152 |
| Essencia Espacial + Primeiros Socorros + essencia da natureza | 145 | Sobram 152 |
| Essencia Espacial + Raiton + essencia da natureza | 145 | Sobram 152 |
| Experimentos Proíbidos + Forja + Shurikenjutsu | 145 | Sobram 152 |
| Experimentos Proíbidos + Futton / Ebulição + Movimentação ofensiva | 145 | Sobram 152 |
| Experimentos Proíbidos + Ketsuryuugan + Shurikenjutsu | 145 | Sobram 152 · exige ketsuryuugan |
| Extração de Minério Básica + Fuuton + Shurikenjutsu | 145 | Sobram 152 |
| Extração de Minério Básica + Katon + Shurikenjutsu | 145 | Sobram 152 |
| Extração de Minério Básica + Primeiros Socorros + Shurikenjutsu | 145 | Sobram 152 |
| Extração de Minério Básica + Raiton + Shurikenjutsu | 145 | Sobram 152 |
| Fuuton + Shurikenjutsu + Suiton | 145 | Sobram 152 |
| Fuuton + Shurikenjutsu + Youton / Dissolução | 145 | Sobram 152 |
| Katon + Shurikenjutsu + Suiton | 145 | Sobram 152 |
| Katon + Shurikenjutsu + Youton / Dissolução | 145 | Sobram 152 |
| Primeiros Socorros + Shurikenjutsu + Suiton | 145 | Sobram 152 |
| Primeiros Socorros + Shurikenjutsu + Youton / Dissolução | 145 | Sobram 152 |
| Raiton + Shurikenjutsu + Suiton | 145 | Sobram 152 |
| Raiton + Shurikenjutsu + Youton / Dissolução | 145 | Sobram 152 |
| Akagan + Bukijutsu + Experimentos Proíbidos | 148 | Sobram 149 · exige akagan |
| Bukijutsu + Extração de Minério Básica + Forja | 148 | Sobram 149 |
| Bukijutsu + Extração de Minério Básica + Ketsuryuugan | 148 | Sobram 149 · exige ketsuryuugan |
| Bukijutsu + Forja + Suiton | 148 | Sobram 149 |
| Bukijutsu + Forja + Youton / Dissolução | 148 | Sobram 149 |
| Bukijutsu + Ketsuryuugan + Suiton | 148 | Sobram 149 · exige ketsuryuugan |
| Bukijutsu + Ketsuryuugan + Youton / Dissolução | 148 | Sobram 149 · exige ketsuryuugan |
| Aprimoramentos Fisicos + Experimentos Proíbidos + Extração de Minério Básica | 149 | Sobram 148 |
| Aprimoramentos Fisicos + Experimentos Proíbidos + Suiton | 149 | Sobram 148 |
| Aprimoramentos Fisicos + Experimentos Proíbidos + Youton / Dissolução | 149 | Sobram 148 |
| Akagan + Combinação Química Básica + Experimentos Proíbidos | 150 | Sobram 147 · exige akagan |
| Akagan + Experimentos Proíbidos + Shurikenjutsu | 150 | Sobram 147 · exige akagan |
| Bukijutsu + Experimentos Proíbidos + essencia da natureza | 150 | Sobram 147 |
| Combinação Química Básica + Extração de Minério Básica + Forja | 150 | Sobram 147 |
| Combinação Química Básica + Extração de Minério Básica + Ketsuryuugan | 150 | Sobram 147 · exige ketsuryuugan |
| Combinação Química Básica + Forja + Suiton | 150 | Sobram 147 |
| Combinação Química Básica + Forja + Youton / Dissolução | 150 | Sobram 147 |
| Combinação Química Básica + Ketsuryuugan + Suiton | 150 | Sobram 147 · exige ketsuryuugan |
| Combinação Química Básica + Ketsuryuugan + Youton / Dissolução | 150 | Sobram 147 · exige ketsuryuugan |
| Essencia Espacial + Forja + essencia da natureza | 150 | Sobram 147 |
| Essencia Espacial + Ketsuryuugan + essencia da natureza | 150 | Sobram 147 · exige ketsuryuugan |
| Extração de Minério Básica + Forja + Shurikenjutsu | 150 | Sobram 147 |
| Extração de Minério Básica + Futton / Ebulição + Movimentação ofensiva | 150 | Sobram 147 |
| Extração de Minério Básica + Ketsuryuugan + Shurikenjutsu | 150 | Sobram 147 · exige ketsuryuugan |
| Forja + Shurikenjutsu + Suiton | 150 | Sobram 147 |
| Forja + Shurikenjutsu + Youton / Dissolução | 150 | Sobram 147 |
| Futton / Ebulição + Movimentação ofensiva + Suiton | 150 | Sobram 147 |
| Futton / Ebulição + Movimentação ofensiva + Youton / Dissolução | 150 | Sobram 147 |
| Futton / Ebulição + Shurikenjutsu + essencia da natureza | 150 | Sobram 147 |
| Ketsuryuugan + Shurikenjutsu + Suiton | 150 | Sobram 147 · exige ketsuryuugan |
| Ketsuryuugan + Shurikenjutsu + Youton / Dissolução | 150 | Sobram 147 · exige ketsuryuugan |
| Akagan + Bukijutsu + Extração de Minério Básica | 153 | Sobram 144 · exige akagan |
| Akagan + Bukijutsu + Suiton | 153 | Sobram 144 · exige akagan |
| Akagan + Bukijutsu + Youton / Dissolução | 153 | Sobram 144 · exige akagan |
| Bukijutsu + Colheita Feliz + Doton | 153 | Sobram 144 |
| Bukijutsu + Colheita Feliz + Fuuton | 153 | Sobram 144 |
| Bukijutsu + Colheita Feliz + Katon | 153 | Sobram 144 |
| Bukijutsu + Colheita Feliz + Primeiros Socorros | 153 | Sobram 144 |
| Bukijutsu + Colheita Feliz + Raiton | 153 | Sobram 144 |
| Bukijutsu + Doton + Fuuton | 153 | Sobram 144 |
| Bukijutsu + Doton + Katon | 153 | Sobram 144 |
| Bukijutsu + Doton + Primeiros Socorros | 153 | Sobram 144 |
| Bukijutsu + Doton + Raiton | 153 | Sobram 144 |
| Bukijutsu + Essencia Espacial + Futton / Ebulição | 153 | Sobram 144 |
| Bukijutsu + Fuuton + Katon | 153 | Sobram 144 |
| Bukijutsu + Fuuton + Primeiros Socorros | 153 | Sobram 144 |
| Bukijutsu + Fuuton + Raiton | 153 | Sobram 144 |
| Bukijutsu + Katon + Primeiros Socorros | 153 | Sobram 144 |
| Bukijutsu + Katon + Raiton | 153 | Sobram 144 |
| Bukijutsu + Primeiros Socorros + Raiton | 153 | Sobram 144 |
| Aprimoramentos Fisicos + Colheita Feliz + Futton / Ebulição | 154 | Sobram 143 |
| Aprimoramentos Fisicos + Doton + Futton / Ebulição | 154 | Sobram 143 |
| Aprimoramentos Fisicos + Extração de Minério Básica + Suiton | 154 | Sobram 143 |
| Aprimoramentos Fisicos + Extração de Minério Básica + Youton / Dissolução | 154 | Sobram 143 |
| Aprimoramentos Fisicos + Futton / Ebulição + Fuuton | 154 | Sobram 143 |
| Aprimoramentos Fisicos + Futton / Ebulição + Katon | 154 | Sobram 143 |
| Aprimoramentos Fisicos + Futton / Ebulição + Primeiros Socorros | 154 | Sobram 143 |
| Aprimoramentos Fisicos + Futton / Ebulição + Raiton | 154 | Sobram 143 |
| Aprimoramentos Fisicos + Suiton + Youton / Dissolução | 154 | Sobram 143 |
| Akagan + Combinação Química Básica + Extração de Minério Básica | 155 | Sobram 142 · exige akagan |
| Akagan + Combinação Química Básica + Suiton | 155 | Sobram 142 · exige akagan |
| Akagan + Combinação Química Básica + Youton / Dissolução | 155 | Sobram 142 · exige akagan |
| Akagan + Essencia Espacial + essencia da natureza | 155 | Sobram 142 · exige akagan |
| Akagan + Extração de Minério Básica + Shurikenjutsu | 155 | Sobram 142 · exige akagan |
| Akagan + Shurikenjutsu + Suiton | 155 | Sobram 142 · exige akagan |
| Akagan + Shurikenjutsu + Youton / Dissolução | 155 | Sobram 142 · exige akagan |
| Bukijutsu + Extração de Minério Básica + essencia da natureza | 155 | Sobram 142 |
| Bukijutsu + Suiton + essencia da natureza | 155 | Sobram 142 |
| Bukijutsu + Youton / Dissolução + essencia da natureza | 155 | Sobram 142 |
| Colheita Feliz + Combinação Química Básica + Doton | 155 | Sobram 142 |
| Colheita Feliz + Combinação Química Básica + Fuuton | 155 | Sobram 142 |
| Colheita Feliz + Combinação Química Básica + Katon | 155 | Sobram 142 |
| Colheita Feliz + Combinação Química Básica + Primeiros Socorros | 155 | Sobram 142 |
| Colheita Feliz + Combinação Química Básica + Raiton | 155 | Sobram 142 |
| Colheita Feliz + Doton + Shurikenjutsu | 155 | Sobram 142 |
| Colheita Feliz + Fuuton + Shurikenjutsu | 155 | Sobram 142 |
| Colheita Feliz + Katon + Shurikenjutsu | 155 | Sobram 142 |
| Colheita Feliz + Primeiros Socorros + Shurikenjutsu | 155 | Sobram 142 |
| Colheita Feliz + Raiton + Shurikenjutsu | 155 | Sobram 142 |
| Combinação Química Básica + Doton + Fuuton | 155 | Sobram 142 |
| Combinação Química Básica + Doton + Katon | 155 | Sobram 142 |
| Combinação Química Básica + Doton + Primeiros Socorros | 155 | Sobram 142 |
| Combinação Química Básica + Doton + Raiton | 155 | Sobram 142 |
| Combinação Química Básica + Essencia Espacial + Futton / Ebulição | 155 | Sobram 142 |
| Combinação Química Básica + Futton / Ebulição + essencia da natureza | 155 | Sobram 142 |
| Combinação Química Básica + Fuuton + Katon | 155 | Sobram 142 |
| Combinação Química Básica + Fuuton + Primeiros Socorros | 155 | Sobram 142 |
| Combinação Química Básica + Fuuton + Raiton | 155 | Sobram 142 |
| Combinação Química Básica + Katon + Primeiros Socorros | 155 | Sobram 142 |
| Combinação Química Básica + Katon + Raiton | 155 | Sobram 142 |
| Combinação Química Básica + Primeiros Socorros + Raiton | 155 | Sobram 142 |
| Doton + Fuuton + Shurikenjutsu | 155 | Sobram 142 |
| Doton + Katon + Shurikenjutsu | 155 | Sobram 142 |
| Doton + Primeiros Socorros + Shurikenjutsu | 155 | Sobram 142 |
| Doton + Raiton + Shurikenjutsu | 155 | Sobram 142 |
| Essencia Espacial + Futton / Ebulição + Shurikenjutsu | 155 | Sobram 142 |
| Experimentos Proíbidos + Extração de Minério Básica + Movimentação ofensiva | 155 | Sobram 142 |
| Experimentos Proíbidos + Movimentação ofensiva + Suiton | 155 | Sobram 142 |
| Experimentos Proíbidos + Movimentação ofensiva + Youton / Dissolução | 155 | Sobram 142 |
| Experimentos Proíbidos + Shurikenjutsu + essencia da natureza | 155 | Sobram 142 |
| Fuuton + Katon + Shurikenjutsu | 155 | Sobram 142 |
| Fuuton + Primeiros Socorros + Shurikenjutsu | 155 | Sobram 142 |
| Fuuton + Raiton + Shurikenjutsu | 155 | Sobram 142 |
| Katon + Primeiros Socorros + Shurikenjutsu | 155 | Sobram 142 |
| Katon + Raiton + Shurikenjutsu | 155 | Sobram 142 |
| Primeiros Socorros + Raiton + Shurikenjutsu | 155 | Sobram 142 |
| Experimentos Proíbidos + Futton / Ebulição + Movimentação Defensiva | 156 | Sobram 141 |
| Bukijutsu + Colheita Feliz + Forja | 158 | Sobram 139 |
| Bukijutsu + Colheita Feliz + Ketsuryuugan | 158 | Sobram 139 · exige ketsuryuugan |
| Bukijutsu + Doton + Forja | 158 | Sobram 139 |
| Bukijutsu + Doton + Ketsuryuugan | 158 | Sobram 139 · exige ketsuryuugan |
| Bukijutsu + Essencia Espacial + Experimentos Proíbidos | 158 | Sobram 139 |
| Bukijutsu + Forja + Fuuton | 158 | Sobram 139 |
| Bukijutsu + Forja + Katon | 158 | Sobram 139 |
| Bukijutsu + Forja + Primeiros Socorros | 158 | Sobram 139 |
| Bukijutsu + Forja + Raiton | 158 | Sobram 139 |
| Bukijutsu + Fuuton + Ketsuryuugan | 158 | Sobram 139 · exige ketsuryuugan |
| Bukijutsu + Katon + Ketsuryuugan | 158 | Sobram 139 · exige ketsuryuugan |
| Bukijutsu + Ketsuryuugan + Primeiros Socorros | 158 | Sobram 139 · exige ketsuryuugan |
| Bukijutsu + Ketsuryuugan + Raiton | 158 | Sobram 139 · exige ketsuryuugan |
| Aprimoramentos Fisicos + Colheita Feliz + Experimentos Proíbidos | 159 | Sobram 138 |
| Aprimoramentos Fisicos + Doton + Experimentos Proíbidos | 159 | Sobram 138 |
| Aprimoramentos Fisicos + Experimentos Proíbidos + Fuuton | 159 | Sobram 138 |
| Aprimoramentos Fisicos + Experimentos Proíbidos + Katon | 159 | Sobram 138 |
| Aprimoramentos Fisicos + Experimentos Proíbidos + Primeiros Socorros | 159 | Sobram 138 |
| Aprimoramentos Fisicos + Experimentos Proíbidos + Raiton | 159 | Sobram 138 |
| Aprimoramentos Fisicos + Forja + Futton / Ebulição | 159 | Sobram 138 |
| Aprimoramentos Fisicos + Futton / Ebulição + Ketsuryuugan | 159 | Sobram 138 · exige ketsuryuugan |
| Colheita Feliz + Combinação Química Básica + Forja | 160 | Sobram 137 |
| Colheita Feliz + Combinação Química Básica + Ketsuryuugan | 160 | Sobram 137 · exige ketsuryuugan |
| Colheita Feliz + Forja + Shurikenjutsu | 160 | Sobram 137 |
| Colheita Feliz + Futton / Ebulição + Movimentação ofensiva | 160 | Sobram 137 |
| Colheita Feliz + Ketsuryuugan + Shurikenjutsu | 160 | Sobram 137 · exige ketsuryuugan |
| Combinação Química Básica + Doton + Forja | 160 | Sobram 137 |
| Combinação Química Básica + Doton + Ketsuryuugan | 160 | Sobram 137 · exige ketsuryuugan |
| Combinação Química Básica + Essencia Espacial + Experimentos Proíbidos | 160 | Sobram 137 |
| Combinação Química Básica + Experimentos Proíbidos + essencia da natureza | 160 | Sobram 137 |
| Combinação Química Básica + Forja + Fuuton | 160 | Sobram 137 |
| Combinação Química Básica + Forja + Katon | 160 | Sobram 137 |
| Combinação Química Básica + Forja + Primeiros Socorros | 160 | Sobram 137 |
| Combinação Química Básica + Forja + Raiton | 160 | Sobram 137 |
| Combinação Química Básica + Fuuton + Ketsuryuugan | 160 | Sobram 137 · exige ketsuryuugan |
| Combinação Química Básica + Katon + Ketsuryuugan | 160 | Sobram 137 · exige ketsuryuugan |
| Combinação Química Básica + Ketsuryuugan + Primeiros Socorros | 160 | Sobram 137 · exige ketsuryuugan |
| Combinação Química Básica + Ketsuryuugan + Raiton | 160 | Sobram 137 · exige ketsuryuugan |
| Doton + Forja + Shurikenjutsu | 160 | Sobram 137 |
| Doton + Futton / Ebulição + Movimentação ofensiva | 160 | Sobram 137 |
| Doton + Ketsuryuugan + Shurikenjutsu | 160 | Sobram 137 · exige ketsuryuugan |
| Essencia Espacial + Experimentos Proíbidos + Shurikenjutsu | 160 | Sobram 137 |
| Extração de Minério Básica + Movimentação ofensiva + Suiton | 160 | Sobram 137 |
| Extração de Minério Básica + Movimentação ofensiva + Youton / Dissolução | 160 | Sobram 137 |
| Extração de Minério Básica + Shurikenjutsu + essencia da natureza | 160 | Sobram 137 |
| Forja + Fuuton + Shurikenjutsu | 160 | Sobram 137 |
| Forja + Katon + Shurikenjutsu | 160 | Sobram 137 |
| Forja + Primeiros Socorros + Shurikenjutsu | 160 | Sobram 137 |
| Forja + Raiton + Shurikenjutsu | 160 | Sobram 137 |
| Futton / Ebulição + Fuuton + Movimentação ofensiva | 160 | Sobram 137 |
| Futton / Ebulição + Katon + Movimentação ofensiva | 160 | Sobram 137 |
| Futton / Ebulição + Movimentação ofensiva + Primeiros Socorros | 160 | Sobram 137 |
| Futton / Ebulição + Movimentação ofensiva + Raiton | 160 | Sobram 137 |
| Fuuton + Ketsuryuugan + Shurikenjutsu | 160 | Sobram 137 · exige ketsuryuugan |
| Katon + Ketsuryuugan + Shurikenjutsu | 160 | Sobram 137 · exige ketsuryuugan |
| Ketsuryuugan + Primeiros Socorros + Shurikenjutsu | 160 | Sobram 137 · exige ketsuryuugan |
| Ketsuryuugan + Raiton + Shurikenjutsu | 160 | Sobram 137 · exige ketsuryuugan |
| Movimentação ofensiva + Suiton + Youton / Dissolução | 160 | Sobram 137 |
| Shurikenjutsu + Suiton + essencia da natureza | 160 | Sobram 137 |
| Shurikenjutsu + Youton / Dissolução + essencia da natureza | 160 | Sobram 137 |
| Extração de Minério Básica + Futton / Ebulição + Movimentação Defensiva | 161 | Sobram 136 |
| Futton / Ebulição + Movimentação Defensiva + Suiton | 161 | Sobram 136 |
| Futton / Ebulição + Movimentação Defensiva + Youton / Dissolução | 161 | Sobram 136 |
| Akagan + Bukijutsu + Colheita Feliz | 163 | Sobram 134 · exige akagan |
| Akagan + Bukijutsu + Doton | 163 | Sobram 134 · exige akagan |
| Akagan + Bukijutsu + Fuuton | 163 | Sobram 134 · exige akagan |
| Akagan + Bukijutsu + Katon | 163 | Sobram 134 · exige akagan |
| Akagan + Bukijutsu + Primeiros Socorros | 163 | Sobram 134 · exige akagan |
| Akagan + Bukijutsu + Raiton | 163 | Sobram 134 · exige akagan |
| Bukijutsu + Essencia Espacial + Extração de Minério Básica | 163 | Sobram 134 |
| Bukijutsu + Essencia Espacial + Suiton | 163 | Sobram 134 |
| Bukijutsu + Essencia Espacial + Youton / Dissolução | 163 | Sobram 134 |
| Bukijutsu + Forja + Ketsuryuugan | 163 | Sobram 134 · exige ketsuryuugan |
| Akagan + Aprimoramentos Fisicos + Futton / Ebulição | 164 | Sobram 133 · exige akagan |
| Aprimoramentos Fisicos + Colheita Feliz + Extração de Minério Básica | 164 | Sobram 133 |
| Aprimoramentos Fisicos + Colheita Feliz + Suiton | 164 | Sobram 133 |
| Aprimoramentos Fisicos + Colheita Feliz + Youton / Dissolução | 164 | Sobram 133 |
| Aprimoramentos Fisicos + Doton + Extração de Minério Básica | 164 | Sobram 133 |
| Aprimoramentos Fisicos + Doton + Suiton | 164 | Sobram 133 |
| Aprimoramentos Fisicos + Doton + Youton / Dissolução | 164 | Sobram 133 |
| Aprimoramentos Fisicos + Experimentos Proíbidos + Forja | 164 | Sobram 133 |
| Aprimoramentos Fisicos + Experimentos Proíbidos + Ketsuryuugan | 164 | Sobram 133 · exige ketsuryuugan |
| Aprimoramentos Fisicos + Extração de Minério Básica + Fuuton | 164 | Sobram 133 |
| Aprimoramentos Fisicos + Extração de Minério Básica + Katon | 164 | Sobram 133 |
| Aprimoramentos Fisicos + Extração de Minério Básica + Primeiros Socorros | 164 | Sobram 133 |
| Aprimoramentos Fisicos + Extração de Minério Básica + Raiton | 164 | Sobram 133 |
| Aprimoramentos Fisicos + Fuuton + Suiton | 164 | Sobram 133 |
| Aprimoramentos Fisicos + Fuuton + Youton / Dissolução | 164 | Sobram 133 |
| Aprimoramentos Fisicos + Katon + Suiton | 164 | Sobram 133 |
| Aprimoramentos Fisicos + Katon + Youton / Dissolução | 164 | Sobram 133 |
| Aprimoramentos Fisicos + Primeiros Socorros + Suiton | 164 | Sobram 133 |
| Aprimoramentos Fisicos + Primeiros Socorros + Youton / Dissolução | 164 | Sobram 133 |
| Aprimoramentos Fisicos + Raiton + Suiton | 164 | Sobram 133 |
| Aprimoramentos Fisicos + Raiton + Youton / Dissolução | 164 | Sobram 133 |
| Akagan + Colheita Feliz + Combinação Química Básica | 165 | Sobram 132 · exige akagan |
| Akagan + Colheita Feliz + Shurikenjutsu | 165 | Sobram 132 · exige akagan |
| Akagan + Combinação Química Básica + Doton | 165 | Sobram 132 · exige akagan |
| Akagan + Combinação Química Básica + Fuuton | 165 | Sobram 132 · exige akagan |
| Akagan + Combinação Química Básica + Katon | 165 | Sobram 132 · exige akagan |
| Akagan + Combinação Química Básica + Primeiros Socorros | 165 | Sobram 132 · exige akagan |
| Akagan + Combinação Química Básica + Raiton | 165 | Sobram 132 · exige akagan |
| Akagan + Doton + Shurikenjutsu | 165 | Sobram 132 · exige akagan |
| Akagan + Fuuton + Shurikenjutsu | 165 | Sobram 132 · exige akagan |
| Akagan + Katon + Shurikenjutsu | 165 | Sobram 132 · exige akagan |
| Akagan + Primeiros Socorros + Shurikenjutsu | 165 | Sobram 132 · exige akagan |
| Akagan + Raiton + Shurikenjutsu | 165 | Sobram 132 · exige akagan |
| Bukijutsu + Colheita Feliz + essencia da natureza | 165 | Sobram 132 |
| Bukijutsu + Doton + essencia da natureza | 165 | Sobram 132 |
| Bukijutsu + Fuuton + essencia da natureza | 165 | Sobram 132 |
| Bukijutsu + Katon + essencia da natureza | 165 | Sobram 132 |
| Bukijutsu + Primeiros Socorros + essencia da natureza | 165 | Sobram 132 |
| Bukijutsu + Raiton + essencia da natureza | 165 | Sobram 132 |
| Colheita Feliz + Experimentos Proíbidos + Movimentação ofensiva | 165 | Sobram 132 |
| Combinação Química Básica + Essencia Espacial + Extração de Minério Básica | 165 | Sobram 132 |
| Combinação Química Básica + Essencia Espacial + Suiton | 165 | Sobram 132 |
| Combinação Química Básica + Essencia Espacial + Youton / Dissolução | 165 | Sobram 132 |
| Combinação Química Básica + Extração de Minério Básica + essencia da natureza | 165 | Sobram 132 |
| Combinação Química Básica + Forja + Ketsuryuugan | 165 | Sobram 132 · exige ketsuryuugan |
| Combinação Química Básica + Suiton + essencia da natureza | 165 | Sobram 132 |
| Combinação Química Básica + Youton / Dissolução + essencia da natureza | 165 | Sobram 132 |
| Doton + Experimentos Proíbidos + Movimentação ofensiva | 165 | Sobram 132 |
| Essencia Espacial + Extração de Minério Básica + Shurikenjutsu | 165 | Sobram 132 |
| Essencia Espacial + Shurikenjutsu + Suiton | 165 | Sobram 132 |
| Essencia Espacial + Shurikenjutsu + Youton / Dissolução | 165 | Sobram 132 |
| Experimentos Proíbidos + Fuuton + Movimentação ofensiva | 165 | Sobram 132 |
| Experimentos Proíbidos + Katon + Movimentação ofensiva | 165 | Sobram 132 |
| Experimentos Proíbidos + Movimentação ofensiva + Primeiros Socorros | 165 | Sobram 132 |
| Experimentos Proíbidos + Movimentação ofensiva + Raiton | 165 | Sobram 132 |
| Forja + Futton / Ebulição + Movimentação ofensiva | 165 | Sobram 132 |
| Forja + Ketsuryuugan + Shurikenjutsu | 165 | Sobram 132 · exige ketsuryuugan |
| Futton / Ebulição + Ketsuryuugan + Movimentação ofensiva | 165 | Sobram 132 · exige ketsuryuugan |
| Experimentos Proíbidos + Extração de Minério Básica + Movimentação Defensiva | 166 | Sobram 131 |
| Experimentos Proíbidos + Movimentação Defensiva + Suiton | 166 | Sobram 131 |
| Experimentos Proíbidos + Movimentação Defensiva + Youton / Dissolução | 166 | Sobram 131 |
| Akagan + Bukijutsu + Forja | 168 | Sobram 129 · exige akagan |
| Akagan + Bukijutsu + Ketsuryuugan | 168 | Sobram 129 · exige akagan, ketsuryuugan |
| Aprimoramentos Fisicos + Futton / Ebulição + essencia da natureza | 168 | Sobram 129 |
| Akagan + Aprimoramentos Fisicos + Experimentos Proíbidos | 169 | Sobram 128 · exige akagan |
| Aprimoramentos Fisicos + Extração de Minério Básica + Forja | 169 | Sobram 128 |
| Aprimoramentos Fisicos + Extração de Minério Básica + Ketsuryuugan | 169 | Sobram 128 · exige ketsuryuugan |
| Aprimoramentos Fisicos + Forja + Suiton | 169 | Sobram 128 |
| Aprimoramentos Fisicos + Forja + Youton / Dissolução | 169 | Sobram 128 |
| Aprimoramentos Fisicos + Ketsuryuugan + Suiton | 169 | Sobram 128 · exige ketsuryuugan |
| Aprimoramentos Fisicos + Ketsuryuugan + Youton / Dissolução | 169 | Sobram 128 · exige ketsuryuugan |
| Akagan + Combinação Química Básica + Forja | 170 | Sobram 127 · exige akagan |
| Akagan + Combinação Química Básica + Ketsuryuugan | 170 | Sobram 127 · exige akagan, ketsuryuugan |
| Akagan + Forja + Shurikenjutsu | 170 | Sobram 127 · exige akagan |
| Akagan + Futton / Ebulição + Movimentação ofensiva | 170 | Sobram 127 · exige akagan |
| Akagan + Ketsuryuugan + Shurikenjutsu | 170 | Sobram 127 · exige akagan, ketsuryuugan |
| Bukijutsu + Forja + essencia da natureza | 170 | Sobram 127 |
| Bukijutsu + Ketsuryuugan + essencia da natureza | 170 | Sobram 127 · exige ketsuryuugan |
| Colheita Feliz + Extração de Minério Básica + Movimentação ofensiva | 170 | Sobram 127 |
| Colheita Feliz + Movimentação ofensiva + Suiton | 170 | Sobram 127 |
| Colheita Feliz + Movimentação ofensiva + Youton / Dissolução | 170 | Sobram 127 |
| Colheita Feliz + Shurikenjutsu + essencia da natureza | 170 | Sobram 127 |
| Doton + Extração de Minério Básica + Movimentação ofensiva | 170 | Sobram 127 |
| Doton + Movimentação ofensiva + Suiton | 170 | Sobram 127 |
| Doton + Movimentação ofensiva + Youton / Dissolução | 170 | Sobram 127 |
| Doton + Shurikenjutsu + essencia da natureza | 170 | Sobram 127 |
| Experimentos Proíbidos + Forja + Movimentação ofensiva | 170 | Sobram 127 |
| Experimentos Proíbidos + Ketsuryuugan + Movimentação ofensiva | 170 | Sobram 127 · exige ketsuryuugan |
| Extração de Minério Básica + Fuuton + Movimentação ofensiva | 170 | Sobram 127 |
| Extração de Minério Básica + Katon + Movimentação ofensiva | 170 | Sobram 127 |
| Extração de Minério Básica + Movimentação ofensiva + Primeiros Socorros | 170 | Sobram 127 |
| Extração de Minério Básica + Movimentação ofensiva + Raiton | 170 | Sobram 127 |
| Fuuton + Movimentação ofensiva + Suiton | 170 | Sobram 127 |
| Fuuton + Movimentação ofensiva + Youton / Dissolução | 170 | Sobram 127 |
| Fuuton + Shurikenjutsu + essencia da natureza | 170 | Sobram 127 |
| Katon + Movimentação ofensiva + Suiton | 170 | Sobram 127 |
| Katon + Movimentação ofensiva + Youton / Dissolução | 170 | Sobram 127 |
| Katon + Shurikenjutsu + essencia da natureza | 170 | Sobram 127 |
| Movimentação ofensiva + Primeiros Socorros + Suiton | 170 | Sobram 127 |
| Movimentação ofensiva + Primeiros Socorros + Youton / Dissolução | 170 | Sobram 127 |
| Movimentação ofensiva + Raiton + Suiton | 170 | Sobram 127 |
| Movimentação ofensiva + Raiton + Youton / Dissolução | 170 | Sobram 127 |
| Primeiros Socorros + Shurikenjutsu + essencia da natureza | 170 | Sobram 127 |
| Raiton + Shurikenjutsu + essencia da natureza | 170 | Sobram 127 |
| Byakugan + Experimentos Proíbidos + Futton / Ebulição | 171 | Sobram 126 · exige byakugan |
| Colheita Feliz + Futton / Ebulição + Movimentação Defensiva | 171 | Sobram 126 |
| Doton + Futton / Ebulição + Movimentação Defensiva | 171 | Sobram 126 |
| Extração de Minério Básica + Movimentação Defensiva + Suiton | 171 | Sobram 126 |
| Extração de Minério Básica + Movimentação Defensiva + Youton / Dissolução | 171 | Sobram 126 |
| Futton / Ebulição + Fuuton + Movimentação Defensiva | 171 | Sobram 126 |
| Futton / Ebulição + Katon + Movimentação Defensiva | 171 | Sobram 126 |
| Futton / Ebulição + Movimentação Defensiva + Primeiros Socorros | 171 | Sobram 126 |
| Futton / Ebulição + Movimentação Defensiva + Raiton | 171 | Sobram 126 |
| Movimentação Defensiva + Suiton + Youton / Dissolução | 171 | Sobram 126 |
| Aprimoramentos Fisicos + Experimentos Proíbidos + essencia da natureza | 173 | Sobram 124 |
| Bukijutsu + Colheita Feliz + Essencia Espacial | 173 | Sobram 124 |
| Bukijutsu + Doton + Essencia Espacial | 173 | Sobram 124 |
| Bukijutsu + Essencia Espacial + Fuuton | 173 | Sobram 124 |
| Bukijutsu + Essencia Espacial + Katon | 173 | Sobram 124 |
| Bukijutsu + Essencia Espacial + Primeiros Socorros | 173 | Sobram 124 |
| Bukijutsu + Essencia Espacial + Raiton | 173 | Sobram 124 |
| Akagan + Aprimoramentos Fisicos + Extração de Minério Básica | 174 | Sobram 123 · exige akagan |
| Akagan + Aprimoramentos Fisicos + Suiton | 174 | Sobram 123 · exige akagan |
| Akagan + Aprimoramentos Fisicos + Youton / Dissolução | 174 | Sobram 123 · exige akagan |
| Aprimoramentos Fisicos + Colheita Feliz + Doton | 174 | Sobram 123 |
| Aprimoramentos Fisicos + Colheita Feliz + Fuuton | 174 | Sobram 123 |
| Aprimoramentos Fisicos + Colheita Feliz + Katon | 174 | Sobram 123 |
| Aprimoramentos Fisicos + Colheita Feliz + Primeiros Socorros | 174 | Sobram 123 |
| Aprimoramentos Fisicos + Colheita Feliz + Raiton | 174 | Sobram 123 |
| Aprimoramentos Fisicos + Doton + Fuuton | 174 | Sobram 123 |
| Aprimoramentos Fisicos + Doton + Katon | 174 | Sobram 123 |
| Aprimoramentos Fisicos + Doton + Primeiros Socorros | 174 | Sobram 123 |
| Aprimoramentos Fisicos + Doton + Raiton | 174 | Sobram 123 |
| Aprimoramentos Fisicos + Essencia Espacial + Futton / Ebulição | 174 | Sobram 123 |
| Aprimoramentos Fisicos + Fuuton + Katon | 174 | Sobram 123 |
| Aprimoramentos Fisicos + Fuuton + Primeiros Socorros | 174 | Sobram 123 |
| Aprimoramentos Fisicos + Fuuton + Raiton | 174 | Sobram 123 |
| Aprimoramentos Fisicos + Katon + Primeiros Socorros | 174 | Sobram 123 |
| Aprimoramentos Fisicos + Katon + Raiton | 174 | Sobram 123 |
| Aprimoramentos Fisicos + Primeiros Socorros + Raiton | 174 | Sobram 123 |
| Akagan + Bukijutsu + essencia da natureza | 175 | Sobram 122 · exige akagan |
| Akagan + Experimentos Proíbidos + Movimentação ofensiva | 175 | Sobram 122 · exige akagan |
| Colheita Feliz + Combinação Química Básica + Essencia Espacial | 175 | Sobram 122 |
| Colheita Feliz + Combinação Química Básica + essencia da natureza | 175 | Sobram 122 |
| Colheita Feliz + Essencia Espacial + Shurikenjutsu | 175 | Sobram 122 |
| Combinação Química Básica + Doton + Essencia Espacial | 175 | Sobram 122 |
| Combinação Química Básica + Doton + essencia da natureza | 175 | Sobram 122 |
| Combinação Química Básica + Essencia Espacial + Fuuton | 175 | Sobram 122 |
| Combinação Química Básica + Essencia Espacial + Katon | 175 | Sobram 122 |
| Combinação Química Básica + Essencia Espacial + Primeiros Socorros | 175 | Sobram 122 |
| Combinação Química Básica + Essencia Espacial + Raiton | 175 | Sobram 122 |
| Combinação Química Básica + Fuuton + essencia da natureza | 175 | Sobram 122 |
| Combinação Química Básica + Katon + essencia da natureza | 175 | Sobram 122 |
| Combinação Química Básica + Primeiros Socorros + essencia da natureza | 175 | Sobram 122 |
| Combinação Química Básica + Raiton + essencia da natureza | 175 | Sobram 122 |
| Doton + Essencia Espacial + Shurikenjutsu | 175 | Sobram 122 |
| Essencia Espacial + Fuuton + Shurikenjutsu | 175 | Sobram 122 |
| Essencia Espacial + Katon + Shurikenjutsu | 175 | Sobram 122 |
| Essencia Espacial + Primeiros Socorros + Shurikenjutsu | 175 | Sobram 122 |
| Essencia Espacial + Raiton + Shurikenjutsu | 175 | Sobram 122 |
| Extração de Minério Básica + Forja + Movimentação ofensiva | 175 | Sobram 122 |
| Extração de Minério Básica + Ketsuryuugan + Movimentação ofensiva | 175 | Sobram 122 · exige ketsuryuugan |
| Forja + Movimentação ofensiva + Suiton | 175 | Sobram 122 |
| Forja + Movimentação ofensiva + Youton / Dissolução | 175 | Sobram 122 |
| Forja + Shurikenjutsu + essencia da natureza | 175 | Sobram 122 |
| Ketsuryuugan + Movimentação ofensiva + Suiton | 175 | Sobram 122 · exige ketsuryuugan |
| Ketsuryuugan + Movimentação ofensiva + Youton / Dissolução | 175 | Sobram 122 · exige ketsuryuugan |
| Ketsuryuugan + Shurikenjutsu + essencia da natureza | 175 | Sobram 122 · exige ketsuryuugan |
| Byakugan + Extração de Minério Básica + Futton / Ebulição | 176 | Sobram 121 · exige byakugan |
| Byakugan + Futton / Ebulição + Suiton | 176 | Sobram 121 · exige byakugan |
| Byakugan + Futton / Ebulição + Youton / Dissolução | 176 | Sobram 121 · exige byakugan |
| Colheita Feliz + Experimentos Proíbidos + Movimentação Defensiva | 176 | Sobram 121 |
| Doton + Experimentos Proíbidos + Movimentação Defensiva | 176 | Sobram 121 |
| Experimentos Proíbidos + Fuuton + Movimentação Defensiva | 176 | Sobram 121 |
| Experimentos Proíbidos + Katon + Movimentação Defensiva | 176 | Sobram 121 |
| Experimentos Proíbidos + Movimentação Defensiva + Primeiros Socorros | 176 | Sobram 121 |
| Experimentos Proíbidos + Movimentação Defensiva + Raiton | 176 | Sobram 121 |
| Forja + Futton / Ebulição + Movimentação Defensiva | 176 | Sobram 121 |
| Futton / Ebulição + Ketsuryuugan + Movimentação Defensiva | 176 | Sobram 121 · exige ketsuryuugan |
| Aprimoramentos Fisicos + Extração de Minério Básica + essencia da natureza | 178 | Sobram 119 |
| Aprimoramentos Fisicos + Suiton + essencia da natureza | 178 | Sobram 119 |
| Aprimoramentos Fisicos + Youton / Dissolução + essencia da natureza | 178 | Sobram 119 |
| Bukijutsu + Essencia Espacial + Forja | 178 | Sobram 119 |
| Bukijutsu + Essencia Espacial + Ketsuryuugan | 178 | Sobram 119 · exige ketsuryuugan |
| Bukijutsu + Futton / Ebulição + Shurikenjutsu | 178 | Sobram 119 |
| Aprimoramentos Fisicos + Colheita Feliz + Forja | 179 | Sobram 118 |
| Aprimoramentos Fisicos + Colheita Feliz + Ketsuryuugan | 179 | Sobram 118 · exige ketsuryuugan |
| Aprimoramentos Fisicos + Doton + Forja | 179 | Sobram 118 |
| Aprimoramentos Fisicos + Doton + Ketsuryuugan | 179 | Sobram 118 · exige ketsuryuugan |
| Aprimoramentos Fisicos + Essencia Espacial + Experimentos Proíbidos | 179 | Sobram 118 |
| Aprimoramentos Fisicos + Forja + Fuuton | 179 | Sobram 118 |
| Aprimoramentos Fisicos + Forja + Katon | 179 | Sobram 118 |
| Aprimoramentos Fisicos + Forja + Primeiros Socorros | 179 | Sobram 118 |
| Aprimoramentos Fisicos + Forja + Raiton | 179 | Sobram 118 |
| Aprimoramentos Fisicos + Fuuton + Ketsuryuugan | 179 | Sobram 118 · exige ketsuryuugan |
| Aprimoramentos Fisicos + Katon + Ketsuryuugan | 179 | Sobram 118 · exige ketsuryuugan |
| Aprimoramentos Fisicos + Ketsuryuugan + Primeiros Socorros | 179 | Sobram 118 · exige ketsuryuugan |
| Aprimoramentos Fisicos + Ketsuryuugan + Raiton | 179 | Sobram 118 · exige ketsuryuugan |
| Akagan + Extração de Minério Básica + Movimentação ofensiva | 180 | Sobram 117 · exige akagan |
| Akagan + Movimentação ofensiva + Suiton | 180 | Sobram 117 · exige akagan |
| Akagan + Movimentação ofensiva + Youton / Dissolução | 180 | Sobram 117 · exige akagan |
| Akagan + Shurikenjutsu + essencia da natureza | 180 | Sobram 117 · exige akagan |
| Colheita Feliz + Doton + Movimentação ofensiva | 180 | Sobram 117 |
| Colheita Feliz + Fuuton + Movimentação ofensiva | 180 | Sobram 117 |
| Colheita Feliz + Katon + Movimentação ofensiva | 180 | Sobram 117 |
| Colheita Feliz + Movimentação ofensiva + Primeiros Socorros | 180 | Sobram 117 |
| Colheita Feliz + Movimentação ofensiva + Raiton | 180 | Sobram 117 |
| Combinação Química Básica + Essencia Espacial + Forja | 180 | Sobram 117 |
| Combinação Química Básica + Essencia Espacial + Ketsuryuugan | 180 | Sobram 117 · exige ketsuryuugan |
| Combinação Química Básica + Forja + essencia da natureza | 180 | Sobram 117 |
| Combinação Química Básica + Ketsuryuugan + essencia da natureza | 180 | Sobram 117 · exige ketsuryuugan |
| Doton + Fuuton + Movimentação ofensiva | 180 | Sobram 117 |
| Doton + Katon + Movimentação ofensiva | 180 | Sobram 117 |
| Doton + Movimentação ofensiva + Primeiros Socorros | 180 | Sobram 117 |
| Doton + Movimentação ofensiva + Raiton | 180 | Sobram 117 |
| Essencia Espacial + Forja + Shurikenjutsu | 180 | Sobram 117 |
| Essencia Espacial + Futton / Ebulição + Movimentação ofensiva | 180 | Sobram 117 |
| Essencia Espacial + Ketsuryuugan + Shurikenjutsu | 180 | Sobram 117 · exige ketsuryuugan |
| Futton / Ebulição + Movimentação ofensiva + essencia da natureza | 180 | Sobram 117 |
| Fuuton + Katon + Movimentação ofensiva | 180 | Sobram 117 |
| Fuuton + Movimentação ofensiva + Primeiros Socorros | 180 | Sobram 117 |
| Fuuton + Movimentação ofensiva + Raiton | 180 | Sobram 117 |
| Katon + Movimentação ofensiva + Primeiros Socorros | 180 | Sobram 117 |
| Katon + Movimentação ofensiva + Raiton | 180 | Sobram 117 |
| Movimentação ofensiva + Primeiros Socorros + Raiton | 180 | Sobram 117 |
| Akagan + Futton / Ebulição + Movimentação Defensiva | 181 | Sobram 116 · exige akagan |
| Byakugan + Experimentos Proíbidos + Extração de Minério Básica | 181 | Sobram 116 · exige byakugan |
| Byakugan + Experimentos Proíbidos + Suiton | 181 | Sobram 116 · exige byakugan |
| Byakugan + Experimentos Proíbidos + Youton / Dissolução | 181 | Sobram 116 · exige byakugan |
| Colheita Feliz + Extração de Minério Básica + Movimentação Defensiva | 181 | Sobram 116 |
| Colheita Feliz + Movimentação Defensiva + Suiton | 181 | Sobram 116 |
| Colheita Feliz + Movimentação Defensiva + Youton / Dissolução | 181 | Sobram 116 |
| Doton + Extração de Minério Básica + Movimentação Defensiva | 181 | Sobram 116 |
| Doton + Movimentação Defensiva + Suiton | 181 | Sobram 116 |
| Doton + Movimentação Defensiva + Youton / Dissolução | 181 | Sobram 116 |
| Experimentos Proíbidos + Forja + Movimentação Defensiva | 181 | Sobram 116 |
| Experimentos Proíbidos + Ketsuryuugan + Movimentação Defensiva | 181 | Sobram 116 · exige ketsuryuugan |
| Extração de Minério Básica + Fuuton + Movimentação Defensiva | 181 | Sobram 116 |
| Extração de Minério Básica + Katon + Movimentação Defensiva | 181 | Sobram 116 |
| Extração de Minério Básica + Movimentação Defensiva + Primeiros Socorros | 181 | Sobram 116 |
| Extração de Minério Básica + Movimentação Defensiva + Raiton | 181 | Sobram 116 |
| Fuuton + Movimentação Defensiva + Suiton | 181 | Sobram 116 |
| Fuuton + Movimentação Defensiva + Youton / Dissolução | 181 | Sobram 116 |
| Katon + Movimentação Defensiva + Suiton | 181 | Sobram 116 |
| Katon + Movimentação Defensiva + Youton / Dissolução | 181 | Sobram 116 |
| Movimentação Defensiva + Primeiros Socorros + Suiton | 181 | Sobram 116 |
| Movimentação Defensiva + Primeiros Socorros + Youton / Dissolução | 181 | Sobram 116 |
| Movimentação Defensiva + Raiton + Suiton | 181 | Sobram 116 |
| Movimentação Defensiva + Raiton + Youton / Dissolução | 181 | Sobram 116 |
| Akagan + Bukijutsu + Essencia Espacial | 183 | Sobram 114 · exige akagan |
| Bukijutsu + Combinação Química Básica + Futton / Ebulição | 183 | Sobram 114 |
| Bukijutsu + Experimentos Proíbidos + Shurikenjutsu | 183 | Sobram 114 |
| Akagan + Aprimoramentos Fisicos + Colheita Feliz | 184 | Sobram 113 · exige akagan |
| Akagan + Aprimoramentos Fisicos + Doton | 184 | Sobram 113 · exige akagan |
| Akagan + Aprimoramentos Fisicos + Fuuton | 184 | Sobram 113 · exige akagan |
| Akagan + Aprimoramentos Fisicos + Katon | 184 | Sobram 113 · exige akagan |
| Akagan + Aprimoramentos Fisicos + Primeiros Socorros | 184 | Sobram 113 · exige akagan |
| Akagan + Aprimoramentos Fisicos + Raiton | 184 | Sobram 113 · exige akagan |
| Aprimoramentos Fisicos + Essencia Espacial + Extração de Minério Básica | 184 | Sobram 113 |
| Aprimoramentos Fisicos + Essencia Espacial + Suiton | 184 | Sobram 113 |
| Aprimoramentos Fisicos + Essencia Espacial + Youton / Dissolução | 184 | Sobram 113 |
| Aprimoramentos Fisicos + Forja + Ketsuryuugan | 184 | Sobram 113 · exige ketsuryuugan |
| Akagan + Combinação Química Básica + Essencia Espacial | 185 | Sobram 112 · exige akagan |
| Akagan + Combinação Química Básica + essencia da natureza | 185 | Sobram 112 · exige akagan |
| Akagan + Essencia Espacial + Shurikenjutsu | 185 | Sobram 112 · exige akagan |
| Bukijutsu + Essencia Espacial + essencia da natureza | 185 | Sobram 112 |
| Colheita Feliz + Forja + Movimentação ofensiva | 185 | Sobram 112 |
| Colheita Feliz + Ketsuryuugan + Movimentação ofensiva | 185 | Sobram 112 · exige ketsuryuugan |
| Combinação Química Básica + Futton / Ebulição + Shurikenjutsu | 185 | Sobram 112 |
| Doton + Forja + Movimentação ofensiva | 185 | Sobram 112 |
| Doton + Ketsuryuugan + Movimentação ofensiva | 185 | Sobram 112 · exige ketsuryuugan |
| Essencia Espacial + Experimentos Proíbidos + Movimentação ofensiva | 185 | Sobram 112 |
| Experimentos Proíbidos + Movimentação ofensiva + essencia da natureza | 185 | Sobram 112 |
| Forja + Fuuton + Movimentação ofensiva | 185 | Sobram 112 |
| Forja + Katon + Movimentação ofensiva | 185 | Sobram 112 |
| Forja + Movimentação ofensiva + Primeiros Socorros | 185 | Sobram 112 |
| Forja + Movimentação ofensiva + Raiton | 185 | Sobram 112 |
| Futton / Ebulição + Movimentação Defensiva + essencia da natureza | 185 | Sobram 112 |
| Fuuton + Ketsuryuugan + Movimentação ofensiva | 185 | Sobram 112 · exige ketsuryuugan |
| Katon + Ketsuryuugan + Movimentação ofensiva | 185 | Sobram 112 · exige ketsuryuugan |
| Ketsuryuugan + Movimentação ofensiva + Primeiros Socorros | 185 | Sobram 112 · exige ketsuryuugan |
| Ketsuryuugan + Movimentação ofensiva + Raiton | 185 | Sobram 112 · exige ketsuryuugan |
| Akagan + Experimentos Proíbidos + Movimentação Defensiva | 186 | Sobram 111 · exige akagan |
| Byakugan + Colheita Feliz + Futton / Ebulição | 186 | Sobram 111 · exige byakugan |
| Byakugan + Doton + Futton / Ebulição | 186 | Sobram 111 · exige byakugan |
| Byakugan + Extração de Minério Básica + Suiton | 186 | Sobram 111 · exige byakugan |
| Byakugan + Extração de Minério Básica + Youton / Dissolução | 186 | Sobram 111 · exige byakugan |
| Byakugan + Futton / Ebulição + Fuuton | 186 | Sobram 111 · exige byakugan |
| Byakugan + Futton / Ebulição + Katon | 186 | Sobram 111 · exige byakugan |
| Byakugan + Futton / Ebulição + Primeiros Socorros | 186 | Sobram 111 · exige byakugan |
| Byakugan + Futton / Ebulição + Raiton | 186 | Sobram 111 · exige byakugan |
| Byakugan + Suiton + Youton / Dissolução | 186 | Sobram 111 · exige byakugan |
| Extração de Minério Básica + Forja + Movimentação Defensiva | 186 | Sobram 111 |
| Extração de Minério Básica + Ketsuryuugan + Movimentação Defensiva | 186 | Sobram 111 · exige ketsuryuugan |
| Forja + Movimentação Defensiva + Suiton | 186 | Sobram 111 |
| Forja + Movimentação Defensiva + Youton / Dissolução | 186 | Sobram 111 |
| Ketsuryuugan + Movimentação Defensiva + Suiton | 186 | Sobram 111 · exige ketsuryuugan |
| Ketsuryuugan + Movimentação Defensiva + Youton / Dissolução | 186 | Sobram 111 · exige ketsuryuugan |
| Aprimoramentos Fisicos + Colheita Feliz + essencia da natureza | 188 | Sobram 109 |
| Aprimoramentos Fisicos + Doton + essencia da natureza | 188 | Sobram 109 |
| Aprimoramentos Fisicos + Fuuton + essencia da natureza | 188 | Sobram 109 |
| Aprimoramentos Fisicos + Katon + essencia da natureza | 188 | Sobram 109 |
| Aprimoramentos Fisicos + Primeiros Socorros + essencia da natureza | 188 | Sobram 109 |
| Aprimoramentos Fisicos + Raiton + essencia da natureza | 188 | Sobram 109 |
| Bukijutsu + Combinação Química Básica + Experimentos Proíbidos | 188 | Sobram 109 |
| Bukijutsu + Extração de Minério Básica + Shurikenjutsu | 188 | Sobram 109 |
| Bukijutsu + Shurikenjutsu + Suiton | 188 | Sobram 109 |
| Bukijutsu + Shurikenjutsu + Youton / Dissolução | 188 | Sobram 109 |
| Akagan + Aprimoramentos Fisicos + Forja | 189 | Sobram 108 · exige akagan |
| Akagan + Aprimoramentos Fisicos + Ketsuryuugan | 189 | Sobram 108 · exige akagan, ketsuryuugan |
| Akagan + Colheita Feliz + Movimentação ofensiva | 190 | Sobram 107 · exige akagan |
| Akagan + Doton + Movimentação ofensiva | 190 | Sobram 107 · exige akagan |
| Akagan + Fuuton + Movimentação ofensiva | 190 | Sobram 107 · exige akagan |
| Akagan + Katon + Movimentação ofensiva | 190 | Sobram 107 · exige akagan |
| Akagan + Movimentação ofensiva + Primeiros Socorros | 190 | Sobram 107 · exige akagan |
| Akagan + Movimentação ofensiva + Raiton | 190 | Sobram 107 · exige akagan |
| Combinação Química Básica + Experimentos Proíbidos + Shurikenjutsu | 190 | Sobram 107 |
| Essencia Espacial + Extração de Minério Básica + Movimentação ofensiva | 190 | Sobram 107 |
| Essencia Espacial + Movimentação ofensiva + Suiton | 190 | Sobram 107 |
| Essencia Espacial + Movimentação ofensiva + Youton / Dissolução | 190 | Sobram 107 |
| Essencia Espacial + Shurikenjutsu + essencia da natureza | 190 | Sobram 107 |
| Experimentos Proíbidos + Movimentação Defensiva + essencia da natureza | 190 | Sobram 107 |
| Extração de Minério Básica + Movimentação ofensiva + essencia da natureza | 190 | Sobram 107 |
| Forja + Ketsuryuugan + Movimentação ofensiva | 190 | Sobram 107 · exige ketsuryuugan |
| Movimentação ofensiva + Suiton + essencia da natureza | 190 | Sobram 107 |
| Movimentação ofensiva + Youton / Dissolução + essencia da natureza | 190 | Sobram 107 |
| Akagan + Extração de Minério Básica + Movimentação Defensiva | 191 | Sobram 106 · exige akagan |
| Akagan + Movimentação Defensiva + Suiton | 191 | Sobram 106 · exige akagan |
| Akagan + Movimentação Defensiva + Youton / Dissolução | 191 | Sobram 106 · exige akagan |
| Byakugan + Colheita Feliz + Experimentos Proíbidos | 191 | Sobram 106 · exige byakugan |
| Byakugan + Doton + Experimentos Proíbidos | 191 | Sobram 106 · exige byakugan |
| Byakugan + Experimentos Proíbidos + Fuuton | 191 | Sobram 106 · exige byakugan |
| Byakugan + Experimentos Proíbidos + Katon | 191 | Sobram 106 · exige byakugan |
| Byakugan + Experimentos Proíbidos + Primeiros Socorros | 191 | Sobram 106 · exige byakugan |
| Byakugan + Experimentos Proíbidos + Raiton | 191 | Sobram 106 · exige byakugan |
| Byakugan + Forja + Futton / Ebulição | 191 | Sobram 106 · exige byakugan |
| Byakugan + Futton / Ebulição + Ketsuryuugan | 191 | Sobram 106 · exige byakugan, ketsuryuugan |
| Colheita Feliz + Doton + Movimentação Defensiva | 191 | Sobram 106 |
| Colheita Feliz + Fuuton + Movimentação Defensiva | 191 | Sobram 106 |
| Colheita Feliz + Katon + Movimentação Defensiva | 191 | Sobram 106 |
| Colheita Feliz + Movimentação Defensiva + Primeiros Socorros | 191 | Sobram 106 |
| Colheita Feliz + Movimentação Defensiva + Raiton | 191 | Sobram 106 |
| Doton + Fuuton + Movimentação Defensiva | 191 | Sobram 106 |
| Doton + Katon + Movimentação Defensiva | 191 | Sobram 106 |
| Doton + Movimentação Defensiva + Primeiros Socorros | 191 | Sobram 106 |
| Doton + Movimentação Defensiva + Raiton | 191 | Sobram 106 |
| Essencia Espacial + Futton / Ebulição + Movimentação Defensiva | 191 | Sobram 106 |
| Fuuton + Katon + Movimentação Defensiva | 191 | Sobram 106 |
| Fuuton + Movimentação Defensiva + Primeiros Socorros | 191 | Sobram 106 |
| Fuuton + Movimentação Defensiva + Raiton | 191 | Sobram 106 |
| Katon + Movimentação Defensiva + Primeiros Socorros | 191 | Sobram 106 |
| Katon + Movimentação Defensiva + Raiton | 191 | Sobram 106 |
| Movimentação Defensiva + Primeiros Socorros + Raiton | 191 | Sobram 106 |
| Aprimoramentos Fisicos + Forja + essencia da natureza | 193 | Sobram 104 |
| Aprimoramentos Fisicos + Ketsuryuugan + essencia da natureza | 193 | Sobram 104 · exige ketsuryuugan |
| Bukijutsu + Combinação Química Básica + Extração de Minério Básica | 193 | Sobram 104 |
| Bukijutsu + Combinação Química Básica + Suiton | 193 | Sobram 104 |
| Bukijutsu + Combinação Química Básica + Youton / Dissolução | 193 | Sobram 104 |
| Aprimoramentos Fisicos + Colheita Feliz + Essencia Espacial | 194 | Sobram 103 |
| Aprimoramentos Fisicos + Doton + Essencia Espacial | 194 | Sobram 103 |
| Aprimoramentos Fisicos + Essencia Espacial + Fuuton | 194 | Sobram 103 |
| Aprimoramentos Fisicos + Essencia Espacial + Katon | 194 | Sobram 103 |
| Aprimoramentos Fisicos + Essencia Espacial + Primeiros Socorros | 194 | Sobram 103 |
| Aprimoramentos Fisicos + Essencia Espacial + Raiton | 194 | Sobram 103 |
| Akagan + Forja + Movimentação ofensiva | 195 | Sobram 102 · exige akagan |
| Akagan + Ketsuryuugan + Movimentação ofensiva | 195 | Sobram 102 · exige akagan, ketsuryuugan |
| Combinação Química Básica + Essencia Espacial + essencia da natureza | 195 | Sobram 102 |
| Combinação Química Básica + Extração de Minério Básica + Shurikenjutsu | 195 | Sobram 102 |
| Combinação Química Básica + Shurikenjutsu + Suiton | 195 | Sobram 102 |
| Combinação Química Básica + Shurikenjutsu + Youton / Dissolução | 195 | Sobram 102 |
| Extração de Minério Básica + Movimentação Defensiva + essencia da natureza | 195 | Sobram 102 |
| Movimentação Defensiva + Suiton + essencia da natureza | 195 | Sobram 102 |
| Movimentação Defensiva + Youton / Dissolução + essencia da natureza | 195 | Sobram 102 |
| Akagan + Byakugan + Futton / Ebulição | 196 | Sobram 101 · exige akagan, byakugan |
| Aprimoramentos Fisicos + Bukijutsu + Futton / Ebulição | 196 | Sobram 101 |
| Byakugan + Colheita Feliz + Extração de Minério Básica | 196 | Sobram 101 · exige byakugan |
| Byakugan + Colheita Feliz + Suiton | 196 | Sobram 101 · exige byakugan |
| Byakugan + Colheita Feliz + Youton / Dissolução | 196 | Sobram 101 · exige byakugan |
| Byakugan + Doton + Extração de Minério Básica | 196 | Sobram 101 · exige byakugan |
| Byakugan + Doton + Suiton | 196 | Sobram 101 · exige byakugan |
| Byakugan + Doton + Youton / Dissolução | 196 | Sobram 101 · exige byakugan |
| Byakugan + Experimentos Proíbidos + Forja | 196 | Sobram 101 · exige byakugan |
| Byakugan + Experimentos Proíbidos + Ketsuryuugan | 196 | Sobram 101 · exige byakugan, ketsuryuugan |
| Byakugan + Extração de Minério Básica + Fuuton | 196 | Sobram 101 · exige byakugan |
| Byakugan + Extração de Minério Básica + Katon | 196 | Sobram 101 · exige byakugan |
| Byakugan + Extração de Minério Básica + Primeiros Socorros | 196 | Sobram 101 · exige byakugan |
| Byakugan + Extração de Minério Básica + Raiton | 196 | Sobram 101 · exige byakugan |
| Byakugan + Fuuton + Suiton | 196 | Sobram 101 · exige byakugan |
| Byakugan + Fuuton + Youton / Dissolução | 196 | Sobram 101 · exige byakugan |
| Byakugan + Katon + Suiton | 196 | Sobram 101 · exige byakugan |
| Byakugan + Katon + Youton / Dissolução | 196 | Sobram 101 · exige byakugan |
| Byakugan + Primeiros Socorros + Suiton | 196 | Sobram 101 · exige byakugan |
| Byakugan + Primeiros Socorros + Youton / Dissolução | 196 | Sobram 101 · exige byakugan |
| Byakugan + Raiton + Suiton | 196 | Sobram 101 · exige byakugan |
| Byakugan + Raiton + Youton / Dissolução | 196 | Sobram 101 · exige byakugan |
| Colheita Feliz + Forja + Movimentação Defensiva | 196 | Sobram 101 |
| Colheita Feliz + Ketsuryuugan + Movimentação Defensiva | 196 | Sobram 101 · exige ketsuryuugan |
| Doton + Forja + Movimentação Defensiva | 196 | Sobram 101 |
| Doton + Ketsuryuugan + Movimentação Defensiva | 196 | Sobram 101 · exige ketsuryuugan |
| Essencia Espacial + Experimentos Proíbidos + Movimentação Defensiva | 196 | Sobram 101 |
| Forja + Fuuton + Movimentação Defensiva | 196 | Sobram 101 |
| Forja + Katon + Movimentação Defensiva | 196 | Sobram 101 |
| Forja + Movimentação Defensiva + Primeiros Socorros | 196 | Sobram 101 |
| Forja + Movimentação Defensiva + Raiton | 196 | Sobram 101 |
| Fuuton + Ketsuryuugan + Movimentação Defensiva | 196 | Sobram 101 · exige ketsuryuugan |
| Katon + Ketsuryuugan + Movimentação Defensiva | 196 | Sobram 101 · exige ketsuryuugan |
| Ketsuryuugan + Movimentação Defensiva + Primeiros Socorros | 196 | Sobram 101 · exige ketsuryuugan |
| Ketsuryuugan + Movimentação Defensiva + Raiton | 196 | Sobram 101 · exige ketsuryuugan |
| Akagan + Aprimoramentos Fisicos + essencia da natureza | 198 | Sobram 99 · exige akagan |
| Bukijutsu + Colheita Feliz + Shurikenjutsu | 198 | Sobram 99 |
| Bukijutsu + Doton + Shurikenjutsu | 198 | Sobram 99 |
| Bukijutsu + Fuuton + Shurikenjutsu | 198 | Sobram 99 |
| Bukijutsu + Katon + Shurikenjutsu | 198 | Sobram 99 |
| Bukijutsu + Primeiros Socorros + Shurikenjutsu | 198 | Sobram 99 |
| Bukijutsu + Raiton + Shurikenjutsu | 198 | Sobram 99 |
| Aprimoramentos Fisicos + Essencia Espacial + Forja | 199 | Sobram 98 |
| Aprimoramentos Fisicos + Essencia Espacial + Ketsuryuugan | 199 | Sobram 98 · exige ketsuryuugan |
| Aprimoramentos Fisicos + Futton / Ebulição + Shurikenjutsu | 199 | Sobram 98 |
| Colheita Feliz + Essencia Espacial + Movimentação ofensiva | 200 | Sobram 97 |
| Colheita Feliz + Movimentação ofensiva + essencia da natureza | 200 | Sobram 97 |
| Doton + Essencia Espacial + Movimentação ofensiva | 200 | Sobram 97 |
| Doton + Movimentação ofensiva + essencia da natureza | 200 | Sobram 97 |
| Chakra Elemental + Experimentos Proíbidos + Futton / Ebulição | 200 | Sobram 97 |
| Essencia Espacial + Fuuton + Movimentação ofensiva | 200 | Sobram 97 |
| Essencia Espacial + Katon + Movimentação ofensiva | 200 | Sobram 97 |
| Essencia Espacial + Movimentação ofensiva + Primeiros Socorros | 200 | Sobram 97 |
| Essencia Espacial + Movimentação ofensiva + Raiton | 200 | Sobram 97 |
| Fuuton + Movimentação ofensiva + essencia da natureza | 200 | Sobram 97 |
| Katon + Movimentação ofensiva + essencia da natureza | 200 | Sobram 97 |
| Movimentação ofensiva + Primeiros Socorros + essencia da natureza | 200 | Sobram 97 |
| Movimentação ofensiva + Raiton + essencia da natureza | 200 | Sobram 97 |
| Akagan + Byakugan + Experimentos Proíbidos | 201 | Sobram 96 · exige akagan, byakugan |
| Akagan + Colheita Feliz + Movimentação Defensiva | 201 | Sobram 96 · exige akagan |
| Akagan + Doton + Movimentação Defensiva | 201 | Sobram 96 · exige akagan |
| Akagan + Fuuton + Movimentação Defensiva | 201 | Sobram 96 · exige akagan |
| Akagan + Katon + Movimentação Defensiva | 201 | Sobram 96 · exige akagan |
| Akagan + Movimentação Defensiva + Primeiros Socorros | 201 | Sobram 96 · exige akagan |
| Akagan + Movimentação Defensiva + Raiton | 201 | Sobram 96 · exige akagan |
| Aprimoramentos Fisicos + Bukijutsu + Experimentos Proíbidos | 201 | Sobram 96 |
| Byakugan + Extração de Minério Básica + Forja | 201 | Sobram 96 · exige byakugan |
| Byakugan + Extração de Minério Básica + Ketsuryuugan | 201 | Sobram 96 · exige byakugan, ketsuryuugan |
| Byakugan + Forja + Suiton | 201 | Sobram 96 · exige byakugan |
| Byakugan + Forja + Youton / Dissolução | 201 | Sobram 96 · exige byakugan |
| Byakugan + Ketsuryuugan + Suiton | 201 | Sobram 96 · exige byakugan, ketsuryuugan |
| Byakugan + Ketsuryuugan + Youton / Dissolução | 201 | Sobram 96 · exige byakugan, ketsuryuugan |
| Essencia Espacial + Extração de Minério Básica + Movimentação Defensiva | 201 | Sobram 96 |
| Essencia Espacial + Movimentação Defensiva + Suiton | 201 | Sobram 96 |
| Essencia Espacial + Movimentação Defensiva + Youton / Dissolução | 201 | Sobram 96 |
| Forja + Ketsuryuugan + Movimentação Defensiva | 201 | Sobram 96 · exige ketsuryuugan |
| Bukijutsu + Colheita Feliz + Combinação Química Básica | 203 | Sobram 94 |
| Bukijutsu + Combinação Química Básica + Doton | 203 | Sobram 94 |
| Bukijutsu + Combinação Química Básica + Fuuton | 203 | Sobram 94 |
| Bukijutsu + Combinação Química Básica + Katon | 203 | Sobram 94 |
| Bukijutsu + Combinação Química Básica + Primeiros Socorros | 203 | Sobram 94 |
| Bukijutsu + Combinação Química Básica + Raiton | 203 | Sobram 94 |
| Bukijutsu + Forja + Shurikenjutsu | 203 | Sobram 94 |
| Bukijutsu + Ketsuryuugan + Shurikenjutsu | 203 | Sobram 94 · exige ketsuryuugan |
| Akagan + Aprimoramentos Fisicos + Essencia Espacial | 204 | Sobram 93 · exige akagan |
| Aprimoramentos Fisicos + Combinação Química Básica + Futton / Ebulição | 204 | Sobram 93 |
| Aprimoramentos Fisicos + Experimentos Proíbidos + Shurikenjutsu | 204 | Sobram 93 |
| Colheita Feliz + Combinação Química Básica + Shurikenjutsu | 205 | Sobram 92 |
| Colheita Feliz + Movimentação Defensiva + essencia da natureza | 205 | Sobram 92 |
| Combinação Química Básica + Doton + Shurikenjutsu | 205 | Sobram 92 |
| Combinação Química Básica + Fuuton + Shurikenjutsu | 205 | Sobram 92 |
| Combinação Química Básica + Katon + Shurikenjutsu | 205 | Sobram 92 |
| Combinação Química Básica + Primeiros Socorros + Shurikenjutsu | 205 | Sobram 92 |
| Combinação Química Básica + Raiton + Shurikenjutsu | 205 | Sobram 92 |
| Doton + Movimentação Defensiva + essencia da natureza | 205 | Sobram 92 |
| Chakra Elemental + Extração de Minério Básica + Futton / Ebulição | 205 | Sobram 92 |
| Chakra Elemental + Futton / Ebulição + Youton / Dissolução | 205 | Sobram 92 |
| Essencia Espacial + Forja + Movimentação ofensiva | 205 | Sobram 92 |
| Essencia Espacial + Ketsuryuugan + Movimentação ofensiva | 205 | Sobram 92 · exige ketsuryuugan |
| Forja + Movimentação ofensiva + essencia da natureza | 205 | Sobram 92 |
| Fuuton + Movimentação Defensiva + essencia da natureza | 205 | Sobram 92 |
| Katon + Movimentação Defensiva + essencia da natureza | 205 | Sobram 92 |
| Ketsuryuugan + Movimentação ofensiva + essencia da natureza | 205 | Sobram 92 · exige ketsuryuugan |
| Movimentação Defensiva + Primeiros Socorros + essencia da natureza | 205 | Sobram 92 |
| Movimentação Defensiva + Raiton + essencia da natureza | 205 | Sobram 92 |
| Akagan + Byakugan + Extração de Minério Básica | 206 | Sobram 91 · exige akagan, byakugan |
| Akagan + Byakugan + Suiton | 206 | Sobram 91 · exige akagan, byakugan |
| Akagan + Byakugan + Youton / Dissolução | 206 | Sobram 91 · exige akagan, byakugan |
| Akagan + Forja + Movimentação Defensiva | 206 | Sobram 91 · exige akagan |
| Akagan + Ketsuryuugan + Movimentação Defensiva | 206 | Sobram 91 · exige akagan, ketsuryuugan |
| Aprimoramentos Fisicos + Bukijutsu + Extração de Minério Básica | 206 | Sobram 91 |
| Aprimoramentos Fisicos + Bukijutsu + Suiton | 206 | Sobram 91 |
| Aprimoramentos Fisicos + Bukijutsu + Youton / Dissolução | 206 | Sobram 91 |
| Byakugan + Colheita Feliz + Doton | 206 | Sobram 91 · exige byakugan |
| Byakugan + Colheita Feliz + Fuuton | 206 | Sobram 91 · exige byakugan |
| Byakugan + Colheita Feliz + Katon | 206 | Sobram 91 · exige byakugan |
| Byakugan + Colheita Feliz + Primeiros Socorros | 206 | Sobram 91 · exige byakugan |
| Byakugan + Colheita Feliz + Raiton | 206 | Sobram 91 · exige byakugan |
| Byakugan + Doton + Fuuton | 206 | Sobram 91 · exige byakugan |
| Byakugan + Doton + Katon | 206 | Sobram 91 · exige byakugan |
| Byakugan + Doton + Primeiros Socorros | 206 | Sobram 91 · exige byakugan |
| Byakugan + Doton + Raiton | 206 | Sobram 91 · exige byakugan |
| Byakugan + Essencia Espacial + Futton / Ebulição | 206 | Sobram 91 · exige byakugan |
| Byakugan + Futton / Ebulição + essencia da natureza | 206 | Sobram 91 · exige byakugan |
| Byakugan + Fuuton + Katon | 206 | Sobram 91 · exige byakugan |
| Byakugan + Fuuton + Primeiros Socorros | 206 | Sobram 91 · exige byakugan |
| Byakugan + Fuuton + Raiton | 206 | Sobram 91 · exige byakugan |
| Byakugan + Katon + Primeiros Socorros | 206 | Sobram 91 · exige byakugan |
| Byakugan + Katon + Raiton | 206 | Sobram 91 · exige byakugan |
| Byakugan + Primeiros Socorros + Raiton | 206 | Sobram 91 · exige byakugan |
| Akagan + Bukijutsu + Shurikenjutsu | 208 | Sobram 89 · exige akagan |
| Aprimoramentos Fisicos + Essencia Espacial + essencia da natureza | 208 | Sobram 89 |
| Bukijutsu + Combinação Química Básica + Forja | 208 | Sobram 89 |
| Bukijutsu + Combinação Química Básica + Ketsuryuugan | 208 | Sobram 89 · exige ketsuryuugan |
| Bukijutsu + Futton / Ebulição + Movimentação ofensiva | 208 | Sobram 89 |
| Aprimoramentos Fisicos + Combinação Química Básica + Experimentos Proíbidos | 209 | Sobram 88 |
| Aprimoramentos Fisicos + Extração de Minério Básica + Shurikenjutsu | 209 | Sobram 88 |
| Aprimoramentos Fisicos + Shurikenjutsu + Suiton | 209 | Sobram 88 |
| Aprimoramentos Fisicos + Shurikenjutsu + Youton / Dissolução | 209 | Sobram 88 |
| Akagan + Essencia Espacial + Movimentação ofensiva | 210 | Sobram 87 · exige akagan |
| Akagan + Movimentação ofensiva + essencia da natureza | 210 | Sobram 87 · exige akagan |
| Bukijutsu + Shurikenjutsu + essencia da natureza | 210 | Sobram 87 |
| Combinação Química Básica + Forja + Shurikenjutsu | 210 | Sobram 87 |
| Combinação Química Básica + Futton / Ebulição + Movimentação ofensiva | 210 | Sobram 87 |
| Combinação Química Básica + Ketsuryuugan + Shurikenjutsu | 210 | Sobram 87 · exige ketsuryuugan |
| Chakra Elemental + Experimentos Proíbidos + Extração de Minério Básica | 210 | Sobram 87 |
| Chakra Elemental + Experimentos Proíbidos + Youton / Dissolução | 210 | Sobram 87 |
| Forja + Movimentação Defensiva + essencia da natureza | 210 | Sobram 87 |
| Futton / Ebulição + Movimentação ofensiva + Shurikenjutsu | 210 | Sobram 87 |
| Ketsuryuugan + Movimentação Defensiva + essencia da natureza | 210 | Sobram 87 · exige ketsuryuugan |
| Byakugan + Colheita Feliz + Forja | 211 | Sobram 86 · exige byakugan |
| Byakugan + Colheita Feliz + Ketsuryuugan | 211 | Sobram 86 · exige byakugan, ketsuryuugan |
| Byakugan + Doton + Forja | 211 | Sobram 86 · exige byakugan |
| Byakugan + Doton + Ketsuryuugan | 211 | Sobram 86 · exige byakugan, ketsuryuugan |
| Byakugan + Essencia Espacial + Experimentos Proíbidos | 211 | Sobram 86 · exige byakugan |
| Byakugan + Experimentos Proíbidos + essencia da natureza | 211 | Sobram 86 · exige byakugan |
| Byakugan + Forja + Fuuton | 211 | Sobram 86 · exige byakugan |
| Byakugan + Forja + Katon | 211 | Sobram 86 · exige byakugan |
| Byakugan + Forja + Primeiros Socorros | 211 | Sobram 86 · exige byakugan |
| Byakugan + Forja + Raiton | 211 | Sobram 86 · exige byakugan |
| Byakugan + Fuuton + Ketsuryuugan | 211 | Sobram 86 · exige byakugan, ketsuryuugan |
| Byakugan + Katon + Ketsuryuugan | 211 | Sobram 86 · exige byakugan, ketsuryuugan |
| Byakugan + Ketsuryuugan + Primeiros Socorros | 211 | Sobram 86 · exige byakugan, ketsuryuugan |
| Byakugan + Ketsuryuugan + Raiton | 211 | Sobram 86 · exige byakugan, ketsuryuugan |
| Colheita Feliz + Essencia Espacial + Movimentação Defensiva | 211 | Sobram 86 |
| Doton + Essencia Espacial + Movimentação Defensiva | 211 | Sobram 86 |
| Essencia Espacial + Fuuton + Movimentação Defensiva | 211 | Sobram 86 |
| Essencia Espacial + Katon + Movimentação Defensiva | 211 | Sobram 86 |
| Essencia Espacial + Movimentação Defensiva + Primeiros Socorros | 211 | Sobram 86 |
| Essencia Espacial + Movimentação Defensiva + Raiton | 211 | Sobram 86 |
| Akagan + Bukijutsu + Combinação Química Básica | 213 | Sobram 84 · exige akagan |
| Bukijutsu + Experimentos Proíbidos + Movimentação ofensiva | 213 | Sobram 84 |
| Bukijutsu + Futton / Ebulição + Movimentação Defensiva | 213 | Sobram 84 |
| Aprimoramentos Fisicos + Combinação Química Básica + Extração de Minério Básica | 214 | Sobram 83 |
| Aprimoramentos Fisicos + Combinação Química Básica + Suiton | 214 | Sobram 83 |
| Aprimoramentos Fisicos + Combinação Química Básica + Youton / Dissolução | 214 | Sobram 83 |
| Akagan + Combinação Química Básica + Shurikenjutsu | 215 | Sobram 82 · exige akagan |
| Akagan + Movimentação Defensiva + essencia da natureza | 215 | Sobram 82 · exige akagan |
| Bukijutsu + Combinação Química Básica + essencia da natureza | 215 | Sobram 82 |
| Combinação Química Básica + Experimentos Proíbidos + Movimentação ofensiva | 215 | Sobram 82 |
| Chakra Elemental + Colheita Feliz + Futton / Ebulição | 215 | Sobram 82 |
| Chakra Elemental + Extração de Minério Básica + Youton / Dissolução | 215 | Sobram 82 |
| Chakra Elemental + Futton / Ebulição + Primeiros Socorros | 215 | Sobram 82 |
| Experimentos Proíbidos + Movimentação ofensiva + Shurikenjutsu | 215 | Sobram 82 |
| Akagan + Byakugan + Colheita Feliz | 216 | Sobram 81 · exige akagan, byakugan |
| Akagan + Byakugan + Doton | 216 | Sobram 81 · exige akagan, byakugan |
| Akagan + Byakugan + Fuuton | 216 | Sobram 81 · exige akagan, byakugan |
| Akagan + Byakugan + Katon | 216 | Sobram 81 · exige akagan, byakugan |
| Akagan + Byakugan + Primeiros Socorros | 216 | Sobram 81 · exige akagan, byakugan |
| Akagan + Byakugan + Raiton | 216 | Sobram 81 · exige akagan, byakugan |
| Aprimoramentos Fisicos + Bukijutsu + Colheita Feliz | 216 | Sobram 81 |
| Aprimoramentos Fisicos + Bukijutsu + Doton | 216 | Sobram 81 |
| Aprimoramentos Fisicos + Bukijutsu + Fuuton | 216 | Sobram 81 |
| Aprimoramentos Fisicos + Bukijutsu + Katon | 216 | Sobram 81 |
| Aprimoramentos Fisicos + Bukijutsu + Primeiros Socorros | 216 | Sobram 81 |
| Aprimoramentos Fisicos + Bukijutsu + Raiton | 216 | Sobram 81 |
| Byakugan + Essencia Espacial + Extração de Minério Básica | 216 | Sobram 81 · exige byakugan |
| Byakugan + Essencia Espacial + Suiton | 216 | Sobram 81 · exige byakugan |
| Byakugan + Essencia Espacial + Youton / Dissolução | 216 | Sobram 81 · exige byakugan |
| Byakugan + Extração de Minério Básica + essencia da natureza | 216 | Sobram 81 · exige byakugan |
| Byakugan + Forja + Ketsuryuugan | 216 | Sobram 81 · exige byakugan, ketsuryuugan |
| Byakugan + Suiton + essencia da natureza | 216 | Sobram 81 · exige byakugan |
| Byakugan + Youton / Dissolução + essencia da natureza | 216 | Sobram 81 · exige byakugan |
| Essencia Espacial + Forja + Movimentação Defensiva | 216 | Sobram 81 |
| Essencia Espacial + Ketsuryuugan + Movimentação Defensiva | 216 | Sobram 81 · exige ketsuryuugan |
| Futton / Ebulição + Movimentação Defensiva + Shurikenjutsu | 216 | Sobram 81 |
| Bukijutsu + Essencia Espacial + Shurikenjutsu | 218 | Sobram 79 |
| Bukijutsu + Experimentos Proíbidos + Movimentação Defensiva | 218 | Sobram 79 |
| Bukijutsu + Extração de Minério Básica + Movimentação ofensiva | 218 | Sobram 79 |
| Bukijutsu + Movimentação ofensiva + Suiton | 218 | Sobram 79 |
| Bukijutsu + Movimentação ofensiva + Youton / Dissolução | 218 | Sobram 79 |
| Aprimoramentos Fisicos + Colheita Feliz + Shurikenjutsu | 219 | Sobram 78 |
| Aprimoramentos Fisicos + Doton + Shurikenjutsu | 219 | Sobram 78 |
| Aprimoramentos Fisicos + Fuuton + Shurikenjutsu | 219 | Sobram 78 |
| Aprimoramentos Fisicos + Katon + Shurikenjutsu | 219 | Sobram 78 |
| Aprimoramentos Fisicos + Primeiros Socorros + Shurikenjutsu | 219 | Sobram 78 |
| Aprimoramentos Fisicos + Raiton + Shurikenjutsu | 219 | Sobram 78 |
| Combinação Química Básica + Extração de Minério Básica + Movimentação ofensiva | 220 | Sobram 77 |
| Combinação Química Básica + Movimentação ofensiva + Suiton | 220 | Sobram 77 |
| Combinação Química Básica + Movimentação ofensiva + Youton / Dissolução | 220 | Sobram 77 |
| Combinação Química Básica + Shurikenjutsu + essencia da natureza | 220 | Sobram 77 |
| Chakra Elemental + Colheita Feliz + Experimentos Proíbidos | 220 | Sobram 77 |
| Chakra Elemental + Experimentos Proíbidos + Primeiros Socorros | 220 | Sobram 77 |
| Chakra Elemental + Forja + Futton / Ebulição | 220 | Sobram 77 |
| Chakra Elemental + Futton / Ebulição + Ketsuryuugan | 220 | Sobram 77 · exige ketsuryuugan |
| Essencia Espacial + Movimentação ofensiva + essencia da natureza | 220 | Sobram 77 |
| Extração de Minério Básica + Movimentação ofensiva + Shurikenjutsu | 220 | Sobram 77 |
| Movimentação ofensiva + Shurikenjutsu + Suiton | 220 | Sobram 77 |
| Movimentação ofensiva + Shurikenjutsu + Youton / Dissolução | 220 | Sobram 77 |
| Akagan + Byakugan + Forja | 221 | Sobram 76 · exige akagan, byakugan |
| Akagan + Byakugan + Ketsuryuugan | 221 | Sobram 76 · exige akagan, byakugan, ketsuryuugan |
| Akagan + Essencia Espacial + Movimentação Defensiva | 221 | Sobram 76 · exige akagan |
| Aprimoramentos Fisicos + Bukijutsu + Forja | 221 | Sobram 76 |
| Aprimoramentos Fisicos + Bukijutsu + Ketsuryuugan | 221 | Sobram 76 · exige ketsuryuugan |
| Combinação Química Básica + Futton / Ebulição + Movimentação Defensiva | 221 | Sobram 76 |
| Experimentos Proíbidos + Movimentação Defensiva + Shurikenjutsu | 221 | Sobram 76 |
| Bukijutsu + Combinação Química Básica + Essencia Espacial | 223 | Sobram 74 |
| Bukijutsu + Extração de Minério Básica + Movimentação Defensiva | 223 | Sobram 74 |
| Bukijutsu + Movimentação Defensiva + Suiton | 223 | Sobram 74 |
| Bukijutsu + Movimentação Defensiva + Youton / Dissolução | 223 | Sobram 74 |
| Aprimoramentos Fisicos + Colheita Feliz + Combinação Química Básica | 224 | Sobram 73 |
| Aprimoramentos Fisicos + Combinação Química Básica + Doton | 224 | Sobram 73 |
| Aprimoramentos Fisicos + Combinação Química Básica + Fuuton | 224 | Sobram 73 |
| Aprimoramentos Fisicos + Combinação Química Básica + Katon | 224 | Sobram 73 |
| Aprimoramentos Fisicos + Combinação Química Básica + Primeiros Socorros | 224 | Sobram 73 |
| Aprimoramentos Fisicos + Combinação Química Básica + Raiton | 224 | Sobram 73 |
| Aprimoramentos Fisicos + Forja + Shurikenjutsu | 224 | Sobram 73 |
| Aprimoramentos Fisicos + Ketsuryuugan + Shurikenjutsu | 224 | Sobram 73 · exige ketsuryuugan |
| Akagan + Chakra Elemental + Futton / Ebulição | 225 | Sobram 72 · exige akagan |
| Combinação Química Básica + Essencia Espacial + Shurikenjutsu | 225 | Sobram 72 |
| Chakra Elemental + Colheita Feliz + Extração de Minério Básica | 225 | Sobram 72 |
| Chakra Elemental + Colheita Feliz + Youton / Dissolução | 225 | Sobram 72 |
| Chakra Elemental + Experimentos Proíbidos + Forja | 225 | Sobram 72 |
| Chakra Elemental + Experimentos Proíbidos + Ketsuryuugan | 225 | Sobram 72 · exige ketsuryuugan |
| Chakra Elemental + Extração de Minério Básica + Primeiros Socorros | 225 | Sobram 72 |
| Chakra Elemental + Primeiros Socorros + Youton / Dissolução | 225 | Sobram 72 |
| Essencia Espacial + Movimentação Defensiva + essencia da natureza | 225 | Sobram 72 |
| Akagan + Aprimoramentos Fisicos + Bukijutsu | 226 | Sobram 71 · exige akagan |
| Byakugan + Colheita Feliz + Essencia Espacial | 226 | Sobram 71 · exige byakugan |
| Byakugan + Colheita Feliz + essencia da natureza | 226 | Sobram 71 · exige byakugan |
| Byakugan + Doton + Essencia Espacial | 226 | Sobram 71 · exige byakugan |
| Byakugan + Doton + essencia da natureza | 226 | Sobram 71 · exige byakugan |
| Byakugan + Essencia Espacial + Fuuton | 226 | Sobram 71 · exige byakugan |
| Byakugan + Essencia Espacial + Katon | 226 | Sobram 71 · exige byakugan |
| Byakugan + Essencia Espacial + Primeiros Socorros | 226 | Sobram 71 · exige byakugan |
| Byakugan + Essencia Espacial + Raiton | 226 | Sobram 71 · exige byakugan |
| Byakugan + Fuuton + essencia da natureza | 226 | Sobram 71 · exige byakugan |
| Byakugan + Katon + essencia da natureza | 226 | Sobram 71 · exige byakugan |
| Byakugan + Primeiros Socorros + essencia da natureza | 226 | Sobram 71 · exige byakugan |
| Byakugan + Raiton + essencia da natureza | 226 | Sobram 71 · exige byakugan |
| Combinação Química Básica + Experimentos Proíbidos + Movimentação Defensiva | 226 | Sobram 71 |
| Extração de Minério Básica + Movimentação Defensiva + Shurikenjutsu | 226 | Sobram 71 |
| Movimentação Defensiva + Shurikenjutsu + Suiton | 226 | Sobram 71 |
| Movimentação Defensiva + Shurikenjutsu + Youton / Dissolução | 226 | Sobram 71 |
| Aprimoramentos Fisicos + Bukijutsu + essencia da natureza | 228 | Sobram 69 |
| Bukijutsu + Colheita Feliz + Movimentação ofensiva | 228 | Sobram 69 |
| Bukijutsu + Doton + Movimentação ofensiva | 228 | Sobram 69 |
| Bukijutsu + Fuuton + Movimentação ofensiva | 228 | Sobram 69 |
| Bukijutsu + Katon + Movimentação ofensiva | 228 | Sobram 69 |
| Bukijutsu + Movimentação ofensiva + Primeiros Socorros | 228 | Sobram 69 |
| Bukijutsu + Movimentação ofensiva + Raiton | 228 | Sobram 69 |
| Akagan + Aprimoramentos Fisicos + Shurikenjutsu | 229 | Sobram 68 · exige akagan |
| Aprimoramentos Fisicos + Combinação Química Básica + Forja | 229 | Sobram 68 |
| Aprimoramentos Fisicos + Combinação Química Básica + Ketsuryuugan | 229 | Sobram 68 · exige ketsuryuugan |
| Aprimoramentos Fisicos + Futton / Ebulição + Movimentação ofensiva | 229 | Sobram 68 |
| Akagan + Chakra Elemental + Experimentos Proíbidos | 230 | Sobram 67 · exige akagan |
| Colheita Feliz + Combinação Química Básica + Movimentação ofensiva | 230 | Sobram 67 |
| Colheita Feliz + Movimentação ofensiva + Shurikenjutsu | 230 | Sobram 67 |
| Combinação Química Básica + Doton + Movimentação ofensiva | 230 | Sobram 67 |
| Combinação Química Básica + Fuuton + Movimentação ofensiva | 230 | Sobram 67 |
| Combinação Química Básica + Katon + Movimentação ofensiva | 230 | Sobram 67 |
| Combinação Química Básica + Movimentação ofensiva + Primeiros Socorros | 230 | Sobram 67 |
| Combinação Química Básica + Movimentação ofensiva + Raiton | 230 | Sobram 67 |
| Doton + Movimentação ofensiva + Shurikenjutsu | 230 | Sobram 67 |
| Chakra Elemental + Extração de Minério Básica + Forja | 230 | Sobram 67 |
| Chakra Elemental + Extração de Minério Básica + Ketsuryuugan | 230 | Sobram 67 · exige ketsuryuugan |
| Chakra Elemental + Forja + Youton / Dissolução | 230 | Sobram 67 |
| Chakra Elemental + Ketsuryuugan + Youton / Dissolução | 230 | Sobram 67 · exige ketsuryuugan |
| Fuuton + Movimentação ofensiva + Shurikenjutsu | 230 | Sobram 67 |
| Katon + Movimentação ofensiva + Shurikenjutsu | 230 | Sobram 67 |
| Movimentação ofensiva + Primeiros Socorros + Shurikenjutsu | 230 | Sobram 67 |
| Movimentação ofensiva + Raiton + Shurikenjutsu | 230 | Sobram 67 |
| Byakugan + Essencia Espacial + Forja | 231 | Sobram 66 · exige byakugan |
| Byakugan + Essencia Espacial + Ketsuryuugan | 231 | Sobram 66 · exige byakugan, ketsuryuugan |
| Byakugan + Forja + essencia da natureza | 231 | Sobram 66 · exige byakugan |
| Byakugan + Ketsuryuugan + essencia da natureza | 231 | Sobram 66 · exige byakugan, ketsuryuugan |
| Combinação Química Básica + Extração de Minério Básica + Movimentação Defensiva | 231 | Sobram 66 |
| Combinação Química Básica + Movimentação Defensiva + Suiton | 231 | Sobram 66 |
| Combinação Química Básica + Movimentação Defensiva + Youton / Dissolução | 231 | Sobram 66 |
| Aprimoramentos Fisicos + Shurikenjutsu + essencia da natureza | 233 | Sobram 64 |
| Bukijutsu + Colheita Feliz + Movimentação Defensiva | 233 | Sobram 64 |
| Bukijutsu + Doton + Movimentação Defensiva | 233 | Sobram 64 |
| Bukijutsu + Forja + Movimentação ofensiva | 233 | Sobram 64 |
| Bukijutsu + Fuuton + Movimentação Defensiva | 233 | Sobram 64 |
| Bukijutsu + Katon + Movimentação Defensiva | 233 | Sobram 64 |
| Bukijutsu + Ketsuryuugan + Movimentação ofensiva | 233 | Sobram 64 · exige ketsuryuugan |
| Bukijutsu + Movimentação Defensiva + Primeiros Socorros | 233 | Sobram 64 |
| Bukijutsu + Movimentação Defensiva + Raiton | 233 | Sobram 64 |
| Akagan + Aprimoramentos Fisicos + Combinação Química Básica | 234 | Sobram 63 · exige akagan |
| Aprimoramentos Fisicos + Experimentos Proíbidos + Movimentação ofensiva | 234 | Sobram 63 |
| Aprimoramentos Fisicos + Futton / Ebulição + Movimentação Defensiva | 234 | Sobram 63 |
| Bukijutsu + Byakugan + Futton / Ebulição | 234 | Sobram 63 · exige byakugan |
| Akagan + Chakra Elemental + Extração de Minério Básica | 235 | Sobram 62 · exige akagan |
| Akagan + Chakra Elemental + Youton / Dissolução | 235 | Sobram 62 · exige akagan |
| Combinação Química Básica + Forja + Movimentação ofensiva | 235 | Sobram 62 |
| Combinação Química Básica + Ketsuryuugan + Movimentação ofensiva | 235 | Sobram 62 · exige ketsuryuugan |
| Chakra Elemental + Colheita Feliz + Primeiros Socorros | 235 | Sobram 62 |
| Chakra Elemental + Essencia Espacial + Futton / Ebulição | 235 | Sobram 62 |
| Chakra Elemental + Futton / Ebulição + essencia da natureza | 235 | Sobram 62 |
| Forja + Movimentação ofensiva + Shurikenjutsu | 235 | Sobram 62 |
| Ketsuryuugan + Movimentação ofensiva + Shurikenjutsu | 235 | Sobram 62 · exige ketsuryuugan |
| Akagan + Byakugan + Essencia Espacial | 236 | Sobram 61 · exige akagan, byakugan |
| Akagan + Byakugan + essencia da natureza | 236 | Sobram 61 · exige akagan, byakugan |
| Aprimoramentos Fisicos + Bukijutsu + Essencia Espacial | 236 | Sobram 61 |
| Byakugan + Combinação Química Básica + Futton / Ebulição | 236 | Sobram 61 · exige byakugan |
| Byakugan + Futton / Ebulição + Shurikenjutsu | 236 | Sobram 61 · exige byakugan |
| Colheita Feliz + Movimentação Defensiva + Shurikenjutsu | 236 | Sobram 61 |
| Doton + Movimentação Defensiva + Shurikenjutsu | 236 | Sobram 61 |
| Fuuton + Movimentação Defensiva + Shurikenjutsu | 236 | Sobram 61 |
| Katon + Movimentação Defensiva + Shurikenjutsu | 236 | Sobram 61 |
| Movimentação Defensiva + Primeiros Socorros + Shurikenjutsu | 236 | Sobram 61 |
| Movimentação Defensiva + Raiton + Shurikenjutsu | 236 | Sobram 61 |
| Akagan + Bukijutsu + Movimentação ofensiva | 238 | Sobram 59 · exige akagan |
| Aprimoramentos Fisicos + Combinação Química Básica + essencia da natureza | 238 | Sobram 59 |
| Bukijutsu + Forja + Movimentação Defensiva | 238 | Sobram 59 |
| Bukijutsu + Ketsuryuugan + Movimentação Defensiva | 238 | Sobram 59 · exige ketsuryuugan |
| Aprimoramentos Fisicos + Essencia Espacial + Shurikenjutsu | 239 | Sobram 58 |
| Aprimoramentos Fisicos + Experimentos Proíbidos + Movimentação Defensiva | 239 | Sobram 58 |
| Aprimoramentos Fisicos + Extração de Minério Básica + Movimentação ofensiva | 239 | Sobram 58 |
| Aprimoramentos Fisicos + Movimentação ofensiva + Suiton | 239 | Sobram 58 |
| Aprimoramentos Fisicos + Movimentação ofensiva + Youton / Dissolução | 239 | Sobram 58 |
| Bukijutsu + Byakugan + Experimentos Proíbidos | 239 | Sobram 58 · exige byakugan |
| Akagan + Combinação Química Básica + Movimentação ofensiva | 240 | Sobram 57 · exige akagan |
| Akagan + Movimentação ofensiva + Shurikenjutsu | 240 | Sobram 57 · exige akagan |
| Bukijutsu + Movimentação ofensiva + essencia da natureza | 240 | Sobram 57 |
| Chakra Elemental + Colheita Feliz + Forja | 240 | Sobram 57 |
| Chakra Elemental + Colheita Feliz + Ketsuryuugan | 240 | Sobram 57 · exige ketsuryuugan |
| Chakra Elemental + Essencia Espacial + Experimentos Proíbidos | 240 | Sobram 57 |
| Chakra Elemental + Experimentos Proíbidos + essencia da natureza | 240 | Sobram 57 |
| Chakra Elemental + Forja + Primeiros Socorros | 240 | Sobram 57 |
| Chakra Elemental + Ketsuryuugan + Primeiros Socorros | 240 | Sobram 57 · exige ketsuryuugan |
| Futton / Ebulição + Pesquisa Basica + Suiton | 240 | Sobram 57 |
| Futton / Ebulição + Pesquisa Basica + Youton / Dissolução | 240 | Sobram 57 |
| Byakugan + Combinação Química Básica + Experimentos Proíbidos | 241 | Sobram 56 · exige byakugan |
| Byakugan + Experimentos Proíbidos + Shurikenjutsu | 241 | Sobram 56 · exige byakugan |
| Colheita Feliz + Combinação Química Básica + Movimentação Defensiva | 241 | Sobram 56 |
| Combinação Química Básica + Doton + Movimentação Defensiva | 241 | Sobram 56 |
| Combinação Química Básica + Fuuton + Movimentação Defensiva | 241 | Sobram 56 |
| Combinação Química Básica + Katon + Movimentação Defensiva | 241 | Sobram 56 |
| Combinação Química Básica + Movimentação Defensiva + Primeiros Socorros | 241 | Sobram 56 |
| Combinação Química Básica + Movimentação Defensiva + Raiton | 241 | Sobram 56 |
| Forja + Movimentação Defensiva + Shurikenjutsu | 241 | Sobram 56 |
| Ketsuryuugan + Movimentação Defensiva + Shurikenjutsu | 241 | Sobram 56 · exige ketsuryuugan |
| Akagan + Bukijutsu + Movimentação Defensiva | 243 | Sobram 54 · exige akagan |
| Aprimoramentos Fisicos + Combinação Química Básica + Essencia Espacial | 244 | Sobram 53 |
| Aprimoramentos Fisicos + Extração de Minério Básica + Movimentação Defensiva | 244 | Sobram 53 |
| Aprimoramentos Fisicos + Movimentação Defensiva + Suiton | 244 | Sobram 53 |
| Aprimoramentos Fisicos + Movimentação Defensiva + Youton / Dissolução | 244 | Sobram 53 |
| Bukijutsu + Byakugan + Extração de Minério Básica | 244 | Sobram 53 · exige byakugan |
| Bukijutsu + Byakugan + Suiton | 244 | Sobram 53 · exige byakugan |
| Bukijutsu + Byakugan + Youton / Dissolução | 244 | Sobram 53 · exige byakugan |
| Akagan + Chakra Elemental + Colheita Feliz | 245 | Sobram 52 · exige akagan |
| Akagan + Chakra Elemental + Primeiros Socorros | 245 | Sobram 52 · exige akagan |
| Bukijutsu + Movimentação Defensiva + essencia da natureza | 245 | Sobram 52 |
| Chakra Elemental + Essencia Espacial + Extração de Minério Básica | 245 | Sobram 52 |
| Chakra Elemental + Essencia Espacial + Youton / Dissolução | 245 | Sobram 52 |
| Chakra Elemental + Extração de Minério Básica + essencia da natureza | 245 | Sobram 52 |
| Chakra Elemental + Forja + Ketsuryuugan | 245 | Sobram 52 · exige ketsuryuugan |
| Chakra Elemental + Youton / Dissolução + essencia da natureza | 245 | Sobram 52 |
| Movimentação ofensiva + Shurikenjutsu + essencia da natureza | 245 | Sobram 52 |
| Akagan + Movimentação Defensiva + Shurikenjutsu | 246 | Sobram 51 · exige akagan |
| Byakugan + Combinação Química Básica + Extração de Minério Básica | 246 | Sobram 51 · exige byakugan |
| Byakugan + Combinação Química Básica + Suiton | 246 | Sobram 51 · exige byakugan |
| Byakugan + Combinação Química Básica + Youton / Dissolução | 246 | Sobram 51 · exige byakugan |
| Byakugan + Essencia Espacial + essencia da natureza | 246 | Sobram 51 · exige byakugan |
| Byakugan + Extração de Minério Básica + Shurikenjutsu | 246 | Sobram 51 · exige byakugan |
| Byakugan + Shurikenjutsu + Suiton | 246 | Sobram 51 · exige byakugan |
| Byakugan + Shurikenjutsu + Youton / Dissolução | 246 | Sobram 51 · exige byakugan |
| Combinação Química Básica + Forja + Movimentação Defensiva | 246 | Sobram 51 |
| Combinação Química Básica + Ketsuryuugan + Movimentação Defensiva | 246 | Sobram 51 · exige ketsuryuugan |
| Futton / Ebulição + Movimentação Defensiva + Movimentação ofensiva | 246 | Sobram 51 |
| Bukijutsu + Combinação Química Básica + Shurikenjutsu | 248 | Sobram 49 |
| Bukijutsu + Essencia Espacial + Movimentação ofensiva | 248 | Sobram 49 |
| Aprimoramentos Fisicos + Colheita Feliz + Movimentação ofensiva | 249 | Sobram 48 |
| Aprimoramentos Fisicos + Doton + Movimentação ofensiva | 249 | Sobram 48 |
| Aprimoramentos Fisicos + Fuuton + Movimentação ofensiva | 249 | Sobram 48 |
| Aprimoramentos Fisicos + Katon + Movimentação ofensiva | 249 | Sobram 48 |
| Aprimoramentos Fisicos + Movimentação ofensiva + Primeiros Socorros | 249 | Sobram 48 |
| Aprimoramentos Fisicos + Movimentação ofensiva + Raiton | 249 | Sobram 48 |
| Akagan + Chakra Elemental + Forja | 250 | Sobram 47 · exige akagan |
| Akagan + Chakra Elemental + Ketsuryuugan | 250 | Sobram 47 · exige akagan, ketsuryuugan |
| Combinação Química Básica + Essencia Espacial + Movimentação ofensiva | 250 | Sobram 47 |
| Combinação Química Básica + Movimentação ofensiva + essencia da natureza | 250 | Sobram 47 |
| Doton + Futton / Ebulição + Pesquisa Basica | 250 | Sobram 47 |
| Essencia Espacial + Movimentação ofensiva + Shurikenjutsu | 250 | Sobram 47 |
| Futton / Ebulição + Fuuton + Pesquisa Basica | 250 | Sobram 47 |
| Futton / Ebulição + Katon + Pesquisa Basica | 250 | Sobram 47 |
| Futton / Ebulição + Pesquisa Basica + Raiton | 250 | Sobram 47 |
| Movimentação Defensiva + Shurikenjutsu + essencia da natureza | 250 | Sobram 47 |
| Pesquisa Basica + Suiton + Youton / Dissolução | 250 | Sobram 47 |
| Akagan + Combinação Química Básica + Movimentação Defensiva | 251 | Sobram 46 · exige akagan |
| Experimentos Proíbidos + Movimentação Defensiva + Movimentação ofensiva | 251 | Sobram 46 |
| Bukijutsu + Essencia Espacial + Movimentação Defensiva | 253 | Sobram 44 |
| Aprimoramentos Fisicos + Colheita Feliz + Movimentação Defensiva | 254 | Sobram 43 |
| Aprimoramentos Fisicos + Doton + Movimentação Defensiva | 254 | Sobram 43 |
| Aprimoramentos Fisicos + Forja + Movimentação ofensiva | 254 | Sobram 43 |
| Aprimoramentos Fisicos + Fuuton + Movimentação Defensiva | 254 | Sobram 43 |
| Aprimoramentos Fisicos + Katon + Movimentação Defensiva | 254 | Sobram 43 |
| Aprimoramentos Fisicos + Ketsuryuugan + Movimentação ofensiva | 254 | Sobram 43 · exige ketsuryuugan |
| Aprimoramentos Fisicos + Movimentação Defensiva + Primeiros Socorros | 254 | Sobram 43 |
| Aprimoramentos Fisicos + Movimentação Defensiva + Raiton | 254 | Sobram 43 |
| Bukijutsu + Byakugan + Colheita Feliz | 254 | Sobram 43 · exige byakugan |
| Bukijutsu + Byakugan + Doton | 254 | Sobram 43 · exige byakugan |
| Bukijutsu + Byakugan + Fuuton | 254 | Sobram 43 · exige byakugan |
| Bukijutsu + Byakugan + Katon | 254 | Sobram 43 · exige byakugan |
| Bukijutsu + Byakugan + Primeiros Socorros | 254 | Sobram 43 · exige byakugan |
| Bukijutsu + Byakugan + Raiton | 254 | Sobram 43 · exige byakugan |
| Aprimoramentos Fisicos + Byakugan + Futton / Ebulição | 255 | Sobram 42 · exige byakugan |
| Combinação Química Básica + Movimentação Defensiva + essencia da natureza | 255 | Sobram 42 |
| Chakra Elemental + Colheita Feliz + Essencia Espacial | 255 | Sobram 42 |
| Chakra Elemental + Colheita Feliz + essencia da natureza | 255 | Sobram 42 |
| Chakra Elemental + Essencia Espacial + Primeiros Socorros | 255 | Sobram 42 |
| Chakra Elemental + Primeiros Socorros + essencia da natureza | 255 | Sobram 42 |
| Forja + Futton / Ebulição + Pesquisa Basica | 255 | Sobram 42 |
| Futton / Ebulição + Ketsuryuugan + Pesquisa Basica | 255 | Sobram 42 · exige ketsuryuugan |
| Byakugan + Colheita Feliz + Combinação Química Básica | 256 | Sobram 41 · exige byakugan |
| Byakugan + Colheita Feliz + Shurikenjutsu | 256 | Sobram 41 · exige byakugan |
| Byakugan + Combinação Química Básica + Doton | 256 | Sobram 41 · exige byakugan |
| Byakugan + Combinação Química Básica + Fuuton | 256 | Sobram 41 · exige byakugan |
| Byakugan + Combinação Química Básica + Katon | 256 | Sobram 41 · exige byakugan |
| Byakugan + Combinação Química Básica + Primeiros Socorros | 256 | Sobram 41 · exige byakugan |
| Byakugan + Combinação Química Básica + Raiton | 256 | Sobram 41 · exige byakugan |
| Byakugan + Doton + Shurikenjutsu | 256 | Sobram 41 · exige byakugan |
| Byakugan + Fuuton + Shurikenjutsu | 256 | Sobram 41 · exige byakugan |
| Byakugan + Katon + Shurikenjutsu | 256 | Sobram 41 · exige byakugan |
| Byakugan + Primeiros Socorros + Shurikenjutsu | 256 | Sobram 41 · exige byakugan |
| Byakugan + Raiton + Shurikenjutsu | 256 | Sobram 41 · exige byakugan |
| Essencia Espacial + Movimentação Defensiva + Shurikenjutsu | 256 | Sobram 41 |
| Extração de Minério Básica + Movimentação Defensiva + Movimentação ofensiva | 256 | Sobram 41 |
| Movimentação Defensiva + Movimentação ofensiva + Suiton | 256 | Sobram 41 |
| Movimentação Defensiva + Movimentação ofensiva + Youton / Dissolução | 256 | Sobram 41 |
| Akagan + Aprimoramentos Fisicos + Movimentação ofensiva | 259 | Sobram 38 · exige akagan |
| Aprimoramentos Fisicos + Forja + Movimentação Defensiva | 259 | Sobram 38 |
| Aprimoramentos Fisicos + Ketsuryuugan + Movimentação Defensiva | 259 | Sobram 38 · exige ketsuryuugan |
| Bukijutsu + Byakugan + Forja | 259 | Sobram 38 · exige byakugan |
| Bukijutsu + Byakugan + Ketsuryuugan | 259 | Sobram 38 · exige byakugan, ketsuryuugan |
| Akagan + Futton / Ebulição + Pesquisa Basica | 260 | Sobram 37 · exige akagan |
| Aprimoramentos Fisicos + Byakugan + Experimentos Proíbidos | 260 | Sobram 37 · exige byakugan |
| Doton + Pesquisa Basica + Suiton | 260 | Sobram 37 |
| Doton + Pesquisa Basica + Youton / Dissolução | 260 | Sobram 37 |
| Chakra Elemental + Essencia Espacial + Forja | 260 | Sobram 37 |
| Chakra Elemental + Essencia Espacial + Ketsuryuugan | 260 | Sobram 37 · exige ketsuryuugan |
| Chakra Elemental + Forja + essencia da natureza | 260 | Sobram 37 |
| Chakra Elemental + Ketsuryuugan + essencia da natureza | 260 | Sobram 37 · exige ketsuryuugan |
| Fuuton + Pesquisa Basica + Suiton | 260 | Sobram 37 |
| Fuuton + Pesquisa Basica + Youton / Dissolução | 260 | Sobram 37 |
| Katon + Pesquisa Basica + Suiton | 260 | Sobram 37 |
| Katon + Pesquisa Basica + Youton / Dissolução | 260 | Sobram 37 |
| Pesquisa Basica + Raiton + Suiton | 260 | Sobram 37 |
| Pesquisa Basica + Raiton + Youton / Dissolução | 260 | Sobram 37 |
| Aprimoramentos Fisicos + Bukijutsu + Shurikenjutsu | 261 | Sobram 36 |
| Byakugan + Combinação Química Básica + Forja | 261 | Sobram 36 · exige byakugan |
| Byakugan + Combinação Química Básica + Ketsuryuugan | 261 | Sobram 36 · exige byakugan, ketsuryuugan |
| Byakugan + Forja + Shurikenjutsu | 261 | Sobram 36 · exige byakugan |
| Byakugan + Futton / Ebulição + Movimentação ofensiva | 261 | Sobram 36 · exige byakugan |
| Byakugan + Ketsuryuugan + Shurikenjutsu | 261 | Sobram 36 · exige byakugan, ketsuryuugan |
| Combinação Química Básica + Essencia Espacial + Movimentação Defensiva | 261 | Sobram 36 |
| Aprimoramentos Fisicos + Movimentação ofensiva + essencia da natureza | 263 | Sobram 34 |
| Bukijutsu + Chakra Elemental + Futton / Ebulição | 263 | Sobram 34 |
| Akagan + Aprimoramentos Fisicos + Movimentação Defensiva | 264 | Sobram 33 · exige akagan |
| Akagan + Bukijutsu + Byakugan | 264 | Sobram 33 · exige akagan, byakugan |
| Akagan + Chakra Elemental + Essencia Espacial | 265 | Sobram 32 · exige akagan |
| Akagan + Chakra Elemental + essencia da natureza | 265 | Sobram 32 · exige akagan |
| Aprimoramentos Fisicos + Byakugan + Extração de Minério Básica | 265 | Sobram 32 · exige byakugan |
| Aprimoramentos Fisicos + Byakugan + Suiton | 265 | Sobram 32 · exige byakugan |
| Aprimoramentos Fisicos + Byakugan + Youton / Dissolução | 265 | Sobram 32 · exige byakugan |
| Chakra Elemental + Combinação Química Básica + Futton / Ebulição | 265 | Sobram 32 |
| Chakra Elemental + Futton / Ebulição + Shurikenjutsu | 265 | Sobram 32 |
| Forja + Pesquisa Basica + Suiton | 265 | Sobram 32 |
| Forja + Pesquisa Basica + Youton / Dissolução | 265 | Sobram 32 |
| Ketsuryuugan + Pesquisa Basica + Suiton | 265 | Sobram 32 · exige ketsuryuugan |
| Ketsuryuugan + Pesquisa Basica + Youton / Dissolução | 265 | Sobram 32 · exige ketsuryuugan |
| Akagan + Byakugan + Combinação Química Básica | 266 | Sobram 31 · exige akagan, byakugan |
| Akagan + Byakugan + Shurikenjutsu | 266 | Sobram 31 · exige akagan, byakugan |
| Aprimoramentos Fisicos + Bukijutsu + Combinação Química Básica | 266 | Sobram 31 |
| Bukijutsu + Byakugan + essencia da natureza | 266 | Sobram 31 · exige byakugan |
| Byakugan + Experimentos Proíbidos + Movimentação ofensiva | 266 | Sobram 31 · exige byakugan |
| Colheita Feliz + Movimentação Defensiva + Movimentação ofensiva | 266 | Sobram 31 |
| Doton + Movimentação Defensiva + Movimentação ofensiva | 266 | Sobram 31 |
| Fuuton + Movimentação Defensiva + Movimentação ofensiva | 266 | Sobram 31 |
| Katon + Movimentação Defensiva + Movimentação ofensiva | 266 | Sobram 31 |
| Movimentação Defensiva + Movimentação ofensiva + Primeiros Socorros | 266 | Sobram 31 |
| Movimentação Defensiva + Movimentação ofensiva + Raiton | 266 | Sobram 31 |
| Aprimoramentos Fisicos + Movimentação Defensiva + essencia da natureza | 268 | Sobram 29 |
| Bukijutsu + Chakra Elemental + Experimentos Proíbidos | 268 | Sobram 29 |
| Aprimoramentos Fisicos + Combinação Química Básica + Shurikenjutsu | 269 | Sobram 28 |
| Aprimoramentos Fisicos + Essencia Espacial + Movimentação ofensiva | 269 | Sobram 28 |
| Akagan + Pesquisa Basica + Suiton | 270 | Sobram 27 · exige akagan |
| Akagan + Pesquisa Basica + Youton / Dissolução | 270 | Sobram 27 · exige akagan |
| Doton + Fuuton + Pesquisa Basica | 270 | Sobram 27 |
| Doton + Katon + Pesquisa Basica | 270 | Sobram 27 |
| Doton + Pesquisa Basica + Raiton | 270 | Sobram 27 |
| Chakra Elemental + Combinação Química Básica + Experimentos Proíbidos | 270 | Sobram 27 |
| Chakra Elemental + Experimentos Proíbidos + Shurikenjutsu | 270 | Sobram 27 |
| Essencia Espacial + Futton / Ebulição + Pesquisa Basica | 270 | Sobram 27 |
| Futton / Ebulição + Pesquisa Basica + essencia da natureza | 270 | Sobram 27 |
| Fuuton + Katon + Pesquisa Basica | 270 | Sobram 27 |
| Fuuton + Pesquisa Basica + Raiton | 270 | Sobram 27 |
| Katon + Pesquisa Basica + Raiton | 270 | Sobram 27 |
| Byakugan + Extração de Minério Básica + Movimentação ofensiva | 271 | Sobram 26 · exige byakugan |
| Byakugan + Movimentação ofensiva + Suiton | 271 | Sobram 26 · exige byakugan |
| Byakugan + Movimentação ofensiva + Youton / Dissolução | 271 | Sobram 26 · exige byakugan |
| Byakugan + Shurikenjutsu + essencia da natureza | 271 | Sobram 26 · exige byakugan |
| Forja + Movimentação Defensiva + Movimentação ofensiva | 271 | Sobram 26 |
| Ketsuryuugan + Movimentação Defensiva + Movimentação ofensiva | 271 | Sobram 26 · exige ketsuryuugan |
| Byakugan + Futton / Ebulição + Movimentação Defensiva | 272 | Sobram 25 · exige byakugan |
| Bukijutsu + Chakra Elemental + Extração de Minério Básica | 273 | Sobram 24 |
| Bukijutsu + Chakra Elemental + Youton / Dissolução | 273 | Sobram 24 |
| Bukijutsu + Movimentação ofensiva + Shurikenjutsu | 273 | Sobram 24 |
| Aprimoramentos Fisicos + Essencia Espacial + Movimentação Defensiva | 274 | Sobram 23 |
| Bukijutsu + Byakugan + Essencia Espacial | 274 | Sobram 23 · exige byakugan |
| Aprimoramentos Fisicos + Byakugan + Colheita Feliz | 275 | Sobram 22 · exige byakugan |
| Aprimoramentos Fisicos + Byakugan + Doton | 275 | Sobram 22 · exige byakugan |
| Aprimoramentos Fisicos + Byakugan + Fuuton | 275 | Sobram 22 · exige byakugan |
| Aprimoramentos Fisicos + Byakugan + Katon | 275 | Sobram 22 · exige byakugan |
| Aprimoramentos Fisicos + Byakugan + Primeiros Socorros | 275 | Sobram 22 · exige byakugan |
| Aprimoramentos Fisicos + Byakugan + Raiton | 275 | Sobram 22 · exige byakugan |
| Doton + Forja + Pesquisa Basica | 275 | Sobram 22 |
| Doton + Ketsuryuugan + Pesquisa Basica | 275 | Sobram 22 · exige ketsuryuugan |
| Chakra Elemental + Combinação Química Básica + Extração de Minério Básica | 275 | Sobram 22 |
| Chakra Elemental + Combinação Química Básica + Youton / Dissolução | 275 | Sobram 22 |
| Chakra Elemental + Essencia Espacial + essencia da natureza | 275 | Sobram 22 |
| Chakra Elemental + Extração de Minério Básica + Shurikenjutsu | 275 | Sobram 22 |
| Chakra Elemental + Shurikenjutsu + Youton / Dissolução | 275 | Sobram 22 |
| Forja + Fuuton + Pesquisa Basica | 275 | Sobram 22 |
| Forja + Katon + Pesquisa Basica | 275 | Sobram 22 |
| Forja + Pesquisa Basica + Raiton | 275 | Sobram 22 |
| Fuuton + Ketsuryuugan + Pesquisa Basica | 275 | Sobram 22 · exige ketsuryuugan |
| Katon + Ketsuryuugan + Pesquisa Basica | 275 | Sobram 22 · exige ketsuryuugan |
| Ketsuryuugan + Pesquisa Basica + Raiton | 275 | Sobram 22 · exige ketsuryuugan |
| Akagan + Movimentação Defensiva + Movimentação ofensiva | 276 | Sobram 21 · exige akagan |
| Byakugan + Combinação Química Básica + Essencia Espacial | 276 | Sobram 21 · exige byakugan |
| Byakugan + Combinação Química Básica + essencia da natureza | 276 | Sobram 21 · exige byakugan |
| Byakugan + Essencia Espacial + Shurikenjutsu | 276 | Sobram 21 · exige byakugan |
| Byakugan + Experimentos Proíbidos + Movimentação Defensiva | 277 | Sobram 20 · exige byakugan |
| Bukijutsu + Combinação Química Básica + Movimentação ofensiva | 278 | Sobram 19 |
| Bukijutsu + Movimentação Defensiva + Shurikenjutsu | 278 | Sobram 19 |
| Akagan + Doton + Pesquisa Basica | 280 | Sobram 17 · exige akagan |
| Akagan + Fuuton + Pesquisa Basica | 280 | Sobram 17 · exige akagan |
| Akagan + Katon + Pesquisa Basica | 280 | Sobram 17 · exige akagan |
| Akagan + Pesquisa Basica + Raiton | 280 | Sobram 17 · exige akagan |
| Aprimoramentos Fisicos + Byakugan + Forja | 280 | Sobram 17 · exige byakugan |
| Aprimoramentos Fisicos + Byakugan + Ketsuryuugan | 280 | Sobram 17 · exige byakugan, ketsuryuugan |
| Combinação Química Básica + Movimentação ofensiva + Shurikenjutsu | 280 | Sobram 17 |
| Essencia Espacial + Pesquisa Basica + Suiton | 280 | Sobram 17 |
| Essencia Espacial + Pesquisa Basica + Youton / Dissolução | 280 | Sobram 17 |
| Forja + Ketsuryuugan + Pesquisa Basica | 280 | Sobram 17 · exige ketsuryuugan |
| Movimentação Defensiva + Movimentação ofensiva + essencia da natureza | 280 | Sobram 17 |
| Pesquisa Basica + Suiton + essencia da natureza | 280 | Sobram 17 |
| Pesquisa Basica + Youton / Dissolução + essencia da natureza | 280 | Sobram 17 |
| Byakugan + Colheita Feliz + Movimentação ofensiva | 281 | Sobram 16 · exige byakugan |
| Byakugan + Doton + Movimentação ofensiva | 281 | Sobram 16 · exige byakugan |
| Byakugan + Fuuton + Movimentação ofensiva | 281 | Sobram 16 · exige byakugan |
| Byakugan + Katon + Movimentação ofensiva | 281 | Sobram 16 · exige byakugan |
| Byakugan + Movimentação ofensiva + Primeiros Socorros | 281 | Sobram 16 · exige byakugan |
| Byakugan + Movimentação ofensiva + Raiton | 281 | Sobram 16 · exige byakugan |
| Byakugan + Extração de Minério Básica + Movimentação Defensiva | 282 | Sobram 15 · exige byakugan |
| Byakugan + Movimentação Defensiva + Suiton | 282 | Sobram 15 · exige byakugan |
| Byakugan + Movimentação Defensiva + Youton / Dissolução | 282 | Sobram 15 · exige byakugan |
| Bukijutsu + Combinação Química Básica + Movimentação Defensiva | 283 | Sobram 14 |
| Bukijutsu + Chakra Elemental + Colheita Feliz | 283 | Sobram 14 |
| Bukijutsu + Chakra Elemental + Primeiros Socorros | 283 | Sobram 14 |
| Aprimoramentos Fisicos + Chakra Elemental + Futton / Ebulição | 284 | Sobram 13 |
| Akagan + Aprimoramentos Fisicos + Byakugan | 285 | Sobram 12 · exige akagan, byakugan |
| Akagan + Forja + Pesquisa Basica | 285 | Sobram 12 · exige akagan |
| Akagan + Ketsuryuugan + Pesquisa Basica | 285 | Sobram 12 · exige akagan, ketsuryuugan |
| Chakra Elemental + Colheita Feliz + Combinação Química Básica | 285 | Sobram 12 |
| Chakra Elemental + Colheita Feliz + Shurikenjutsu | 285 | Sobram 12 |
| Chakra Elemental + Combinação Química Básica + Primeiros Socorros | 285 | Sobram 12 |
| Chakra Elemental + Primeiros Socorros + Shurikenjutsu | 285 | Sobram 12 |
| Byakugan + Forja + Movimentação ofensiva | 286 | Sobram 11 · exige byakugan |
| Byakugan + Ketsuryuugan + Movimentação ofensiva | 286 | Sobram 11 · exige byakugan, ketsuryuugan |
| Combinação Química Básica + Movimentação Defensiva + Shurikenjutsu | 286 | Sobram 11 |
| Essencia Espacial + Movimentação Defensiva + Movimentação ofensiva | 286 | Sobram 11 |
| Bukijutsu + Chakra Elemental + Forja | 288 | Sobram 9 |
| Bukijutsu + Chakra Elemental + Ketsuryuugan | 288 | Sobram 9 · exige ketsuryuugan |
| Aprimoramentos Fisicos + Byakugan + essencia da natureza | 289 | Sobram 8 · exige byakugan |
| Aprimoramentos Fisicos + Chakra Elemental + Experimentos Proíbidos | 289 | Sobram 8 |
| Doton + Essencia Espacial + Pesquisa Basica | 290 | Sobram 7 |
| Doton + Pesquisa Basica + essencia da natureza | 290 | Sobram 7 |
| Chakra Elemental + Combinação Química Básica + Forja | 290 | Sobram 7 |
| Chakra Elemental + Combinação Química Básica + Ketsuryuugan | 290 | Sobram 7 · exige ketsuryuugan |
| Chakra Elemental + Forja + Shurikenjutsu | 290 | Sobram 7 |
| Chakra Elemental + Futton / Ebulição + Movimentação ofensiva | 290 | Sobram 7 |
| Chakra Elemental + Ketsuryuugan + Shurikenjutsu | 290 | Sobram 7 · exige ketsuryuugan |
| Essencia Espacial + Fuuton + Pesquisa Basica | 290 | Sobram 7 |
| Essencia Espacial + Katon + Pesquisa Basica | 290 | Sobram 7 |
| Essencia Espacial + Pesquisa Basica + Raiton | 290 | Sobram 7 |
| Fuuton + Pesquisa Basica + essencia da natureza | 290 | Sobram 7 |
| Katon + Pesquisa Basica + essencia da natureza | 290 | Sobram 7 |
| Pesquisa Basica + Raiton + essencia da natureza | 290 | Sobram 7 |
| Akagan + Byakugan + Movimentação ofensiva | 291 | Sobram 6 · exige akagan, byakugan |
| Aprimoramentos Fisicos + Bukijutsu + Movimentação ofensiva | 291 | Sobram 6 |
| Byakugan + Colheita Feliz + Movimentação Defensiva | 292 | Sobram 5 · exige byakugan |
| Byakugan + Doton + Movimentação Defensiva | 292 | Sobram 5 · exige byakugan |
| Byakugan + Fuuton + Movimentação Defensiva | 292 | Sobram 5 · exige byakugan |
| Byakugan + Katon + Movimentação Defensiva | 292 | Sobram 5 · exige byakugan |
| Byakugan + Movimentação Defensiva + Primeiros Socorros | 292 | Sobram 5 · exige byakugan |
| Byakugan + Movimentação Defensiva + Raiton | 292 | Sobram 5 · exige byakugan |
| Akagan + Bukijutsu + Chakra Elemental | 293 | Sobram 4 · exige akagan |
| Aprimoramentos Fisicos + Chakra Elemental + Extração de Minério Básica | 294 | Sobram 3 |
| Aprimoramentos Fisicos + Chakra Elemental + Youton / Dissolução | 294 | Sobram 3 |
| Aprimoramentos Fisicos + Movimentação ofensiva + Shurikenjutsu | 294 | Sobram 3 |
| Akagan + Chakra Elemental + Combinação Química Básica | 295 | Sobram 2 · exige akagan |
| Akagan + Chakra Elemental + Shurikenjutsu | 295 | Sobram 2 · exige akagan |
| Aprimoramentos Fisicos + Byakugan + Essencia Espacial | 295 | Sobram 2 · exige byakugan |
| Bukijutsu + Chakra Elemental + essencia da natureza | 295 | Sobram 2 |
| Chakra Elemental + Experimentos Proíbidos + Movimentação ofensiva | 295 | Sobram 2 |
| Essencia Espacial + Forja + Pesquisa Basica | 295 | Sobram 2 |
| Essencia Espacial + Ketsuryuugan + Pesquisa Basica | 295 | Sobram 2 · exige ketsuryuugan |
| Forja + Pesquisa Basica + essencia da natureza | 295 | Sobram 2 |
| Ketsuryuugan + Pesquisa Basica + essencia da natureza | 295 | Sobram 2 · exige ketsuryuugan |
| Aprimoramentos Fisicos + Bukijutsu + Movimentação Defensiva | 296 | Sobram 1 |
| Byakugan + Forja + Movimentação Defensiva | 297 | Sobram 0 · exige byakugan |
| Byakugan + Ketsuryuugan + Movimentação Defensiva | 297 | Sobram 0 · exige byakugan, ketsuryuugan |

## Inventário por nó

Custo da Skill no máximo inclui seus pré-requisitos. Custo do ramo inclui o subgrafo de filhos visíveis e seus pré-requisitos.

| Skill | ID | Máximo | Skill no máximo | Situação da compra máxima | Ramo completo | Situação do ramo |
| --- | --- | --- | --- | --- | --- | --- |
| "Metal dos Seis Caminhos" (SS) | mm_3868233372 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| "Reforco Divino de Chakra"(SS) | mm_3868230296 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| A Cortesa | mm_3866205502 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Aceleração | aceleracao | 5 | 19 | Sobram 278 | 19 | Sobram 278 |
| Acessorios Nobres | mm_3866192585 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Aco Adamantino (A) | mm_3868223740 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Aco Adamantino Vermelho (S) | mm_3868228833 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Aco Damasco Ninja (B) | mm_3868222117 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Aco de Alta Qualidade (C) | mm_3868220096 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Acumulo e Conducao de Energia | mm_3895286537 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Adamantino Supremo (SS) | mm_3868225144 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Adamantite Cinzenta (A) | mm_3868223926 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Adaptacao Acelerada | mm_3913750242 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Adaptação de Estilo | adaptacao_de_estilo | 5 | 21 | Sobram 276 · exige sharingan | 21 | Sobram 276 · exige sharingan |
| Agarroes / Grappling | mm_3866031146 | 0 | — | Sem estágios compráveis | 80 | Sobram 217 |
| Agente Infectante | agente_infectante | 5 | 5 | Sobram 292 | 60 | Sobram 237 |
| Agente Necrótico | agente_necrotico | 5 | 5 | Sobram 292 | 5 | Sobram 292 |
| Agente Parasitário | agente_parasitario | 5 | 5 | Sobram 292 | 40 | Sobram 257 |
| Agente Químico X | agente_quimico_x | 5 | 5 | Sobram 292 | 30 | Sobram 267 |
| Agulhada | agulhada | 5 | 10 | Sobram 287 | 10 | Sobram 287 |
| Akagan | akagan | 0 | — | Sem estágios compráveis | 45 | Sobram 252 · exige akagan |
| Amaterasu | amaterasu | 5 | 43 | Sobram 254 · exige sharingan | 43 | Sobram 254 · exige sharingan |
| Amaterasu | mm_3867325083 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Ambidestresia | ambidestresia | 5 | 6 | Sobram 291 | 6 | Sobram 291 |
| Amputamento Incisivo | amputamento_incisivo | 5 | — | Travado · ID ausente: mestre_de_medicina | — | Travado · ID ausente: mestre_de_medicina |
| Analise de Estrutura | analise_de_estrutura | 5 | 6 | Sobram 291 · exige akagan | 11 | Sobram 286 · exige akagan |
| Analise de Estrutura | mm_3912401934 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Analitico | mm_3906616740 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Anatomia e Medicina Legista | anatomia_medicina_legista | 5 | 5 | Sobram 292 | 10 | Sobram 287 |
| Ancoragem Espacial | mm_3910246953 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Aparar com Armas | aparar_com_armas | 5 | 9 | Sobram 288 | 9 | Sobram 288 |
| Aparar com Haste | mm_3915404005 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Aparar o Aço | aparar_o_aco | 5 | 16 | Sobram 281 | 47 | Sobram 250 |
| Aparar Projeteis | aparar_projeteis | 5 | 28 | Sobram 269 | 43 | Sobram 254 |
| Aparar Projeteis com Armas | mm_3915482548 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Aparo Avançado | aparo_avancado | 5 | 11 | Sobram 286 | 47 | Sobram 250 |
| Aparo de Mãos Nuas | aparo_de_maos_nuas | 5 | 6 | Sobram 291 | 47 | Sobram 250 |
| Aparo Veloz | mm_3915344432 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Aperto Vampirico | aperto_vampirico | 5 | 10 | Sobram 287 | 10 | Sobram 287 |
| Aprendizado Acelerado de Ninjutsu | mm_3910255732 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Aprimoramento de Genjutsu | aprimoramento_de_genjutsu | 5 | 5 | Sobram 292 · exige ketsuryuugan | 40 | Sobram 257 · exige ketsuryuugan |
| Aprimoramentos Fisicos | aprimoramento_fisico | 0 | — | Sem estágios compráveis | 104 | Sobram 193 |
| Aptidões Mentais | mental | 0 | — | Sem estágios compráveis | 240 | Sobram 57 |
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
| Arremesso com Chakra | shurikenjutsu_com_chakra | 5 | 10 | Sobram 287 | 20 | Sobram 277 |
| Arremessos Múltiplos | tiros_multiplos | 5 | 5 | Sobram 292 | 15 | Sobram 282 |
| Artes Nobres | artes_nobres | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Artesanato | artesanato_simples | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Assimilar Assinatura | assimila_assinatura | 5 | 6 | Sobram 291 | 11 | Sobram 286 |
| Ativacao Inicial | mm_3910238023 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Ativação Inicial | ativacao_inicial | 5 | 5 | Sobram 292 · exige byakugan | 136 | Sobram 161 · exige byakugan |
| Atordoamento por Supressão | atordoamento_por_supressao | 5 | 8 | Sobram 289 | 8 | Sobram 289 |
| Atribuição de Caracterista | atibuicao_caracteristica | 5 | 14 | Sobram 283 | 14 | Sobram 283 |
| Audicao Aguçada | audicao_agucado | 5 | 5 | Sobram 292 | — | Travado · ciclo: audicao_discriminatoria → audicao_discriminatoria |
| Audicao Descriminatoria | audicao_discriminatoria | 5 | — | Travado · ciclo: audicao_discriminatoria → audicao_discriminatoria | — | Travado · ciclo: audicao_discriminatoria → audicao_discriminatoria |
| Automacao Simples | mm_3895288256 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Aço Azul (Chakra-Refinado) (B) | mm_3868222480 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Barreira de Aco | mm_3915480239 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Bomba Humana | bomba_humana | 5 | 20 | Sobram 277 · exige ketsuryuugan | 20 | Sobram 277 · exige ketsuryuugan |
| Borracha Vulcânica | borracha_vulcanica | 5 | 5 | Sobram 292 | 5 | Sobram 292 |
| Bukijutsu | bukijutsu | 0 | — | Sem estágios compráveis | 83 | Sobram 214 |
| Byakugan | byakugan | 0 | — | Sem estágios compráveis | 136 | Sobram 161 · exige byakugan |
| Byakugan Aprimorado | byakugan_aprimorado | 5 | 10 | Sobram 287 · exige byakugan | 125 | Sobram 172 · exige byakugan |
| Byakugan Masterizado | byakugan_masterizado | 5 | 21 | Sobram 276 · exige byakugan | 80 | Sobram 217 · exige byakugan |
| Cacador Felino | mm_3906612926 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Cacetada | cacetada | 5 | 8 | Sobram 289 | 8 | Sobram 289 |
| Calcificação | calcificacao | 5 | 5 | Sobram 292 | 10 | Sobram 287 |
| Caminho Animal | mm_3910243617 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Caminho Ashura | mm_3910244045 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Caminho Deva | mm_3910242529 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Caminho Humano | mm_3910242641 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Caminho Naraka | mm_3910244174 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Caminho Preta | mm_3910243207 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Campo de Pressao Local | mm_3910253348 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Canalização Fluida | canalizacao_fluida | 5 | 7 | Sobram 290 | 17 | Sobram 280 |
| Canalização Micro | canalizacao_micro | 5 | 5 | Sobram 292 | 25 | Sobram 272 |
| Carpintaria | mm_3866194361 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Carpintaria Naval | mm_3924062016 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Carpintaria naval de carga | mm_3927623415 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Carpintaria naval de guerra | mm_3927623549 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Caçador amador | mm_3906612389 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Centelha Interna | centelha_interna | 5 | 6 | Sobram 291 | 35 | Sobram 262 |
| Chakra | chakra | 0 | — | Sem estágios compráveis | — | Travado · ID ausente: controle_energia_parasitario; ID ausente: mestre_de_medicina; ciclo: audicao_discriminatoria → audicao_discriminatoria |
| Chakra Elemental | elemental | 0 | — | Sem estágios compráveis | 165 | Sobram 132 |
| Chakra nos Pés | chakra_pes | 5 | 5 | Sobram 292 | 5 | Sobram 292 |
| Chakra Yang | yang | 0 | — | Sem estágios compráveis | — | Travado · ID ausente: mestre_de_medicina |
| Chakra Yin | yin | 0 | — | Sem estágios compráveis | — | Travado · ID ausente: controle_energia_parasitario |
| Chef dos Cinco Sabores | mm_3868111135 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Chutes Pesados | chutes_pesados | 5 | 5 | Sobram 292 | 15 | Sobram 282 |
| Ciclo de Chakra Estavel | mm_3912399718 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Ciclo Mental | mm_3866931446 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Cirurgia de Guerra | cirurgia_de_guerra | 5 | — | Travado · ID ausente: mestre_de_medicina | — | Travado · ID ausente: mestre_de_medicina |
| Cirurgia Isolada | cirurgia_isolada | 5 | 27 | Sobram 270 | — | Travado · ID ausente: mestre_de_medicina |
| Cirurgião de Animais | cirurgiao_animais | 5 | 5 | Sobram 292 | 5 | Sobram 292 |
| Cirurgião de Humanos | cirurgiao_humanos | 5 | 5 | Sobram 292 | 5 | Sobram 292 |
| Cobaias Animais | cobaias_animais | 5 | 5 | Sobram 292 | 5 | Sobram 292 |
| Colheita Feliz | colheita_feliz | 5 | 5 | Sobram 292 | 35 | Sobram 262 |
| Coltra Golpe de Arremesso | contra_golpe_de_arremesso | 5 | 8 | Sobram 289 | 13 | Sobram 284 |
| Combinação Química Avançada | combinacao_quimica_avancada | 5 | 5 | Sobram 292 | 15 | Sobram 282 |
| Combinação Química Básica | combinacao_quimica_basica | 5 | 5 | Sobram 292 | 85 | Sobram 212 |
| Combinação Química Intermediária | combinacao_quimica_intermediaria | 5 | 5 | Sobram 292 | 55 | Sobram 242 |
| Combustão Aprimoada | combustao_aprimorada | 5 | 8 | Sobram 289 | 27 | Sobram 270 |
| Compatibilidade Mecanica | mm_3910250512 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Compensação do Ambiente | compensacao_do_ambiente | 5 | 12 | Sobram 285 | 12 | Sobram 285 |
| Composto Necrosante V1 | composto_necrosante_v1 | 5 | 5 | Sobram 292 | 10 | Sobram 287 |
| Composto Necrosante V2 | composto_necrosante_v2 | 5 | 5 | Sobram 292 | 5 | Sobram 292 |
| Composto Necrosante V3 | composto_necrosante_v3 | 5 | 5 | Sobram 292 | 10 | Sobram 287 |
| Compostos Alucinógenos V1 | compostos_alucinogenos_v1 | 5 | 5 | Sobram 292 | 5 | Sobram 292 |
| Compostos Alucinógenos V2 | compostos_alucinogenos_v2 | 5 | 5 | Sobram 292 | 5 | Sobram 292 |
| Compostos Paralisantes V1 | compostos_paralisantes_v1 | 5 | 5 | Sobram 292 | 10 | Sobram 287 |
| Compostos Paralisantes V2 | compostos_paralisantes_v2 | 5 | 5 | Sobram 292 | 5 | Sobram 292 |
| Compostos Paralisantes V3 | compostos_paralisantes_v3 | 5 | 5 | Sobram 292 | 5 | Sobram 292 |
| Compreensão Básica do Espaço | compreensao_basica_espaco | 5 | 5 | Sobram 292 | 55 | Sobram 242 |
| Condução Nervosa | conducao_nervosa | 5 | 7 | Sobram 290 | 31 | Sobram 266 |
| Conexão com Solo | conexao_solo | 5 | 6 | Sobram 291 | 35 | Sobram 262 |
| Confecçãode Peças de Reposição | confeccao_peca_reposicao | 5 | 5 | Sobram 292 | 5 | Sobram 292 |
| Consciencia Compartilhada | mm_3910249252 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Consciencia de Conexoes | mm_3910256880 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Consciencia de Vida | consciencia_de_vida | 5 | 6 | Sobram 291 · exige akagan | 6 | Sobram 291 · exige akagan |
| Consciencia do Estado Vital | mm_3910250652 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Consciencia Espacial Ampliada | mm_3910255938 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Consciencia Territorial | mm_3910254047 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Consumo Otimizado | consumo_otimizado | 5 | 14 | Sobram 283 | 14 | Sobram 283 |
| Consumo Reduzido | consumo_reduzido | 5 | 9 | Sobram 288 | 14 | Sobram 283 |
| Contra Genjutsu - Visual | contra_genjutsu_visual | 5 | 16 | Sobram 281 · exige ketsuryuugan | 16 | Sobram 281 · exige ketsuryuugan |
| Contra-Ataque Instintivo | contra_ataque_instintivo | 5 | 20 | Sobram 277 · exige sharingan | 20 | Sobram 277 · exige sharingan |
| Controle de Chakra Parasitario | controle_chakra_parasitario | 5 | 7 | Sobram 290 | — | Travado · ID ausente: controle_energia_parasitario |
| Controle de Energia Espiritual Basica | controle_de_energia_espiritual_basica | 5 | 5 | Sobram 292 | — | Travado · ID ausente: mestre_de_medicina |
| Controle de Energia Mental Basica | controle_energia_mental_1 | 5 | 5 | Sobram 292 | — | Travado · ID ausente: controle_energia_parasitario |
| Controle de Retina | controle_retina | 5 | 9 | Sobram 288 | 9 | Sobram 288 |
| Controle do Sangue | controle_do_sangue | 5 | 10 | Sobram 287 · exige ketsuryuugan | 20 | Sobram 277 · exige ketsuryuugan |
| Controle e Regulagem de Energia | mm_3895291882 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Coordenacao Instintiva | mm_3910249337 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Copiar Selos | copiar_selos | 5 | 21 | Sobram 276 · exige sharingan | 21 | Sobram 276 · exige sharingan |
| Corpo de Chakra: Tanque de Guerra | corpo_de_chakra_tanque_de_guerra | 5 | 15 | Sobram 282 | 15 | Sobram 282 |
| Correcao Reativa | mm_3910260238 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Corrida do Ouro | corrida_ouro | 5 | 5 | Sobram 292 | 10 | Sobram 287 |
| Cortar e Talhar | mm_3915453586 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Cortar Projeteis | mm_3866033738 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Cortar Tendoes | mm_3915437377 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Corte Aprimorado | corte_aprimorado | 5 | 8 | Sobram 289 | 8 | Sobram 289 |
| Costurar Tecido Basico | costurar_tecido_basico | 5 | 8 | Sobram 289 | 18 | Sobram 279 |
| Costurar Tecido com Chakra | costurar_tecido_com_chakra | 5 | 16 | Sobram 281 | 16 | Sobram 281 |
| Cozinheiro Aprendiz | mm_3868110645 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Criacao de Agua | criacao_de_agua | 5 | 7 | Sobram 290 | 25 | Sobram 272 |
| Criador de Muralhas | criador_muralhas | 5 | 9 | Sobram 288 | 18 | Sobram 279 |
| Criação e Alteração Combinada | criacao_e_alteracao_combinada | 5 | 7 | Sobram 290 | 12 | Sobram 285 |
| Criação e Alteração Completa | criacao_e_alteracao_completa | 5 | 8 | Sobram 289 | 8 | Sobram 289 |
| Criação e Alteração Parcial | criacao_e_alteracao_parcial | 5 | 6 | Sobram 291 | 16 | Sobram 281 |
| Criação*** | mm_3867536533 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Criação*** | mm_3867536573 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Criaçãode Armadilhas | criacao_armadilhas | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Cristal Chakra Puro (S) | mm_3868225338 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Defensor | mm_3915475325 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Defesa Básica | defesa_basica | 5 | 6 | Sobram 291 | 27 | Sobram 270 |
| Demolidor de Montanhas | mm_3915456856 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Derrapando | derrapando | 5 | 16 | Sobram 281 | 16 | Sobram 281 |
| Derretimento dos Arredores | derretimento_arredores | 5 | 5 | Sobram 292 | 5 | Sobram 292 |
| Descarga Aprimorada | descarga_aprimorada | 5 | 8 | Sobram 289 | 27 | Sobram 270 |
| Destreza de Bailarina | mm_3866201681 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Destreza Rotacional | mm_3915396865 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Deteccao de Emanacoes | deteccao_de_emanacoes | 5 | 11 | Sobram 286 · exige akagan | 11 | Sobram 286 · exige akagan |
| Deteccao de Natureza | deteccao_de_natureza | 5 | 5 | Sobram 292 · exige akagan | 5 | Sobram 292 · exige akagan |
| Deteccao por Odor | deteccao_odor | 5 | 7 | Sobram 290 | 12 | Sobram 285 |
| Detecção de Micro Lesões | deteccao_de_micro_lesoes | 5 | 11 | Sobram 286 · exige byakugan | 16 | Sobram 281 · exige byakugan |
| Detecção de Perigo | deteccao_perigo | 5 | 7 | Sobram 290 | 12 | Sobram 285 |
| Determinacao Feroz | mm_3866195882 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Devoção Inabalavel | mm_3866196008 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Discipulo do Rei Macaco | mm_3915472363 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Discriminacao de Natureza | mm_3912399529 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Dispersores de Fumaca Direcionados | mm_3868461205 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Dispersores de Fumaça | mm_3868461064 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Distorcao de Chakra | distorcao_de_chakra | 5 | 8 | Sobram 289 · exige akagan | 8 | Sobram 289 · exige akagan |
| Distorção Sensorial | distorcao_sensorial | 5 | 33 | Sobram 264 · exige akagan, sharingan | 33 | Sobram 264 · exige akagan, sharingan |
| Distribuição de Selos de Mão | distribuicao_selo_mao | 5 | 5 | Sobram 292 | 5 | Sobram 292 |
| Divisor de Chamas | mm_3915436580 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Dominio de Doton | dominio_doton | 5 | 15 | Sobram 282 | 15 | Sobram 282 |
| Dominio do Fuuton | dominio_fuuton | 5 | 21 | Sobram 276 | 21 | Sobram 276 |
| Dominio do Katon | dominio_katon | 5 | 15 | Sobram 282 | 15 | Sobram 282 |
| Dominio Raiton | dominio_raiton | 5 | 14 | Sobram 283 | 14 | Sobram 283 |
| Dominio Suiton | dominio_suiton | 5 | 17 | Sobram 280 | 17 | Sobram 280 |
| Doton | doton | 5 | 5 | Sobram 292 | 35 | Sobram 262 |
| Doujutsus | doujutsu | 0 | — | Sem estágios compráveis | — | Travado · ID ausente: moldar_chakra |
| Duelo de Desarme | mm_3915523742 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Duro como Pedra | duro_como_pedra | 5 | 8 | Sobram 289 | 22 | Sobram 275 |
| Eco do Ecossistema | mm_3913751280 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Eficiencia de Chakra 1 | mm_3910241506 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Eficiencia de Chakra 2 | mm_3910251441 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| El Luchador | el_luchador | 5 | 9 | Sobram 288 | 9 | Sobram 288 |
| El Macho | el_macho | 5 | 7 | Sobram 290 | 7 | Sobram 290 |
| Eletricidade experimental | mm_3895284146 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Emendar Ossos com Itens | emendar_ossos_com_itens | 5 | 13 | Sobram 284 | — | Travado · ID ausente: mestre_de_medicina |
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
| Enrijecer e Aprimorar | enrijecer_aprimorar | 5 | 7 | Sobram 290 | 12 | Sobram 285 |
| Equilibrio Energetico | mm_3910249023 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Escultor de Chakra | mm_3868108403 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Esmaga Elmos | mm_3915420505 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Espancamento Disciplinar | mm_3915373589 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Esquiva Acrobatica | esquiva_acrobatica | 5 | 11 | Sobram 286 | 21 | Sobram 276 |
| Esquiva Agil | esquiva_agil | 5 | 6 | Sobram 291 | 51 | Sobram 246 |
| Esquiva Terrestre | esquiva_terrestre | 5 | 11 | Sobram 286 | 26 | Sobram 271 |
| essencia da natureza | essencia_natureza | 0 | — | Sem estágios compráveis | 55 | Sobram 242 |
| Essencia Espacial | essencia_espacial | 0 | — | Sem estágios compráveis | 55 | Sobram 242 |
| Estabilidade Corporal | mm_3910250730 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Estabilidade Genetica Inata | mm_3913754826 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Estabilidade Gravitacional | mm_3910246386 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Estagnacao da Dor | mm_3910255197 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Estamina Olímpica | estamina_olimpica | 5 | 6 | Sobram 291 | 34 | Sobram 263 |
| Estocada Distante | estocada_distante | 5 | 8 | Sobram 289 | 8 | Sobram 289 |
| Estocada e Perfuracao | estocada_perfucao | 5 | 5 | Sobram 292 | 15 | Sobram 282 |
| Estocada Rapida | mm_3866033741 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Estrategista Paciente | mm_3866200352 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Estrategista Relampago | mm_3866207203 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Estrutura Reforcada | mm_3910250036 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Estudo de Substância Vegetal | estudo_substancia_vegetal | 5 | 5 | Sobram 292 | 25 | Sobram 272 |
| Experimento de Guerra | experimento_guerra | 5 | 5 | Sobram 292 | 5 | Sobram 292 |
| Experimentos Proíbidos | experimentos_proibidos | 5 | 5 | Sobram 292 | 20 | Sobram 277 |
| Explorador Ardiloso | mm_3866180339 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Explorador astuto | mm_3906616732 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Explorador das Montanhas | explorador_montanhas | 5 | 5 | Sobram 292 | 5 | Sobram 292 |
| Extracao de Amostra Sutil | mm_3913754171 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Extração de Minério Básica | extracao_minerio_basica | 5 | 5 | Sobram 292 | 25 | Sobram 272 |
| Extração de Minério Intermediária | extracao_minerio_intermediaria | 5 | 10 | Sobram 287 | 25 | Sobram 272 |
| Extração de Veneno Animal | extracao_veneno_animal | 5 | 5 | Sobram 292 | 5 | Sobram 292 |
| Faro Animal | faro_animal | 5 | 9 | Sobram 288 | 9 | Sobram 288 |
| Fechamento de Tenketsu Avançado | fechamento_de_tenketsu_avancado | 5 | 37 | Sobram 260 · exige byakugan | 37 | Sobram 260 · exige byakugan |
| Fechamento de Tenketsu Basico | fechamento_de_tenketsu_basico | 5 | 16 | Sobram 281 · exige byakugan | 16 | Sobram 281 · exige byakugan |
| Fechamento de Tenketsu Intermediário | fechamento_de_tenketsu_intermediario | 5 | 27 | Sobram 270 · exige byakugan | 27 | Sobram 270 · exige byakugan |
| Ferro Negro (Kuromaru-Tetsu) (C) | mm_3868221173 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Fios de Ativacao | mm_3868273548 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Fios translucidos | mm_3868274004 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Fisico | fisico | 0 | — | Sem estágios compráveis | 486 | Faltam 189 |
| Fluxo Aereo | fluxo_aereo | 5 | 7 | Sobram 290 | 32 | Sobram 265 |
| Fluxo Chakra Visível | fluxo_chakra_visivel | 5 | 5 | Sobram 292 · exige akagan | 10 | Sobram 287 · exige akagan |
| Fluxo de Chakra | fluxo_chakra | 5 | 8 | Sobram 289 | 8 | Sobram 289 |
| Fluxo Termico | fluxo_termico | 5 | 7 | Sobram 290 | 31 | Sobram 266 |
| Foco e Concentracao | foco_concentracao | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Forca Amplificada | mm_3910250115 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Forja | forja | 0 | — | Sem estágios compráveis | 40 | Sobram 257 |
| Fornalha de Aco Médio (D) | mm_3866190480 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Fornalha de Aço Baixo Carbono (E) | fornalha_baixo_carbono | 5 | 5 | Sobram 292 | 15 | Sobram 282 |
| Fornalha de Bronze (E) | fornalha_bronze | 5 | 5 | Sobram 292 | 10 | Sobram 287 |
| Força em Ebulição | forca_ebulicao | 5 | 5 | Sobram 292 | 5 | Sobram 292 |
| Força nos Ombros | forca_nos_ombros | 5 | 9 | Sobram 288 | 19 | Sobram 278 |
| Fragmentacao Emocional | mm_3910253697 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Frenesi Assassina | mm_3866033746 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Fusao Instintiva | mm_3913754396 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Futton / Ebulição | futton_ebulicao | 5 | 5 | Sobram 292 | 15 | Sobram 282 |
| Fuuton | fuuton | 5 | 5 | Sobram 292 | 35 | Sobram 262 |
| Genjutsu Gustativo | genjutsu_gustativo | 5 | — | Travado · ID ausente: controle_energia_parasitario | — | Travado · ID ausente: controle_energia_parasitario |
| Genjutsu Intermediario | genjutsu_intermediario | 5 | 10 | Sobram 287 · exige akagan | 10 | Sobram 287 · exige akagan |
| Genjutsu Intermediario | mm_3866930681 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Genjutsu Ocular Basico | genjutsu_ocular_basico | 5 | 5 | Sobram 292 · exige akagan | 15 | Sobram 282 · exige akagan |
| Genjutsu Olfativo | genjutsu_olfativo | 5 | 5 | Sobram 292 | 15 | Sobram 282 |
| Genjutsu Sonoro | genjutsu_sonoro | 5 | — | Travado · ID ausente: controle_energia_parasitario | — | Travado · ID ausente: controle_energia_parasitario |
| Genjutsu Visual | genjutsu_visual | 5 | — | Travado · ID ausente: controle_energia_parasitario | — | Travado · ID ausente: controle_energia_parasitario |
| Genjutsu Visual Avançado | genjutsu_avancado | 5 | 30 | Sobram 267 · exige akagan, sharingan | 35 | Sobram 262 · exige akagan, sharingan |
| Genjutsu Visual Iniciante | genjutsu_visual_iniciante | 5 | 6 | Sobram 291 · exige sharingan | 6 | Sobram 291 · exige sharingan |
| Genjutsu Visual Intuitivo | genjutsu_visual_intuitivo | 5 | 63 | Sobram 234 · exige akagan, sharingan | 63 | Sobram 234 · exige akagan, sharingan |
| Guarda Basica | guarda_basica | 5 | 5 | Sobram 292 | 20 | Sobram 277 |
| Guerreiro das Profundezas | guerreiro_das_profundezas  | 5 | 15 | Sobram 282 | 15 | Sobram 282 |
| Habilidades Extrasensoriais | habilidades_extrasensoriais | 0 | — | Sem estágios compráveis | — | Travado · ciclo: audicao_discriminatoria → audicao_discriminatoria |
| Herbologia Básica | herbologia_basica | 5 | 5 | Sobram 292 | 20 | Sobram 277 |
| Hibridizador Experimental | mm_3913750039 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Identificação de Pontos de Chakra | identificacao_de_pontos_de_chakra | 5 | 11 | Sobram 286 · exige byakugan | 95 | Sobram 202 · exige byakugan |
| Ignição Falha | ignicao_falha | 5 | 5 | Sobram 292 | 5 | Sobram 292 |
| Ignorar Armadura | mm_3915372173 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Imbuição de Projétil | imbuir_caracteristicas | 5 | 12 | Sobram 285 | 12 | Sobram 285 |
| Imobilização | imobilizacao | 5 | 6 | Sobram 291 | 56 | Sobram 241 |
| Imobilização Acrobatica | imobilizacao_acrobatica | 5 | 8 | Sobram 289 | 8 | Sobram 289 |
| Imobilização Aérea | imobilizacao_aerea | 5 | 8 | Sobram 289 | 8 | Sobram 289 |
| Imobilização Dolorosa | imobilizacao_dolorosa | 5 | 7 | Sobram 290 | 17 | Sobram 280 |
| Imobilização Negra | imobilizacao_negra | 5 | 7 | Sobram 290 | 17 | Sobram 280 |
| Impulso Circular | impulso_circular | 5 | 8 | Sobram 289 | 8 | Sobram 289 |
| Impulso de Chakra Direto | impulso_de_chakra_direto | 5 | 17 | Sobram 280 · exige byakugan | 17 | Sobram 280 · exige byakugan |
| Impulso de Chakra Focal | impulso_de_chakra_focal | 5 | 12 | Sobram 285 · exige byakugan | 22 | Sobram 275 · exige byakugan |
| Impulso de Projétil | aceleracao_de_chakra | 5 | 11 | Sobram 286 | 16 | Sobram 281 |
| Imunidade a Ilusoes Visuais Simples | mm_3910256754 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Inercia Controlada | mm_3910253136 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Infusão de Chakra | infusao_de_chakra | 5 | 15 | Sobram 282 | 30 | Sobram 267 |
| Injeção de Chakra a Distância | injecao_de_chakra_a_distancia | 5 | 33 | Sobram 264 · exige byakugan | 33 | Sobram 264 · exige byakugan |
| Instinto de Enxame | mm_3910254201 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Integração Sistemica | mm_3895293368 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Interceptar Projeteis | interceptar_projeteis | 5 | 12 | Sobram 285 | 17 | Sobram 280 |
| Interrogatorio Parasitario | interrogatorio_parasitario | 5 | — | Travado · ID ausente: controle_energia_parasitario | — | Travado · ID ausente: controle_energia_parasitario |
| Investigacao de Campo | mm_3866178587 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Invocação Maior | invocacao_maior | 5 | 14 | Sobram 283 | 14 | Sobram 283 |
| Invocação Menor | invocacao_menor | 5 | 7 | Sobram 290 | 22 | Sobram 275 |
| Invocação Multipla | invocacao_multipla | 5 | 12 | Sobram 285 | 12 | Sobram 285 |
| Invocação Média | invocacao_media | 5 | 10 | Sobram 287 | 20 | Sobram 277 |
| Jinchuriki Perfeito | mm_3906625259 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Jinchurikis | jinchuriki | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Jinchuuriki comum | mm_3906625231 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Jinchuuriki do odio | mm_3906625213 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Jiton/Magnetismo | magnetismo | 5 | — | Travado · ID ausente: pressao_dos_ventos | — | Travado · ID ausente: pressao_dos_ventos |
| Jogo de Pés | jogo_de_pes | 5 | 16 | Sobram 281 | 21 | Sobram 276 |
| Juken Avançado | juken_avancado | 5 | 30 | Sobram 267 · exige byakugan | 35 | Sobram 262 · exige byakugan |
| Jutsu Continuo | jutsu_continuo | 5 | 9 | Sobram 288 | 9 | Sobram 288 |
| Kagutsuchi | Kagutsuchi | 5 | 43 | Sobram 254 · exige sharingan | 43 | Sobram 254 · exige sharingan |
| Kamui | kamui | 5 | 43 | Sobram 254 · exige sharingan | 43 | Sobram 254 · exige sharingan |
| Katon | katon | 5 | 5 | Sobram 292 | 35 | Sobram 262 |
| Kekkei Genkai | KKG | 0 | — | Sem estágios compráveis | — | Travado · ID ausente: pressao_dos_ventos |
| Kekkei Genkai Elemental | mm_3917272966 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Kekkei Genkai Física | mm_3923925124 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Ketsuryuugan | ketsuryuugan | 0 | — | Sem estágios compráveis | 40 | Sobram 257 · exige ketsuryuugan |
| Lama Corrosiva | lama_corrosiva | 5 | 5 | Sobram 292 | 20 | Sobram 277 |
| Lamina aquática | mm_3913687909 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Lamina de Vento | lamina_vento | 5 | 6 | Sobram 291 | 35 | Sobram 262 |
| Lamina Desonesta | mm_3915428347 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Lamina Longa | lamina_longa | 5 | 7 | Sobram 290 | 7 | Sobram 290 |
| Lamina Pequena | lamina_pequena | 5 | 6 | Sobram 291 | 6 | Sobram 291 |
| Lava Derretida | lava_derretida | 5 | 5 | Sobram 292 | 5 | Sobram 292 |
| Legado Genetico | mm_3913751503 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Leitura Corporal Basica | leitura_corporal_basica | 5 | 6 | Sobram 291 · exige sharingan | 6 | Sobram 291 · exige sharingan |
| Leitura de Chakra Basica | leitura_de_chakra_basica | 5 | 12 | Sobram 285 · exige sharingan | 12 | Sobram 285 · exige sharingan |
| Leitura de Fluxo | mm_3910255606 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Leitura de Reserva | mm_3910259846 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Leitura Empatica | mm_3910248273 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Leitura Sensorial de Baixo Alcance | leitura_sensorial_de_baixo_alcance | 5 | 6 | Sobram 291 · exige byakugan | 6 | Sobram 291 · exige byakugan |
| Leitura Sensorial de Medio Alcance | leitura_sensorial_de_medio_alcance | 5 | 15 | Sobram 282 · exige byakugan | 15 | Sobram 282 · exige byakugan |
| Levantamento de Peso | levantamento_de_peso | 5 | 6 | Sobram 291 | 70 | Sobram 227 |
| Liberação de Chakra por Tenketsu | liberacao_de_chakra_por_tenketsu | 5 | 16 | Sobram 281 · exige byakugan | 80 | Sobram 217 · exige byakugan |
| Liberação de Chakra por Tenketsu Extremo | liberacao_de_chakra_por_tenketsu_extremo | 5 | 26 | Sobram 271 · exige byakugan | 41 | Sobram 256 · exige byakugan |
| Liberação de Tenketsu Aprisionado Inicial | liberacao_de_tenketsu_aprisionado_inicial | 5 | 12 | Sobram 285 · exige byakugan | 12 | Sobram 285 · exige byakugan |
| Liga de Ferro com Carbono (D) | mm_3868218963 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Lingua da Besta | lingua_da_besta | 5 | — | Travado · ID ausente: controle_energia_parasitario | — | Travado · ID ausente: controle_energia_parasitario |
| Linha de Artificos de combate | mm_3868228826 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Linhagem de Armas de Combate Ninja | linha_arma_combate_ninja | 5 | 7 | Sobram 290 | 7 | Sobram 290 |
| Linhagem de Armas Pesadas | linhagem_arma_pesada | 5 | 7 | Sobram 290 | 7 | Sobram 290 |
| Linhagem de Mecanismos | linhagem_mecanismos | 5 | 8 | Sobram 289 | 8 | Sobram 289 |
| Liquido Pegajoso | liquido_pegajoso | 5 | 12 | Sobram 285 | 17 | Sobram 280 |
| Madeira de Arvores Centenarias (C) | mm_3868228829 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Madeira Endurecida por Chakra | mm_3868228828 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Madeira Milenar (A) | mm_3868228832 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Mamilos Doloridos | mamilos_doloridos | 5 | 8 | Sobram 289 | 13 | Sobram 284 |
| Mangekyou Sharingan | mangekyou_sharingan | 5 | 42 | Sobram 255 · exige sharingan | — | Travado · ID ausente: moldar_chakra |
| Mangekyou Sharingan Eterno | mangekyou_sharingan_eterno | 5 | 47 | Sobram 250 · exige sharingan | — | Travado · ID ausente: moldar_chakra |
| Manipulacao de Correntes | manipulacao_correntes | 5 | 11 | Sobram 286 | 22 | Sobram 275 |
| Manipulacao Refinada | manipulacao_refinada | 5 | 12 | Sobram 285 | 12 | Sobram 285 |
| Manobras de Apoio | mm_3915399491 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Mantendo a Guarda | mantendo_a_guarda | 5 | 7 | Sobram 290 | 23 | Sobram 274 |
| Manuseio de Haste | manuseio_haste | 5 | 5 | Sobram 292 | 15 | Sobram 282 |
| Maos Suaves | mm_3913748922 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Materiais Condutores e Isolantes | mm_3895290162 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Mecanismos Avancados | mm_3868460851 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Mecanismos Simples | mm_3868460701 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Medicina Intermediária | medicina_intermediaria | 5 | 5 | Sobram 292 | 10 | Sobram 287 |
| Medicina Veterinária | medicina_veterinaria | 5 | 5 | Sobram 292 | 10 | Sobram 287 |
| Melodia do Pesadelo | melodia_pesadelo | 5 | — | Travado · ID ausente: controle_energia_parasitario | — | Travado · ID ausente: controle_energia_parasitario |
| Melodia Infernal | mm_3866095816 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Memoria Operacional | mm_3910260537 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Memorização Instantanea | memorizacao_instantanea | 5 | 21 | Sobram 276 · exige sharingan | 21 | Sobram 276 · exige sharingan |
| Memória Sensorial | memoria_sensorial | 5 | 7 | Sobram 290 | 7 | Sobram 290 |
| Mergulhador | mergulhador | 5 | 11 | Sobram 286 | 16 | Sobram 281 |
| Mestre da Medicina | Mestre da Medicina | 5 | 34 | Sobram 263 | 34 | Sobram 263 |
| Mestre das Maldições | mestre_das_maldicoes | 5 | 16 | Sobram 281 | 16 | Sobram 281 |
| Mestre do Chakra Bijuu | mestre_do_chakra_bijuu | 5 | 16 | Sobram 281 | 16 | Sobram 281 |
| Mestre do Molde | moldar_chakra_4 | 5 | 8 | Sobram 289 | 8 | Sobram 289 |
| Mestre do Senjutsu | mestre_do_senjutsu | 5 | 16 | Sobram 281 | 16 | Sobram 281 |
| Mestre dos Temperos | mm_3868111044 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Mestre Elefante | mm_3906612959 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Metal Celeste (Ten no Hagane) (S) | mm_3868225773 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Mini Fazenda | mini_fazenda | 5 | 5 | Sobram 292 | 5 | Sobram 292 |
| Mira Avançada | mira_avancada | 5 | 16 | Sobram 281 | 16 | Sobram 281 |
| Mira Básica | mira_basica | 5 | 6 | Sobram 291 | 46 | Sobram 251 |
| Mira Intermediária | mira_intermediaria | 5 | 11 | Sobram 286 | 46 | Sobram 251 |
| Moldar Chakra Avançado | moldar_chakra_3 | 5 | 7 | Sobram 290 | 12 | Sobram 285 |
| Moldar Chakra Basico | moldar_chakra_1 | 5 | 5 | Sobram 292 | 20 | Sobram 277 |
| Moldar Chakra Intermediario | moldar_chakra_2 | 5 | 6 | Sobram 291 | 16 | Sobram 281 |
| Molde de Sangue | molde_de_sangue | 5 | 15 | Sobram 282 · exige ketsuryuugan | 20 | Sobram 277 · exige ketsuryuugan |
| Molde Yin Avnçado | molde_yin_3 | 5 | 11 | Sobram 286 | 11 | Sobram 286 |
| Molde Yin Intermediário | molde_yin_2 | 5 | 6 | Sobram 291 | 11 | Sobram 286 |
| Movimentação Defensiva | movimentacao_defensiva | 0 | — | Sem estágios compráveis | 121 | Sobram 176 |
| Movimentação ofensiva | movimentacao_ofensiva | 0 | — | Sem estágios compráveis | 110 | Sobram 187 |
| Movimentos de Corte | movimento_corte | 5 | 5 | Sobram 292 | 15 | Sobram 282 |
| Multipercepcao | mm_3910256426 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Navegacao Mental | navegacao_mental | 5 | — | Travado · ID ausente: controle_energia_parasitario | — | Travado · ID ausente: controle_energia_parasitario |
| Neutralizacao de Chakra | mm_3910248750 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Nevoa Ocultante | nevoa_ocultante | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| O Bardo | mm_3866204906 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| O Escultor | mm_3868107875 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| O Exibido | o_exibido | 5 | 12 | Sobram 285 | 17 | Sobram 280 |
| O Grande Golias | o_grande_golias | 5 | 15 | Sobram 282 | 15 | Sobram 282 |
| O Menestrel | mm_3866201020 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| O Pintor das Mil Formas | mm_3868106989 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| O Tecelao do Imperador | mm_3906614969 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Olfato Aguçado | olfato_agucado | 5 | 5 | Sobram 292 | 15 | Sobram 282 |
| Olfato Felino | mm_3906612774 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Olho Direito | olho_direito | 0 | — | Sem estágios compráveis | — | Travado · ID ausente: moldar_chakra |
| Olho do Naturalista | mm_3913748822 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Olho Esquerdo | olho_esquerdo | 0 | — | Sem estágios compráveis | 53 | Sobram 244 · exige sharingan |
| Olhos de aguia | mm_3906613667 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Ondas, Pulsos e Transmissao | mm_3895293192 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Ouro e Sangue | ouro_sangue | 5 | — | Travado · ID ausente: pressao_dos_ventos | — | Travado · ID ausente: pressao_dos_ventos |
| Ouvires do Chakra | mm_3868109868 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Paladar Aguçado | paladar_agucado | 5 | 5 | Sobram 292 | 15 | Sobram 282 |
| Paladar Universal | paladar_universal | 5 | 9 | Sobram 288 | 9 | Sobram 288 |
| Passos de Duelista | passos_duelista | 5 | 6 | Sobram 291 | 6 | Sobram 291 |
| Pedra Chakra-Condutora (B) | mm_3868228830 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Pegada Básica | pegada_basica | 5 | 5 | Sobram 292 | 80 | Sobram 217 |
| Pele Absorvente | mm_3910248932 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Pele de Chakra | pele_de_chakra | 5 | 17 | Sobram 280 | 17 | Sobram 280 |
| Penetração Relampago | penetracao_relampago | 5 | 10 | Sobram 287 | 20 | Sobram 277 |
| Percepcao Absoluta de Chakra | mm_3910255541 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Percepcao de Fraquezas Biologicas | mm_3913753462 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Percepção Aprimorada | percepcao_aprimorada | 5 | 8 | Sobram 289 · exige sharingan | — | Travado · ID ausente: moldar_chakra |
| Percepção de Fluxo Básica | percepcao_de_fluxo_basica | 5 | 6 | Sobram 291 · exige byakugan | 6 | Sobram 291 · exige byakugan |
| Percepção de Fluxo Intermediaria | percepcao_de_fluxo_intermediaria | 5 | 17 | Sobram 280 · exige byakugan | 17 | Sobram 280 · exige byakugan |
| Perfume Demoníaco | perfume_demoniaco | 5 | 5 | Sobram 292 | 5 | Sobram 292 |
| Persistencia Invocada | mm_3910254353 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Pesquisa Basica | pesquisa_basica | 0 | — | Sem estágios compráveis | 200 | Sobram 97 |
| Pesquisa Futuristica | pesquisa_futuristica | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Pintor em ascencao | mm_3868106762 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Plague Doctor V1 | plague_doctor_v1 | 5 | 5 | Sobram 292 | 5 | Sobram 292 |
| Polem Imperceptivel | polem_imperceptivel | 5 | 6 | Sobram 291 | 6 | Sobram 291 |
| Ponto Vital - Monge | mm_3866033744 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Ponto Vital - Patife | mm_3866033745 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Ponto Vital: Assassinato | ponto_vital_assassinato | 5 | 19 | Sobram 278 | 31 | Sobram 266 |
| Ponto Vital: Massacre | ponto_vital_massacre | 5 | 29 | Sobram 268 | 29 | Sobram 268 |
| Ponto Vital: Perseguição | ponto_vital_perseguicao | 5 | 23 | Sobram 274 | 30 | Sobram 267 |
| Postura Estoica | postura_estoica | 5 | 17 | Sobram 280 | 17 | Sobram 280 |
| Precisao Heroica | mm_3915428178 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Precisao Integrada | mm_3910254982 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Precisao Visual | precisao_visual | 5 | 7 | Sobram 290 | 12 | Sobram 285 |
| Precisão | precisao | 5 | 5 | Sobram 292 | 50 | Sobram 247 |
| Precisão de Golpe Interno | precisao_de_golpe_interno | 5 | 12 | Sobram 285 · exige byakugan | 81 | Sobram 216 · exige byakugan |
| Precisão Indireta | precisao_indireta | 5 | 13 | Sobram 284 | 13 | Sobram 284 |
| Precisão Visual | precisao_visual_byakugan | 5 | 6 | Sobram 291 · exige byakugan | 7 | Sobram 290 · exige byakugan |
| Predição de Movimento | predicao_de_movimento | 5 | 23 | Sobram 274 · exige sharingan | 23 | Sobram 274 · exige sharingan |
| Presenca de Julgamento | mm_3910251074 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Presença Dominante | mm_3910248317 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Presença Multipla | mm_3910249779 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Pressao Ambiental | mm_3910247458 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Pressao Dos Ventos | pressao_ventos | 5 | 8 | Sobram 289 | 28 | Sobram 269 |
| Pressao Incandescente | pressao_incandescente | 5 | 10 | Sobram 287 | 21 | Sobram 276 |
| Primeiro Tomoe | primeiro_tomoe | 5 | 5 | Sobram 292 · exige sharingan | — | Travado · ID ausente: moldar_chakra |
| Primeiros Socorros | primeiros_socorros | 5 | 5 | Sobram 292 | 35 | Sobram 262 |
| Projeção e Arremessos | projecao_arremesso | 5 | 6 | Sobram 291 | 21 | Sobram 276 |
| Propagaçao Ignea | propagacao_ignea | 5 | 9 | Sobram 288 | 9 | Sobram 288 |
| Propagação Aerea | propagacao_aerea | 5 | 10 | Sobram 287 | 25 | Sobram 272 |
| Propagação Eletrica | propagacao_eletrica | 5 | 9 | Sobram 288 | 9 | Sobram 288 |
| Proto-Gerador | mm_3895285068 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Pulso Eletrico | pulso_eletrico | 5 | 6 | Sobram 291 | 35 | Sobram 262 |
| Punho Básico | socos_pesados | 5 | 5 | Sobram 292 | 15 | Sobram 282 |
| Punho Escanor | punho_escanor | 5 | 8 | Sobram 289 | 8 | Sobram 289 |
| Punho Perfurante | punhos_de_chakra_perfuracao | 5 | 7 | Sobram 290 | 7 | Sobram 290 |
| Punhos de Chakra Aparar | punhos_de_chakra_aparar | 5 | 27 | Sobram 270 | 47 | Sobram 250 |
| Punhos de Chakra: Bloqueio | punhos_de_chakra_bloqueio | 5 | 14 | Sobram 283 | 19 | Sobram 278 |
| Purificador de Gemas | purificador_gemas | 5 | 15 | Sobram 282 | 15 | Sobram 282 |
| Pé Alado | pe_alado | 5 | 19 | Sobram 278 | 19 | Sobram 278 |
| Pés de Chakra Esmagamento | pes_de_chakra_esmagamento | 5 | 7 | Sobram 290 | 7 | Sobram 290 |
| Pés Marciais | pes_marciais | 5 | 6 | Sobram 291 | 11 | Sobram 286 |
| Pílulas Básicas | pilulas_basicas | 5 | 5 | Sobram 292 | 5 | Sobram 292 |
| Quebra de Defesa Completa | quebra_de_defesa_completa | 5 | 9 | Sobram 288 | 9 | Sobram 288 |
| Quebra de Defesa Parcial | quebra_de_defesa_parcial | 5 | 7 | Sobram 290 | 17 | Sobram 280 |
| Quebra de Ilusão Simples | quebra_de_ilusão_simples | 5 | 11 | Sobram 286 · exige ketsuryuugan | 16 | Sobram 281 · exige ketsuryuugan |
| Raiton | raiton | 5 | 5 | Sobram 292 | 35 | Sobram 262 |
| Rastreador avido | mm_3906612820 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Rebatendo | mm_3915453367 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Rebatimento de Ninjutsu | mm_3867626938 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Rebatimento pesado | mm_3867626799 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Reconhecimento Terreno | reconhecimento_terreno | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Recuperacao Gradual | mm_3912399671 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Recuperação de Folego | recuperacao_folego | 5 | 23 | Sobram 274 | 23 | Sobram 274 |
| Recuperação Ossea com Chakra | recuperacao_ossea_com_chakra | 5 | 16 | Sobram 281 | — | Travado · ID ausente: mestre_de_medicina |
| Redução do Custo de Chakra | reducao_do_custo_de_chakra | 5 | 48 | Sobram 249 · exige sharingan | 48 | Sobram 249 · exige sharingan |
| Reflexos Auditivosa | reflexos_auditivos | 5 | 7 | Sobram 290 | — | Travado · ciclo: audicao_discriminatoria → audicao_discriminatoria |
| Reflexos de Combate | reflexos_de_combate | 5 | 5 | Sobram 292 | 121 | Sobram 176 |
| Reflexos Tateis | reflexos_tateis | 5 | 7 | Sobram 290 | 12 | Sobram 285 |
| Reforço Muscular | reforco_muscular | 5 | 5 | Sobram 292 | 30 | Sobram 267 |
| Regeneração Avançada | regeneracao_avancada | 5 | 26 | Sobram 271 | — | Travado · ID ausente: mestre_de_medicina |
| Regeneração Básica | regeneracao_basica | 5 | 13 | Sobram 284 | 31 | Sobram 266 |
| Regeneração do Sabio | regeneracao_do_sabio | 5 | 21 | Sobram 276 | 21 | Sobram 276 |
| Regeneração Superficial | regeneracao_superficial | 5 | 12 | Sobram 285 | — | Travado · ID ausente: mestre_de_medicina |
| Remédio Vegetal | remedio_vegetal | 5 | 5 | Sobram 292 | 10 | Sobram 287 |
| Repelimento Continuo | repelimento_continuo | 5 | 33 | Sobram 264 | 33 | Sobram 264 |
| Repelimento de Ninjutsu | repelimento_de_ninjutsu | 5 | 32 | Sobram 265 | 32 | Sobram 265 |
| Repelimento Pesado | repelimento_pesado | 5 | 29 | Sobram 268 | 34 | Sobram 263 |
| Reserva Reativa | mm_3910253962 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Resiliencia Sincronizada | mm_3910249472 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Resistencia a Genjutsu | resistencia_a_genjutsu | 5 | 43 | Sobram 254 · exige sharingan | 43 | Sobram 254 · exige sharingan |
| Resistencia a Morte | mm_3910250838 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Resistencia a Ninjutsu | mm_3910249086 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Resistencia a Sobrecarga | mm_3910256150 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Resistencia Corporal | resistencia_corporal | 5 | 5 | Sobram 292 | 74 | Sobram 223 |
| Resistencia de Aço | resistencia_de_aco | 5 | 7 | Sobram 290 | 22 | Sobram 275 |
| Resistencia Espiritual | mm_3910248408 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Revestimento de Chakra | revestimento_chakra | 5 | 5 | Sobram 292 | 18 | Sobram 279 |
| Rinnegan | mm_3867540014 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Rinnegan (Bloq) | mm_3867534996 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Rompe Armaduras | mm_3915420598 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Salto Aprimorado | salto_aprimorado | 5 | 7 | Sobram 290 | 27 | Sobram 270 |
| Saraivada | saraivada | 5 | 6 | Sobram 291 | 11 | Sobram 286 |
| Seda e Veludo | mm_3866191477 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Segundo Tomoe | segundo_tomoe | 5 | 11 | Sobram 286 · exige sharingan | — | Travado · ID ausente: moldar_chakra |
| Selamento Avançado | selamento_3 | 5 | 20 | Sobram 277 | 20 | Sobram 277 |
| Selamento Básico | selamento_1 | 5 | 7 | Sobram 290 | 20 | Sobram 277 |
| Selamento de Chakra | selamento_chakra | 5 | 8 | Sobram 289 | 13 | Sobram 284 |
| Selamento de Energias | selamento_energias | 5 | 5 | Sobram 292 | 15 | Sobram 282 |
| Selamento Intermediario | selamento_2 | 5 | 13 | Sobram 284 | 20 | Sobram 277 |
| Selo de Confinamento | selamento_confinamento | 5 | 11 | Sobram 286 | 11 | Sobram 286 |
| Senhor da Colina | mm_3915465642 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Sensor da Natureza | mm_3906612418 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Sentido Estendido | sentido_estendido | 5 | 5 | Sobram 292 · exige akagan | 15 | Sobram 282 · exige akagan |
| Sentir Chakra | sentir_chakra | 5 | 5 | Sobram 292 | 15 | Sobram 282 |
| Sequencia de Impulso: Palmadas | sequencia_de_impulso_palmadas | 5 | 17 | Sobram 280 · exige byakugan | 17 | Sobram 280 · exige byakugan |
| Sequência de Punhos | pugilista_agil | 5 | 6 | Sobram 291 | 11 | Sobram 286 |
| Sharingan | sharingan | 0 | — | Sem estágios compráveis | — | Travado · ID ausente: moldar_chakra |
| Shikotsumyaku/Veia Ossea do Cadaver | mm_3923926426 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Shurikenjutsu | shurikenjutsu | 0 | — | Sem estágios compráveis | 85 | Sobram 212 |
| Sincronia Corpo–Chakra | mm_3910257050 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Sintese Genetica Avancada | mm_3913750512 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Souma no Kou/Gemeos Demoniacos | mm_3923926399 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Suiton | suiton | 5 | 5 | Sobram 292 | 25 | Sobram 272 |
| Supressao de Genjutsu | mm_3910255856 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Susanoo Inicial | susanoo_inicial | 5 | — | Travado · ID ausente: moldar_chakra | — | Travado · ID ausente: moldar_chakra |
| Susanoo Intermediario | susanoo_intermediario | 5 | — | Travado · ID ausente: moldar_chakra | — | Travado · ID ausente: moldar_chakra |
| Susanoo Perfeito | mm_3867331056 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Talhar Gemas | mm_3866182893 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Talhar Objeto | mm_3866183781 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Tato Aguçado | tato_agucado | 5 | 5 | Sobram 292 | 15 | Sobram 282 |
| Tecer e Costurar | mm_3866183185 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Tempestade de Aço | tempestade_de_aco | 5 | 7 | Sobram 290 | 7 | Sobram 290 |
| Teoria Avancada da Corrente | mm_3895289891 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Terceiro Tomoe | terceiro_tomoe | 5 | 19 | Sobram 278 · exige sharingan | — | Travado · ID ausente: moldar_chakra |
| Termocepcao | termocepcao | 5 | 9 | Sobram 288 | 9 | Sobram 288 |
| Testes de Sangue | testes_sangue | 5 | 5 | Sobram 292 | 10 | Sobram 287 |
| Tolerancia a Dano | mm_3910250443 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Tolerancia a Dor Sensorial | mm_3910257587 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Tolerancia a Dor Sensorial II | mm_3910756039 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Toque do Preservador | mm_3913753945 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Tranquilidade do Sabio | mm_3866206917 | 0 | — | Sem estágios compráveis | — | Sem estágios compráveis |
| Transferência de Chakra | transferencia_de_chakra | 5 | 14 | Sobram 283 | 34 | Sobram 263 |
| Treinado com Pesos | treinado_com_pesos | 5 | 9 | Sobram 288 | 9 | Sobram 288 |
| Treinamento de Menssageiro | treinamento_de_menssageiro | 5 | 8 | Sobram 289 | 23 | Sobram 274 |
| Tsukuyomi | tsukuyomi | 5 | 43 | Sobram 254 · exige sharingan | 43 | Sobram 254 · exige sharingan |
| Uchi Mata | uchi_mata | 5 | 8 | Sobram 289 | 8 | Sobram 289 |
| Veneno Gasoso | veneno_gasoso | 5 | 5 | Sobram 292 | 35 | Sobram 262 |
| Veneno Líquido | veneno_liquido | 5 | 5 | Sobram 292 | 5 | Sobram 292 |
| Vinculo De Ferramentas Basicas | vinculo_ferramenta_basica | 5 | 5 | Sobram 292 | 5 | Sobram 292 |
| Visao Corporal | visao_corporal | 5 | 7 | Sobram 290 · exige ketsuryuugan | 22 | Sobram 275 · exige ketsuryuugan |
| Visao de Chakra | visao_de_chakra | 5 | 8 | Sobram 289 · exige ketsuryuugan | 18 | Sobram 279 · exige ketsuryuugan |
| Visao do Pesadelo | visao_pesadelo | 5 | — | Travado · ID ausente: controle_energia_parasitario | — | Travado · ID ausente: controle_energia_parasitario |
| Visão Aguçada | visao_agucado | 5 | 5 | Sobram 292 | 15 | Sobram 282 |
| Visão Analitica | visao_analitica | 5 | 20 | Sobram 277 · exige sharingan | 35 | Sobram 262 · exige sharingan |
| Visão Cinetica | visao_cinetica | 5 | 14 | Sobram 283 · exige sharingan | — | Travado · ID ausente: moldar_chakra |
| Visão de Chakra Avançado | visao_de_chakra_avancado | 5 | 14 | Sobram 283 · exige byakugan | 26 | Sobram 271 · exige byakugan |
| Visão Hipersensorial | visao_hipersensorial | 5 | 49 | Sobram 248 · exige sharingan | 49 | Sobram 248 · exige sharingan |
| Visão por de Baixo da Roupa | visao_por_de_baixo_da_roupa | 1 | 6 | Sobram 291 · exige byakugan | 6 | Sobram 291 · exige byakugan |
| Vitalidade Continua | vitalidade_continua | 5 | 16 | Sobram 281 | 28 | Sobram 269 |
| Youton / Dissolução | youton_dissolucao | 5 | 5 | Sobram 292 | 25 | Sobram 272 |
| Zoom Optico | zoom_optico | 20 | 37 | Sobram 260 · exige byakugan | 37 | Sobram 260 · exige byakugan |
| Ás dos Ares | as_dos_ares | 5 | 16 | Sobram 281 | 21 | Sobram 276 |

