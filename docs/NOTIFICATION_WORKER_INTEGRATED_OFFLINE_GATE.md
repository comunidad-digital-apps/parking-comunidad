# PR #63 — Simulación integral y segura del worker de notificaciones

## Enfoque

Se ejecuta la **lógica real de `processOutbox()`**, extraída y compilada en memoria mediante `esbuild` dentro de `vm` de Node, con un `service` simulado, Storage simulado, entorno simulado y Gmail simulado. No se inicia el servidor, no se usan claves, no se toca Supabase real ni se realizan peticiones de red.

En producción la constante `OPERATIONAL_EMAILS_DISABLED = true` **permanece intacta**. Únicamente la instancia del código ejecutada dentro del VM de prueba recibe el valor `false` para poder recorrer los caminos de validación que actualmente están desactivados. Esto **NO habilita correo ni altera el código desplegable**.

## Casos nuevos

El archivo `tools/preprod-tests/notification-worker-integrated.test.mjs`, incorporado a `npm test`, cubre:

1. Kill switch real: retorno `MANUAL_ONLY` sin acceso a datos ni envío.
2. Falta del corte histórico: `HISTORICAL_ISOLATION_NOT_CONFIGURED` sin consultas.
3. Los registros `pending`, `failed` y `sending` históricos no se reclaman, aunque se procese un nuevo evento posterior al corte.
4. Cuatro eventos: `incident.created`, `incident.closed`, `request.created` y `request.resolved`. ADMIN y OWNER reciben contenido pertinente, sin comentarios privados ni matrícula en el texto; el informe PDF ADMIN/OWNER de una incidencia cerrada es **el mismo contenido binario**.
5. DRY_RUN conserva `pending` y contador de intentos; no intenta enviar.
6. Cambio de correo o revocación del rol OWNER: bloqueo **antes** de acceder al PDF.
7. Path de un PDF de otra comunidad: bloqueo previo a descarga.
8. PDF faltante, contenido PDF inválido y path ausente: sin correo.
9. Caso de creación eliminado: `obsolete` auditable; cierre sin caso: `failed`, sin envío.
10. Fallo ambiguo tras intentar el envío simulado: estado `failed` y aplazamiento hasta 2099 para conciliación manual, sin reintento automático.

Estas pruebas se suman a pgTAP (24+19 aserciones), autorización, cuarentena histórica, pruebas de contenido/adjunto y regresiones existentes.

## Condiciones de seguridad

- La simulación utiliza solamente destinatarios `example.invalid`; las llamadas a Gmail son funciones falsas que guardan los argumentos en memoria.
- Sin cambios funcionales en Edge Functions, frontend, PostgreSQL, Storage, PDFs ni tareas programadas.
- Los PDF de ADMIN y PROPIETARIO son idénticos; se mantienen diseño original, hechos, evidencias, seguimientos y resolución. No se incluyen identidades de creadores, responsables de seguimientos ni resolutores.
- No se permite ejecutar `tick`, configurar `PARKING_OUTBOX_SEND_NOT_BEFORE`, activar Gmail/MailApp ni procesar el outbox real.
- PRE y PRO comparten base real. PR Draft sin merge ni despliegue.

## Límites

Las pruebas integradas no garantizan la entrega real, ni inspeccionan archivos PDF reales. Siguen pendientes una inspección visual con expediente con seguimientos, pruebas con direcciones expresamente autorizadas (sujetas a consentimiento), y verificación operativa del cutoff en el momento de una eventual activación. No se reemplaza una revisión de seguridad de las políticas de Storage.

## Verificación

```bash
npm ci
npm test
```

Además, los jobs CI verifican frontend, Deno y Supabase local aislado.
