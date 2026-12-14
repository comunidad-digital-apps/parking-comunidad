# Registro actualizado de PR y decisiones de backlog

**Corte: 14/12/2026, posterior al PR #162.** Solo documentación. Los cierres indicados son recomendaciones si el PR sigue abierto; ningún PR se cierra ni fusiona desde este documento.

| PR | Estado verificado | Decisión |
|---|---|---|
| [#125](https://github.com/floresderiviera/parking-comunidad/pull/125) · promoción antigua | **CERRADO SIN MERGE** | No reabrir, sustituido por promociones selectivas. |
| [#148](https://github.com/floresderiviera/parking-comunidad/pull/148) · SQL comentarios | **CERRADO SIN MERGE** | No aplicar SQL automáticamente; T03 revisará contrato remoto en modo lectura. |
| [#162](https://github.com/floresderiviera/parking-comunidad/pull/162) · documentación PRO | **FUSIONADO** | Dossier publicado en main. |
| [#41](https://github.com/floresderiviera/parking-comunidad/pull/41) · backups Mac/iCloud | **ABIERTO/DRAFT** | **Candidato a cerrar SIN MERGE**: estrategia del responsable es Google Drive. No instalar copia iCloud ni borrar ficheros existentes. |
| [#10](https://github.com/floresderiviera/parking-comunidad/pull/10) · Compliance v2 | **ABIERTO/DRAFT** | Candidato a cerrar SIN MERGE, conservando el diseño hasta revisión de scoring T03. |

## T01 · Backup Google Drive, no iCloud
En la captura de PRO, la herramienta ROOT informa «BACKUP OK», última copia 14/12/2026 03:33, retención 30 días y «Automático NO INSTALADO». Se debe investigar programación, cobertura y restaurabilidad del **sistema Drive existente** antes de considerarlo asegurado. La iniciativa iCloud ya no pertenece al backlog activo.

## Cierre administrativo
Cuando se autorice cerrar #41/#10: comentar motivo y documento que lo sustituye, cerrar **sin merge** y conservar la referencia histórica; no borrar copias, ramas, scripts ni datos automáticamente. No ejecutar migraciones o acciones sobre PRO por cerrar PR.
