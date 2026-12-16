> **Actualizacion de vigencia — 11/12/2026:** se mantiene el contenido historico de este documento. El [estado operativo actual](ESTADO_OPERATIVO_2026-12-11.md) recoge la prueba ROOT recibida y revocada, las 54 incidencias Abiertas y los bloqueos de envio. No interpretar hitos anteriores como despliegues o entregas actuales.

# Resend — vivienda visible en DWELLING sin falsificar el histórico
**Fecha:** 2026-12-10. **Entorno:** PR de revisión basado en `supabase-poc`.

## Motivo y evidencia
Tras el PR #111, en PRE se observan dos cierres con matrícula y vivienda actual identificada en la misma pantalla, pero en el contrato de email la variable `DWELLING` permanece `No identificada`:
- 0GCHRIS → vivienda actual Bloque 7 · Planta Ático · Puerta A.
- 8638GVT → vivienda actual Bloque 7 · Planta 1 · Puerta A.

Es el comportamiento intencional de PR #111, que separó la consulta actual de la atribución histórica sin cambiar `resolveIncidentEmailFields`. El usuario solicita que el correo **muestre** la vivienda cuando exista relación segura. No está acreditado desde las capturas si esos vínculos existían al momento de cada hecho: no convertirlos en datos históricos sin comprobación.

## Contrato de resolución en Edge
1. Preferir siempre `DWELLING` de `official_document` sellado y válido (`dwellingSource='sealed'`).
2. Sin sello, mantener el criterio ya existente `corroborated`: propietario original confirmado, vivienda vinculada en la incidencia, ninguna atribución posterior, propietario actual igual al del evento, vivienda anterior al hecho, y para cierres apertura coincidente.
3. Si no existen pruebas históricas, permitir **referencia actual explícita en el correo** solamente si:
   - la vivienda se obtiene de `incident.dwelling_id`, `incident.vehicle_id` o **única** matrícula normalizada del `event_snapshot` dentro de la comunidad (sin ambigüedades ni cruce de comunidad);
   - no hay sello histórico presente que sea inválido o contradictorio;
   - si existe propietario original `parking_notification_dispatch.owner_user_id`, la vivienda tiene **el mismo propietario actual** y su email coincide con el destinatario original PROPIETARIO activo; si no existe propietario original, el correo se dirige solo a un ADMIN activo verificado de la comunidad;
   - si existe `incident.responsible_at_event_user_id` distinto del destinatario propietario original, no aplicar el fallback;
   - en cierres, si hay una apertura live original con propietario contradictorio, no aplicar el fallback.
4. Si pasa estas comprobaciones (criterio actualizado por ADR-19 tras PR #112): `DWELLING = Bloque {bloque}, {planta} {puerta}` (p. ej. `Bloque 7, 1 A`), **sin sufijo de procedencia en el email**; `dwellingVerified=false`, `dwellingSource='current'` permanecen en la respuesta para que la pantalla ADMIN advierta que la vivienda es actual y no histórica. No se crea ninguna variable nueva en Resend ni se modifica el HTML de las cinco plantillas.
5. Si no, conservar `DWELLING='No identificada'` y explicar en la UI por qué; la referencia actual ADMIN sigue separada.

## Seguridad y alcance
- No se calculan nuevos destinatarios ni CC a partir de viviendas actuales. No publicar referencias actuales de viviendas a propietarios originales ajenos.
- No se actualizan fotos, expedientes, puntuaciones, matrícula, sellos, eventos, hash, colas, flags o datos SQL. El cambio está en el **texto de la variable** usada para mails de incidencias y en su preview.
- Mantener `OPERATIONAL_EMAILS_DISABLED=true`, `PARKING_EMAIL_DRY_RUN=true`, `PARKING_GROUPED_EMAIL_ENABLED=false`, `PARKING_TEST_MAIL_ENABLED=false`, y Cron inactivo.
- Pruebas sintéticas: creación y cierre, vínculo directo, matrícula única, ausencia de propietario original → ADMIN, propietario ajeno, matrícula ambigua, otra comunidad, sello inválido, ausencia de foto/PDF para evitar envío accidental.
- Los cierres históricos previos **NO deben enviarse retroactivamente**; se revisa el contenido en PRE sin enviar.
- Para afirmar que el vehículo estaba registrado **ya en fecha del hecho**, hace falta confirmar los registros/versiones históricos, no basta el estado actual. Si falla el fallback por seguridad, obtener diagnóstico SQL de solo lectura y solucionar la causa, nunca relajar controles a ciegas.

## Release
PR #112 **fusionado** (`8faeeaf7`), Edge **v70 ACTIVE** y vista previa del caso `8638GVT` confirmada por captura de operador (10/12/2026). El nuevo PR de **formato compacto** es independiente: pendiente de CI, merge y nuevo deploy `parking-notifications` sin abrir envíos. La fusión de Pages no actualiza por sí misma la Edge. No activar correos sin revisión y autorización específica.

**Backlog aparte:** editor y unificador de incidencias exclusivo ROOT para HM269WD/NH269WD, sin manipular registros mientras el editor no exista.

## ADR-19 — última decisión: solo vivienda corta en el correo (10/12/2026)
El operador validó el problema concreto: en la previsualización el correo de `8638GVT` mostraba `Bloque 7 · Planta 1 · Puerta A (vivienda vinculada actualmente; sin constancia histórica)`. **Valor requerido**: `Bloque 7, 1 A`. Para `0GCHRIS` usar `Bloque 7, Ático A` si la misma vivienda sigue asociada válidamente. Formato único para **incidencias creadas/cerradas y solicitudes creadas/resueltas**, priorizando `block,floor,apartment`. No borrar registros, versiones, fotos, PDF, envíos ni sellos oficiales. No afirmar que estar asociado ahora equivale a ser responsable al producirse el hecho. El panel ADMIN sigue explicando la incertidumbre; no se concatena al dato. `No identificada` se conserva cuando fallan las garantías de asociación/privacidad. No se publica ni envía ningún correo mediante este PR.
