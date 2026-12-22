# Revisão dos sentidos extrasensoriais e caça

## Diagnóstico em produção

As cinco raízes sensoriais e Sentir Chakra tinham `requires: []` tanto no catálogo quanto em `skill_purchase_rules`. A compra exige uma condição cadastrada, por isso todas apareciam bloqueadas. Corrigido para nível 1 nas seis raízes, com cinco estágios de 1 Perk. A árvore foi testada com nível 1 (libera) e nível 0 (bloqueia); os seis documentos de compra foram relidos.

| Raiz | ID | Especializações existentes |
| --- | --- | --- |
| Olfato Aguçado | olfato_agucado | Detecção por Odor → Faro Animal |
| Paladar Aguçado | paladar_agucado | Detecção de Perigo → Paladar Universal |
| Audição Aguçada | audicao_agucado | Reflexos Auditivos → Audição Discriminatória |
| Visão Aguçada | visao_agucado | Precisão Visual → Controle de Retina |
| Tato Aguçado | tato_agucado | Reflexos Táteis → Termocepção |
| Sentir Chakra | sentir_chakra | Assimilar Assinatura → Memória Sensorial |

As especializações do ramo sensorial já exigem seu respectivo sentido, com exceção de outros requisitos a revisar na próxima rodada. O problema do caminho de caça é específico: Rastreador Ávido exige Vestígios Naturais 5 mais uma especialização olfativa. Olhos de Águia (`mm_3906613667`) é um nó-guia sem estágios compráveis, abaixo de Rastreador Ávido, portanto herda o acesso pela cadeia olfativa. Caçador Amador, Passos de Caçador e Vestígios Naturais não exigem olfato.

## Direção proposta — sentidos treinados

O sentido aguçado supera o de um ninja comum e, mesmo no estágio máximo, permanece abaixo de um animal especialista naquele sentido, em condições equivalentes. Não concede a anatomia do animal, não atravessa barreiras sensoriais e não dá reflexos, acerto, esquiva ou diagnóstico automático. A leitura do estímulo usa PER; INT interpreta, quando necessário. A habilidade amplia capacidade de adquirir pistas reais; o confronto e as condições continuam valendo. Não confundir o refinamento biológico com Sentir Chakra, que é uma capacidade sobrenatural e deve ter revisão própria.

### Proposta inicial de cinco estágios

| Estágio | Olfato | Audição | Visão | Paladar | Tato |
| --- | --- | --- | --- | --- | --- |
| 1 | Odor fraco perceptível | Sons fracos | Detalhes finos | Distinguir substância conhecida em mistura segura | Textura e pressão sutis |
| 2 | Separação de cheiros | Distinguir tom e ritmo | Acompanhar movimento rápido | Distinguir gosto e característica de substância conhecida | Ler superfície, pulsações e tensões ao toque |
| 3 | Filtrar odores intensos sem imunidade | Ampliar alcance com propagação real | Adaptar-se a mudanças de luz | Reconhecer sinais sensoriais de efeito conhecido com amostra apropriada | Identificar sinais físicos superficiais de lesão |
| 4 | Aumentar alcance conforme ambiente | Localizar direção e origem | Melhor atenção periférica, sem visão de 360 graus | Distinguir sinais de perigo conhecido; confirmar com conhecimento próprio | Melhorar execução delicada, ainda sujeita a confronto |
| 5 | Reconhecer padrões de odor e presença recente | Reconhecer padrões de passos e respiração | Reconhecer padrões de movimento e detalhes à distância | Distinguir componentes conhecidos em mistura complexa | Leitura tátil refinada do corpo ou material acessível |

Limites: Paladar não neutraliza veneno nem diagnostica toda substância; Tato não concede cirurgia infalível, diagnóstico interno ou percepção de chakra por si só. Controle de Retina atualmente menciona imunidade visual e ruptura automática, questão pendente de revisão com o ramo visual. Cegar-se pode impedir exposição a um efeito que exige visão, com as limitações de perder a visão, sem dissipar automaticamente um Genjutsu já aplicado.

### Vulnerabilidade proposta a Genjutsu

Ao usar o sentido ampliado, o personagem tem maior exposição a ilusões que exploram aquele canal sensorial. Proposta para testar: penalidade situacional de -1 ESP (estágios 1–2) ou -2 ESP (3–5) na resistência ao Genjutsu correspondente, enquanto essa ampliação estiver sendo utilizada. A penalidade não acumula entre raízes e especializações do mesmo sentido, não se aplica a outros canais, não cria exposição inexistente e não concede acerto automático. Exemplo de teste: ESP +2 contra CTR +2 empata em condições comuns, mas com visão intensificada no estágio 5 enfrenta CTR +2 usando ESP 0 contra Genjutsu visual. Audição, olfato, paladar e tato seguem seus próprios canais. É preciso definir ativação, custo, duração e uso em combate antes de publicar o balanceamento.

### Revisão do caminho de caça

- Preservar Leitura Olfativa como especialização exclusiva de odores, com os equivalentes olfativos já registrados.
- Proposta: Rastreador Ávido deve admitir investigação não olfativa. Vestígios Naturais 5 pode servir como base suficiente, ou exigir uma especialização sensorial relevante (visual, sonora ou olfativa) de escolha. Testar o custo de cada rota antes de substituir os requisitos já aprovados.
- Olhos de Águia deve depender da visão, não de olfato. Proposta: mover o nó existente para a trilha de Visão Aguçada / Precisão Visual e definir estágios de alcance e acuidade visual, abaixo de uma águia em condições equivalentes. Preservar o ID do nó. Ainda não liberar compra enquanto seus efeitos e requisitos estiverem em revisão.
- Testes planejados: caçador visual rastreia um animal por marcas e movimento; caçador olfativo acompanha odor; caçador auditivo identifica fonte e direção. Comparar pista insuficiente, condição adversa, animal especialista e Genjutsu usando o mesmo sentido.

## Estado

A abertura das seis raízes é correção de cadastro publicada. As novas descrições, penalidades e rotas de caça acima são propostas de balanceamento, pendentes de teste e aprovação antes de alterar Wiki, árvore e regras de compra. Retomar o próximo lote do Mental depois desta revisão.
