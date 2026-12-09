# Refatoração estrutural da árvore de Skills

Fonte: snapshot de `game_data/skills_v1` de 3/12/2026. **Proposta local, sem escrita no Firebase.** Complementa a [auditoria de texto](auditoria-refatoracao-skills.md) e o [lote 01 de efeitos](refatoracao-skills-lote-01.md).

## Identidade de cada nó

- **ID:** chave estável usada por fichas, requisitos e compras. Não renomear IDs já comprados sem migração das fichas.
- **Pai:** posição visual do nó. A compra do pai só é obrigatória quando constar também em `requires`.
- **Requisito:** condição mecânica de compra; usa ID existente e estágio inteiro. Um nó não pode exigir a si mesmo.
- **Descrição:** cinco estágios `lvl N →`, um efeito por etapa e sem presumir dano/custo de Jutsu.
- **Nó-guia:** `max: 0`, organiza a árvore e não custa pontos.

## Referências quebradas no snapshot

| Requisito ausente | Skills afetadas diretamente | Mapeamento de menor risco | Estado |
|---|---|---|---|
| `mestre_de_medicina` | Cirurgia de Guerra 3; Amputamento Incisivo 4 | Usar o ID existente `Mestre da Medicina`. O nó atual tem **nome e ID invertidos**, mas trocar seu ID pode quebrar compras antigas. | Candidato forte; conferir fichas antes de publicar. |
| `pressao_dos_ventos` | Jiton/Magnetismo 5 | `pressao_ventos` é o ID do nó chamado Pressão dos Ventos. | Correspondência direta. |
| `controle_energia_parasitario` | Interrogatório Parasitário e Genjutsus Gustativo, Sonoro e Visual, todos no estágio 2 | `controle_chakra_parasitario` é o nó pai de Interrogatório Parasitário. | Candidato forte; conferir a intenção de acesso aos três Genjutsus. |
| `moldar_chakra` | Armadura de Chakra 3 | Entre `moldar_chakra_1` a `_4`, **Moldar Chakra Avançado** (`moldar_chakra_3`) combina melhor com uma armadura sólida, mas não existe equivalência inequívoca no cadastro. | Decisão de design antes de alterar. |

As oito referências diretas ausentes tornam **17 compras máximas** inviáveis por efeito em cadeia na simulação. Além delas, `audicao_discriminatoria` exige o próprio `audicao_discriminatoria` 2: isso forma um ciclo. O pai visual é `reflexos_auditivos`; substituir o auto-requisito por `reflexos_auditivos` 2 é a hipótese estrutural mais próxima, sujeita à revisão do degrau auditivo. O ID do nó continua igual.

## Ordem de aplicação segura

1. Comparar o snapshot com o documento atual do Firebase para detectar edições posteriores a 3/12/2026.
2. Corrigir referências de identidade clara e o ciclo, sem mudar IDs comprados; manter `moldar_chakra` aberto até a escolha do estágio.
3. Rerodar a auditoria de compras nos níveis 25, 50 e 100. Os custos dos ramos podem mudar quando rotas antes bloqueadas se tornam acessíveis.
4. Aplicar os textos de estágio somente quando a Skill estiver estruturalmente comprável e o efeito for aceito.

O texto antigo de Jiton/Magnetismo chama certos projéteis de “indisviáveis” e reduz custo de Jutsu em um terço. Esses efeitos ficam na revisão de **magnetismo**, separados da correção do ID de Pressão dos Ventos. Consertar o caminho não aprova automaticamente as métricas antigas.
