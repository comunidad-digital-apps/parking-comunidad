# PRE regresión HTTP 404 tras PR #78

## Diagnóstico

La regresión autenticada tras el merge de PR #78 informó seis respuestas 404 en ROOT, una en CONTROL y dos en PROPIETARIO. El registrador de Playwright solo capturaba el mensaje genérico del navegador (sin ruta), así que **no era posible atribuir todos los fallos a un recurso concreto**.

El código nuevo de incidencias invocaba incondicionalmente `sb.rpc('incident_last_scan_times')`, aunque la migración `20261208140000_incident_last_scan_readonly.sql` todavía no se había autorizado ni aplicado en la instancia compartida PRE/PRO. PostgREST devuelve 404 si la función no existe en el esquema.

## Corrección sin cambios de base de datos

- La consulta opcional de último escaneo solo se ejecuta cuando `globalThis.PARKING_LAST_SCAN_RPC_ENABLED === true`. El valor predeterminado es **false**.
- Hasta activar esa bandera, la columna **Último escaneo** sigue visible, pero muestra `—`: no se inventan escaneos ni se reutiliza el seguimiento como si fuera un escaneo.
- La prueba Playwright ahora registra los endpoints 404 sin parámetros de consulta ni rutas de objetos privados. **No se silencian los errores**: la regresión continúa fallando por cualquier 404 real.
- No se cambia Resend, MailApp, el outbox ni sus interruptores de envío.

## Para disponer de fechas reales

1. Revisar la migración y obtener aprobación expresa para aplicarla a Supabase (instancia única PRE/PRO). La migración solo crea una función `SECURITY INVOKER` de lectura; no modifica datos.
2. Una vez aplicada y verificada la función, activar la bandera en el arranque de PRE **antes** de cargar el módulo de incidencias mediante un PR independiente.
3. Repetir la regresión autenticada ROOT/ADMIN/CONTROL/PROPIETARIO y validar un escaneo QR, un control por matrícula y una incidencia sin escaneos.
4. Si persisten 404, leer sus endpoints anonimizados en las nuevas trazas del CI y corregir los recursos concretos, sin excluir ni ocultar sus errores.

No hacer merge sin CI verde; no desplegar SQL remoto en esta corrección.
