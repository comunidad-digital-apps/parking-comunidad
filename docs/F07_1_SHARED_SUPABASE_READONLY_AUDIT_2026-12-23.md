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
