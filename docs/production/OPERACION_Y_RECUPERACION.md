# Operación, despliegues y recuperación de PRO

**Alcance:** procedimientos apoyados en GitHub de `main@85238ad2`, sin ejecutar operaciones externas.

## Enlaces y ramas
| Entorno | Fuente | URL |
|---|---|---|
| PRO | `main` | https://comunidad-digital-apps.github.io/parking-comunidad/ |
| PRE | `supabase-poc` | https://comunidad-digital-apps.github.io/parking-comunidad/preproduccion/ |
| Backend común | Supabase remoto único | Configuración fuera de este dossier; no publicar credenciales |

## Cadena de publicación
1. Preparar PR acotado y revisar diff para impedir cambios de SQL, Edge, Cron, Auth o Storage no aprobados.
2. En frontend ejecutar en CI `npm ci`, `npm test`, `npm run check:frontend`, `npm run build:vite`, pruebas específicas de la mejora. Para release selectivo usar `.github/workflows/release-pre-pro-frontend.yml`.
3. Revisión funcional en PRE y autorización explícita para fusionar a `main`.
4. El push sobre `main` dispara `Deploy Parking Comunidad`: construye **main y supabase-poc**, sube un único artefacto de Pages y publica.
5. `Smoke Pages` comprueba ambas URLs, HTML, CSS, JS, ESM y scanner. El smoke **no** demuestra autorización por roles ni decisiones en base de datos.
6. Comprobar la regresión autenticada si sus secretos están configurados y el job no fue omitido; de lo contrario registrarlo como pendiente.
7. Validar visualmente móvil/desktop, permisos básicos y descarga PDF con datos existentes sin nuevas escrituras de prueba.

**Última ejecución verificada:** Deploy [#49301683293](https://github.com/comunidad-digital-apps/parking-comunidad/actions/runs/49301683293) SUCCESS y Smoke [#49301905145](https://github.com/comunidad-digital-apps/parking-comunidad/actions/runs/49301905145) SUCCESS, commit `85238ad2`. La regresión PRE autenticada de ese smoke quedó **SKIPPED**, no certificada.

## Rollback de interfaz
- Identificar el PR que introdujo el fallo y preparar **revert del commit de merge** sobre `main` mediante PR, sin reescribir `main`, sin `git reset --hard`, y sin copiar indiscriminadamente `supabase-poc`.
- Validar `check:frontend`, Vite, despliegue y smoke. Confirmar que PRE sigue intacta.
- **No revertir SQL/Edge/Storage** por un problema exclusivamente frontend. Si una operación produjo escrituras, la recuperación requiere análisis específico y aprobación.

## Incidencias, fotografías y documentos
- Si el cierre de una incidencia queda confirmado pero falla `uploadIncidentCloseReports`, **no cerrar de nuevo ni recrear el PDF de forma indiscriminada**. Inventariar estado y seguir recuperación autorizada.
- Conservación: no borrar evidencias, fotografías ni documentos oficiales históricos sin inventario y política de retención. La verificación de archivos huérfanos es una mejora separada y de solo lectura.
- El visor web del manual usa fuentes Markdown; las copias PDF y DOCX son archivo histórico. Al cambiar UI, actualizar el Markdown ES/EN y verificar el visor en PRO.
- Las exportaciones XLSX semanales y los registros de versiones se deben tratar de forma idempotente y verificable; no regenerar históricos por una auditoría de documentación.

## Correos, Cron y Resend
- La fuente versionada `parking-notifications/index.ts` de `main` contiene un circuito `MANUAL_ONLY` antiguo; el operador ha documentado funcionamiento de un circuito Resend remoto posterior. **No cambiar la ejecución remota** basándose en esa discrepancia.
- Corte histórico (14/12, **no consulta en vivo**): 79 despachos `sent`, 19 cierres antiguos retenidos, `6610MGS` HTTP 520 y `7396KRH` obsoleta. El responsable **retiró T02** del backlog activo. Eso **no autoriza reenviar ni liberar** los correos históricos bloqueados.
- Comprobaciones permitidas: lectura de configuración publicada, versión remota, registros de ejecución y estados de colas, siempre sin liberar, reintentar o modificar destinatarios.
- ADMIN no dispone de permiso para correos de prueba. ROOT debe requerir una decisión explícita, con destinatario y contenido revisados, si una prueba futura llegara a autorizarse.
- Los emails no se reenvían automáticamente al cerrar un caso por comentario o regularización salvo un diseño de F06/F07 aprobado.

## T01 · Backups en Google Drive y recuperación
**Destino acordado:** Google Drive, mediante la herramienta actual de la pestaña Sistema para ROOT y el puente de Drive. La alternativa Mac/iCloud del PR #41 no se integrará; recomendar su cierre **sin merge**. No eliminar copias ya existentes.

**Captura aportada el 14/12/2026:** último backup **14/12/2026 03:33**, archivo `Parking_Backup_2026-12-14_03-33-52`, «BACKUP OK», retención **30 días** y, de forma importante, **«Automático: NO INSTALADO»**. Es una lectura de pantalla, no una comprobación independiente de integridad, cifrado, cobertura ni programación.

### Pendiente obligatorio
1. Consultar estado `systemBackupStatus` solo lectura y determinar qué programador debería ejecutar las copias y por qué informa NO INSTALADO.
2. Verificar en Drive, con acceso autorizado, presencia de copias recientes, contenido real (base, Auth, Storage: cuáles), integridad, cifrado, tamaños, retención y alertas ante ausencia de ejecución.
3. Definir horario y RPO/RTO y confirmar con evidencia varias ejecuciones, antes de considerar el sistema «automático».
4. Realizar una **restauración aislada** de la cobertura real de archivos y base de datos. No ejecutar restauraciones ni pruebas destructivas en PRO.
5. No pulsar «Ejecutar backup ahora» como si fuera diagnóstico: crea un nuevo archivo y requiere autorización explícita.

**PR #41:** sigue OPEN/DRAFT hasta cierre administrativo. No instalar scripts, Keychain ni LaunchAgent de iCloud y no usar la Mac como requisito para recuperar el parking.

## T05 · Rendimiento y simplificación
Las capturas del 14/12 reflejan **160 operaciones** del navegador: media **1.998 ms**, P95 **4.947 ms**, **70** superiores a 2 segundos. Son tiempos de llamadas end-to-end, NO métricas SQL. Las causas candidatas, orden de trabajo y pruebas están en [T05 — Rendimiento](RENDIMIENTO_SIMPLIFICACION.md). No retirar funciones usadas ni modificar backend a ciegas.

## Seguimiento de cambios
- Mantener `docs/production/README.md` como índice del estado vigente y los documentos `docs/releases/` como historia inmutable de cada promoción.
- En cada PR incluir alcance funcional, riesgos, migraciones/no migraciones, evidencias de CI, prueba humana, rollback y referencia al documento vigente.
- No ejecutar consultas remotas, migraciones ni envíos a raíz de actualizar documentación.

## Atribución funcional ROOT en incidencias/seguimientos — 16/12/2026

**REMOTO informado por operador:** la función `private.parking_incident_actor(uuid)` se sustituyó directamente en el único Supabase de PRE/PRO para registrar el único CONTROL activo de la comunidad cuyo email coincide con el login visible de ROOT. Los usuarios autenticados no ROOT conservan su propio UUID de membresía. No se fusionaron cuentas Auth. El mapeo devolvió una sola correspondencia válida. Se regularizaron exactamente **70 incidencias y 74 seguimientos** históricos del 01–16/12 (hora Madrid), con 0 `created_by` sin autor en las comprobaciones; otros usuarios conservaron sus registros. **No repetir el backfill.**

**CÓDIGO versionado en PR selectivo:** `supabase/migrations/20261216173000_root_incident_followup_actor_control.sql`, con test pgTAP `supabase/tests/042_root_incident_followup_actor_control.sql`. No contiene updates históricos. La función también es utilizada por rutas de cierre (`closed_by`, `resolved_by`); validar dichos consumidores, no asumir que solo afecta a altas. Este es un cambio exclusivamente SQL/documentación, **no** promoción general de PRE a PRO.

**Pendiente:** prueba autenticada de alta y seguimiento ROOT posteriores al cambio, verificación de cierres/solicitudes, reconciliar historial de migraciones remotas antes de cualquier nuevo despliegue. PRE y PRO comparten base: **no ejecutar `db push` ni SQL manual al fusionar**. El estado SQL remoto no queda demostrado solo por GitHub; la evidencia procede de consultas comunicadas por el operador. Los totales del Excel por día necesitan una exportación posterior, pues se observó pasar de 144 a 145 seguimientos.
