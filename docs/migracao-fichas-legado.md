# Migração das fichas legado

O estado da ficha é determinado pelo seu **modelo de atributos**, e não pela data em que ela foi criada.

- Ficha com o mapa `atributosBase` usa o modelo novo e recebe `progressionStatus: "active"`.
- Ficha sem `atributosBase` usa o molde antigo e recebe `progressionStatus: "legacy_frozen"`.
- Uma ficha legado permanece disponível para consulta, mas não recebe XP, nível, pontos, atributos ou Skills.
- Fichas novas são criadas com `atributosBase` e `progressionStatus: "active"`.
- As regras do Firestore recusam atualizações no documento legado congelado.

O script é reconciliador: ele também reativa uma ficha do modelo novo que tenha sido marcada incorretamente como legado e remove os metadados de congelamento dela.

## Execução

Primeiro execute a prévia:

```powershell
node tools/freeze-legacy-fichas.cjs <firebase-tools-root>
```

Confira a separação entre modelos novos e antigos e aplique:

```powershell
node tools/freeze-legacy-fichas.cjs <firebase-tools-root> --apply
```

Cada gravação usa a data de atualização do documento como precondição. Se uma ficha mudar entre a leitura e a escrita, a operação falha em vez de sobrescrever a alteração concorrente.
