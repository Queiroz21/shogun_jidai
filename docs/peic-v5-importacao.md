# P.E.I.C. v5 · Base do NotebookLM

A avaliação exibida no painel da staff vem de `jutsus_peic_v5_completo.json`, dentro de `database_jutsus_peic_v5_shogun_jidai.zip`. A importação vincula o nome do jutsu ao ID publicado na Wiki e usa os aliases revisados no importador para os títulos que diferem. O ID do NotebookLM fica visível no painel para rastreio.

Rank, total, pilares, gatilho e parâmetros de RPG são lidos do pacote. A unidade de exibição é **CH**. Quando os quatro pilares não somam o total informado, o painel registra a divergência e exibe ambos os dados. A recomendação é armazenada na coleção privada `wiki_jutsu_peic`. A ficha pública e o Rank salvo pela staff usam seus próprios campos.

Para reimportar, gere uma saída fora do repositório com `python -B tools/import-wiki-peic-v5.py <ZIP> <JSON privado>`. Confira o número de correspondências antes de executar `node tools/publish-wiki-peic.cjs <JSON privado> <pasta firebase-tools>`.
