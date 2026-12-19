# F09/F09.1 — Inspección remota antes del backend

**Estado:** requerimiento de verificación, **sin migración aplicada**. Sigue al PR #212 fusionado en PRE.

## Objetivo

Determinar el esquema real del Supabase compartido por PRE y PRO, sin consultar datos personales ni escribir nada. El SQL anexo consulta exclusivamente catálogos de PostgreSQL y entrega un JSON con tablas, columnas, políticas RLS, funciones y triggers relacionados con incidencias/viviendas.

## Instrucciones

1. Abrir **Supabase → SQL Editor** del proyecto compartido.
2. Copiar el contenido de `docs/features/F09_F09_1_READONLY_DB_AUDIT.sql` y ejecutarlo **manual y conscientemente**; es solo SELECT.
3. Compartir el resultado `f09_schema_audit_read_only` con el equipo técnico; no compartir claves ni datos de usuarios.
4. Si hay error de permisos o una tabla/rutina no aparece, registrarlo como dato de auditoría. **No** improvisar nuevos GRANT ni permisos.
5. Contrastar las definiciones de funciones reales (por inspección independiente) antes de escribir migración. Este primer informe muestra firmas/SECURITY DEFINER/EXECUTE, **no los cuerpos SQL**.

## Qué necesitamos para F09/F09.1

- La asociación informativa propuesta de CONTROL solo vale en `Matrícula no registrada` y jamás modifica `incidents.dwelling_id` ni `incidents.related_dwelling_id`.
- Registrar vivienda, fuente y razón de forma transaccional únicamente cuando se crea una incidencia nueva.
- ROOT solo podrá asignar, cambiar o retirar una relación en incidencias de ese mismo tipo con preview, validación de versión/fingerprint, autorización SQL y evento auditable.
- El propietario no puede consultar incidencias por una vivienda que sea mera referencia informativa.
- Ningún cambio de puntuación, PDF histórico, evento de mail, vehículo o autor histórico.
- No ejecutar migraciones, RPC, RLS o pruebas con escrituras sobre la base compartida sin aprobación expresa.

## Próxima entrega tras revisar resultado

Diseño SQL versionado para **instalar solo en una DB aislada**, con pruebas negativas de permisos y atribuciones; UI PRE detrás de bandera desactivada hasta aprobación explícita para el backend compartido.
