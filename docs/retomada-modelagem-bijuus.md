# Retomada da remodelagem das nove bijuus — Shogun Jidai

**Sessão pausada a pedido do usuário em 20/12/2026.** Aguardar a solicitação explícita para continuar. O projeto 3D não recebeu alterações nesta tentativa de reconstrução. As versões anteriores continuam no projeto, inclusive as mudanças locais ainda não commitadas, e são visualmente reprovadas pelo usuário.

## Objetivo e critérios de aceite

Criar nove bestas mitológicas de fantasia japonesa, com as proporções, silhuetas e riqueza de detalhes das ilustrações fornecidas pelo usuário. São 18 manifestações (física e chakra) com a mesma geometria e anatomia por criatura. Usar malha 3D real e inspecionar de frente, perfil, costas e 3/4. A aparência precisa alcançar a direção artística das referências, com rosto e olhos expressivos, volumes musculares, pelos em mechas modeladas, escamas e placas de armadura sobrepostas, chifres, garras, adornos e caudas com formas bem definidas. Contagem de caudas exata, inclusive as ocultas por perspectiva. O usuário reprovou duas vezes o resultado procedural simplificado; evitar repetir esse caminho como solução visual definitiva.

Forma física com materiais e mapas PBR adequados. Forma chakra com energia semitranslúcida, brilho localizado, marcas emissivas e partículas discretas. Manter identidade, silhueta, proporções, chifres, membros, caudas e animações durante a transformação. A cor da energia deve seguir as referências por besta. Não usar brilho excessivo para mascarar falhas da geometria.

## Referências preservadas

As cinco imagens originais estão na pasta [bijuus-referencias](bijuus-referencias/), para que a retomada não dependa da pasta temporária do Windows. Cada prancha de três criaturas tem a forma sólida à esquerda e a forma chakra à direita.

- [1 a 3](bijuus-referencias/01-03-tanuki-gata-tartaruga.png)
- [4 a 6](bijuus-referencias/04-06-macaco-corcel-lesma.png)
- [7 a 9](bijuus-referencias/07-09-besouro-touro-raposa.png)
- [Raposa, detalhe](bijuus-referencias/09-raposa-detalhe.png)
- [Tanuki, detalhe](bijuus-referencias/01-tanuki-detalhe.png)

| Caudas | Criatura e direção artística | Movimento específico |
|---|---|---|
| 1 | Tanuki robusto, focinho pontudo, duas pontas altas na cabeça, armadura terracota facetada em camadas e uma cauda larga em escudo com espiral | Passos pesados, cauda poderosa, areia |
| 2 | Gata espectral azul-escura, anatomia felina, dentes de sabre, juba detalhada, ornamentos turquesa e duas caudas de pelo | Movimento felino ágil, coluna flexível, chamas azuis e caudas independentes |
| 3 | Tartaruga/reptil aquático massivo, armadura de pedra, corais, placas e três caudas em forma de nadadeira | Locomoção reptiliana pesada, energia aquática |
| 4 | Gorila de magma, pelo vermelho, musculatura, chifres, placas escuras com fissuras alaranjadas e quatro caudas com pontas de rocha | Movimento de primata, batidas no peito, brasas |
| 5 | Corcel branco, crina escultural, chifres longos curvos, douramento e cinco caudas ondulantes | Galope elegante, saltos, movimento de cabeça |
| 6 | Lesma/espírito violeta nacarado, corpo baixo orgânico, duas antenas, membranas e seis caudas flexíveis | Contrações e rastejo orgânicos, antenas articuladas |
| 7 | Besouro verde jade, pinças crescentes, armadura quitinosa, seis pernas, asas funcionais e sete caudas articuladas em lâminas | Marcha de inseto, voo, pairar, manobras aéreas |
| 8 | Touro/polvo violeta com grandes chifres curvos, juba branca, ornamentos, oito tentáculos com ventosas | Passos bovinos pesados, investidas, tentáculos independentes |
| 9 | Raposa majestosa marrom-avermelhada e branca, orelhas altas, focinho esculpido, mechas de pelo, armadura e adornos dourados, nove grandes caudas com mechas brancas e padrões dourados | Corrida ágil, saltos, orelhas alertas, movimento fluido independente das nove caudas |

## Código e modelos que já existiam antes desta tentativa

Projeto principal: `C:\Users\Jarvis\Desktop\Projetos\shogun_jidai` (onde fica esta anotação). Projeto WebGL/Three.js: `C:\Users\Jarvis\Desktop\Projetos\shogun_jidai_3d`.

- `src/combat/bestas-visual.ts`: modelagem procedural anterior, rejeitada visualmente.
- `src/combat/bestas-animacao.ts`: biblioteca de clipes e movimento por espécie.
- `scripts/exportar-bestas.ts`: exportação de GLB com rig, pesos, animações e materiais.
- `src/combat/bijuu.ts` e `src/player.ts`: integração anterior com o jogo.
- `public/models/bestas/`: 18 GLB, texturas e `manifesto.json` com informações de caudas, ossos e clipes.
- `temp/visual-bestas-glb.html` e `.ts`: galeria anterior para inspecionar as duas formas e animações. Quando o Vite estiver ativo na porta 5179: `http://127.0.0.1:5179/temp/visual-bestas-glb.html`.
- Há também alterações locais preexistentes em `src/combat/espiritos-glb.ts`, `src/espiritos-viewer.ts`, `public/models/espiritos/`, `espiritos.html`, `.claude/` e `temp/`. Preservar o trabalho local. Nenhum dos GLB existentes foi substituído nesta sessão.

## Reconstrução efetivamente executada nesta tentativa

O computador tem uma NVIDIA RTX 2060 SUPER de 8 GB, com aproximadamente 6,8 GB livres na GPU durante os testes, 16 GB de RAM e Windows. Não havia Blender nem ferramenta 3D generativa instalada.

Instalado um ambiente isolado em `%LOCALAPPDATA%\Shogun3D-Reconstruction` (`C:\Users\Jarvis\AppData\Local\Shogun3D-Reconstruction`), com Python 3.11 através de uv, PyTorch 2.7.1 CUDA 12.8 (GPU verificada), TripoSR, rembg/u2net, scipy, scikit-image, trimesh, xatlas, moderngl e fast-simplification. Todo o processamento das imagens ocorreu localmente. As fontes públicas e os pesos dos modelos foram baixados. Nenhuma API paga ou conta externa foi usada para reconstruir as referências.

- `TripoSR/`: repositório baixado de https://github.com/VAST-AI-Research/TripoSR
- `weights/`: `config.yaml` e `model.ckpt`, download completo de aproximadamente 1,6 GB.
- `segmentation/u2net.onnx`: modelo local de remoção de fundo, download completo.
- `reconstruct.py`: separa pranchas, remove o fundo, gera malha em resolução 256, usa scikit-image para marching cubes em vez da extensão CUDA nativa, exporta GLB com cores por vértice. Atualmente lê as imagens originais em `%TEMP%`, alterar o mapa de fontes para a pasta de referências preservadas se os temporários não existirem.
- `preview.py`: renderiza quatro ângulos dos GLB com moderngl e verifica contagem de faces.
- `crops.png`: montagem das nove imagens recortadas.
- `results/raposa-input.png`, `results/tanuki-input.png`: entradas com fundo cinza e segmentação adequada.
- `results/raposa-raw.glb`: 56.055 vértices, 112.102 faces.
- `results/tanuki-raw.glb`: 34.357 vértices, 68.706 faces.
- `results/raposa-angles.png`, `results/tanuki-angles.png`: evidência visual real renderizada das malhas de teste em quatro ângulos.

**Resultado visual da primeira reconstrução:** a raposa apresenta caudas fundidas, perda de feições do rosto, textura borrada e deformação nas vistas laterais e traseiras. O tanuki tem chifres, placas, patas e ornamentos pouco definidos e cobertura de cor grosseira. Esses protótipos são apenas ensaios de reconstrução; não possuem rig, materiais PBR completos nem correspondem ao nível de referência. Não devem ser promovidos ao jogo como modelos finais. As outras sete bestas e as formas chakra ainda não foram reconstruídas por este método, porque o primeiro teste não alcançou a qualidade solicitada.

## Segunda abordagem iniciada e pausada

Baixado o repositório `Hunyuan3D-2/` de https://github.com/Tencent-Hunyuan/Hunyuan3D-2. O objetivo era avaliar o gerador de geometria Hunyuan3D-2mini Turbo, que tem uma abordagem de difusão mais recente e é anunciado como viável em GPUs de menor VRAM. A síntese completa de textura demanda mais memória que a disponibilidade atual. A licença aplicável também deverá ser conferida antes de incorporar resultados a um RPG eventualmente comercial.

- `hy-weights/hunyuan3d-dit-v2-mini-turbo/config.yaml`: completo.
- `hy-weights/hunyuan3d-dit-v2-mini-turbo/model.fp16.safetensors`: download interrompido a pedido do usuário, 642.211.840 bytes de um total esperado de 3.822.584.202 bytes. Validar retomada e integridade do arquivo. Não foi feita inferência Hunyuan ainda.
- Nenhuma dependência adicional do Hunyuan foi instalada. Em nova sessão, testar compatibilidade de `diffusers`, `transformers`, `pymeshlab`, `accelerate` e configuração de offload para CPU, considerando a memória disponível. Não quebrar o ambiente TripoSR desnecessariamente. A versão escolhida e exemplo oficial: https://github.com/Tencent-Hunyuan/Hunyuan3D-2/blob/main/examples/faster_shape_gen_with_flashvdm_mini_turbo.py.
- Não há processo de download ou reconstrução aberto. O download Hunyuan foi cancelado com Ctrl+C. A retomada depende do usuário pedir para continuar.

## Plano técnico quando houver autorização para retomar

1. Verificar espaço em disco, GPU e RAM. Concluir/validar o download do novo modelo. Testar reconstrução de geometria pela raposa e tanuki em primeiro lugar e inspecionar as malhas de todos os lados. Para a entrada Hunyuan, preservar `RGBA` correto a partir do recorte original com rembg.
2. Avaliar se a qualidade do volume e anatomia é suficiente. Se o gerador de visão única continuar fundindo caudas ou omitindo membros, considerar reconstrução multivista e/ou escultura e retopologia em Blender. Gerar bases com vistas coerentes do mesmo animal e corrigir anatomia manualmente. A automação existente não comprovou capacidade de obter o acabamento exigido. A referência visual é o critério, não a quantidade de faces.
3. Produzir materiais PBR com UV, mapas de cor, normais e roughness apropriados. Para pelo, combinar mechas volumétricas que definem o contorno, detalhes e materiais eficientes. Para placas, chifres e garras, separar volumes onde necessário, manter detalhes e padrões dourados. Evitar projeções de textura que escondam deformações. Validar principalmente cabeça, focinho, olhos e patas.
4. Criar/ajustar esqueleto anatômico com caudas separadas, cadeias de ossos por cauda e pesos adequados. Aproveitar os clipes e API existentes quando a geometria permitir, transferindo ou refazendo o rig conforme necessidade. Testar deformações antes de integrar.
5. Usar exatamente a mesma geometria e rig na forma física e chakra. Alterar material, emissividade, transparência controlada, efeitos e transição. Testar rig e anatomia em ambas.
6. Repetir para as outras sete criaturas quando a abordagem realmente entregar o nível visual pedido. Exportar cada modelo em GLB/glTF 2.0, otimizar malhas, texturas e custo de renderização para Three.js, testar clipes e mecânica normal no jogo. Manter novos arquivos separados até aprovação visual.

## Biblioteca de animações solicitada pelo usuário

Repouso com respiração e piscar; andar; correr; saltar; aterrissar; virar à esquerda/direita; rugir; ataque físico; ataque de cauda; defesa; carregar chakra; explosão espiritual; receber dano; queda; recuperação; invocação; desaparecimento; transição físico para chakra e chakra para físico. Para o besouro, voar e pairar. Para o gorila, batida no peito. Loops suaves, transições naturais, distribuição de peso, animações secundárias e caudas independentes. A intensidade do chakra deve aumentar durante golpes, rugidos e carregamento e retornar gradualmente ao repouso.

**Estado final:** tarefa pausada, nenhuma versão nova aprovada, nenhuma substituição no runtime. Os arquivos intermediários e as referências originais permanecem disponíveis para retomar depois.
