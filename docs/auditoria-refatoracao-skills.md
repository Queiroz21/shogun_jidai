# Auditoria para refatoração da árvore de Skills

Fonte: snapshot de `game_data/skills_v1` em 2026-12-03T18:18:58.169931Z. Leitura local; nenhuma mudança no Firebase.

- 573 nós totais; 332 compráveis.
- 18 compráveis sem descrição; 262 sem as cinco linhas `lvl N →` completas.
- 46 usam percentual; 7 usam fração; 61 mencionam técnica/Jutsu; 1 apresentam termo absoluto de evasão.
- As flags são triagem de texto, não decisão de balanceamento. Uma Skill pode aparecer em várias contagens.

## Por árvore

| Árvore | Compráveis | Sem cinco estágios explícitos | Sem descrição |
|---|---:|---:|---:|
| Aptidões Mentais | 48 | 43 | 17 |
| Chakra | 107 | 64 | 1 |
| Doujutsus | 71 | 71 | 0 |
| Fisico | 95 | 83 | 0 |
| Kekkei Genkai | 11 | 1 | 0 |

## Ramos logo abaixo das árvores

Cada Skill é contada no primeiro galho que a contém; a tabela ajuda a escolher a ordem de refatoração no mapa navegável.

| Árvore | Primeiro ramo | Compráveis | Sem cinco estágios explícitos | Sem descrição |
|---|---|---:|---:|---:|
| Aptidões Mentais | Forja | 8 | 8 | 0 |
| Aptidões Mentais | Pesquisa Basica | 40 | 35 | 17 |
| Chakra | Chakra Elemental | 33 | 26 | 1 |
| Chakra | Chakra Yang | 19 | 19 | 0 |
| Chakra | Chakra Yin | 15 | 4 | 0 |
| Chakra | essencia da natureza | 11 | 1 | 0 |
| Chakra | Essencia Espacial | 11 | 2 | 0 |
| Chakra | Habilidades Extrasensoriais | 18 | 12 | 0 |
| Doujutsus | Akagan | 9 | 9 | 0 |
| Doujutsus | Byakugan | 25 | 25 | 0 |
| Doujutsus | Ketsuryuugan | 8 | 8 | 0 |
| Doujutsus | Sharingan | 29 | 29 | 0 |
| Fisico | Aprimoramentos Fisicos | 19 | 19 | 0 |
| Fisico | Bukijutsu | 15 | 15 | 0 |
| Fisico | Movimentação Defensiva | 23 | 20 | 0 |
| Fisico | Movimentação ofensiva | 22 | 19 | 0 |
| Fisico | Shurikenjutsu | 16 | 10 | 0 |
| Kekkei Genkai | Futton / Ebulição | 3 | 1 | 0 |
| Kekkei Genkai | Jiton/Magnetismo | 3 | 0 | 0 |
| Kekkei Genkai | Youton / Dissolução | 5 | 0 | 0 |

## Inventário de triagem

| Árvore | Skill | ID | Pai | Pontos de revisão |
|---|---|---|---|---|
| Aptidões Mentais | Agente Infectante | agente_infectante | combinacao_quimica_basica | estágios explícitos 0/5 |
| Aptidões Mentais | Agente Necrótico | agente_necrotico | composto_necrosante_v1 | estágios explícitos 0/5, percentual a conferir |
| Aptidões Mentais | Agente Parasitário | agente_parasitario | combinacao_quimica_intermediaria | estágios explícitos 0/5 |
| Aptidões Mentais | Agente Químico X | agente_quimico_x | veneno_gasoso | estágios explícitos 0/5 |
| Aptidões Mentais | Anatomia e Medicina Legista | anatomia_medicina_legista | primeiros_socorros | sem descrição |
| Aptidões Mentais | Cirurgião de Animais | cirurgiao_animais | medicina_veterinaria | sem descrição |
| Aptidões Mentais | Cirurgião de Humanos | cirurgiao_humanos | medicina_intermediaria | sem descrição |
| Aptidões Mentais | Cobaias Animais | cobaias_animais | experimentos_proibidos | sem descrição |
| Aptidões Mentais | Colheita Feliz | colheita_feliz | pesquisa_basica | sem descrição |
| Aptidões Mentais | Combinação Química Avançada | combinacao_quimica_avancada | agente_quimico_x | sem descrição |
| Aptidões Mentais | Combinação Química Básica | combinacao_quimica_basica | pesquisa_basica | estágios explícitos 0/5 |
| Aptidões Mentais | Combinação Química Intermediária | combinacao_quimica_intermediaria | agente_infectante | estágios explícitos 0/5 |
| Aptidões Mentais | Composto Necrosante V1 | composto_necrosante_v1 | combinacao_quimica_basica | estágios explícitos 0/5 |
| Aptidões Mentais | Composto Necrosante V2 | composto_necrosante_v2 | combinacao_quimica_intermediaria | estágios explícitos 0/5 |
| Aptidões Mentais | Composto Necrosante V3 | composto_necrosante_v3 | combinacao_quimica_avancada | sem descrição |
| Aptidões Mentais | Compostos Alucinógenos V1 | compostos_alucinogenos_v1 | combinacao_quimica_intermediaria | estágios explícitos 0/5, fração de custo/efeito a conferir |
| Aptidões Mentais | Compostos Alucinógenos V2 | compostos_alucinogenos_v2 | agente_quimico_x | sem descrição |
| Aptidões Mentais | Compostos Paralisantes V1 | compostos_paralisantes_v1 | combinacao_quimica_basica | estágios explícitos 0/5 |
| Aptidões Mentais | Compostos Paralisantes V2 | compostos_paralisantes_v2 | compostos_paralisantes_v1 | estágios explícitos 0/5 |
| Aptidões Mentais | Compostos Paralisantes V3 | compostos_paralisantes_v3 | agente_quimico_x | sem descrição |
| Aptidões Mentais | Confecçãode Peças de Reposição | confeccao_peca_reposicao | forja | estágios explícitos 0/5 |
| Aptidões Mentais | Corrida do Ouro | corrida_ouro | extracao_minerio_intermediaria | percentual a conferir |
| Aptidões Mentais | Estudo de Substância Vegetal | estudo_substancia_vegetal | colheita_feliz | estágios explícitos 0/5 |
| Aptidões Mentais | Experimento de Guerra | experimento_guerra | testes_sangue | estágios explícitos 0/5 |
| Aptidões Mentais | Experimentos Proíbidos | experimentos_proibidos | pesquisa_basica | sem descrição |
| Aptidões Mentais | Explorador das Montanhas | explorador_montanhas | corrida_ouro | percentual a conferir |
| Aptidões Mentais | Extração de Minério Básica | extracao_minerio_basica | pesquisa_basica | percentual a conferir |
| Aptidões Mentais | Extração de Minério Intermediária | extracao_minerio_intermediaria | extracao_minerio_basica | percentual a conferir |
| Aptidões Mentais | Extração de Veneno Animal | extracao_veneno_animal | anatomia_medicina_legista | sem descrição |
| Aptidões Mentais | Fornalha de Aço Baixo Carbono (E) | fornalha_baixo_carbono | forja | estágios explícitos 0/5 |
| Aptidões Mentais | Fornalha de Bronze (E) | fornalha_bronze | forja | estágios explícitos 0/5 |
| Aptidões Mentais | Herbologia Básica | herbologia_basica | estudo_substancia_vegetal | estágios explícitos 0/5 |
| Aptidões Mentais | Ignição Falha | ignicao_falha | forja | estágios explícitos 0/5 |
| Aptidões Mentais | Linhagem de Armas de Combate Ninja | linha_arma_combate_ninja | fornalha_baixo_carbono | estágios explícitos 0/5 |
| Aptidões Mentais | Linhagem de Armas Pesadas | linhagem_arma_pesada | fornalha_bronze | estágios explícitos 0/5 |
| Aptidões Mentais | Linhagem de Mecanismos | linhagem_mecanismos | fornalha_baixo_carbono | estágios explícitos 0/5 |
| Aptidões Mentais | Medicina Intermediária | medicina_intermediaria | primeiros_socorros | sem descrição |
| Aptidões Mentais | Medicina Veterinária | medicina_veterinaria | primeiros_socorros | sem descrição |
| Aptidões Mentais | Mini Fazenda | mini_fazenda | colheita_feliz | estágios explícitos 0/5 |
| Aptidões Mentais | Plague Doctor V1 | plague_doctor_v1 | composto_necrosante_v3 | sem descrição |
| Aptidões Mentais | Primeiros Socorros | primeiros_socorros | pesquisa_basica | sem descrição |
| Aptidões Mentais | Purificador de Gemas | purificador_gemas | extracao_minerio_intermediaria | percentual a conferir |
| Aptidões Mentais | Pílulas Básicas | pilulas_basicas | remedio_vegetal | sem descrição |
| Aptidões Mentais | Remédio Vegetal | remedio_vegetal | herbologia_basica | estágios explícitos 0/5 |
| Aptidões Mentais | Testes de Sangue | testes_sangue | experimentos_proibidos | sem descrição |
| Aptidões Mentais | Veneno Gasoso | veneno_gasoso | agente_parasitario | estágios explícitos 0/5, percentual a conferir |
| Aptidões Mentais | Veneno Líquido | veneno_liquido | herbologia_basica | estágios explícitos 0/5 |
| Aptidões Mentais | Vinculo De Ferramentas Basicas | vinculo_ferramenta_basica | forja | estágios explícitos 0/5 |
| Chakra | Amputamento Incisivo | amputamento_incisivo | regeneracao_avancada | estágios explícitos 0/5, requisito ausente: mestre_de_medicina |
| Chakra | Aperto Vampirico | aperto_vampirico | enrijecer_aprimorar | fração de custo/efeito a conferir |
| Chakra | Assimilar Assinatura | assimila_assinatura | sentir_chakra | acoplamento com técnica |
| Chakra | Audicao Aguçada | audicao_agucado | habilidades_extrasensoriais | estágios explícitos 0/5 |
| Chakra | Audicao Descriminatoria | audicao_discriminatoria | reflexos_auditivos | estágios explícitos 0/5, acoplamento com técnica, auto-requisito |
| Chakra | Canalização Fluida | canalizacao_fluida | canalizacao_micro | acoplamento com técnica |
| Chakra | Canalização Micro | canalizacao_micro | essencia_natureza | acoplamento com técnica |
| Chakra | Centelha Interna | centelha_interna | katon | estágios explícitos 0/5, acoplamento com técnica |
| Chakra | Chakra nos Pés | chakra_pes | essencia_natureza | formato explícito |
| Chakra | Cirurgia de Guerra | cirurgia_de_guerra | cirurgia_isolada | estágios explícitos 0/5, requisito ausente: mestre_de_medicina |
| Chakra | Cirurgia Isolada | cirurgia_isolada | regeneracao_avancada | estágios explícitos 0/5 |
| Chakra | Combustão Aprimoada | combustao_aprimorada | fluxo_termico | estágios explícitos 0/5, acoplamento com técnica |
| Chakra | Compreensão Básica do Espaço | compreensao_basica_espaco | essencia_espacial | formato explícito |
| Chakra | Condução Nervosa | conducao_nervosa | pulso_eletrico | estágios explícitos 0/5, acoplamento com técnica |
| Chakra | Conexão com Solo | conexao_solo | doton | formato explícito |
| Chakra | Controle de Chakra Parasitario | controle_chakra_parasitario | controle_energia_mental_1 | percentual a conferir, fração de custo/efeito a conferir |
| Chakra | Controle de Energia Espiritual Basica | controle_de_energia_espiritual_basica | yang | estágios explícitos 0/5, acoplamento com técnica |
| Chakra | Controle de Energia Mental Basica | controle_energia_mental_1 | yin | acoplamento com técnica |
| Chakra | Controle de Retina | controle_retina | precisao_visual | estágios explícitos 0/5 |
| Chakra | Corte Aprimorado | corte_aprimorado | lamina_vento | estágios explícitos 0/5, acoplamento com técnica |
| Chakra | Costurar Tecido Basico | costurar_tecido_basico | regeneracao_superficial | estágios explícitos 0/5 |
| Chakra | Costurar Tecido com Chakra | costurar_tecido_com_chakra | costurar_tecido_basico | estágios explícitos 0/5 |
| Chakra | Criacao de Agua | criacao_de_agua | suiton | estágios explícitos 4/5 |
| Chakra | Criador de Muralhas | criador_muralhas | duro_como_pedra | acoplamento com técnica |
| Chakra | Criação e Alteração Combinada | criacao_e_alteracao_combinada | criacao_e_alteracao_parcial | estágios explícitos 0/5 |
| Chakra | Criação e Alteração Completa | criacao_e_alteracao_completa | criacao_e_alteracao_combinada | estágios explícitos 0/5 |
| Chakra | Criação e Alteração Parcial | criacao_e_alteracao_parcial | controle_de_energia_espiritual_basica | estágios explícitos 0/5 |
| Chakra | Descarga Aprimorada | descarga_aprimorada | conducao_nervosa | estágios explícitos 0/5, percentual a conferir, acoplamento com técnica |
| Chakra | Deteccao por Odor | deteccao_odor | olfato_agucado | estágios explícitos 0/5 |
| Chakra | Detecção de Perigo | deteccao_perigo | paladar_agucado | formato explícito |
| Chakra | Distribuição de Selos de Mão | distribuicao_selo_mao | essencia_natureza | acoplamento com técnica |
| Chakra | Dominio de Doton | dominio_doton | criador_muralhas | estágios explícitos 4/5, percentual a conferir, acoplamento com técnica |
| Chakra | Dominio do Fuuton | dominio_fuuton | propagacao_aerea | estágios explícitos 0/5, acoplamento com técnica |
| Chakra | Dominio do Katon | dominio_katon | pressao_incandescente | estágios explícitos 0/5, acoplamento com técnica |
| Chakra | Dominio Raiton | dominio_raiton | penetracao_relampago | estágios explícitos 0/5 |
| Chakra | Dominio Suiton | dominio_suiton | liquido_pegajoso | sem descrição |
| Chakra | Doton | doton | elemental | estágios explícitos 0/5 |
| Chakra | Duro como Pedra | duro_como_pedra | conexao_solo | acoplamento com técnica |
| Chakra | Emendar Ossos com Itens | emendar_ossos_com_itens | regeneracao_superficial | estágios explícitos 0/5 |
| Chakra | Enrijecer e Aprimorar | enrijecer_aprimorar | conexao_solo | acoplamento com técnica |
| Chakra | Faro Animal | faro_animal | deteccao_odor | estágios explícitos 0/5 |
| Chakra | Fluxo Aereo | fluxo_aereo | lamina_vento | estágios explícitos 0/5, acoplamento com técnica |
| Chakra | Fluxo de Chakra | fluxo_chakra | canalizacao_micro | acoplamento com técnica |
| Chakra | Fluxo Termico | fluxo_termico | centelha_interna | estágios explícitos 0/5, acoplamento com técnica |
| Chakra | Fuuton | fuuton | elemental | estágios explícitos 0/5 |
| Chakra | Genjutsu Gustativo | genjutsu_gustativo | controle_chakra_parasitario | estágios explícitos 0/5, requisito ausente: controle_energia_parasitario |
| Chakra | Genjutsu Olfativo | genjutsu_olfativo | controle_chakra_parasitario | percentual a conferir |
| Chakra | Genjutsu Sonoro | genjutsu_sonoro | controle_chakra_parasitario | percentual a conferir, requisito ausente: controle_energia_parasitario |
| Chakra | Genjutsu Visual | genjutsu_visual | controle_chakra_parasitario | percentual a conferir, requisito ausente: controle_energia_parasitario |
| Chakra | Infusão de Chakra | infusao_de_chakra | transferencia_de_chakra | estágios explícitos 0/5 |
| Chakra | Interrogatorio Parasitario | interrogatorio_parasitario | controle_chakra_parasitario | estágios explícitos 0/5, requisito ausente: controle_energia_parasitario |
| Chakra | Invocação Maior | invocacao_maior | invocacao_media | estágios explícitos 3/5, fração de custo/efeito a conferir, acoplamento com técnica |
| Chakra | Invocação Menor | invocacao_menor | compreensao_basica_espaco | formato explícito |
| Chakra | Invocação Multipla | invocacao_multipla | invocacao_media | formato explícito |
| Chakra | Invocação Média | invocacao_media | invocacao_menor | formato explícito |
| Chakra | Jutsu Continuo | jutsu_continuo | canalizacao_fluida | percentual a conferir, acoplamento com técnica |
| Chakra | Katon | katon | elemental | estágios explícitos 0/5 |
| Chakra | Lamina de Vento | lamina_vento | fuuton | estágios explícitos 0/5 |
| Chakra | Lingua da Besta | lingua_da_besta | genjutsu_gustativo | estágios explícitos 0/5 |
| Chakra | Liquido Pegajoso | liquido_pegajoso | manipulacao_correntes | acoplamento com técnica |
| Chakra | Manipulacao de Correntes | manipulacao_correntes | criacao_de_agua | acoplamento com técnica |
| Chakra | Manipulacao Refinada | manipulacao_refinada | canalizacao_fluida | estágios explícitos 0/5, acoplamento com técnica |
| Chakra | Melodia do Pesadelo | melodia_pesadelo | genjutsu_sonoro | percentual a conferir, acoplamento com técnica |
| Chakra | Memória Sensorial | memoria_sensorial | assimila_assinatura | acoplamento com técnica |
| Chakra | Mestre das Maldições | mestre_das_maldicoes | infusao_de_chakra | estágios explícitos 0/5 |
| Chakra | Mestre do Chakra Bijuu | mestre_do_chakra_bijuu | infusao_de_chakra | estágios explícitos 0/5 |
| Chakra | Mestre do Molde | moldar_chakra_4 | moldar_chakra_3 | percentual a conferir, acoplamento com técnica |
| Chakra | Mestre do Senjutsu | mestre_do_senjutsu | infusao_de_chakra | estágios explícitos 0/5, acoplamento com técnica |
| Chakra | mestre_de_medicina | Mestre da Medicina | regeneracao_avancada | estágios explícitos 0/5, acoplamento com técnica |
| Chakra | Moldar Chakra Avançado | moldar_chakra_3 | moldar_chakra_2 | acoplamento com técnica |
| Chakra | Moldar Chakra Basico | moldar_chakra_1 | essencia_natureza | acoplamento com técnica |
| Chakra | Moldar Chakra Intermediario | moldar_chakra_2 | moldar_chakra_1 | acoplamento com técnica |
| Chakra | Molde Yin Avnçado | molde_yin_3 | molde_yin_2 | percentual a conferir, acoplamento com técnica |
| Chakra | Molde Yin Intermediário | molde_yin_2 | controle_energia_mental_1 | acoplamento com técnica |
| Chakra | Navegacao Mental | navegacao_mental | interrogatorio_parasitario | formato explícito |
| Chakra | Olfato Aguçado | olfato_agucado | habilidades_extrasensoriais | estágios explícitos 0/5 |
| Chakra | Paladar Aguçado | paladar_agucado | habilidades_extrasensoriais | formato explícito |
| Chakra | Paladar Universal | paladar_universal | deteccao_perigo | acoplamento com técnica |
| Chakra | Penetração Relampago | penetracao_relampago | descarga_aprimorada | estágios explícitos 0/5, acoplamento com técnica |
| Chakra | Perfume Demoníaco | perfume_demoniaco | genjutsu_olfativo | percentual a conferir, acoplamento com técnica |
| Chakra | Polem Imperceptivel | polem_imperceptivel | genjutsu_olfativo | estágios explícitos 0/5 |
| Chakra | Precisao Visual | precisao_visual | visao_agucado | estágios explícitos 0/5 |
| Chakra | Pressao Dos Ventos | pressao_ventos | fluxo_aereo | estágios explícitos 0/5 |
| Chakra | Pressao Incandescente | pressao_incandescente | combustao_aprimorada | estágios explícitos 0/5 |
| Chakra | Propagaçao Ignea | propagacao_ignea | combustao_aprimorada | estágios explícitos 0/5, acoplamento com técnica |
| Chakra | Propagação Aerea | propagacao_aerea | pressao_ventos | estágios explícitos 0/5, acoplamento com técnica |
| Chakra | Propagação Eletrica | propagacao_eletrica | descarga_aprimorada | estágios explícitos 0/5, acoplamento com técnica |
| Chakra | Pulso Eletrico | pulso_eletrico | raiton | estágios explícitos 0/5, acoplamento com técnica |
| Chakra | Raiton | raiton | elemental | estágios explícitos 0/5 |
| Chakra | Recuperação Ossea com Chakra | recuperacao_ossea_com_chakra | emendar_ossos_com_itens | estágios explícitos 0/5 |
| Chakra | Reflexos Auditivosa | reflexos_auditivos | audicao_agucado | estágios explícitos 0/5 |
| Chakra | Reflexos Tateis | reflexos_tateis | tato_agucado | estágios explícitos 0/5 |
| Chakra | Regeneração Avançada | regeneracao_avancada | recuperacao_ossea_com_chakra | estágios explícitos 0/5 |
| Chakra | Regeneração Superficial | regeneracao_superficial | controle_de_energia_espiritual_basica | estágios explícitos 0/5 |
| Chakra | Selamento Avançado | selamento_3 | selamento_2 | formato explícito |
| Chakra | Selamento Básico | selamento_1 | compreensao_basica_espaco | formato explícito |
| Chakra | Selamento de Chakra | selamento_chakra | selamento_energias | percentual a conferir, fração de custo/efeito a conferir |
| Chakra | Selamento de Energias | selamento_energias | compreensao_basica_espaco | estágios explícitos 4/5, acoplamento com técnica |
| Chakra | Selamento Intermediario | selamento_2 | selamento_1 | formato explícito |
| Chakra | Selo de Confinamento | selamento_confinamento | selamento_chakra | percentual a conferir, fração de custo/efeito a conferir |
| Chakra | Sentir Chakra | sentir_chakra | habilidades_extrasensoriais | formato explícito |
| Chakra | Suiton | suiton | elemental | estágios explícitos 0/5 |
| Chakra | Tato Aguçado | tato_agucado | habilidades_extrasensoriais | estágios explícitos 0/5 |
| Chakra | Termocepcao | termocepcao | reflexos_tateis | estágios explícitos 0/5 |
| Chakra | Transferência de Chakra | transferencia_de_chakra | regeneracao_superficial | estágios explícitos 0/5 |
| Chakra | Visao do Pesadelo | visao_pesadelo | genjutsu_visual | percentual a conferir |
| Chakra | Visão Aguçada | visao_agucado | habilidades_extrasensoriais | estágios explícitos 0/5 |
| Doujutsus | Adaptação de Estilo | adaptacao_de_estilo | visao_analitica | estágios explícitos 0/5, acoplamento com técnica |
| Doujutsus | Amaterasu | amaterasu | olho_direito | estágios explícitos 0/5 |
| Doujutsus | Analise de Estrutura | analise_de_estrutura | sentido_estendido | estágios explícitos 0/5 |
| Doujutsus | Aprimoramento de Genjutsu | aprimoramento_de_genjutsu | ketsuryuugan | estágios explícitos 0/5 |
| Doujutsus | Armadura de Chakra | armadura_de_chakra | olho_direito | estágios explícitos 0/5, requisito ausente: moldar_chakra |
| Doujutsus | Ativação Inicial | ativacao_inicial | byakugan | estágios explícitos 0/5 |
| Doujutsus | Bomba Humana | bomba_humana | molde_de_sangue | estágios explícitos 0/5 |
| Doujutsus | Byakugan Aprimorado | byakugan_aprimorado | ativacao_inicial | estágios explícitos 0/5 |
| Doujutsus | Byakugan Masterizado | byakugan_masterizado | liberacao_de_chakra_por_tenketsu | estágios explícitos 0/5 |
| Doujutsus | Consciencia de Vida | consciencia_de_vida | fluxo_chakra_visivel | estágios explícitos 0/5 |
| Doujutsus | Contra Genjutsu - Visual | contra_genjutsu_visual | quebra_de_ilusão_simples | estágios explícitos 0/5 |
| Doujutsus | Contra-Ataque Instintivo | contra_ataque_instintivo | terceiro_tomoe | estágios explícitos 0/5 |
| Doujutsus | Controle do Sangue | controle_do_sangue | visao_corporal | estágios explícitos 0/5 |
| Doujutsus | Copiar Selos | copiar_selos | visao_analitica | estágios explícitos 0/5, acoplamento com técnica |
| Doujutsus | Deteccao de Emanacoes | deteccao_de_emanacoes | analise_de_estrutura | estágios explícitos 0/5 |
| Doujutsus | Deteccao de Natureza | deteccao_de_natureza | akagan | estágios explícitos 0/5 |
| Doujutsus | Detecção de Micro Lesões  | deteccao_de_micro_lesoes | byakugan_aprimorado | estágios explícitos 0/5 |
| Doujutsus | Distorcao de Chakra | distorcao_de_chakra | genjutsu_ocular_basico | estágios explícitos 0/5 |
| Doujutsus | Distorção Sensorial | distorcao_sensorial | genjutsu_avancado | estágios explícitos 0/5, acoplamento com técnica |
| Doujutsus | Fechamento de Tenketsu Avançado | fechamento_de_tenketsu_avancado | liberacao_de_chakra_por_tenketsu_extremo | estágios explícitos 0/5 |
| Doujutsus | Fechamento de Tenketsu Basico | fechamento_de_tenketsu_basico | precisao_de_golpe_interno | estágios explícitos 0/5 |
| Doujutsus | Fechamento de Tenketsu Intermediário  | fechamento_de_tenketsu_intermediario | byakugan_masterizado | estágios explícitos 0/5 |
| Doujutsus | Fluxo Chakra Visível | fluxo_chakra_visivel | akagan | estágios explícitos 0/5 |
| Doujutsus | Genjutsu Intermediario | genjutsu_intermediario | genjutsu_ocular_basico | estágios explícitos 0/5 |
| Doujutsus | Genjutsu Ocular Basico | genjutsu_ocular_basico | akagan | estágios explícitos 0/5 |
| Doujutsus | Genjutsu Visual Avançado | genjutsu_avancado | terceiro_tomoe | estágios explícitos 0/5 |
| Doujutsus | Genjutsu Visual Iniciante | genjutsu_visual_iniciante | primeiro_tomoe | estágios explícitos 0/5 |
| Doujutsus | Genjutsu Visual Intuitivo | genjutsu_visual_intuitivo | mangekyou_sharingan_eterno | estágios explícitos 0/5 |
| Doujutsus | Identificação de Pontos de Chakra | identificacao_de_pontos_de_chakra | byakugan_aprimorado | estágios explícitos 0/5 |
| Doujutsus | Impulso de Chakra Direto | impulso_de_chakra_direto | impulso_de_chakra_focal | estágios explícitos 0/5 |
| Doujutsus | Impulso de Chakra Focal | impulso_de_chakra_focal | identificacao_de_pontos_de_chakra | estágios explícitos 0/5 |
| Doujutsus | Injeção de Chakra a Distância | injecao_de_chakra_a_distancia | juken_avancado | estágios explícitos 0/5 |
| Doujutsus | Juken Avançado | juken_avancado | byakugan_masterizado | estágios explícitos 0/5 |
| Doujutsus | Kagutsuchi | Kagutsuchi | olho_esquerdo | estágios explícitos 0/5 |
| Doujutsus | Kamui | kamui | olho_esquerdo | estágios explícitos 0/5 |
| Doujutsus | Leitura Corporal Basica | leitura_corporal_basica | primeiro_tomoe | estágios explícitos 0/5 |
| Doujutsus | Leitura de Chakra Basica | leitura_de_chakra_basica | segundo_tomoe | estágios explícitos 0/5 |
| Doujutsus | Leitura Sensorial de Baixo Alcance | leitura_sensorial_de_baixo_alcance | ativacao_inicial | estágios explícitos 0/5 |
| Doujutsus | Leitura Sensorial de Medio Alcance | leitura_sensorial_de_medio_alcance | visao_de_chakra_avancado | estágios explícitos 0/5 |
| Doujutsus | Liberação de Chakra por Tenketsu | liberacao_de_chakra_por_tenketsu | precisao_de_golpe_interno | estágios explícitos 0/5 |
| Doujutsus | Liberação de Chakra por Tenketsu Extremo | liberacao_de_chakra_por_tenketsu_extremo | byakugan_masterizado | estágios explícitos 0/5 |
| Doujutsus | Liberação de Tenketsu Aprisionado Inicial | liberacao_de_tenketsu_aprisionado_inicial | deteccao_de_micro_lesoes | estágios explícitos 0/5 |
| Doujutsus | Mangekyou Sharingan | mangekyou_sharingan | terceiro_tomoe | estágios explícitos 0/5 |
| Doujutsus | Mangekyou Sharingan Eterno | mangekyou_sharingan_eterno | mangekyou_sharingan | estágios explícitos 0/5 |
| Doujutsus | Memorização Instantanea  | memorizacao_instantanea | visao_analitica | estágios explícitos 0/5 |
| Doujutsus | Molde de Sangue | molde_de_sangue | controle_do_sangue | estágios explícitos 0/5 |
| Doujutsus | Percepção Aprimorada | percepcao_aprimorada | primeiro_tomoe | estágios explícitos 0/5 |
| Doujutsus | Percepção de Fluxo Básica | percepcao_de_fluxo_basica | ativacao_inicial | estágios explícitos 0/5, acoplamento com técnica |
| Doujutsus | Percepção de Fluxo Intermediaria | percepcao_de_fluxo_intermediaria | visao_de_chakra_avancado | estágios explícitos 0/5, acoplamento com técnica |
| Doujutsus | Precisão de Golpe Interno | precisao_de_golpe_interno | identificacao_de_pontos_de_chakra | estágios explícitos 0/5 |
| Doujutsus | Precisão Visual | precisao_visual_byakugan | ativacao_inicial | estágios explícitos 0/5 |
| Doujutsus | Predição de Movimento | predicao_de_movimento | terceiro_tomoe | estágios explícitos 0/5 |
| Doujutsus | Primeiro Tomoe | primeiro_tomoe | sharingan | estágios explícitos 0/5 |
| Doujutsus | Quebra de Ilusão Simples | quebra_de_ilusão_simples | visao_de_chakra | estágios explícitos 0/5 |
| Doujutsus | Redução do Custo de Chakra | reducao_do_custo_de_chakra | mangekyou_sharingan_eterno | estágios explícitos 0/5 |
| Doujutsus | Resistencia a Genjutsu | resistencia_a_genjutsu | mangekyou_sharingan | estágios explícitos 0/5 |
| Doujutsus | Segundo Tomoe | segundo_tomoe | percepcao_aprimorada | estágios explícitos 0/5 |
| Doujutsus | Sentido Estendido | sentido_estendido | akagan | estágios explícitos 0/5 |
| Doujutsus | Sequencia de Impulso: Palmadas | sequencia_de_impulso_palmadas | impulso_de_chakra_focal | estágios explícitos 0/5 |
| Doujutsus | Susanoo Inicial | susanoo_inicial | armadura_de_chakra | estágios explícitos 0/5 |
| Doujutsus | Susanoo Intermediario | susanoo_intermediario | mangekyou_sharingan_eterno | estágios explícitos 0/5 |
| Doujutsus | Terceiro Tomoe | terceiro_tomoe | visao_cinetica | estágios explícitos 0/5 |
| Doujutsus | Tsukuyomi | tsukuyomi | olho_esquerdo | estágios explícitos 0/5 |
| Doujutsus | Visao Corporal | visao_corporal | aprimoramento_de_genjutsu | estágios explícitos 0/5 |
| Doujutsus | Visao de Chakra | visao_de_chakra | aprimoramento_de_genjutsu | estágios explícitos 0/5 |
| Doujutsus | Visão Analitica | visao_analitica | terceiro_tomoe | estágios explícitos 0/5 |
| Doujutsus | Visão Cinetica  | visao_cinetica | segundo_tomoe | estágios explícitos 0/5 |
| Doujutsus | Visão de Chakra Avançado | visao_de_chakra_avancado | byakugan_aprimorado | estágios explícitos 0/5 |
| Doujutsus | Visão Hipersensorial | visao_hipersensorial | mangekyou_sharingan | estágios explícitos 0/5 |
| Doujutsus | Visão por de Baixo da Roupa | visao_por_de_baixo_da_roupa | precisao_visual_byakugan | estágios explícitos 0/5 |
| Doujutsus | Zoom Optico | zoom_optico | byakugan_masterizado | estágios explícitos 0/5 |
| Fisico | Aceleração | aceleracao | jogo_de_pes | estágios explícitos 0/5 |
| Fisico | Agulhada | agulhada | estocada_perfucao | estágios explícitos 0/5 |
| Fisico | Ambidestresia | ambidestresia | guarda_basica | estágios explícitos 0/5 |
| Fisico | Aparar com Armas | aparar_com_armas | guarda_basica | estágios explícitos 0/5 |
| Fisico | Aparar o Aço | aparar_o_aco | aparo_avancado | estágios explícitos 0/5, percentual a conferir |
| Fisico | Aparar Projeteis | aparar_projeteis | punhos_de_chakra_aparar | estágios explícitos 0/5, percentual a conferir |
| Fisico | Aparo Avançado | aparo_avancado | aparo_de_maos_nuas | estágios explícitos 0/5, percentual a conferir |
| Fisico | Aparo de Mãos Nuas | aparo_de_maos_nuas | reflexos_de_combate | estágios explícitos 0/5 |
| Fisico | Arremesso com Chakra | shurikenjutsu_com_chakra | shurikenjutsu | acoplamento com técnica |
| Fisico | Arremessos Múltiplos | tiros_multiplos | shurikenjutsu | formato explícito |
| Fisico | Atordoamento por Supressão | atordoamento_por_supressao | imobilizacao_dolorosa | estágios explícitos 0/5 |
| Fisico | Atribuição de Caracterista | atibuicao_caracteristica | revestimento_chakra | estágios explícitos 0/5 |
| Fisico | Cacetada | cacetada | manuseio_haste | estágios explícitos 0/5 |
| Fisico | Chutes Pesados | chutes_pesados | movimentacao_ofensiva | estágios explícitos 0/5 |
| Fisico | Coltra Golpe de Arremesso | contra_golpe_de_arremesso | projecao_arremesso | estágios explícitos 0/5 |
| Fisico | Compensação do Ambiente | compensacao_do_ambiente | mira_intermediaria | estágios explícitos 0/5, percentual a conferir |
| Fisico | Consumo Otimizado | consumo_otimizado | consumo_reduzido | estágios explícitos 0/5, percentual a conferir |
| Fisico | Consumo Reduzido  | consumo_reduzido | treinamento_de_menssageiro | estágios explícitos 0/5 |
| Fisico | Corpo de Chakra: Tanque de Guerra | corpo_de_chakra_tanque_de_guerra | punhos_de_chakra_bloqueio | estágios explícitos 0/5, percentual a conferir |
| Fisico | Defesa Básica | defesa_basica | reflexos_de_combate | formato explícito |
| Fisico | Derrapando | derrapando | esquiva_terrestre | estágios explícitos 0/5 |
| Fisico | El Luchador | el_luchador | contra_golpe_de_arremesso | estágios explícitos 0/5 |
| Fisico | El Macho | el_macho | imobilizacao | estágios explícitos 0/5, percentual a conferir |
| Fisico | Esquiva Acrobatica | esquiva_acrobatica | esquiva_agil | estágios explícitos 0/5 |
| Fisico | Esquiva Agil | esquiva_agil | reflexos_de_combate | estágios explícitos 0/5 |
| Fisico | Esquiva Terrestre  | esquiva_terrestre | esquiva_agil | estágios explícitos 0/5 |
| Fisico | Estamina Olímpica  | estamina_olimpica | levantamento_de_peso | estágios explícitos 0/5, percentual a conferir |
| Fisico | Estocada Distante | estocada_distante | estocada_perfucao | estágios explícitos 0/5 |
| Fisico | Estocada e Perfuracao | estocada_perfucao | bukijutsu | estágios explícitos 0/5 |
| Fisico | Força nos Ombros | forca_nos_ombros | levantamento_de_peso | estágios explícitos 0/5, percentual a conferir |
| Fisico | Guarda Basica | guarda_basica | bukijutsu | estágios explícitos 0/5 |
| Fisico | Guerreiro das Profundezas  | guerreiro_das_profundezas  | mergulhador | estágios explícitos 0/5 |
| Fisico | Imbuição de Projétil | imbuir_caracteristicas | aceleracao_de_chakra | formato explícito |
| Fisico | Imobilização | imobilizacao | pegada_basica | estágios explícitos 0/5 |
| Fisico | Imobilização Acrobatica | imobilizacao_acrobatica | imobilizacao_negra | estágios explícitos 0/5 |
| Fisico | Imobilização Aérea | imobilizacao_aerea | imobilizacao_negra | estágios explícitos 0/5 |
| Fisico | Imobilização Dolorosa | imobilizacao_dolorosa | imobilizacao | estágios explícitos 0/5 |
| Fisico | Imobilização Negra | imobilizacao_negra | imobilizacao | estágios explícitos 0/5 |
| Fisico | Impulso Circular | impulso_circular | manuseio_haste | estágios explícitos 0/5 |
| Fisico | Impulso de Projétil | aceleracao_de_chakra | shurikenjutsu_com_chakra | acoplamento com técnica |
| Fisico | Interceptar Projeteis | interceptar_projeteis | mira_intermediaria | estágios explícitos 0/5 |
| Fisico | Jogo de Pés  | jogo_de_pes | esquiva_terrestre | estágios explícitos 0/5 |
| Fisico | Lamina Longa | lamina_longa | movimento_corte | estágios explícitos 0/5 |
| Fisico | Lamina Pequena | lamina_pequena | movimento_corte | estágios explícitos 0/5 |
| Fisico | Levantamento de Peso  | levantamento_de_peso | resistencia_corporal | estágios explícitos 0/5 |
| Fisico | Mamilos Doloridos | mamilos_doloridos | quebra_de_defesa_parcial | estágios explícitos 0/5 |
| Fisico | Mantendo a Guarda | mantendo_a_guarda | defesa_basica | formato explícito |
| Fisico | Manuseio de Haste | manuseio_haste | bukijutsu | estágios explícitos 0/5 |
| Fisico | Mergulhador | mergulhador | esquiva_agil | estágios explícitos 0/5 |
| Fisico | Mira Avançada | mira_avancada | mira_intermediaria | estágios explícitos 0/5, percentual a conferir |
| Fisico | Mira Básica | mira_basica | precisao | estágios explícitos 0/5 |
| Fisico | Mira Intermediária | mira_intermediaria | mira_basica | estágios explícitos 0/5 |
| Fisico | Movimentos de Corte | movimento_corte | bukijutsu | estágios explícitos 0/5 |
| Fisico | O Exibido | o_exibido | forca_nos_ombros | estágios explícitos 0/5, percentual a conferir |
| Fisico | O Grande Golias  | o_grande_golias | o_exibido | estágios explícitos 0/5, percentual a conferir |
| Fisico | Passos de Duelista | passos_duelista | guarda_basica | estágios explícitos 0/5 |
| Fisico | Pegada Básica | pegada_basica | mm_3866031146 | estágios explícitos 0/5 |
| Fisico | Pele de Chakra | pele_de_chakra | resistencia_de_aco | estágios explícitos 0/5, percentual a conferir |
| Fisico | Ponto Vital: Assassinato | ponto_vital_assassinato | mira_intermediaria | estágios explícitos 0/5 |
| Fisico | Ponto Vital: Massacre | ponto_vital_massacre | ponto_vital_perseguicao | estágios explícitos 0/5 |
| Fisico | Ponto Vital: Perseguição | ponto_vital_perseguicao | ponto_vital_assassinato | estágios explícitos 0/5 |
| Fisico | Postura Estoica | postura_estoica | resistencia_de_aco | estágios explícitos 0/5, percentual a conferir |
| Fisico | Precisão | precisao | shurikenjutsu | estágios explícitos 0/5 |
| Fisico | Precisão Indireta | precisao_indireta | interceptar_projeteis | estágios explícitos 0/5 |
| Fisico | Projeção e Arremessos | projecao_arremesso | pegada_basica | estágios explícitos 0/5 |
| Fisico | Punho Básico | socos_pesados | movimentacao_ofensiva | acoplamento com técnica |
| Fisico | Punho Escanor | punho_escanor | imobilizacao_dolorosa | estágios explícitos 0/5 |
| Fisico | Punho Perfurante | punhos_de_chakra_perfuracao | pugilista_agil | acoplamento com técnica |
| Fisico | Punhos de Chakra Aparar | punhos_de_chakra_aparar | aparar_o_aco | estágios explícitos 0/5, percentual a conferir |
| Fisico | Punhos de Chakra: Bloqueio | punhos_de_chakra_bloqueio | mantendo_a_guarda | estágios explícitos 0/5, percentual a conferir |
| Fisico | Pé Alado | pe_alado | as_dos_ares | estágios explícitos 0/5 |
| Fisico | Pés de Chakra Esmagamento | pes_de_chakra_esmagamento | pes_marciais | estágios explícitos 0/5 |
| Fisico | Pés Marciais | pes_marciais | chutes_pesados | estágios explícitos 0/5 |
| Fisico | Quebra de Defesa Completa | quebra_de_defesa_completa | mamilos_doloridos | estágios explícitos 0/5 |
| Fisico | Quebra de Defesa Parcial | quebra_de_defesa_parcial | imobilizacao | estágios explícitos 0/5 |
| Fisico | Recuperação de Folego | recuperacao_folego | vitalidade_continua | estágios explícitos 0/5, percentual a conferir |
| Fisico | Reflexos de Combate | reflexos_de_combate | movimentacao_defensiva | formato explícito |
| Fisico | Reforço Muscular | reforco_muscular | aprimoramento_fisico | estágios explícitos 0/5, percentual a conferir |
| Fisico | Regeneração Básica | regeneracao_basica | estamina_olimpica | estágios explícitos 0/5, percentual a conferir |
| Fisico | Regeneração do Sabio | regeneracao_do_sabio | vitalidade_continua | estágios explícitos 0/5, percentual a conferir |
| Fisico | Repelimento Continuo | repelimento_continuo | aparar_projeteis | estágios explícitos 0/5, percentual a conferir |
| Fisico | Repelimento de Ninjutsu | repelimento_de_ninjutsu | repelimento_pesado | estágios explícitos 0/5 |
| Fisico | Repelimento Pesado | repelimento_pesado | aparar_projeteis | estágios explícitos 0/5 |
| Fisico | Resistencia Corporal | resistencia_corporal | aprimoramento_fisico | estágios explícitos 0/5 |
| Fisico | Resistencia de Aço | resistencia_de_aco | levantamento_de_peso | estágios explícitos 0/5, percentual a conferir |
| Fisico | Revestimento de Chakra | revestimento_chakra | bukijutsu | estágios explícitos 0/5 |
| Fisico | Salto Aprimorado | salto_aprimorado | reforco_muscular | estágios explícitos 0/5 |
| Fisico | Saraivada | saraivada | tiros_multiplos | formato explícito |
| Fisico | Sequência de Punhos | pugilista_agil | socos_pesados | formato explícito |
| Fisico | Tempestade de Aço | tempestade_de_aco | saraivada | formato explícito |
| Fisico | Treinado com Pesos | treinado_com_pesos | treinamento_de_menssageiro | estágios explícitos 0/5 |
| Fisico | Treinamento de Menssageiro  | treinamento_de_menssageiro | salto_aprimorado | estágios explícitos 0/5 |
| Fisico | Uchi Mata | uchi_mata | projecao_arremesso | estágios explícitos 0/5 |
| Fisico | Vitalidade Continua  | vitalidade_continua | regeneracao_basica | estágios explícitos 0/5, percentual a conferir |
| Fisico | Ás dos Ares | as_dos_ares | esquiva_acrobatica | estágios explícitos 0/5 |
| Kekkei Genkai | Areia de Ferro | areia_de_ferro | magnetismo | formato explícito |
| Kekkei Genkai | Borracha Vulcânica | borracha_vulcanica | lama_corrosiva | acoplamento com técnica |
| Kekkei Genkai | Calcificação | calcificacao | lama_corrosiva | acoplamento com técnica |
| Kekkei Genkai | Derretimento dos Arredores | derretimento_arredores | futton_ebulicao | percentual a conferir, acoplamento com técnica |
| Kekkei Genkai | Força em Ebulição | forca_ebulicao | futton_ebulicao | percentual a conferir |
| Kekkei Genkai | Futton / Ebulição | futton_ebulicao | KKG | estágios explícitos 0/5 |
| Kekkei Genkai | Jiton/Magnetismo | magnetismo | KKG | fração de custo/efeito a conferir, acoplamento com técnica, efeito absoluto, requisito ausente: pressao_dos_ventos |
| Kekkei Genkai | Lama Corrosiva | lama_corrosiva | youton_dissolucao | acoplamento com técnica |
| Kekkei Genkai | Lava Derretida | lava_derretida | calcificacao | acoplamento com técnica |
| Kekkei Genkai | Ouro e Sangue | ouro_sangue | areia_de_ferro | acoplamento com técnica |
| Kekkei Genkai | Youton / Dissolução | youton_dissolucao | KKG | acoplamento com técnica |
