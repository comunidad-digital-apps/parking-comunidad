# Backlog acordado y depurado — Parking Comunidad

**Actualizado al 14/12/2026, posterior al PR #162.** Fuente de código frontend: `main@b352da93f241afe968285611afa4deb41268d714`. Las decisiones proceden de la revisión del responsable; F06/F07 siguen como diseño, **no están activadas**. Los tests de performance y el inventario real de Supabase todavía están pendientes.

## Cerradas y no reabrir sin regresión
| ID | Entrega | Estado |
|---|---|---|
| F01 | Selección de elementos filtrados | Validada en PRO (#156) |
| F02 | Filtros en móvil | Validada en PRO (#156) |
| F03 | Inicio → Avisar permanencia/viaje/avería | Validada en PRO (#160/#161) |
| F04 | Buscar matrícula desde escáner QR | Validada en PRO (#157–#161) |
| F05 | Dos botones CONTROL sobre dock móvil | Validada en PRO (#159/#161) |
| D01 | Dossier de producción y backlog | PR #162 fusionado |

## Nuevas prioridades aceptadas o en revisión
| Orden | ID | Iniciativa | Alcance concreto | Decisión |
|---|---|---|---|---|
| P0 | **F07.1** | Respuestas propietario/ADMIN en incidencia | Mensajes auditables, lectura autorizada, sin alterar puntaje o cierre | **DESARROLLAR** |
| P0 | **T05** | Auditoría de tiempos, redundancias y funciones obsoletas | Medir primero; optimizar dashboard, incidencias, propietario y gestión; [plan detallado](RENDIMIENTO_SIMPLIFICACION.md) | **AÑADIDA / ALTA** |
| P0 | **T01** | **Backups en Google Drive** | Verificar copia de 14/12, por qué «Automático: NO INSTALADO», cobertura de DB/Auth/Storage, programación, recuperación y alertas | **GOOGLE DRIVE, no iCloud** |
| P1 | **F06.1** | Detección ya existente | Comprobar coincidencia de matrícula posterior y eventos de último QR vs búsqueda, fecha y vínculo; NO reconstruir | **VALIDAR / REUTILIZAR** |
| P1 | **F06.2** | **Proponer** regularización/cierre | Días configurables, ON/OFF, evidencias, previsualización, decisión y puntuación a cargo de ADMIN; **sin autocierre** | **DESARROLLAR** |
| P1 | **F08** | Resolución conjunta asistida | Selección de varios expedientes, previsualización individual de acción/score, un cierre por incidencia con PDF/auditoría | **DESARROLLAR** |
| P1 | **T03** | Revisión de permisos y scoring | Permisos reales por rol, snapshots SQL/JS, atribución histórica, exclusiones y cambios de estado | **AUDITAR** |
| P1 | **F07.2** | Recordatorios y alertas por reiteración | Definir plazos, deduplicación, pausas tras respuesta, agrupación, avisos internos primero | **DISEÑAR; EMAIL OFF** |
| P2 | **D02** | Manuales y capturas/ilustraciones | Comparación con la UI real de PRO ES/EN; coherencia del visor | **MANTENER** |
| P2 | **T04** | Fotografías huérfanas | Inventario read-only Storage/`file_objects`; sin borrado automático | **DIAGNOSTICAR** |

## Retiradas o pospuestas explícitamente
- **T02 (`6610MGS`)**: seguimiento puntual retirado del backlog activo por decisión del responsable. **No implica desbloquear, reencolar ni enviar correo histórico**.
- **D03 («No identificada» en nuevo PDF)**: sin valor suficiente para una tarea propia; retirado. No regenerar PDFs antiguos.
- **iCloud/Mac backup (PR #41)**: descartado como estrategia objetivo; se continuará con el backup actual hacia **Google Drive**. Recomendar cierre sin merge de #41 tras decisión administrativa; no borrar sus artefactos, claves o copias preexistentes.
- **Compliance v2 (#10)**: no activar ni fusionar motor paralelo; analizar reglas actuales y solo retomar ideas útiles cuando se apruebe política F06/F07.
- Sellado documental adicional, regeneración de PDFs históricos, suspensión automática de vehículos/mandos, emails masivos o autocierre por QR/alta: **no desarrollar en esta fase**.

## Dependencias y orden de implementación
1. Preparar F07.1 con diseño de historial, roles y permisos; prueba de integración **aislada** antes de cualquier migración sobre backend compartido.
2. En paralelo, **T05.0** diagnóstico reproducible de latencias sin escrituras y **T01** inventario del backup Google Drive; atender el aviso «Automático: NO INSTALADO».
3. **T03** revisar reglas SQL remotas y roles en modo lectura; comprobar F06.1 existente.
4. **T05.1–T05.4** optimizaciones por PR pequeño, sin modificar datos; primero propietario, dashboard y listados.
5. **F06.2** panel de propuestas y configuración desactivada por defecto, sin cierre automático.
6. **F08** asistente de resolución conjunta bajo confirmación y snapshots.
7. **F07.2** alertas internas y, solo tras aprobación específica, recordatorios/salidas por correo.
8. **D02/T04** mantenimiento periódico y verificación de manuales/fotos.

## Estado real de PR (consultado 14/12)
| PR | Estado | Acción de backlog |
|---|---|---|
| [#41](https://github.com/floresderiviera/parking-comunidad/pull/41) | ABIERTO DRAFT | Candidato a **cerrar SIN MERGE** por decisión Google Drive |
| [#10](https://github.com/floresderiviera/parking-comunidad/pull/10) | ABIERTO DRAFT | Candidato a cerrar SIN MERGE, preservar análisis |
| [#125](https://github.com/floresderiviera/parking-comunidad/pull/125) | CERRADO SIN MERGE | No reabrir |
| [#148](https://github.com/floresderiviera/parking-comunidad/pull/148) | CERRADO SIN MERGE | No aplicar SQL automáticamente; comprobar remoto cuando se audite |
| [#162](https://github.com/floresderiviera/parking-comunidad/pull/162) | FUSIONADO | Documentación PRO en `main` |

## Criterios transversales
- PRE y PRO comparten la misma base de datos. No pruebas con escrituras ficticias, altas de prueba, mails ni migraciones sin autorización.
- F06 propone, **no cierra**. La corrección rápida no borra el hecho ni sus evidencias; ADMIN decide actuación, puntos y PDF.
- Una búsqueda de matrícula no equivale a escanear QR, y un vehículo registrado hoy no prueba la vivienda/propietario en el hecho original.
- Versionar reglas, comparar resultados de scorer v1 y RPC remota, no reescribir snapshots históricos.
- Para T05 medir la latencia **antes** de optimizar, e impedir regresión de autorizaciones, documentos, históricos o funciones usadas.

Referencias: [estado de PRO](README.md) · [diagnóstico de rendimiento](RENDIMIENTO_SIMPLIFICACION.md) · [diseño F06/F07](DISENO_F06_F07.md) · [operación/backups](OPERACION_Y_RECUPERACION.md).
