# Publicação de skills

## 1. Revisão e aprovação

- Registre nome, slug da Wiki, ID estável da árvore, categoria, nó pai e aliases anteriores.
- Registre o custo de cada estágio em Perks e o custo de uso em cena. Separe pré-requisitos de compra das condições de uso.
- Descreva ativação, atributo ou confronto, efeitos por estágio, alcance, duração, limites e contrajogo. Inclua um exemplo com números quando houver cálculo.
- Teste um caso válido, um caso sem requisito e um caso no limite do efeito. Registre a decisão e os pontos que ainda precisam de aprovação.

## 2. Git, Wiki e árvore

1. Registre no Git a regra aprovada, com o link do verbete e o ID da árvore. Atualize o verbete em `wiki-skills-*.js`, seus metadados de requisitos e os links relacionados.
2. Confira o catálogo `game_data/skills_v1` no Firestore. Verifique IDs existentes, nó pai, limites de estágio e referências antes de criar ou alterar um nó. Preserve os IDs gravados nas fichas.
3. Na árvore, use o ID real de cada requisito. Quando houver caminhos alternativos, use grupos `all` separados. Dentro de cada grupo, todas as condições são obrigatórias. Configure `reviewStatus: "approved"` e descreva os estágios no formato `lvl N → efeito`.
4. Verifique a localização e os requisitos no card, o link para a Wiki e o comportamento do desbloqueio com e sem os requisitos. Para fichas existentes, confira que os estágios já comprados continuam reconhecidos.
5. Commite os arquivos pertinentes, publique a Wiki pelo GitHub Pages e atualize o catálogo do Firestore quando houver mudança na árvore. Releia os dados publicados e registre o commit, o nó e o que foi validado.

## Registro de publicação

| Campo | Preenchimento |
| --- | --- |
| Skill e aprovação | Nome, data e referência da aprovação |
| Wiki e árvore | Slug, ID, caminho, nó pai e aliases |
| Compra | Estágios, custo em Perks e requisitos |
| Uso | Ativação, custo, atributo, efeitos e limites |
| Validação | Casos testados, commit e conferência em produção |

### Sensibilidade Aérea

- Wiki `sensibilidade-aerea`. Árvore `sensibilidade_aerea`, em **Chakra → Elemental → Fuuton**.
- Cinco estágios, com o custo normal da árvore de 1 Perk por estágio. Requer Fuuton 2.
- Lê e estabiliza o fluxo de ar em até 1, 2, 3, 4 ou 5 casas conectadas, visíveis ou alcançadas pelo próprio Fuuton. Usa CTR diante de turbulência hostil.
- A leitura não substitui PER, sensores ou visão e não controla o ar sem jutsu. No estágio 3, permite identificar a corrente predominante em três casas, sem detectar um inimigo imóvel atrás de uma parede.
- Validação da compra: Fuuton 1 mantém a skill bloqueada e Fuuton 2 cumpre o requisito. Validar os cinco estágios e a resolução do link da Wiki.
