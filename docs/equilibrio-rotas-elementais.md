# Equilíbrio das rotas elementais

## Régua de compra

Cada elemento básico exige **20 pontos de Skill até Domínio 1** e **30 pontos até Domínio 5**, incluindo Moldar Chakra Básico 1. O nível mínimo de personagem para Domínio 1 continua sendo 25. Cada estágio comprado custa um ponto; não há ponto fracionário.

| Elemento | Antes: Domínio 1/5 | Depois: Domínio 1/5 | Ajuste |
|---|---:|---:|---|
| Katon | 20/30 | 20/30 | Sem mudança. |
| Suiton | 20/30 | 20/30 | Sem mudança. Lâmina Aquática segue opcional. |
| Fūton | 18/28 | 20/30 | Domínio exige Lâmina de Vento 4, além dos requisitos anteriores. |
| Raiton | 15/25 | 20/30 | Condução Nervosa exige Pulso Elétrico 3; Descarga Aprimorada exige Condução Nervosa 4. |
| Doton | 19/29 | 20/30 | Domínio exige Conexão com o Solo 3, além dos requisitos anteriores. |

As duas especializações de cada Domínio continuam subindo de 2 a 5 conforme o estágio do Domínio. A expansão opcional recém-publicada não se torna requisito de nenhuma rota. O ajuste não atribui dano, custo de CH ou alcance a Jutsus.

## Compatibilidade com fichas existentes

Na auditoria anterior à publicação havia 52 fichas, 18 com alguma afinidade elemental e três com Domínio comprado: uma com Fūton 4 e duas com Katon. A ficha com Domínio Fūton 4 já possuía Lâmina de Vento 5. Não havia compra de Domínio Raiton ou Doton nem dos níveis intermediários de Raiton cujos requisitos mudaram. Compras existentes permanecem registradas.

O script `tools/fichas/equilibrar-rotas-elementais.mjs` confere as cinco rotas contra o catálogo atual, grava catálogo e regras de compra na mesma operação e relê os documentos após a publicação. Seu modo padrão é uma prévia sem gravação.
