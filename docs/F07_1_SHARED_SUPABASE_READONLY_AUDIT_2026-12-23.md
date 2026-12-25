# F07.1 — Auditoría de la base compartida PRE/PRO (23/12/2026)

**Propósito:** determinar el estado real de Supabase antes de instalar migraciones o habilitar cierres automáticos. Los resultados de CI y los merges de PRE **no prueban** que estas migraciones estén instaladas en el entorno remoto.

## Cómo usarlo

1. Confirmar que se ha abierto el proyecto Supabase que comparten PRE y PRO. Ejecutar manualmente el archivo [readonly_shared_supabase_audit.sql](../tools/f07_1/readonly_shared_supabase_audit.sql) desde **SQL Editor**, con una cuenta autorizada.
2. El script inicia con `BEGIN TRANSACTION READ ONLY`, limita la consulta a 15 segundos, y termina en `COMMIT`. Solo usa `SELECT`, catálogos y `SET LOCAL`; no instala, altera ni elimina datos, no llama a Edge Functions y no envía correos.
3. Guardar o compartir el JSON de `audit_report` para decidir el siguiente paso. No copiar tokens, secretos ni información de propietarios.

## Condiciones para avanzar a la siguiente fase

- `missing_migrations=0` y los cuatro elementos `migration_versions[].installed=true`, **si lo que se pretende es dar F07.1 por instalado**. Si faltan, se debe preparar un despliegue controlado específico; no inferir que el SQL local se ha ejecutado remotamente.
- `settings.qr_enabled=0` y `settings.vehicle_enabled=0`, sin valores inesperados; los interruptores siguen OFF.
- Funciones/triggers F07.1 presentes y sin la selección inválida `min(uuid)` ni el cast a texto del identificador de auditoría.
- Las tres incidencias F11.4 identificadas por UUID tienen `exists=true`, `state=Abierta`, `historical_close_archived=true` y `closed_at_is_null=true`. El indicador histórico consulta la tabla `private.parking_f11_4_historical_close_archive`; **no existe** una columna `incidents.archived`. No intentar cerrarlas ni reabrirlas.
- `document_counts` y `automatic_closure_audit` sirven para investigar, no para activar correos ni cerrar casos. `official_closing_snapshots_without_pdf_link>0` requiere diagnóstico documental; no reconstruir documentos históricos no oficiales.

**Advertencias:** un valor ausente en `community_settings` se interpreta como OFF (y 7 días por defecto) exclusivamente en este informe. Las comprobaciones documentales son conteos de metadatos: no prueban la existencia física ni integridad de archivos Storage. La consulta puede fallar por permisos insuficientes o por discrepancias del esquema remoto; en tal caso no se deben aplicar migraciones para «arreglar el informe» sin revisar previamente ese fallo.

## Después del informe

Decidir de forma separada y explícita si hace falta aplicar alguna migración, estudiar el impacto en la base compartida y autorizarlo. **No activar ninguno de los dos switches ni correos** durante esta auditoría. La posterior promoción de cambios del frontend desde `supabase-poc` a `main` requiere revisión selectiva: ambos historiales divergen.

## Pruebas negativas SQL aisladas — suite 049 (25/12/2026)

PR de F07.1: `supabase/tests/049_f07_1_automatic_regularization_negative_guards.sql` añade **36 aserciones pgTAP** a las suites 047 (15) y 048 (14) ya existentes. Se ejecuta automáticamente con `supabase test db` dentro del **job database de GitHub Actions** en PRs contra `supabase-poc`. El test abre transacción, prepara usuarios/vehículos/incidencias **exclusivamente sintéticos**, habilita los switches solo en esa comunidad local y finaliza en `ROLLBACK`. No usar esta suite en SQL Editor ni contra la base compartida.

Cobertura: OWNER sin rol CONTROL no puede escanear ni generar evidencia; QR revocado no acredita; QR válido cierra únicamente el caso con vehículo coincidente, apertura oficial sellada y dentro de ventana; quedan abiertas las coincidencias sin vehículo, sin sellado o posteriores a los 7 días; duplicidad de expedientes QR y duplicidad de incidencias de propietario impiden autocierre y no generan auditoría de cierre; alta genuina fuera de plazo y asignación manual de vivienda no cierran; el código de ambas rutas conserva la exclusión de archivo histórico F11.4. La suite valida auditoría y despacho agrupado solo del caso autorizado.

**Diferenciar CI y remoto:** CI verde confirma la implementación de migraciones en el Supabase efímero de GitHub, no el estado de instalación en `tefnzjvylcvffnorgzls`. La auditoría remota sigue siendo exclusivamente `readonly_shared_supabase_audit.sql`; ambos switches F07.1 deben permanecer OFF. No abrir nuevos cierres ni correos reales por el mero merge del PR.

**Detalle del primer CI:** el guard de vehículos impidió correctamente pasar `qr_state=Revocado` a `Activo` reutilizando el mismo `qr_token` (`QR revocado: requiere emitir un token nuevo.`). La fixture se ajustó para rotar el token, demostrar que el anterior pasa a `QR NO ENCONTRADO` y utilizar el nuevo QR en las comprobaciones restantes. No se debilitó el guard ni se cambió código productivo.

**Guard ADMIN ≠ CONTROL (CI):** se añade un usuario ADMIN sin rol CONTROL en los fixtures. Puede consultar QR, pero no puede producir un autocierre F07.1 ni una auditoría de autocierre. La segunda ejecución del PR falló durante `supabase start` (antes de `supabase test db`), sin aportar todavía resultado de los SQL añadidos; por eso se debe esperar el job database completo.

## Corrección de autorización — scanner exclusivamente CONTROL (25/12/2026)

**Decisión funcional explícita:** ADMIN o ROOT por sí solos **no** pueden ejecutar una búsqueda de matrícula ni un escaneo QR operativo. Solo un miembro activo con rol **CONTROL** puede usar la RPC `public.resolve_parking_control(text,text)`. Un mismo usuario con roles ADMIN+CONTROL sí puede acceder cuando trabaja como CONTROL. El portal administrativo mantiene la visualización de vehículos y QR propios de sus funciones de gestión, pero eso no autoriza registrar controles operativos.

**Hallazgo:** el código base de la RPC admitía `cm.roles && ARRAY['ADMIN','CONTROL']` y un bypass `private.is_root()`, aunque la interfaz solo mostraba Control al rol activo CONTROL. La validación de autocierre F07.1 ya requería CONTROL, pero el scanner RPC registraba búsquedas hechas por un ADMIN sin ese rol, ampliando acceso a datos.

**Parche:** `supabase/migrations/20261225160000_scanner_control_only_authorization.sql` sustituye exactamente el guard de acceso de la función versionada mediante `pg_get_functiondef`, conservando la implementación F07.1 y cualquier otra lógica. Quita el bypass ROOT de escáner; no altera los permisos administrativos generales. Rechaza el parche si la función remota difiere del origen auditado. La suite 049 reemplaza la aserción incorrecta «ADMIN puede escanear» por rechazo de QR y matrícula, ninguna evidencia ni cierre; añade aceptación para ADMIN+CONTROL. Los tests sobre Supabase **efímero de GitHub** deben pasar.

**Despliegue:** esta migración está **solo versionada**; un merge no modifica la base real compartida PRE/PRO. No aplicar `db push` ni ejecutar SQL remoto sin revisión de la definición efectiva de la RPC, ventana de cambio y aprobación expresa. Los flags de F07.1 permanecen OFF; el control de acceso requiere despliegue separado de la activación de cierres automáticos.
