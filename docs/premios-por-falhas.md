# Premiar uma ficha pelo nome

Na raiz do projeto, rode primeiro sem `--aplicar` para conferir a ficha, o clã e os saldos. O nome precisa encontrar **uma única ficha ativa**. Use um `--evento` novo em cada recompensa; ele impede crédito duplicado.

```powershell
node tools/fichas/premiar-por-nome.mjs --nome "Shimoni" --xp 150 --ryous 5000 --motivo "Reporte de falha grave de compra de Skill bloqueada" --evento bug-skill-bloqueada-shimoni-2026 --apelido-privado "Bruno vinicius"
```

Se houver mais de uma ficha ativa com o mesmo nome, acrescente `--ficha ID` depois de conferir a conta vinculada. Fichas legadas congeladas são ignoradas. Se a prévia estiver correta, repita com `--aplicar` no final. O comando atualiza XP, nível, pontos de habilidade ganhos por nível e ryous; cria um registro em `xp_logs`, uma notificação visível em **Solicitar XP** e um backup local em `~/shogun-backups/`. O apelido privado fica em `admin_ficha_aliases`, acessível só à administração; nunca entra na ficha pública nem na notificação.

## Recompensas por reporte de falha

| Gravidade | Exemplo | XP | Ryous |
| --- | --- | ---: | ---: |
| Parou tudo | Exploração, progressão ou segurança do jogo comprometida para todos | 150 | 5.000 |
| Crítica | Exploração de compra, recursos, permissões ou progressão com grande impacto | 100 | 3.000 |
| Mediana | Funcionalidade importante falha, mas há alternativa | 50 | 1.500 |
| Simples | Erro localizado de interface ou fluxo | 20 | 500 |
| Textual ou lógica | Texto incorreto, regra ambígua ou contradição sem exploração ativa | 10 | 250 |
| Melhoria implementada | Sugestão adotada que melhora o jogo | 50 | 1.500 |
| Reporte repetido útil | Confirmação independente de falha já reportada | 20 | 200 |

Classifique pelo **impacto comprovado**, não pela quantidade de mensagens. A descoberta original recebe a faixa da falha; uma confirmação independente e útil da mesma falha recebe a faixa de reporte repetido, uma vez por pessoa. A staff registra o motivo e o evento para auditoria. A tabela pode ser revista antes de virar regra permanente.
