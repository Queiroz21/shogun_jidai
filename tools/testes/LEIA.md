# Testes automáticos

Abrem as páginas reais do site em um navegador, ligadas a um banco de mentira na própria máquina. Nada chega ao banco de verdade.

Precisa de Node 22 e Java 11 ou mais novo.

```
cd tools/testes
npm install
npx playwright install chromium
npm test
```

- `venda.test.mjs`: comprar na loja, anunciar, comprar de outro jogador, modificar (retirar e anunciar de novo), cancelar, ADM aprovar e rejeitar.
- `ficha.test.mjs`: criar a ficha, origem e kit, segunda ficha, conta secundária, subir de nível, skill, foto, cão e a calculadora de dano com arma e armadura.
- `foto.test.mjs`: enquadrar a foto na ficha, na imagem baixada e no cadastro.
- `xp.test.mjs`: pedir XP, ADM avaliar com itens, missão, rota e invocação usada, cancelar.
- `cozinha.test.mjs`: comprar no balcão, preparar bento e missões das casas.
- `mercadores.test.mjs`: mercadores andando no mapa, banca do dia e compra.
- `venda-mercador.test.mjs`: vender item ao mercador, na loja e nas carroças, e as contas conferidas pelo banco.
- `rotas.test.mjs`: bentos por km, encontros no caminho e a lista para a ADM.
- `nitido.test.mjs`: pintura nítida do mapa mundi, baixando só o que está na tela.
- `tela-cheia.test.mjs`: tela cheia do mapa no computador e no celular.
- `leituras.test.mjs`: quantas leituras cada página gasta, para não estourar a cota grátis.
- `submundo.test.mjs`: Fama, contratos com prêmio preso, prazo, traição, entrega de item e julgamento da ADM.
- `agiotagem.test.mjs`: pedir ryous ao Top 5, ofertas com dinheiro preso, garantia, atraso, calote e o que o banco recusa.
- `territorios.test.mjs`: territórios de bandidos: espionar, atacar, texto da cena, posse, colheita da semana, limpeza e os avisos.
- `errantes.test.mjs`: clãs errantes sem base, conselheiros e a casa perdida reaberta como ruína.
- `bairros.test.mjs`: moradia dos clãs globais no bairro neutro da região.
- `top5.test.mjs`: Top 5 da ficha, com o clã separado do nome.
- `descricoes.test.mjs`: Ficha 360° da Wiki com a descrição inteira do jutsu.
- `busca.test.mjs`: busca do início da Wiki (plural, acento, palavras curtas, mais próximo).
- `armadilhas.test.mjs`: cadastrar armadilha na ficha, marcar na cena, a ADM aprovar ou pedir ajuste, e o que o banco recusa.
- `icones.test.mjs`: o desenho de cada local no mapa mundi, sem moldura.
- `regras.test.mjs`: o que o banco precisa recusar.

Rode antes de publicar qualquer mudança em `firestore.rules`, na loja ou no cadastro.
