# Migração das fichas legado

As fichas existentes antes da entrada da progressão de **2 pontos de Skill por avanço** passam a ser registros históricos somente para consulta.

- `progressionStatus: "legacy_frozen"` identifica uma ficha congelada.
- Fichas novas são criadas com `progressionStatus: "active"`.
- Uma ficha congelada não recebe XP, nível, pontos, atributos, Skills, itens, Ryous, invocações ou bônus pelo formulário administrativo.
- As regras do Firestore recusam atualizações no documento congelado, inclusive quando tentadas pelo navegador ou por um administrador.
- O histórico permanece legível e a ficha continua disponível na seleção de personagens.

## Execução

Primeiro execute a prévia:

```powershell
node tools/freeze-legacy-fichas.cjs <firebase-tools-root>
```

Confira a lista e aplique exatamente o mesmo conjunto:

```powershell
node tools/freeze-legacy-fichas.cjs <firebase-tools-root> --apply
```

O script usa a data de atualização de cada documento como precondição. Se uma ficha mudar entre a prévia e a gravação, a operação falha em vez de sobrescrever a mudança concorrente.
