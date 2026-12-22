# F11.2 — Gate ROOT/ADMIN previo a instalar la migración

## Situación verificada el 22/12/2026
Supabase compartido PRE/PRO: faltan `private.parking_incident_dossier_links`, `public.incident_followups.root_merge_retracted_at` y la función `private.parking_repair_mixed_absorption`. La migración `20261222213000` no consta en el historial. El mantenimiento remoto `public.parking_root_incident_maintenance` sí existe: hash MD5 `e3dd3df6f99fa3a199660249956cfba5` y longitud 18.243 caracteres.

Este PR cambia únicamente el gate de la migración pendiente a `private.has_community_role(p_community_id, array['ADMIN']::text[])` (ROOT activo o ADMIN activo de esa comunidad, nunca CONTROL); no modifica `private.is_root()`.

## Barreras antes de instalar
1. Confirmar que F11.2 continúa no instalada y obtener una copia de la función remota vigente; comparar el cuerpo completo con la nueva definición. No sobrescribir correcciones posteriores F11.
2. Probar gates ROOT/ADMIN/CONTROL en aislamiento. No conceder acceso a CONTROL.
3. Revisar compatibilidad con F10 PR #225 y otras migraciones aplicadas manualmente; registrar versión tras despliegue aprobado.
4. No ejecutar reparación de datos durante instalación. La función `private.parking_repair_mixed_absorption` no se invoca automáticamente.
5. Validar por separado la estrategia de *segundo cierre* (evento `incident.closed`, score y PDF inmutable) antes de cerrar las principales reabiertas.

## Expedientes fuera de alcance del despliegue
- 7008MSC: principal abierta `2014a6da-6004-4356-ae14-49387033ef93`, secundaria absorbida `d2c36dd8-b677-456a-9bd3-d2878ea2e552`, puntos históricos 7.
- 84MSTL: principal abierta `e4a07773-41f3-4c97-98bf-685db20057cf`, secundaria absorbida `1e8299e8-1d10-4fa4-9dd2-7c137cab87e5`, puntos históricos 7.
- 3265NKS: principal abierta `82e98a03-9a8f-4a96-bb6f-b3233b769272`, secundaria absorbida `130e67b0-a47f-4c77-b08e-7841479d2d82`, puntos históricos 0; preservar PDF V1 y V2.

La reparación existente exige principal Cerrada y secundaria Abierta: **no es aplicable** a estos tres casos reabiertos. No tocar cierres, puntos, fotos, PDFs ni enviar correos.
