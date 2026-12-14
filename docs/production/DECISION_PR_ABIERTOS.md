# Decisión propuesta sobre PR abiertos

**Revisión a 14/12/2026:** cuatro PR abiertos en el repositorio. **Esta auditoría no cierra, fusiona ni borra ramas.** «Cerrar» significa recomendar cierre administrativo con comentario y conservación de referencias, sujeto a confirmación del responsable.

| PR | Estado real | Decisión propuesta | Motivo y condición |
|---|---|---|---|
| [#125](https://github.com/floresderiviera/parking-comunidad/pull/125) · promoción general PRE→main | OPEN/DRAFT, conflictos | **Cerrar ahora, sin merge** | Está superado por #146/#147/#149, #156 y #161; intenta integrar gran volumen de divergencias y podría arrastrar SQL/Edge/Resend. Conservar su discusión como antecedente. |
| [#148](https://github.com/floresderiviera/parking-comunidad/pull/148) · comentarios SQL | OPEN/DRAFT, fusionable | **Cerrar tras una validación read-only** | Comentarios opcionales y fotos ya se comportan bien en el flujo observado, pero falta verificar `pg_get_functiondef` de `close_parking_incident` y `save_parking_incident_followup` contra la propuesta, incluida foto obligatoria/merges. Si el remoto ya satisface el contrato, cerrar como redundante. Si no, extraer corrección mínima y probar en DB aislada; jamás fusionar tal cual sin validación. |
| [#41](https://github.com/floresderiviera/parking-comunidad/pull/41) · backup Mac/iCloud cifrado | OPEN/DRAFT, divergente | **Conservar en espera, no merge** | Alta utilidad. Contiene exportación `pg_dump`, Auth/Storage, cifrado, inventario, Keychain, `launchd` y test PostgreSQL sintético. Requiere revisión de secretos, independencia del Mac, inventario completo, ensayo de restauración real aislada y verificación de sincronización iCloud. Si resulta inviable, cerrar preservando runbook y pruebas reutilizables para alternativa. |
| [#10](https://github.com/floresderiviera/parking-comunidad/pull/10) · Compliance v2 | OPEN/DRAFT, conflictos | **Cerrar como PR de implementación, conservar idea** | Afecta 23 archivos, incluyendo UI, bundle, SQL, RPC y motor de puntuación. Contrasta con el scorer v1 ya vigente y carece de política de transición/aprobación y paridad SQL/JS. Extraer sus criterios útiles (reincidencia, evidencia validada, recuperación) a F06/F07. No borrar la rama hasta conservar el estudio. |

## Valor real por PR
### #125 — cerrado funcionalmente por releases posteriores
**Ningún merge adicional recomendado.** La diferencia PRE/PRO no se resuelve «eligiendo PRE»; sus módulos productivos y backend no deben copiarse a PRO. Registrar «superseded by PR #156/#161», y preservar historial sin reactivar migración.

### #148 — evitar arreglar lo que ya funciona
La prueba funcional no acredita por sí sola el SQL remoto, pero sí reduce la urgencia. Antes de cerrar:
- Leer funciones instaladas y sus dependencias en PostgreSQL remoto **en modo lectura**.
- Validar comentario opcional de cierre y seguimiento, fotografía obligatoria y bloqueo de incidencia absorbida.
- Verificar permisos y tratamiento de valores vacíos.
Si el contrato está satisfecho, cierre por redundancia; no hacer `db push` ni «probar» sobre datos comunes.

### #41 — alta prioridad de negocio, no de merge inmediato
El backup prueba su utilidad solo si **restaura** y no depende de la suerte de una única máquina. Mantener el trabajo como candidato de hardening, no considerarlo infraestructura operativa hasta un simulacro aislado con comprobación PostgreSQL, Storage y plan de Auth/identidades. Establecer quién lo supervisa y detecta fallos.

### #10 — evitar dos versiones oficiales del puntaje
Las pruebas de motor aislado no bastan para soportar una transición de índice vivo con snapshots históricos. Preferible diseñar primero cierres «Datos corregidos» vs. actuaciones confirmadas y posible reiteración a 90 días. Después, solo si se justifica, nuevo PR pequeño con simulación y paridad SQL.

## Cómo cerrar administrativamente cuando se autorice
1. Dejar un comentario con motivo («superado», «redundante verificado», «diseño archivado»), PR/release que lo sustituye y evidencia.
2. Cerrar el PR **sin merge**; no eliminar la rama inmediatamente ni tocar datos, mensajes, migraciones o documentos históricos.
3. Mantener abierto #41 hasta auditoría técnica o decisión expresa de sustitución.
4. Reflejar en [Backlog priorizado](BACKLOG_PRIORIZADO.md) la decisión y fecha, sin declarar verificado lo que no se ha probado.

## No hay otros PR abiertos verificados en este corte
Los PR #156, #160 y #161 están cerrados por merge y publicados, no son pendientes. Un nuevo PR únicamente documental no implica cambio de reglas ni despliegue de backend.
