# Operación, despliegues y recuperación de PRO

**Alcance:** procedimientos apoyados en GitHub de `main@85238ad2`, sin ejecutar operaciones externas.

## Enlaces y ramas
| Entorno | Fuente | URL |
|---|---|---|
| PRO | `main` | https://floresderiviera.github.io/parking-comunidad/ |
| PRE | `supabase-poc` | https://floresderiviera.github.io/parking-comunidad/preproduccion/ |
| Backend común | Supabase remoto único | Configuración fuera de este dossier; no publicar credenciales |

## Cadena de publicación
1. Preparar PR acotado y revisar diff para impedir cambios de SQL, Edge, Cron, Auth o Storage no aprobados.
2. En frontend ejecutar en CI `npm ci`, `npm test`, `npm run check:frontend`, `npm run build:vite`, pruebas específicas de la mejora. Para release selectivo usar `.github/workflows/release-pre-pro-frontend.yml`.
3. Revisión funcional en PRE y autorización explícita para fusionar a `main`.
4. El push sobre `main` dispara `Deploy Parking Comunidad`: construye **main y supabase-poc**, sube un único artefacto de Pages y publica.
5. `Smoke Pages` comprueba ambas URLs, HTML, CSS, JS, ESM y scanner. El smoke **no** demuestra autorización por roles ni decisiones en base de datos.
6. Comprobar la regresión autenticada si sus secretos están configurados y el job no fue omitido; de lo contrario registrarlo como pendiente.
7. Validar visualmente móvil/desktop, permisos básicos y descarga PDF con datos existentes sin nuevas escrituras de prueba.

**Última ejecución verificada:** Deploy [#49301683293](https://github.com/floresderiviera/parking-comunidad/actions/runs/49301683293) SUCCESS y Smoke [#49301905145](https://github.com/floresderiviera/parking-comunidad/actions/runs/49301905145) SUCCESS, commit `85238ad2`. La regresión PRE autenticada de ese smoke quedó **SKIPPED**, no certificada.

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
- Corte documental más reciente disponible (14/12, **no consulta en vivo**): 79 despachos `sent` con ID de proveedor; 19 cierres antiguos retenidos por decisión expresa; `6610MGS` requiere conciliación manual por HTTP 520; otra creación histórica `7396KRH` no debe enviarse retrospectivamente. Mantener todos esos bloqueos.
- Comprobaciones permitidas: lectura de configuración publicada, versión remota, registros de ejecución y estados de colas, siempre sin liberar, reintentar o modificar destinatarios.
- ADMIN no dispone de permiso para correos de prueba. ROOT debe requerir una decisión explícita, con destinatario y contenido revisados, si una prueba futura llegara a autorizarse.
- Los emails no se reenvían automáticamente al cerrar un caso por comentario o regularización salvo un diseño de F06/F07 aprobado.

## Backups y recuperación
- En `main` aparecen una vista ROOT de «Backup», una Edge `parking-backup` y el puente legado; su presencia **no certifica** copias reales, frecuencia, retención ni capacidad de recuperación.
- El PR [#41](https://github.com/floresderiviera/parking-comunidad/pull/41) ofrece un backup **local cifrado en Mac/iCloud** con `pg_dump`, exportación Auth/Storage, manifiestos, controles offline y un test sintético de PostgreSQL. Está DRAFT, es divergente y NO está instalado por este proyecto.
- Brechas conocidas del PR: restore integral de Supabase Auth/OAuth/configuración no demostrado; sincronización remota final de iCloud no probada; dependencia de Mac encendido, Keychain y conectividad. El test de restore PostgreSQL sintético no sustituye un ensayo de desastre en entorno aislado.
- Antes de activar: inventario de activos/tablas/buckets, cifrado con claves protegidas, prueba de restauración verificable de base/archivos, definición de RPO/RTO y monitorización de errores. No borrar backups previos.

## Seguimiento de cambios
- Mantener `docs/production/README.md` como índice del estado vigente y los documentos `docs/releases/` como historia inmutable de cada promoción.
- En cada PR incluir alcance funcional, riesgos, migraciones/no migraciones, evidencias de CI, prueba humana, rollback y referencia al documento vigente.
- No ejecutar consultas remotas, migraciones ni envíos a raíz de actualizar documentación.
