# F11.2 — reparación de 3 absorciones históricas con principal reabierta (22/12/2026)

**Estado:** borrador preparado para revisión. **NO EJECUTADO**. Compartimos proyecto Supabase entre PRE y PRO.

## Evidencia recibida del SQL Editor
- 3265NKS: principal `82e98a03-9a8f-4a96-bb6f-b3233b769272` **Abierta**, cierre histórico `2026-12-16 19:19:28.751815+00`, puntos 0, secundaria `130e67b0-a47f-4c77-b08e-7841479d2d82`, follow-up `ee21cb0a-caa1-49b2-b882-2a245bf55676`, archivo `4c9dcae6-00fc-47b9-b109-5fade7035c90`.
- 7008MSC: principal `2014a6da-6004-4356-ae14-49387033ef93` **Abierta**, cierre histórico `2026-12-19 23:06:34.53017+00`, puntos 7, secundaria `d2c36dd8-b677-456a-9bd3-d2878ea2e552`, follow-up `8fc0d673-4543-41f4-83d5-4b900bc47d03`, archivo `ae8dd1ca-b7ec-4d4b-8ac6-d07929dd25da`.
- 84MSTL: principal `e4a07773-41f3-4c97-98bf-685db20057cf` **Abierta**, cierre histórico `2026-12-19 23:06:34.53017+00`, puntos 7, secundaria `1e8299e8-1d10-4fa4-9dd2-7c137cab87e5`, follow-up `d8391d64-e059-4835-8a44-63b077cace76`, archivo `2233c57a-db54-4803-a136-2399d864fefd`.

F11.2 ya instalada estructuralmente; tabla lógica vacía y columna retractada sin valores. Migración `20261222213000` aún no registrada en `supabase_migrations.schema_migrations` (operación SQL Editor manual). No modificar historial de migraciones desde este PR.

## Secuencia segura
1. Revisar `preview_reopened_historical_pairs_READONLY.sql`; se esperan tres filas, todas las comprobaciones booleanas true, 1 archivo por traza, 0 seguimientos de secundaria y 0 vínculos previos.
2. Revisar el script `repair_reopened_historical_pairs_EXPLICIT_APPROVAL.sql` y la política de episodios posteriores: **la incidencia principal conserva estado Abierta y closed_at histórico**; esto requiere revisión separada para segundo `incident.closed`, score y PDF.
3. Tras revisión y autorización **específica**, cambiar la barrera `v_approval` del segundo script. No aplicarlo mediante migrations, CI o deploy. Es transaccional, bloquea y comprueba IDs/fechas/puntos/fotos; cualquier fallo revierte todo.
4. Verificar tres vínculos lógicos, tres trazas retractadas, tres secundarias independientes con fotografía original y estados/puntos/PDF/correos históricos intactos. Prohibido asumir que el documento original cambia.
5. Evitar segundo cierre de las principales hasta comprobar unicidad y sellado de eventos `incident.closed`. La reparación no lo resuelve.

## Limitaciones
Este script cubre exclusivamente las 3 parejas exactas y cada foto exacta; no repara otros expedientes, ni añade una nueva pantalla, ni envía email, ni modifica Storage. La implementación todavía requiere revisión de posibles triggers, RLS de lectura, índices e impacto en scoring; **CI estático no equivale a aprobación de producción**.
