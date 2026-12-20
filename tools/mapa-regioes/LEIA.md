# Regiões do mapa mundi (reset de 20/12/2026)

Substitui `tools/craft/gerar-zonas.py` e `montar-zonas-json.py` (versão de 22 regiões).

Regra do usuário: regiões só em terra, 3 por categoria (Fogo, Água, Vento, Relâmpago, Pedra, Errante),
tamanhos variados; o mar é uma região só, contínua (`mar-grande`, categoria `mar`, sem região dominante).
O `mar-grande` tem furos: os anéis da terra entram em `poligonos` e o teste de ponto é par-ou-ímpar.

Ordem (Python com numpy, scipy, shapely e Pillow):

    python3 mascara-terra.py assets/ninja-world-map.png terra.npy terra.jpg
    python3 gerar-regioes.py terra.npy regioes.json assets/ninja-world-map.png previa.jpg
    python3 gerar-clas-pontos.py regioes.json tools/clas/planilha.json clas-pontos.json previa.jpg previa-clas.jpg
    python3 montar-dados.py regioes.json clas-pontos.json .

`montar-dados.py` grava `data/zonas-mundo.json` (com `clas_pontos`), refaz as faixas de `data/coleta-mundo.json`
(move para dentro da região certa os locais/minas que ficaram fora) e troca os mares antigos por `mar-grande` em `data/oficios.json`.
As trocas de lugar de clãs pedidas pelo usuário (Sabaku↔Rinha, Kidomaru↔Clã Ē, Terumi↔Hoshigaki) e os bloqueados ficam no `montar-dados.py`.

Reset das vilas: `node tools/reset-mapa/resetar-vilas-pc.mjs` (lista) e `--apagar` (backup em ~/shogun-backups e apaga; Hinode fica).
