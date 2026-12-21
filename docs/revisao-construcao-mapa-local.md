# Revisão da construção no mapa local

## Estado encontrado

- O atlas de peças tem 32 colunas e 31 linhas, mas a paleta e as peças pintadas usavam 20 linhas no CSS. Isso distorcia e cortava objetos, sobretudo os das últimas linhas.
- A paleta permitia colocar veios, ervas, pontos de coleta, caça e pesca como peças editáveis. O filtro por região só restringia parte dos nomes; não cobrava materiais nem criava um recurso real no sistema de coleta.
- A construção de prédios de vila (`v:`) tem receitas em `construcao-vila.js`: madeira, minério e insumo por fase. O custo é calculado no cliente, enquanto as regras do Firestore permitiam que um membro gravasse peças diretamente em `map_region_designs` ou `map_village_lots`. Assim era possível contornar o débito.
- A abertura de lotes tinha limite por fase, mas ainda não há preço de abertura nem confirmação da staff.
- As peças genéricas (`t:`, `b:`, caminhos) não têm uma tabela de custos aprovada. O atlas é visual; colocar uma mina ou erva nele não deve gerar produção.

## Contenção aplicada

O mapa local continua visível. A edição de peças e a abertura de lotes ficam restritas à administração na interface **e nas regras do banco**. Isso fecha a gravação direta por clientes enquanto as receitas e a validação no servidor são concluídas. Os desenhos já publicados permanecem visíveis.

O editor administrativo agora soma as obras novas do rascunho e mostra o custo total de madeira, minério e insumos ao lado do mapa. Compara esse custo com o estoque da vila, bloqueia o botão de salvar e exibe “Sem recurso suficiente” quando falta algo. O saldo é conferido novamente no salvamento. O desconto de madeira por Mokuton exige que a staff tenha marcado `mokutonObraLiberado: true` na ficha ativa de um membro da vila; ninguém está elegível por ser apenas Senju ou por constar na lista de membros. Essa marcação ainda precisa de um fluxo administrativo próprio antes de ser usada rotineiramente.

## Modelo para reabrir a construção aos jogadores

1. Separar **decoração** (visual), **prédio funcional** (efeito na vila) e **ponto de recurso natural** (gerado/validado pela staff). Uma peça decorativa de veio, planta ou animal nunca cria coleta.
2. Fixar, por tipo e fase, custo inteiro de materiais, tempo de obra, responsável e limite por lote. As receitas atuais dos prédios servem como ponto de partida, mas ainda precisam de aprovação e avaliação econômica.
3. Criar pedido de obra com estado pendente e prévia de posição. O servidor valida líder/vice, fase, espaço, estoque e custo e faz o débito junto da publicação. A interface não decide sozinha se foi pago.
4. Lotes novos precisam de preço e limite aprovados; pontos de coleta naturais continuam vinculados ao mapa do mundo, sem compra por jogador.
5. Depois de fixadas as regras, reabrir uma categoria de cada vez e testar compra, cancelamento, duplicação, falta de estoque e tentativa de gravação direta.
