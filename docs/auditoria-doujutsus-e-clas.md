# Auditoria inicial de Dōjutsu e clãs

## Resultado

| Dōjutsu cadastrado | Tamanho atual | Clã relacionado | Estado do vínculo |
|---|---:|---|---|
| Byakugan | 25 Skills | Hyūga | Explícito; começa com 1 ponto |
| Sharingan | 29 Skills | Uchiha | Explícito; começa com 1 ponto |
| Ketsuryūgan | 8 Skills | Chinoike | Relação temática existente, mas vínculo do olho não está explícito no cadastro do clã |
| Akagan | 9 Skills | Ranmaru | O clã existe na planilha de origem, porém está bloqueado e ausente do cadastro ativo |

## Problemas encontrados

1. O Sharingan ainda referencia o requisito antigo inexistente `moldar_chakra`; deve usar o novo bloco de Molde indicado pela técnica.
2. Chinoike possui a passiva Ilusão de Sangue, mas o cadastro não declara formalmente que concede acesso ao Ketsuryūgan.
3. Akagan possui origem Ranmaru na planilha, mas o clã está bloqueado e não foi migrado para `data/clas.json`; a árvore não pode ficar comprável sem essa validação.
4. Os custos atuais não possuem paridade: Akagan 9, Ketsuryūgan 8, Byakugan 25 e Sharingan 29 Skills.
5. Os quatro ramos precisam separar ativação ocular, percepção, técnicas de combate, Genjutsu e culminações.

## Decisão provisória de acesso

- Hyūga recebe `doujutsuAccess: ["byakugan"]` e 1 ponto inicial somente na ativação.
- Uchiha recebe `doujutsuAccess: ["sharingan"]` e 1 ponto inicial somente na ativação.
- Chinoike deve receber `doujutsuAccess: ["ketsuryuugan"]`; decidir depois se começa com ponto ou apenas com acesso.
- Ranmaru deve receber `doujutsuAccess: ["akagan"]` quando o clã for revisado e desbloqueado. Até lá, Akagan permanece restrito a evento/administração.

O acesso libera a compra; não concede automaticamente estágios, Mangekyō, técnicas exclusivas ou domínio completo.

## Ordem recomendada antes do Mental

1. Byakugan, por possuir vínculo claro e depender de Juuken/Tenketsu.
2. Sharingan básico, separando os três tomoe de Mangekyō e técnicas únicas.
3. Ketsuryūgan, cruzando sangue e Genjutsu com as regras de Yin que serão fechadas no Mental.
4. Akagan/Ranmaru, depois de revisar a passiva vazia, o motivo do bloqueio e sua identidade própria sem copiar os outros olhos.

## Escopo da revisão atual

1. Revisar todo o Byakugan: núcleo, percepção, Tenketsu, Jūken e culminações.
2. Revisar o Sharingan do Primeiro ao Terceiro Tomoe e fechar os requisitos de acesso ao Mangekyō.
3. Preparar a parte perceptiva do Ketsuryūgan.
4. Fechar a árvore Mental/Yin e então concluir os efeitos mentais do Sharingan e do Ketsuryūgan.
5. Revisar o Akagan somente depois de decidir a disponibilidade do clã Ranmaru.

O Ketsuryūgan pode ter sua parte perceptiva preparada agora, mas sua parte de Genjutsu só deve ser finalizada junto da árvore Mental/Yin.
