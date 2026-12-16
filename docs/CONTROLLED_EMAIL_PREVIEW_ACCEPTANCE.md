> **Actualizacion de vigencia — 11/12/2026:** se mantiene el contenido historico de este documento. El [estado operativo actual](ESTADO_OPERATIVO_2026-12-11.md) recoge la prueba ROOT recibida y revocada, las 54 incidencias Abiertas y los bloqueos de envio. No interpretar hitos anteriores como despliegues o entregas actuales.

# Prueba controlada de correos — fase de preparación (sin envíos)

## Alcance del PR #64

El comando `npm run preview:notifications` genera **seis previsualizaciones JSON** de los cuatro eventos reales de la plataforma, con dos audiencias donde corresponde:

| Evento | Destino ficticio | Adjunto |
|---|---|---|
| `incident.created` | ADMIN | Ninguno |
| `incident.closed` | ADMIN | Informe_incidencia.pdf |
| `incident.closed` | OWNER | **Mismo PDF idéntico** |
| `request.created` | ADMIN | Ninguno |
| `request.resolved` | ADMIN | Ninguno |
| `request.resolved` | OWNER | Ninguno |

El generador extrae y ejecuta los **formateadores reales** de asunto, cuerpo y MIME de `supabase/functions/parking-notifications/index.ts`, pero dentro de una VM sin red, sin credenciales, sin Supabase ni cliente de Gmail. Solo utiliza identificadores y direcciones `example.invalid` sintéticos. Inspecciona la huella SHA-256 de los adjuntos y construye MIME de prueba; **no transmite nada**, no crea filas del outbox y no escribe en Storage. El documento PDF usado en esta simulación es sintético para demostrar paridad binaria, **NO** el informe real descargado por los usuarios.

```bash
npm ci
npm run preview:notifications
npm test
```

La salida JSON permite revisar destinatarios, asunto, mensaje, nombres de adjuntos, tamaño y SHA-256 sin abrir una cuenta de correo. `npm test` valida seis combinaciones de evento/rol, aislamiento de direcciones ficticias, prohibición de filtración de notas privadas en el cuerpo, formato de mensajes y **un mismo PDF** para ADMIN y OWNER.

## Requisitos para una futura prueba real — todavía NO implementados

Antes de permitir **un solo correo real**, deben definirse y revisarse: (1) dirección(es) de prueba propiedad de participantes que hayan consentido expresamente; (2) evento y destinatario exactos; (3) contenido y adjuntos exactos; (4) límite máximo de 1 envío por aprobación; (5) mecanismo independiente del outbox histórico; (6) intervención humana y confirmación de acción, destino y contenido; (7) conciliación de entrega y registro de resultados. No se pueden inferir direcciones de los registros reales ni redirigirlos silenciosamente a una cuenta personal.

La prueba real posterior requerirá un PR específico y autorización previa, no basta con el presente PR. **No se debe habilitar el worker productivo como vía para probar correos**.

## Invariantes

- `OPERATIONAL_EMAILS_DISABLED=true`, `MANUAL_ONLY` y la cuarentena histórica permanecen intactos.
- No ejecutar `tick` ni configurar `PARKING_OUTBOX_SEND_NOT_BEFORE`.
- PRE/PRO usan el mismo Supabase real; no aplicar cambios, migraciones, Storage ni outbox en este PR.
- PDFs reales de ADMIN y PROPIETARIO son idénticos y no muestran usuarios que crean, siguen o resuelven expedientes.
- No fusionar hasta CI completo verde y revisión de muestra JSON.

Este PR solo incorpora herramientas offline, pruebas y documentación. **No activa ni implementa capacidad de envío**.
