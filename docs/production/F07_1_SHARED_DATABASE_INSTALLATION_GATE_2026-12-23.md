# F07.1 — Gate de instalación en Supabase compartido PRE/PRO

## Estado real observado el 23/12/2026

El operador ejecutó el informe de solo lectura (PR #262), que confirmó **0/4 migraciones F07.1 instaladas**: `20261223170000`, `20261223173000`, `20261223180000`, `20261223181000`. Ambos switches OFF; las tres incidencias F11.4 `7008MSC`, `84MSTL` y `3265NKS` estaban abiertas y protegidas. La versión Edge `parking-notifications` 160 desplegada posteriormente es independiente de SQL F07.1.

## Paso presente — preflight READ-ONLY

Ejecutar **únicamente** `tools/f07_1/preflight_installation_READONLY.sql` en SQL Editor de la base compartida y revisar `preflight_report`. No ejecuta migraciones, no cambia estados, no envía correos, no modifica secretos ni triggers.

El informe revisa: firma/cuerpo y punto de inserción único de `resolve_parking_control(text,text)`, tablas y columnas usadas por F07.1, función y trigger F06.2, validador de regularización, cierre oficial/F11.4, tipo UUID en auditoría, switches OFF, registro de versiones y archivo histórico de los tres casos.

**Advertencia:** `ready_for_human_review=true` no es permiso para desplegar. Un `false` requiere diagnóstico del campo exacto y posible reparación previa en un PR aislado. No modificar la base para que el preflight pase sin revisar la causa. Si la consulta falla por permisos o por esquema remoto, detenerse.

## Instalación, SOLO tras revisión y autorización separada

1. Confirmar equivalencia exacta del código GitHub con el esquema remoto y comprobar el estado de las versiones: no duplicar instalaciones SQL Editor que no estén registradas en el historial CLI.
2. Obtener autorización explícita para instalar F07.1 en la **única** base de producción compartida.
3. Ejecutar mediante una única ventana operativa, en orden: `20261223170000` (parche de escaneo QR), `20261223173000` (candidatos ADMIN y cierre de registro), `20261223180000` (UUID del QR), `20261223181000` (UUID de auditoría). Cada archivo versionado tiene transacción y protecciones propias; **no** ejecutar una selección masiva ni `supabase db push` sin evaluación separada.
4. Si falla un archivo, detenerse: no seguir con el siguiente ni activar ninguna funcionalidad. Revisar la integridad y los estados.
5. Repetir `tools/f07_1/readonly_shared_supabase_audit.sql`. Verificar funciones/triggers, 3/3 F11.4, ausencia de cierres automáticos y switches OFF. Distinguir registro en `supabase_migrations.schema_migrations` de la instalación SQL real.
6. Las pruebas reales de cierre requieren nueva autorización y un caso controlado: switches OFF en toda instalación inicial.

**No cerrar** las incidencias históricas protegidas. **No** usar 1234ABC como evidencia de producción; es una prueba. La revisión de 1713MST terminó con contenido PDF igual salvo metadatos reconocidos; no crear ni enlazar su PDF del evento sin revisión documental específica.
