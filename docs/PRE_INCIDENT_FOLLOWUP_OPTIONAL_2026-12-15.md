# Seguimiento de incidencia — observación opcional (15/12/2026)

**Incidencia del operador:** desde CONTROL móvil, en una incidencia «QR no presentado», con una fotografía incorporada, el formulario marcaba «Observación (opcional)», pero al registrar se mostró el error remoto «La observación del seguimiento es obligatoria.». **No volver a enviar ese seguimiento como prueba**: cada carga de foto puede generar un objeto en Storage incluso si el guardado posterior falla.

## Diagnóstico contrastado
- El formulario actual `assets/js/control/control.js::controlFollowupForm` **no obliga a rellenar** `Observacion`; exige de 1 a 5 fotografías.
- `assets/js/supabase/incidents.js::saveIncidentFollowup` transforma texto vacío en `''`; mantiene fotografía obligatoria.
- `20261203223000_incident_root_actor_optional_comments_fix.sql` estableció observación opcional y fotografía requerida.
- **Regresión:** `20261210204000_root_incident_maintenance.sql` reescribió `save_parking_incident_followup` reintroduciendo el guard de texto obligatorio. La misma migración hizo obligatoria de nuevo la anotación al cerrar; **este PR no toca el cierre**.
- **Lectura remota aportada por el operador el 15/12/2026:**
  `security_definer=true`, `observacion_obligatoria=true`, `fotografia_obligatoria=true`, `proteccion_expedientes_absorbidos=true`. No se ha ejecutado modificación remota.

## Corrección propuesta en PR de PRE
La migración `supabase/migrations/20261215132000_followup_observation_optional_preserve_installed_rpc.sql` inspecciona el **cuerpo instalado** mediante `pg_get_functiondef` y elimina **una sola línea exacta**: el `raise exception` que exige observación. En lugar de volver a desplegar versiones históricas enteras de la RPC, deja intactas:
- La verificación de fotografía y las restricciones sobre incidentes cerrados o absorbidos.
- `SECURITY DEFINER`, privilegios, `search_path`, actor de auditoría y locks de concurrencia.
- El plan de eventos vinculados, creación de nuevas patas, intentos, puntuación/prioridad y adjuntos.
- La lógica de comentarios vacíos en el frontend, sin texto artificial «Sin observaciones».

La migración **falla sin cambios** si encuentra una firma desconocida, permisos inesperados, una foto opcional por error o un cuerpo modificado que no contenga el guard esperado. Es idempotente cuando ya está aplicado el contrato correcto.

## Validación LOCAL antes de aplicar
`supabase/tests/041_followup_observation_optional_preserve_rpc.sql` (pgTAP, transacción con ROLLBACK) comprueba **11 condiciones**, entre ellas las validaciones ejecutables **sin crear incidencias**: una observación vacía con referencia fotográfica no es rechazada por texto y alcanza el error normal «Incidencia no encontrada» del UUID inexistente; la falta de foto sigue siendo rechazada. También comprueba permisos, `SECURITY DEFINER`, `search_path`, bloqueo de concurrencia y protección de absorbidas en la definición. **Este test no equivale a una prueba positiva de escritura con un expediente real**; esa validación requiere fixtures aisladas adecuadas o una prueba autorizada una vez aplicado SQL. El CI usa **Supabase local aislado**.

**NO confundir verde en el PR con aplicación remota.** PRE y PRO comparten la misma base, por lo que ejecutar `db push` o pegar la migración en el SQL Editor **afectaría inmediatamente a ambos**. Este PR queda DRAFT, sin despliegue SQL por defecto. El responsable debe autorizar expresamente la intervención remota después de revisar CI y cuerpo actual de la RPC.

## Preflight remoto — SOLO LECTURA
Ejecutar en SQL Editor **antes** de autorizar una eventual aplicación:
```sql
select
  p.oid::regprocedure::text as funcion,
  p.prosecdef as security_definer,
  pg_get_functiondef(p.oid) like '%La observación del seguimiento es obligatoria.%' as guard_observacion,
  pg_get_functiondef(p.oid) like '%La fotografía del seguimiento es obligatoria.%' as guard_foto,
  pg_get_functiondef(p.oid) like '%La incidencia ya no está abierta o fue absorbida por otro expediente.%' as guard_absorbidas,
  has_function_privilege('authenticated',p.oid,'EXECUTE') as auth_execute,
  has_function_privilege('anon',p.oid,'EXECUTE') as anon_execute,
  md5(pg_get_functiondef(p.oid)) as fingerprint_cuerpo
from pg_proc p
where p.oid=to_regprocedure('public.save_parking_incident_followup(uuid,jsonb,text,text)');
```

Antes de cualquier eventual despliegue, registrar y conservar de forma restringida el `pg_get_functiondef` completo para rollback, sin datos ni secretos. La migración no lo exporta ni crea tablas auxiliares.

## Postflight remoto — SOLO LECTURA después de ejecución autorizada
Repetir la consulta anterior y comprobar `guard_observacion=false`, `guard_foto=true`, `guard_absorbidas=true`, `security_definer=true`, `auth_execute=true` y `anon_execute=false`.

Después, probar con una incidencia REAL **solo si se autoriza** y hay foto ya subida: vaciar observación, enviar una sola vez, confirmar seguimiento/intent count/evidencia y que la incidencia no estaba cerrada ni absorbida. No disparar correos ni regenerar PDFs históricos por esta corrección.

## Riesgos y rollback
- SQL remoto **no aislado** por ruta PRE, aunque el PR apunte a `supabase-poc`.
- Cualquier cambio inesperado de nombre, definición, privilegios o validación aborta el DO con error y sin reemplazo.
- Si se detectara una regresión posterior a la aplicación autorizada, restaurar **la definición exacta guardada en preflight** mediante un cambio revisado, no reejecutar la migración del 10/12 completa. No tocar automáticamente Auth/Storage/Cron/Resend.
- **Fuera de alcance:** la obligación del comentario al cerrar debe auditarse por separado, con read-only. No confundir un texto obligatorio con la evidencia fotográfica necesaria.
