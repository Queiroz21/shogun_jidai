// Catálogo aprovado de caça e sensoriamento. Também utilizado na sincronização do Firestore.
const huntingSensorySkills = [
  {
    "id": "leitura_de_habitat",
    "slug": "leitura-de-habitat",
    "name": "Leitura de Hábitat",
    "category": "Mental",
    "lane": "Caça",
    "parent": "cacador_amador",
    "requirements": [
      {
        "id": "cacador_amador",
        "name": "Caçador Amador",
        "level": 3
      }
    ],
    "stages": [
      "Relaciona sinais visíveis a um tipo de habitat conhecido.",
      "Identifica possíveis áreas de água, alimento e abrigo.",
      "Distingue sinais de presença habitual e passagem ocasional.",
      "Estima períodos prováveis de atividade a partir de informação ambiental.",
      "Cruza três indícios para escolher uma área de busca prioritária, sem revelar a presença exata da presa."
    ],
    "rules": "Cada estágio custa 1 Perk. A preparação e o uso respeitam a ação, a resposta e o movimento disponíveis. A skill interpreta pistas acessíveis ou aplica a técnica descrita. Bônus de canais distintos não se somam no mesmo confronto. O teto de teste combinado de PER é +2 naquele confronto."
  },
  {
    "id": "leitura_de_comportamento_hostil",
    "slug": "leitura-de-comportamento-hostil",
    "name": "Leitura de Comportamento Hostil",
    "category": "Mental",
    "lane": "Caça",
    "parent": "leitura_de_habitat",
    "requirements": [
      {
        "id": "leitura_de_habitat",
        "name": "Leitura de Hábitat",
        "level": 3
      }
    ],
    "stages": [
      "Reconhece postura evidente de alerta.",
      "Distingue defesa territorial, fuga e proteção de cria.",
      "Identifica preparação observável para ataque.",
      "Distingue ameaça real e comportamento de advertência com INT contra TEC/INT de uma finta.",
      "Formula uma previsão de reação provável a uma aproximação conhecida; nova ação ou condição pode invalidá-la."
    ],
    "rules": "Cada estágio custa 1 Perk. A preparação e o uso respeitam a ação, a resposta e o movimento disponíveis. A skill interpreta pistas acessíveis ou aplica a técnica descrita. Bônus de canais distintos não se somam no mesmo confronto. O teto de teste combinado de PER é +2 naquele confronto."
  },
  {
    "id": "reconstrucao_de_trilha",
    "slug": "reconstrucao-de-trilha",
    "name": "Reconstrução de Trilha",
    "category": "Mental",
    "lane": "Caça",
    "parent": "leitura_vestigios_naturais",
    "requirements": [
      {
        "id": "leitura_vestigios_naturais",
        "name": "Leitura de Vestígios Naturais",
        "level": 3
      }
    ],
    "stages": [
      "Registra a posição de uma pista legível.",
      "Identifica ordem relativa de duas marcas.",
      "Distingue até três conjuntos de rastros de épocas diferentes, quando houver indícios.",
      "Combina direção, idade relativa e sobreposição para reconstruir um percurso parcial.",
      "Após examinar três pistas compatíveis, indica o segmento mais provável da trilha e lacunas ainda desconhecidas."
    ],
    "rules": "Cada estágio custa 1 Perk. A preparação e o uso respeitam a ação, a resposta e o movimento disponíveis. A skill interpreta pistas acessíveis ou aplica a técnica descrita. Bônus de canais distintos não se somam no mesmo confronto. O teto de teste combinado de PER é +2 naquele confronto."
  },
  {
    "id": "contrarrastreamento",
    "slug": "contrarrastreamento",
    "name": "Contrarrastreamento",
    "category": "Mental",
    "lane": "Caça",
    "parent": "reconstrucao_de_trilha",
    "requirements": [
      {
        "id": "reconstrucao_de_trilha",
        "name": "Reconstrução de Trilha",
        "level": 3
      }
    ],
    "stages": [
      "Escolhe superfície que produz menos marcas, quando disponível.",
      "Oculta uma marca física acessível.",
      "Produz uma pista física falsa usando TEC contra PER/INT de quem investiga.",
      "Elabora desvio ou encenação coerente usando INT contra INT do investigador.",
      "Coordena até dois tipos de pista falsa com materiais e tempo próprios; cada modalidade pode ser contestada separadamente."
    ],
    "rules": "Cada estágio custa 1 Perk. A preparação e o uso respeitam a ação, a resposta e o movimento disponíveis. A skill interpreta pistas acessíveis ou aplica a técnica descrita. Bônus de canais distintos não se somam no mesmo confronto. O teto de teste combinado de PER é +2 naquele confronto."
  },
  {
    "id": "perseguidor_persistente",
    "slug": "perseguidor-persistente",
    "name": "Perseguidor Persistente",
    "category": "Mental",
    "lane": "Caça",
    "parent": "rastreador_avido",
    "requirements": [
      {
        "id": "rastreador_avido",
        "name": "Rastreador Ávido",
        "level": 3
      }
    ],
    "stages": [
      "Reconhece quando uma perseguição exigirá reposição ou descanso.",
      "Seleciona percurso com desgaste menor, se houver alternativa observável.",
      "Administra ritmo durante uma perseguição prolongada; reduz em 1 uma penalidade de AGI por desgaste, enquanto ainda houver Vigor.",
      "Identifica ponto de retomada ou revezamento previamente conhecido.",
      "Uma vez por trecho de perseguição, conserva a redução após uma mudança de terreno mediante avaliação; não recupera Vigor nem concede deslocamento extra."
    ],
    "rules": "Cada estágio custa 1 Perk. A preparação e o uso respeitam a ação, a resposta e o movimento disponíveis. A skill interpreta pistas acessíveis ou aplica a técnica descrita. Bônus de canais distintos não se somam no mesmo confronto. O teto de teste combinado de PER é +2 naquele confronto."
  },
  {
    "id": "camuflagem_de_caca",
    "slug": "camuflagem-de-caca",
    "name": "Camuflagem de Caça",
    "category": "Mental",
    "lane": "Caça",
    "parent": "passos_de_cacador",
    "requirements": [
      {
        "id": "passos_de_cacador",
        "name": "Passos de Caçador",
        "level": 3
      }
    ],
    "stages": [
      "Ajusta posição para usar cobertura existente.",
      "Adapta material, roupa ou postura às cores do terreno.",
      "+1 TEC para ocultação visual estacionária após preparo e cobertura compatível.",
      "Mantém o benefício durante deslocamento cauteloso curto autorizado, se houver cobertura contínua.",
      "Reduz em 1 uma penalidade ambiental de ocultação visual após estudar a rota, com limite zero."
    ],
    "rules": "Cada estágio custa 1 Perk. A preparação e o uso respeitam a ação, a resposta e o movimento disponíveis. A skill interpreta pistas acessíveis ou aplica a técnica descrita. Bônus de canais distintos não se somam no mesmo confronto. O teto de teste combinado de PER é +2 naquele confronto. Camuflagem atua apenas no canal visual. Passos atua na ocultação sonora. Os dois bônus não se somam na mesma disputa."
  },
  {
    "id": "emboscada_de_caca",
    "slug": "emboscada-de-caca",
    "name": "Emboscada de Caça",
    "category": "Mental",
    "lane": "Caça",
    "parent": "camuflagem_de_caca",
    "requirements": [
      {
        "id": "camuflagem_de_caca",
        "name": "Camuflagem de Caça",
        "level": 3
      },
      {
        "id": "leitura_de_habitat",
        "name": "Leitura de Hábitat",
        "level": 2
      }
    ],
    "stages": [
      "Seleciona um ponto de espera observável.",
      "Identifica rota de aproximação e de retirada.",
      "Registra um gatilho físico observável para preparar a ação.",
      "Escolhe posição alternativa antes da execução se a rota original perder validade.",
      "Após observar a presa, coordena posição e gatilho para uma única ação preparada; +1 TEC na execução oculta se a presa ainda não tiver detectado a preparação."
    ],
    "rules": "Cada estágio custa 1 Perk. A preparação e o uso respeitam a ação, a resposta e o movimento disponíveis. A skill interpreta pistas acessíveis ou aplica a técnica descrita. Bônus de canais distintos não se somam no mesmo confronto. O teto de teste combinado de PER é +2 naquele confronto. O bônus entra uma vez na execução oculta preparada. Detecção, reação ao gatilho e fuga seguem seus confrontos próprios."
  },
  {
    "id": "captura_de_presas",
    "slug": "captura-de-presas",
    "name": "Captura de Presas",
    "category": "Mental",
    "lane": "Caça",
    "parent": "cacador_amador",
    "requirements": [
      {
        "id": "cacador_amador",
        "name": "Caçador Amador",
        "level": 3
      },
      {
        "id": "preparacao_armadilhas",
        "name": "Preparação de Armadilhas",
        "level": 2
      }
    ],
    "stages": [
      "Escolhe contenção compatível com porte da presa.",
      "Identifica membro ou área de contenção aceitável conforme equipamento.",
      "Planeja abertura, aproximação ou segurança da contenção usando INT.",
      "Prepara um procedimento de imobilização e transporte com ferramentas existentes.",
      "Após captura válida e ação apropriada, +1 TEC numa verificação disputada de assegurar a contenção; a presa conserva sua oportunidade de fuga conforme a armadilha."
    ],
    "rules": "Cada estágio custa 1 Perk. A preparação e o uso respeitam a ação, a resposta e o movimento disponíveis. A skill interpreta pistas acessíveis ou aplica a técnica descrita. Bônus de canais distintos não se somam no mesmo confronto. O teto de teste combinado de PER é +2 naquele confronto. O bônus atua na ação de assegurar a contenção, depois da contenção inicial. A presa conserva a oportunidade de fuga; captura exige retirada segura."
  },
  {
    "id": "caca_em_grupo",
    "slug": "caca-em-grupo",
    "name": "Caça em Grupo",
    "category": "Mental",
    "lane": "Caça",
    "parent": "rastreador_avido",
    "requirements": [
      {
        "id": "rastreador_avido",
        "name": "Rastreador Ávido",
        "level": 3
      },
      {
        "id": "estrategista_paciente",
        "name": "Estrategista Paciente",
        "level": 2
      }
    ],
    "stages": [
      "Distribui dois papéis observáveis (rastrear e apoiar).",
      "Coordena até três papéis, incluindo retirada.",
      "Comunica descoberta e direção confirmada, permitindo que o aliado use a informação recebida.",
      "Organiza revezamento e rota de retorno antes de executar uma tarefa.",
      "Durante uma retirada planejada, substitui um papel ainda não executado por outro participante que receba a instrução, uma vez por cena."
    ],
    "rules": "Cada estágio custa 1 Perk. A preparação e o uso respeitam a ação, a resposta e o movimento disponíveis. A skill interpreta pistas acessíveis ou aplica a técnica descrita. Bônus de canais distintos não se somam no mesmo confronto. O teto de teste combinado de PER é +2 naquele confronto. A mudança de papel exige comunicação e oportunidade válida. Não duplica bônus de Estratégia."
  },
  {
    "id": "leitura_visual_da_presa",
    "slug": "leitura-visual-da-presa",
    "name": "Leitura Visual da Presa",
    "category": "Mental",
    "lane": "Caça sensorial",
    "parent": "cacador_amador",
    "requirements": [
      {
        "id": "cacador_amador",
        "name": "Caçador Amador",
        "level": 3
      },
      {
        "id": "visao_agucado",
        "name": "Visão Aguçada",
        "level": 2
      }
    ],
    "stages": [
      "Distingue porte de silhueta observável.",
      "Identifica direção de movimento real.",
      "Distingue até duas presas visíveis por padrões conhecidos.",
      "Estima se o deslocamento observado é fuga, aproximação ou busca de abrigo.",
      "Cruza postura e movimento para prever uma direção plausível, mantendo incerteza diante de finta ou cobertura."
    ],
    "rules": "Cada estágio custa 1 Perk. A preparação e o uso respeitam a ação, a resposta e o movimento disponíveis. A skill interpreta pistas acessíveis ou aplica a técnica descrita. Bônus de canais distintos não se somam no mesmo confronto. O teto de teste combinado de PER é +2 naquele confronto."
  },
  {
    "id": "escuta_de_caca",
    "slug": "escuta-de-caca",
    "name": "Escuta de Caça",
    "category": "Mental",
    "lane": "Caça sensorial",
    "parent": "cacador_amador",
    "requirements": [
      {
        "id": "cacador_amador",
        "name": "Caçador Amador",
        "level": 3
      },
      {
        "id": "audicao_agucado",
        "name": "Audição Aguçada",
        "level": 2
      }
    ],
    "stages": [
      "Reconhece som conhecido de animal ou pegada sonora.",
      "Distingue passos, vocalização e ruído ambiental acessível.",
      "Separa até duas fontes conhecidas que ainda possam ser ouvidas.",
      "Estima direção e padrão de deslocamento com sinais suficientes.",
      "Cruza sons sucessivos para indicar rota provável ou interrupção; som cessado encerra a trilha sonora."
    ],
    "rules": "Cada estágio custa 1 Perk. A preparação e o uso respeitam a ação, a resposta e o movimento disponíveis. A skill interpreta pistas acessíveis ou aplica a técnica descrita. Bônus de canais distintos não se somam no mesmo confronto. O teto de teste combinado de PER é +2 naquele confronto."
  },
  {
    "id": "leitura_de_solo_e_vibracoes",
    "slug": "leitura-de-solo-e-vibracoes",
    "name": "Leitura de Solo e Vibrações",
    "category": "Mental",
    "lane": "Caça sensorial",
    "parent": "leitura_vestigios_naturais",
    "requirements": [
      {
        "id": "leitura_vestigios_naturais",
        "name": "Leitura de Vestígios Naturais",
        "level": 3
      },
      {
        "id": "tato_agucado",
        "name": "Tato Aguçado",
        "level": 2
      }
    ],
    "stages": [
      "Interpreta pressão e marcas físicas ao toque.",
      "Distingue vibração natural de sinal físico conhecido.",
      "Identifica uma direção aproximada se houver transmissão pelo solo ou superfície acessível.",
      "Compara duas observações em pontos conectados para separar mudança de direção de ruído do terreno.",
      "Cruza vibração e vestígio físico para indicar uma passagem provável; terreno descontínuo pode impedir leitura."
    ],
    "rules": "Cada estágio custa 1 Perk. A preparação e o uso respeitam a ação, a resposta e o movimento disponíveis. A skill interpreta pistas acessíveis ou aplica a técnica descrita. Bônus de canais distintos não se somam no mesmo confronto. O teto de teste combinado de PER é +2 naquele confronto."
  },
  {
    "id": "identificacao_de_alimentos",
    "slug": "identificacao-de-alimentos",
    "name": "Identificação de Alimentos",
    "category": "Mental",
    "lane": "Caça sensorial",
    "parent": "cacador_amador",
    "requirements": [
      {
        "id": "cacador_amador",
        "name": "Caçador Amador",
        "level": 3
      },
      {
        "id": "paladar_agucado",
        "name": "Paladar Aguçado",
        "level": 2
      }
    ],
    "stages": [
      "Identifica alimento conhecido com amostra própria apropriada.",
      "Reconhece sinais sensoriais de alteração ou deterioração.",
      "Distingue até dois componentes conhecidos em preparação acessível.",
      "Compara sinais duvidosos com registro, receita ou conhecimento adequado.",
      "Classifica lote como aparentemente adequado, suspeito ou inconclusivo com base nas evidências; confirmação de toxina exige análise própria."
    ],
    "rules": "Cada estágio custa 1 Perk. A preparação e o uso respeitam a ação, a resposta e o movimento disponíveis. A skill interpreta pistas acessíveis ou aplica a técnica descrita. Bônus de canais distintos não se somam no mesmo confronto. O teto de teste combinado de PER é +2 naquele confronto. Use somente amostra apropriada. Lote desconhecido ou suspeito requer análise de ofício; paladar não certifica segurança."
  },
  {
    "id": "rastreio_de_chakra",
    "slug": "rastreio-de-chakra",
    "name": "Rastreio de Chakra",
    "category": "Mental",
    "lane": "Caça sensorial",
    "parent": "leitura_vestigios_naturais",
    "requirements": [
      {
        "id": "leitura_vestigios_naturais",
        "name": "Leitura de Vestígios Naturais",
        "level": 3
      },
      {
        "id": "sentir_chakra",
        "name": "Sentir Chakra",
        "level": 2
      }
    ],
    "stages": [
      "Registra direção ou posição aproximada de sinal percebido.",
      "Compara sinal atual e uma pista física próxima.",
      "Acompanha mudanças de posição dentro da área sensorial válida.",
      "Distingue interrupção por saída de alcance de sinal que se torna indetectável quando houver evidências suficientes.",
      "Cruza pista física e sinal sensorial para indicar a provável retomada; não continua percebendo alvo fora do alcance."
    ],
    "rules": "Cada estágio custa 1 Perk. A preparação e o uso respeitam a ação, a resposta e o movimento disponíveis. Sentir Chakra custa provisoriamente 5 CH por ação de busca ou rodada de vigilância; técnica sensorial própria usa a ficha dela. Verifique alcance, acesso e número de fontes antes do confronto. Dez fontes acessíveis sobrecarregam a leitura de Sentir Chakra 5; reduzir o setor exige nova janela paga. Memória não acompanha posição contínua. CTR estabiliza, PER detecta e INT interpreta. Confronte falsificação com INT contra INT ou CTR conforme o método. Percepção, resistência e ruptura de Genjutsu têm janelas próprias. A skill interpreta pistas acessíveis ou aplica a técnica descrita. Bônus de canais distintos não se somam no mesmo confronto. O teto de teste combinado de PER é +2 naquele confronto."
  },
  {
    "id": "cacador_de_assinaturas",
    "slug": "cacador-de-assinaturas",
    "name": "Caçador de Assinaturas",
    "category": "Mental",
    "lane": "Caça sensorial",
    "parent": "rastreio_de_chakra",
    "requirements": [
      {
        "id": "rastreio_de_chakra",
        "name": "Rastreio de Chakra",
        "level": 3
      },
      {
        "id": "assimila_assinatura",
        "name": "Assimilar Assinatura",
        "level": 3
      }
    ],
    "stages": [
      "Seleciona assinatura anteriormente registrada e percebida.",
      "Distingue-a de uma fonte conhecida concorrente.",
      "Usa PER contra ocultação compatível para reencontrar o sinal.",
      "Confronta suspeita de falsificação com INT contra INT/CTR do responsável, conforme o método.",
      "Após duas observações independentes válidas, estabelece continuidade provável da assinatura e comunica a localização aproximada, sem identificar automaticamente desconhecidos."
    ],
    "rules": "Cada estágio custa 1 Perk. A preparação e o uso respeitam a ação, a resposta e o movimento disponíveis. Sentir Chakra custa provisoriamente 5 CH por ação de busca ou rodada de vigilância; técnica sensorial própria usa a ficha dela. Verifique alcance, acesso e número de fontes antes do confronto. Dez fontes acessíveis sobrecarregam a leitura de Sentir Chakra 5; reduzir o setor exige nova janela paga. Memória não acompanha posição contínua. CTR estabiliza, PER detecta e INT interpreta. Confronte falsificação com INT contra INT ou CTR conforme o método. Percepção, resistência e ruptura de Genjutsu têm janelas próprias. A skill interpreta pistas acessíveis ou aplica a técnica descrita. Bônus de canais distintos não se somam no mesmo confronto. O teto de teste combinado de PER é +2 naquele confronto."
  },
  {
    "id": "filtragem_olfativa",
    "slug": "filtragem-olfativa",
    "name": "Filtragem Olfativa",
    "category": "Chakra",
    "lane": "Sentidos físicos",
    "parent": "deteccao_odor",
    "requirements": [
      {
        "id": "deteccao_odor",
        "name": "Detecção por Odor",
        "level": 3
      }
    ],
    "stages": [
      "Identifica um odor concorrente conhecido.",
      "Prioriza um odor de referência ainda perceptível.",
      "Separa o odor de até duas fontes concorrentes conhecidas.",
      "Reduz em 1 uma penalidade ambiental de leitura por mistura de odores.",
      "Reduz em até 2 essa penalidade, até zero, após observação válida; correnteza, ausência de odor e máscaras herméticas continuam impedimentos."
    ],
    "rules": "Cada estágio custa 1 Perk. A preparação e o uso respeitam a ação, a resposta e o movimento disponíveis. Exige estímulo acessível. PER capta o sinal e INT o interpreta. Fundamento 3 concede +1 ao modificador de PER no canal; maestria 5 pode chegar a +2 no total. A capacidade permanece abaixo do animal especialista. Durante a ampliação declarada, use −1 ESP nos estágios 1–2 ou −2 nos estágios 3–5 do fundamento apenas na resistência inicial ao Genjutsu daquele canal. Penalidades do mesmo canal não acumulam e não alteram percepção ou ruptura."
  },
  {
    "id": "localizacao_sonora",
    "slug": "localizacao-sonora",
    "name": "Localização Sonora",
    "category": "Chakra",
    "lane": "Sentidos físicos",
    "parent": "reflexos_auditivos",
    "requirements": [
      {
        "id": "reflexos_auditivos",
        "name": "Reflexos Auditivos",
        "level": 3
      }
    ],
    "stages": [
      "Indica direção ampla da fonte real.",
      "Distingue fonte direta de eco evidente.",
      "Estima distância aproximada em ambiente conhecido.",
      "Usa duas observações para refinar direção de fonte sonora móvel.",
      "Localiza uma zona provável de emissão em ambiente ruidoso mediante PER; ainda exige propagação real do som."
    ],
    "rules": "Cada estágio custa 1 Perk. A preparação e o uso respeitam a ação, a resposta e o movimento disponíveis. Exige estímulo acessível. PER capta o sinal e INT o interpreta. Fundamento 3 concede +1 ao modificador de PER no canal; maestria 5 pode chegar a +2 no total. A capacidade permanece abaixo do animal especialista. Durante a ampliação declarada, use −1 ESP nos estágios 1–2 ou −2 nos estágios 3–5 do fundamento apenas na resistência inicial ao Genjutsu daquele canal. Penalidades do mesmo canal não acumulam e não alteram percepção ou ruptura."
  },
  {
    "id": "visao_crepuscular",
    "slug": "visao-crepuscular",
    "name": "Visão Crepuscular",
    "category": "Chakra",
    "lane": "Sentidos físicos",
    "parent": "visao_agucado",
    "requirements": [
      {
        "id": "visao_agucado",
        "name": "Visão Aguçada",
        "level": 3
      }
    ],
    "stages": [
      "Adapta a visão a sombra leve.",
      "Distingue silhuetas em baixa iluminação existente.",
      "Reduz em 1 penalidade de percepção visual por baixa luz.",
      "Mantém leitura aproximada após mudança de luminosidade, depois de se adaptar.",
      "Reduz em até 2 a penalidade de baixa luz, até zero; escuridão total, fumaça densa ou cegueira não são anuladas."
    ],
    "rules": "Cada estágio custa 1 Perk. A preparação e o uso respeitam a ação, a resposta e o movimento disponíveis. Exige estímulo acessível. PER capta o sinal e INT o interpreta. Fundamento 3 concede +1 ao modificador de PER no canal; maestria 5 pode chegar a +2 no total. A capacidade permanece abaixo do animal especialista. Durante a ampliação declarada, use −1 ESP nos estágios 1–2 ou −2 nos estágios 3–5 do fundamento apenas na resistência inicial ao Genjutsu daquele canal. Penalidades do mesmo canal não acumulam e não alteram percepção ou ruptura."
  },
  {
    "id": "leitura_de_vibracao",
    "slug": "leitura-de-vibracao",
    "name": "Leitura de Vibração",
    "category": "Chakra",
    "lane": "Sentidos físicos",
    "parent": "reflexos_tateis",
    "requirements": [
      {
        "id": "reflexos_tateis",
        "name": "Reflexos Táteis",
        "level": 3
      }
    ],
    "stages": [
      "Percebe vibração forte em superfície tocada.",
      "Distingue vibração ambiental de contato conhecido.",
      "Estima direção geral quando a superfície transmite o sinal.",
      "Separa duas fontes distintas perceptíveis por contato prolongado.",
      "Com duas observações válidas, estima a zona provável de emissão, sem revelar anatomia, Chakra ou alvo atrás de superfície desconectada."
    ],
    "rules": "Cada estágio custa 1 Perk. A preparação e o uso respeitam a ação, a resposta e o movimento disponíveis. Exige estímulo acessível. PER capta o sinal e INT o interpreta. Fundamento 3 concede +1 ao modificador de PER no canal; maestria 5 pode chegar a +2 no total. A capacidade permanece abaixo do animal especialista. Durante a ampliação declarada, use −1 ESP nos estágios 1–2 ou −2 nos estágios 3–5 do fundamento apenas na resistência inicial ao Genjutsu daquele canal. Penalidades do mesmo canal não acumulam e não alteram percepção ou ruptura."
  },
  {
    "id": "identificacao_de_substancias",
    "slug": "identificacao-de-substancias",
    "name": "Identificação de Substâncias",
    "category": "Chakra",
    "lane": "Sentidos físicos",
    "parent": "deteccao_perigo",
    "requirements": [
      {
        "id": "deteccao_perigo",
        "name": "Detecção de Perigo",
        "level": 3
      }
    ],
    "stages": [
      "Distingue característica sensorial conhecida de amostra apropriada.",
      "Compara dois componentes perceptíveis com referência.",
      "Reconhece indício de mistura ou adulteração.",
      "Usa INT e conhecimento compatível para confrontar disfarce de uma substância conhecida.",
      "Classifica hipótese de composição ou perigo com confiança alta, moderada ou baixa; análise química confirma quando necessário."
    ],
    "rules": "Cada estágio custa 1 Perk. A preparação e o uso respeitam a ação, a resposta e o movimento disponíveis. Exige estímulo acessível. PER capta o sinal e INT o interpreta. Fundamento 3 concede +1 ao modificador de PER no canal; maestria 5 pode chegar a +2 no total. A capacidade permanece abaixo do animal especialista. Durante a ampliação declarada, use −1 ESP nos estágios 1–2 ou −2 nos estágios 3–5 do fundamento apenas na resistência inicial ao Genjutsu daquele canal. Penalidades do mesmo canal não acumulam e não alteram percepção ou ruptura. Use referência e meio apropriado. Evidência de adulteração não confirma composição ou toxicidade; recorra a análise de ofício quando necessário."
  },
  {
    "id": "mm_3906613667",
    "slug": "olhos-de-aguia",
    "name": "Olhos de Águia",
    "category": "Chakra",
    "lane": "Sentidos físicos",
    "parent": "precisao_visual",
    "requirements": [
      {
        "id": "precisao_visual",
        "name": "Precisão Visual",
        "level": 3
      }
    ],
    "stages": [
      "Focaliza silhueta distante em linha visual.",
      "Distingue movimento e porte de alvo distante observável.",
      "Reconhece detalhes conhecidos, como cor e equipamento visível, em condições favoráveis.",
      "Alterna foco distante e próximo mediante nova observação; não acompanha simultaneamente todo o campo.",
      "Analisa trajetória e detalhe distante com acuidade máxima treinada, abaixo de uma águia comparável; beneficia o refinamento sensorial até o teto +2 do ramo."
    ],
    "rules": "Cada estágio custa 1 Perk. A preparação e o uso respeitam a ação, a resposta e o movimento disponíveis. Exige estímulo acessível. PER capta o sinal e INT o interpreta. Fundamento 3 concede +1 ao modificador de PER no canal; maestria 5 pode chegar a +2 no total. A capacidade permanece abaixo do animal especialista. Durante a ampliação declarada, use −1 ESP nos estágios 1–2 ou −2 nos estágios 3–5 do fundamento apenas na resistência inicial ao Genjutsu daquele canal. Penalidades do mesmo canal não acumulam e não alteram percepção ou ruptura."
  },
  {
    "id": "foco_sensorial",
    "slug": "foco-sensorial",
    "name": "Foco Sensorial",
    "category": "Chakra",
    "lane": "Sensor de Chakra",
    "parent": "sentir_chakra",
    "requirements": [
      {
        "id": "sentir_chakra",
        "name": "Sentir Chakra",
        "level": 2
      }
    ],
    "stages": [
      "Seleciona um setor acessível de busca.",
      "Prioriza uma fonte já percebida dentro do setor.",
      "+1 CTR em manutenção disputada do foco contra interferência ambiental, sacrificando busca em outros setores.",
      "Mantém foco na mesma fonte quando ela muda de posição dentro da área válida.",
      "Reduz em 1 uma penalidade de interferência sobre a fonte priorizada, até zero; não aumenta alcance ou capacidade simultânea."
    ],
    "rules": "Cada estágio custa 1 Perk. A preparação e o uso respeitam a ação, a resposta e o movimento disponíveis. Sentir Chakra custa provisoriamente 5 CH por ação de busca ou rodada de vigilância; técnica sensorial própria usa a ficha dela. Verifique alcance, acesso e número de fontes antes do confronto. Dez fontes acessíveis sobrecarregam a leitura de Sentir Chakra 5; reduzir o setor exige nova janela paga. Memória não acompanha posição contínua. CTR estabiliza, PER detecta e INT interpreta. Confronte falsificação com INT contra INT ou CTR conforme o método. Percepção, resistência e ruptura de Genjutsu têm janelas próprias."
  },
  {
    "id": "triangulacao_de_chakra",
    "slug": "triangulacao-de-chakra",
    "name": "Triangulação de Chakra",
    "category": "Chakra",
    "lane": "Sensor de Chakra",
    "parent": "foco_sensorial",
    "requirements": [
      {
        "id": "foco_sensorial",
        "name": "Foco Sensorial",
        "level": 3
      }
    ],
    "stages": [
      "Registra direção a partir de uma posição conhecida.",
      "Cruza duas observações de posições diferentes com sinal válido.",
      "Delimita uma zona provável de origem do sinal.",
      "Refinando a busca, distingue fonte móvel de estática se houver observações sucessivas.",
      "Cruza uma terceira observação independente para refinar a estimativa e registrar sua incerteza, sem obter posição através de barreira não transposta."
    ],
    "rules": "Cada estágio custa 1 Perk. A preparação e o uso respeitam a ação, a resposta e o movimento disponíveis. Sentir Chakra custa provisoriamente 5 CH por ação de busca ou rodada de vigilância; técnica sensorial própria usa a ficha dela. Verifique alcance, acesso e número de fontes antes do confronto. Dez fontes acessíveis sobrecarregam a leitura de Sentir Chakra 5; reduzir o setor exige nova janela paga. Memória não acompanha posição contínua. CTR estabiliza, PER detecta e INT interpreta. Confronte falsificação com INT contra INT ou CTR conforme o método. Percepção, resistência e ruptura de Genjutsu têm janelas próprias."
  },
  {
    "id": "varredura_sensorial",
    "slug": "varredura-sensorial",
    "name": "Varredura Sensorial",
    "category": "Chakra",
    "lane": "Sensor de Chakra",
    "parent": "sentir_chakra",
    "requirements": [
      {
        "id": "sentir_chakra",
        "name": "Sentir Chakra",
        "level": 3
      }
    ],
    "stages": [
      "Declara um setor e uma janela de busca.",
      "Examina um segundo setor em uma nova ação de busca.",
      "Organiza setores adjacentes conhecidos, registrando o que já foi examinado.",
      "Prioriza fontes novas ou alterações em setores anteriormente observados.",
      "Produz registro de cobertura observada e setores inconclusivos ao concluir a busca; não aumenta quantidade de alvos nem concede buscas adicionais por ação."
    ],
    "rules": "Cada estágio custa 1 Perk. A preparação e o uso respeitam a ação, a resposta e o movimento disponíveis. Sentir Chakra custa provisoriamente 5 CH por ação de busca ou rodada de vigilância; técnica sensorial própria usa a ficha dela. Verifique alcance, acesso e número de fontes antes do confronto. Dez fontes acessíveis sobrecarregam a leitura de Sentir Chakra 5; reduzir o setor exige nova janela paga. Memória não acompanha posição contínua. CTR estabiliza, PER detecta e INT interpreta. Confronte falsificação com INT contra INT ou CTR conforme o método. Percepção, resistência e ruptura de Genjutsu têm janelas próprias."
  },
  {
    "id": "vigilancia_sensorial",
    "slug": "vigilancia-sensorial",
    "name": "Vigilância Sensorial",
    "category": "Chakra",
    "lane": "Sensor de Chakra",
    "parent": "varredura_sensorial",
    "requirements": [
      {
        "id": "varredura_sensorial",
        "name": "Varredura Sensorial",
        "level": 3
      }
    ],
    "stages": [
      "Monitora um setor declarado enquanto concentrado.",
      "Registra uma referência do sinal presente na ativação.",
      "Detecta alteração válida em sinal acessível e comunica alerta.",
      "Distingue entrada, saída ou mudança relevante de fonte mediante confronto.",
      "Alterna o setor monitorado em sua próxima ação válida, preservando registros anteriores; cada rodada de manutenção continua paga."
    ],
    "rules": "Cada estágio custa 1 Perk. A preparação e o uso respeitam a ação, a resposta e o movimento disponíveis. Sentir Chakra custa provisoriamente 5 CH por ação de busca ou rodada de vigilância; técnica sensorial própria usa a ficha dela. Verifique alcance, acesso e número de fontes antes do confronto. Dez fontes acessíveis sobrecarregam a leitura de Sentir Chakra 5; reduzir o setor exige nova janela paga. Memória não acompanha posição contínua. CTR estabiliza, PER detecta e INT interpreta. Confronte falsificação com INT contra INT ou CTR conforme o método. Percepção, resistência e ruptura de Genjutsu têm janelas próprias. Ativar ou trocar setor usa a ação da rodada. A rodada inicial e a troca custam uma única rodada de manutenção; o setor abandonado conserva apenas a última leitura."
  },
  {
    "id": "discriminacao_de_assinaturas",
    "slug": "discriminacao-de-assinaturas",
    "name": "Discriminação de Assinaturas",
    "category": "Chakra",
    "lane": "Sensor de Chakra",
    "parent": "assimila_assinatura",
    "requirements": [
      {
        "id": "assimila_assinatura",
        "name": "Assimilar Assinatura",
        "level": 3
      }
    ],
    "stages": [
      "Compara uma assinatura percebida com referência registrada.",
      "Distingue duas assinaturas acessíveis concorrentes.",
      "Separa até três assinaturas conhecidas, respeitando o limite do sensor.",
      "Prioriza uma assinatura em interferência sem aumentar o alcance.",
      "Após duas observações válidas, distingue mudança plausível de assinatura e interferência; suspeita de falsificação exige investigação."
    ],
    "rules": "Cada estágio custa 1 Perk. A preparação e o uso respeitam a ação, a resposta e o movimento disponíveis. Sentir Chakra custa provisoriamente 5 CH por ação de busca ou rodada de vigilância; técnica sensorial própria usa a ficha dela. Verifique alcance, acesso e número de fontes antes do confronto. Dez fontes acessíveis sobrecarregam a leitura de Sentir Chakra 5; reduzir o setor exige nova janela paga. Memória não acompanha posição contínua. CTR estabiliza, PER detecta e INT interpreta. Confronte falsificação com INT contra INT ou CTR conforme o método. Percepção, resistência e ruptura de Genjutsu têm janelas próprias."
  },
  {
    "id": "analise_de_discrepancias_de_chakra",
    "slug": "analise-de-discrepancias-de-chakra",
    "name": "Análise de Discrepâncias de Chakra",
    "category": "Chakra",
    "lane": "Sensor de Chakra",
    "parent": "discriminacao_de_assinaturas",
    "requirements": [
      {
        "id": "discriminacao_de_assinaturas",
        "name": "Discriminação de Assinaturas",
        "level": 3
      },
      {
        "id": "memoria_sensorial",
        "name": "Memória Sensorial",
        "level": 2
      }
    ],
    "stages": [
      "Identifica discrepância evidente com uma referência registrada.",
      "Compara intensidade aproximada e padrão manifestado.",
      "Classifica uma alteração como provável mudança real, interferência ou inconclusiva.",
      "Usa INT contra INT ou CTR de quem falsifica o sinal, conforme a técnica.",
      "Cruza três indícios independentes e declara hipótese de confiança alta, moderada ou baixa; uma suspeita pode abrir percepção de Genjutsu, mas não o rompe sozinha."
    ],
    "rules": "Cada estágio custa 1 Perk. A preparação e o uso respeitam a ação, a resposta e o movimento disponíveis. Sentir Chakra custa provisoriamente 5 CH por ação de busca ou rodada de vigilância; técnica sensorial própria usa a ficha dela. Verifique alcance, acesso e número de fontes antes do confronto. Dez fontes acessíveis sobrecarregam a leitura de Sentir Chakra 5; reduzir o setor exige nova janela paga. Memória não acompanha posição contínua. CTR estabiliza, PER detecta e INT interpreta. Confronte falsificação com INT contra INT ou CTR conforme o método. Percepção, resistência e ruptura de Genjutsu têm janelas próprias."
  },
  {
    "id": "compartilhamento_de_referencia_sensorial",
    "slug": "compartilhamento-de-referencia-sensorial",
    "name": "Compartilhamento de Referência Sensorial",
    "category": "Chakra",
    "lane": "Sensor de Chakra",
    "parent": "triangulacao_de_chakra",
    "requirements": [
      {
        "id": "triangulacao_de_chakra",
        "name": "Triangulação de Chakra",
        "level": 3
      },
      {
        "id": "estrategista_paciente",
        "name": "Estrategista Paciente",
        "level": 2
      }
    ],
    "stages": [
      "Comunica setor em que percebeu um sinal.",
      "Comunica direção aproximada a até dois aliados com acesso de comunicação.",
      "Informa zona provável e momento da percepção.",
      "Atualiza uma referência que se tornou obsoleta após nova observação válida.",
      "Coordena até três participantes com direção, setor, incerteza e aviso de alteração, respeitando janela, acesso e ação de cada um; não concede percepção compartilhada automaticamente."
    ],
    "rules": "Cada estágio custa 1 Perk. A preparação e o uso respeitam a ação, a resposta e o movimento disponíveis. Sentir Chakra custa provisoriamente 5 CH por ação de busca ou rodada de vigilância; técnica sensorial própria usa a ficha dela. Verifique alcance, acesso e número de fontes antes do confronto. Dez fontes acessíveis sobrecarregam a leitura de Sentir Chakra 5; reduzir o setor exige nova janela paga. Memória não acompanha posição contínua. CTR estabiliza, PER detecta e INT interpreta. Confronte falsificação com INT contra INT ou CTR conforme o método. Percepção, resistência e ruptura de Genjutsu têm janelas próprias."
  },
  {
    "id": "olfato_agucado",
    "slug": "olfato-agucado",
    "name": "Olfato Aguçado",
    "category": "Chakra",
    "lane": "Sentidos físicos",
    "parent": "habilidades_extrasensoriais",
    "requirements": [],
    "playerLevel": 1,
    "stages": [
      "Odor fraco perceptível",
      "Separação de cheiros",
      "Filtrar odores intensos sem imunidade",
      "Aumentar alcance conforme ambiente",
      "Reconhecer padrões de odor e presença recente"
    ],
    "existing": true,
    "rules": "Cada estágio custa 1 Perk. A preparação e o uso respeitam a ação, a resposta e o movimento disponíveis. Exige estímulo acessível. PER capta o sinal e INT o interpreta. Fundamento 3 concede +1 ao modificador de PER no canal; maestria 5 pode chegar a +2 no total. A capacidade permanece abaixo do animal especialista. Durante a ampliação declarada, use −1 ESP nos estágios 1–2 ou −2 nos estágios 3–5 do fundamento apenas na resistência inicial ao Genjutsu daquele canal. Penalidades do mesmo canal não acumulam e não alteram percepção ou ruptura."
  },
  {
    "id": "audicao_agucado",
    "slug": "audicao-agucada",
    "name": "Audição Aguçada",
    "category": "Chakra",
    "lane": "Sentidos físicos",
    "parent": "habilidades_extrasensoriais",
    "requirements": [],
    "playerLevel": 1,
    "stages": [
      "Sons fracos",
      "Distinguir tom e ritmo",
      "Ampliar alcance com propagação real",
      "Localizar direção e origem",
      "Reconhecer padrões de passos e respiração"
    ],
    "existing": true,
    "rules": "Cada estágio custa 1 Perk. A preparação e o uso respeitam a ação, a resposta e o movimento disponíveis. Exige estímulo acessível. PER capta o sinal e INT o interpreta. Fundamento 3 concede +1 ao modificador de PER no canal; maestria 5 pode chegar a +2 no total. A capacidade permanece abaixo do animal especialista. Durante a ampliação declarada, use −1 ESP nos estágios 1–2 ou −2 nos estágios 3–5 do fundamento apenas na resistência inicial ao Genjutsu daquele canal. Penalidades do mesmo canal não acumulam e não alteram percepção ou ruptura."
  },
  {
    "id": "visao_agucado",
    "slug": "visao-agucada",
    "name": "Visão Aguçada",
    "category": "Chakra",
    "lane": "Sentidos físicos",
    "parent": "habilidades_extrasensoriais",
    "requirements": [],
    "playerLevel": 1,
    "stages": [
      "Detalhes finos",
      "Acompanhar movimento rápido",
      "Adaptar-se a mudanças de luz",
      "Melhor atenção periférica, sem visão de 360 graus",
      "Reconhecer padrões de movimento e detalhes à distância"
    ],
    "existing": true,
    "rules": "Cada estágio custa 1 Perk. A preparação e o uso respeitam a ação, a resposta e o movimento disponíveis. Exige estímulo acessível. PER capta o sinal e INT o interpreta. Fundamento 3 concede +1 ao modificador de PER no canal; maestria 5 pode chegar a +2 no total. A capacidade permanece abaixo do animal especialista. Durante a ampliação declarada, use −1 ESP nos estágios 1–2 ou −2 nos estágios 3–5 do fundamento apenas na resistência inicial ao Genjutsu daquele canal. Penalidades do mesmo canal não acumulam e não alteram percepção ou ruptura."
  },
  {
    "id": "paladar_agucado",
    "slug": "paladar-agucado",
    "name": "Paladar Aguçado",
    "category": "Chakra",
    "lane": "Sentidos físicos",
    "parent": "habilidades_extrasensoriais",
    "requirements": [],
    "playerLevel": 1,
    "stages": [
      "Distinguir substância conhecida em mistura segura",
      "Distinguir gosto e característica de substância conhecida",
      "Reconhecer sinais sensoriais de efeito conhecido com amostra apropriada",
      "Distinguir sinais de perigo conhecido; confirmar com conhecimento próprio",
      "Distinguir componentes conhecidos em mistura complexa"
    ],
    "existing": true,
    "rules": "Cada estágio custa 1 Perk. A preparação e o uso respeitam a ação, a resposta e o movimento disponíveis. Exige estímulo acessível. PER capta o sinal e INT o interpreta. Fundamento 3 concede +1 ao modificador de PER no canal; maestria 5 pode chegar a +2 no total. A capacidade permanece abaixo do animal especialista. Durante a ampliação declarada, use −1 ESP nos estágios 1–2 ou −2 nos estágios 3–5 do fundamento apenas na resistência inicial ao Genjutsu daquele canal. Penalidades do mesmo canal não acumulam e não alteram percepção ou ruptura."
  },
  {
    "id": "tato_agucado",
    "slug": "tato-agucado",
    "name": "Tato Aguçado",
    "category": "Chakra",
    "lane": "Sentidos físicos",
    "parent": "habilidades_extrasensoriais",
    "requirements": [],
    "playerLevel": 1,
    "stages": [
      "Textura e pressão sutis",
      "Ler superfície, pulsações e tensões ao toque",
      "Identificar sinais físicos superficiais de lesão",
      "Melhorar execução delicada, ainda sujeita a confronto",
      "Leitura tátil refinada do corpo ou material acessível"
    ],
    "existing": true,
    "rules": "Cada estágio custa 1 Perk. A preparação e o uso respeitam a ação, a resposta e o movimento disponíveis. Exige estímulo acessível. PER capta o sinal e INT o interpreta. Fundamento 3 concede +1 ao modificador de PER no canal; maestria 5 pode chegar a +2 no total. A capacidade permanece abaixo do animal especialista. Durante a ampliação declarada, use −1 ESP nos estágios 1–2 ou −2 nos estágios 3–5 do fundamento apenas na resistência inicial ao Genjutsu daquele canal. Penalidades do mesmo canal não acumulam e não alteram percepção ou ruptura."
  },
  {
    "id": "sentir_chakra",
    "slug": "sentir-chakra",
    "name": "Sentir Chakra",
    "category": "Chakra",
    "lane": "Sensor de Chakra",
    "parent": "habilidades_extrasensoriais",
    "requirements": [],
    "stages": [
      "Detecta Chakra em uso a até 10 m, em uma direção, com até quatro fontes antes da sobrecarga.",
      "Percebe Chakra em repouso de fontes acessíveis enquanto se concentra.",
      "Percebe discrepâncias entre sinal e ambiente que podem justificar investigação de ilusão.",
      "Amplia a percepção básica para até 30 m em uma direção.",
      "Percebe em todas as direções a até 30 m, com até nove fontes antes da sobrecarga."
    ],
    "existing": true,
    "playerLevel": 1,
    "rules": "Cada estágio custa 1 Perk. A preparação e o uso respeitam a ação, a resposta e o movimento disponíveis. Sentir Chakra custa provisoriamente 5 CH por ação de busca ou rodada de vigilância; técnica sensorial própria usa a ficha dela. Verifique alcance, acesso e número de fontes antes do confronto. Dez fontes acessíveis sobrecarregam a leitura de Sentir Chakra 5; reduzir o setor exige nova janela paga. Memória não acompanha posição contínua. CTR estabiliza, PER detecta e INT interpreta. Confronte falsificação com INT contra INT ou CTR conforme o método. Percepção, resistência e ruptura de Genjutsu têm janelas próprias."
  },
  {
    "id": "assimila_assinatura",
    "slug": "assimilar-assinatura",
    "name": "Assimilar Assinatura",
    "category": "Chakra",
    "lane": "Sensor de Chakra",
    "parent": "sentir_chakra",
    "requirements": [
      {
        "id": "sentir_chakra",
        "name": "Sentir Chakra",
        "level": 1
      }
    ],
    "stages": [
      "Registra por uma semana uma assinatura percebida ativamente.",
      "Permite percepção até 50 m quando uma técnica sensorial compatível autorizar.",
      "Segue uma assinatura registrada enquanto houver sinal no alcance e em condições válidas.",
      "Estima posição e intensidade atual de uma fonte acessível, sujeita a ocultação e interferência.",
      "Registra por um mês após três percepções válidas em uma semana."
    ],
    "existing": true,
    "rules": "Cada estágio custa 1 Perk. A preparação e o uso respeitam a ação, a resposta e o movimento disponíveis. Sentir Chakra custa provisoriamente 5 CH por ação de busca ou rodada de vigilância; técnica sensorial própria usa a ficha dela. Verifique alcance, acesso e número de fontes antes do confronto. Dez fontes acessíveis sobrecarregam a leitura de Sentir Chakra 5; reduzir o setor exige nova janela paga. Memória não acompanha posição contínua. CTR estabiliza, PER detecta e INT interpreta. Confronte falsificação com INT contra INT ou CTR conforme o método. Percepção, resistência e ruptura de Genjutsu têm janelas próprias."
  },
  {
    "id": "memoria_sensorial",
    "slug": "memoria-sensorial",
    "name": "Memória Sensorial",
    "category": "Chakra",
    "lane": "Sensor de Chakra",
    "parent": "assimila_assinatura",
    "requirements": [
      {
        "id": "assimila_assinatura",
        "name": "Assimilar Assinatura",
        "level": 1
      }
    ],
    "stages": [
      "Compara intensidade aproximada e natureza manifestada de uma assinatura observada.",
      "Permite percepção especializada até 100 m quando a técnica sensorial autorizar.",
      "Distingue possíveis fontes múltiplas e sinais complexos mediante confronto.",
      "Permite percepção especializada até 150 m quando a técnica sensorial autorizar.",
      "Registra uma assinatura por um ano após duas percepções válidas no mesmo mês."
    ],
    "existing": true,
    "rules": "Cada estágio custa 1 Perk. A preparação e o uso respeitam a ação, a resposta e o movimento disponíveis. Sentir Chakra custa provisoriamente 5 CH por ação de busca ou rodada de vigilância; técnica sensorial própria usa a ficha dela. Verifique alcance, acesso e número de fontes antes do confronto. Dez fontes acessíveis sobrecarregam a leitura de Sentir Chakra 5; reduzir o setor exige nova janela paga. Memória não acompanha posição contínua. CTR estabiliza, PER detecta e INT interpreta. Confronte falsificação com INT contra INT ou CTR conforme o método. Percepção, resistência e ruptura de Genjutsu têm janelas próprias."
  }
];

for (const skill of huntingSensorySkills) {
  const prerequisites = skill.requirements.map(req => ({
    id: req.id === "mm_3906613667" ? "olhos-de-aguia" : req.name.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    name: req.name, level: req.level
  }));
  if (skill.playerLevel) prerequisites.push({ name: "Nível de personagem", level: skill.playerLevel, plain: true });
  skillArticleMetadata[skill.slug] = { type: "Especialização", activation: "Conforme o estágio e a ação", cost: "1 Perk por estágio", prerequisites };
  mentalSkillArticles.push({
    id: skill.slug, name: skill.name, category: `Skill · ${skill.category} · ${skill.lane}`, status: "Aprovada",
    summary: skill.stages[0], facts: { Estágios: "5" },
    sections: [["Estágios", skill.stages.map((effect, index) => `Nível ${index + 1} — ${effect}`).join(" ")], ["Regras de uso", skill.rules]],
    related: []
  });
}

