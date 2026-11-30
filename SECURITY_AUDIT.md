# Auditoria de segurança e consumo — Shogun Jidai

Data: 28/08/2026

## Resumo

Não foram encontrados arquivos de conta de serviço, chaves privadas, certificados ou `client_secret` no diretório atual nem no histórico Git. A configuração Web do Firebase em `oauth.js`, inclusive `apiKey`, identifica o projeto e é pública por natureza; ela não substitui autorização.

O principal risco encontrado está nas regras e na lógica econômica executada pelo navegador. Antes desta auditoria, uma nova conta podia criar `fichas/{uid}` com `admin: true`. Esse caminho de escalada foi bloqueado localmente nas regras. Também foram reforçadas a identidade de comprador e vendedor e a renderização de dados do mercado.

As regras alteradas só protegem o banco depois de publicadas.

## Achados por prioridade

### Crítico — operações econômicas controladas pelo cliente

O jogador ainda pode modificar campos da própria ficha. Isso é necessário para o código atual desbloquear habilidades e gastar recursos, mas também permite alterar `xp`, `pontos`, `ryous`, `skills` e invocações pelo console.

O inventário aceita criação pelo proprietário, permitindo fabricar itens diretamente. Compras, débitos, anúncios e transferências usam várias gravações separadas no navegador. Uma falha intermediária pode deixar dinheiro debitado sem concluir a compra, e um cliente modificado pode enviar valores falsos.

Correção definitiva: mover compras, evolução, gastos, recompensas, mercado e construção paga para Cloud Functions callable ou outro backend confiável. O servidor deve reler preço, saldo, propriedade e estado atual e concluir tudo em uma transação. Depois disso, as regras do cliente devem negar alterações diretas desses campos.

### Alto — vínculo de contas sem convite secreto

O fluxo de ficha secundária usa um UID visível como código. Um UID identifica a conta, mas não prova consentimento. O vínculo deve usar um convite aleatório, de uso único e com validade curta, criado pela conta principal e consumido atomicamente pelo backend.

### Alto — dados excessivamente visíveis

Todo usuário autenticado pode ler todas as fichas e vários logs. A lista de participantes precisa de nomes, mas não precisa expor documentos completos com economia e progressão. Recomenda-se criar uma coleção pública mínima, por exemplo `player_directory/{uid}` com apenas `nick` e `cla`, e restringir `fichas/{uid}` ao proprietário/vínculos autorizados/admin.

### Alto — ausência de App Check

Authentication identifica o usuário; App Check ajuda a rejeitar chamadas automatizadas que não vieram do aplicativo legítimo. Ativar primeiro em modo de monitoramento e depois aplicar enforcement ao Firestore e Authentication. App Check reduz abuso, mas não corrige regras permissivas nem substitui validação no servidor.

### Médio — validação de formato e tamanho incompleta

Anúncios, transações, solicitações e alguns dados do mapa ainda precisam de listas explícitas de campos, tipos, limites de texto, valores máximos e estados permitidos. Isso evita documentos gigantes, preços negativos e campos inesperados.

### Médio — HTML dinâmico

O mercado e a fila administrativa renderizavam conteúdo criado por usuários diretamente como HTML. Os pontos mais expostos foram neutralizados nesta auditoria. Ainda é recomendável migrar gradualmente interfaces dinâmicas para `textContent` e elementos DOM, especialmente no painel Admin.

## Economia aplicada

- A lista do GodMode agora usa o catálogo local: zero leituras para descobrir nomes de coleções.
- Solicitações e notificações foram limitadas às 30 mais recentes no banco, em vez de ler tudo e cortar no navegador.
- Após enviar uma solicitação, a lista inteira de jogadores não é mais baixada novamente.
- A loja não relê o catálogo para calcular o sorteio semanal e não tenta gravar a data a partir de cada navegador.
- Anúncios ativos foram limitados a 100 por carregamento.
- Foram adicionados índices para as consultas limitadas de solicitações e notificações.

## Próxima arquitetura recomendada

1. Cloud Functions callable: `purchaseStoreItem`, `unlockSkill`, `upgradeInvocation`, `createListing`, `buyListing`, `savePaidMapDesign`, `createLinkInvite` e `consumeLinkInvite`.
2. Cada função valida autenticação, App Check, propriedade, preço e saldo no servidor.
3. Cada alteração financeira usa transação atômica e cria um registro imutável com identificador idempotente.
4. As regras passam a negar ao cliente gravações em `xp`, `pontos`, `ryous`, `skills`, invocações, inventário e transações.
5. Alertas de orçamento e métricas do App Check são ativados antes do enforcement.

## Verificações operacionais

- Revisar agora todos os documentos de `fichas` cujo campo `admin` seja `true`; manter somente UIDs conhecidos.
- Revisar `market_transactions`, `market_listings`, `player_inventory` e logs em busca de valores impossíveis ou registros desconhecidos.
- Restringir a chave Web no Google Cloud às APIs Firebase necessárias e aos domínios usados pelo aplicativo.
- Não colocar JSON de conta de serviço no site, Git ou pasta pública. Para backend local, usar credenciais locais ignoradas pelo Git ou Application Default Credentials.
- Publicar regras e índices juntos e testar cadastro, login, GodMode, solicitação de XP, loja e contas vinculadas.
