# Shogunito com IA (Cloudflare Workers AI, plano grátis)

O site manda a pergunta para um serviço pequeno na Cloudflare. O serviço separa os trechos da Wiki, pede a resposta ao modelo e devolve o texto com os links. Se algo falhar ou a cota acabar, o chat segue com a busca de sempre.

- `gerar-indice.mjs` transforma a Wiki em trechos. O arquivo gerado não vai para o repositório: os comandos do `worker/` geram a cópia na hora.
- `worker/src/ao-vivo.js` lê no Firestore o que a ADM salva direto no banco: Rank, gasto e Ficha 360° dos jutsus citados e jutsus criados em cena. No máximo 9 leituras por pergunta, guardadas por 10 minutos.
- `worker/` é o serviço. `testes/` sobe o serviço no PC com um modelo de mentira, sem conta e sem gastar cota.
- `guia-ia.js`, na raiz, guarda o endereço do serviço. Vazio, a IA fica desligada.

## Testar sem publicar
Em `worker/`, depois de `npm install` e `npx wrangler login`: `npm run conversar` abre o chat em http://localhost:8123/guia.html e `npm run teste-real` faz perguntas prontas e mostra o consumo.

## O que a IA recebe
A pergunta, as duas últimas trocas da conversa e, quando a pergunta é pessoal ("meu", "tenho"), clã, nível e atributos da ficha ativa. Nome do personagem, e-mail e conta não são enviados.

## Avisos de resposta errada
O botão "Resposta errada?" e frases como "tá errado" gravam em `shogunito_avisos` (Firestore), com até 20 avisos em aberto por conta. A ADM valida em Habilidades e invocações > Avisos do Shogunito. Precisa das regras novas: `firebase deploy --only firestore:rules`.

## Histórico de perguntas
O serviço guarda pergunta, resposta, data e resultado no próprio Durable Object, sem nome, conta nem IP, e troca e-mail e telefone digitados por uma marca. São 60 dias ou 5.000 perguntas. A mesma tela mostra o consumo da cota grátis de hoje e dos últimos dias. As respostas da busca comum chegam por `/registro`, com até 80 por pessoa por dia. A ADM lê em `/historico`: o serviço confere a sessão dela no Firestore, com um documento que só a ADM pode ler, e não guarda a sessão.

## Dúvidas básicas
`guia-jogador.js`, na raiz, tem as perguntas mais comuns (XP, níveis, pontos, ficha, cenas, vilas). Vale para a IA e para a busca comum. Regra que mudar no site precisa mudar lá também.

## Custo
Use uma conta no plano Workers Free, sem cartão. Nesse plano o Workers AI dá 10.000 neurônios por dia e recusa o que passar. O serviço para antes, em 9.500 (95%). Não ative Workers Paid nem créditos do AI Gateway: só com eles existe cobrança.

## Segurança
- Não há chave no site nem no código. O acesso ao modelo é o vínculo `AI` da conta.
- Limites: 30 perguntas por pessoa por dia, 4 segundos entre elas e um teto para o site inteiro. O IP vira um código que muda todo dia.
- A checagem de origem barra outros sites. Um programa pode falsificar a origem, por isso existem os limites acima.

## Ligar
1. Em `worker/`: `npm install`, `npx wrangler login`, `npm test`, `npm run deploy`.
2. Copie o endereço `https://shogunito.<conta>.workers.dev` para `endpoint` em `guia-ia.js`.
3. Troque o `?v=` de `guia.js`, `guia.css` e `guia-flutuante.js` nas páginas.
4. Atualização sozinha: na Cloudflare, abra o serviço `shogunito` > Settings > Builds e conecte este repositório. Branch `main`, pasta raiz `tools/shogunito-ia/worker`, comando de build `npm run indice`, comando de deploy `npx wrangler deploy`, sem build de outras branches. Cada envio para a `main` refaz a cópia da Wiki, sem chave no GitHub.
5. Para desligar, deixe `endpoint` vazio.
