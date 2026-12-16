> **Actualizacion de vigencia — 11/12/2026:** se mantiene el contenido historico de este documento. El [estado operativo actual](ESTADO_OPERATIVO_2026-12-11.md) recoge la prueba ROOT recibida y revocada, las 54 incidencias Abiertas y los bloqueos de envio. No interpretar hitos anteriores como despliegues o entregas actuales.

# Diagnóstico y corrección: puntuación de vivienda frente a propietario
**Corte:** 10/12/2026. **Estado:** propuesta Draft. No activación ni alteración de datos.

## Observación
En QR Parking Comunidad, las vistas agrupadas «Por vivienda» y «Por propietario» podían arrojar índices distintos para un mismo contexto; sin embargo, el panel «Antecedentes y puntuación de cumplimiento» forzaba igualdad (ejemplo observado 70/100 en ambos), junto a una leyenda de que una única vivienda equivale al propietario. No es un problema de reglas de penalización ni de fechas.

## Causa en código
`assets/js/compliance.js`: `parkingOwnerScoreScope` calculaba `owned = all.filter(ID_PropietarioAlHecho===ownerId)`, pero devolvía `owned: aligned ? home : owned`. Cuando el propietario actual solo tenía una vivienda, `aligned=true` aunque existieran incidencias de la vivienda sin responsable históricamente acreditado. Así se copiaban casos no atribuibles al índice personal, mientras «Por propietario» mantenía el filtro de responsabilidad original. Tanto `assets/js/admin/incidents.js` como `assets/js/admin/advanced.js` consumen este resultado.

## Contrato corregido
- **Vivienda:** casos cuyo `ID_Vivienda` coincide con el inmueble, incluidos los no atribuidos históricamente a una persona.
- **Propietario:** solamente casos cuyo `ID_PropietarioAlHecho` coincide con el usuario considerado. Los hechos sin responsable NO pasan a la puntuación del propietario.
- **Mismo historial:** solo cuando la vivienda es única para ese propietario actual, no hay responsables históricos desconocidos ni conflictivos, no hay otros inmuebles históricos para ese propietario y ambos conjuntos de IDs de incidencias son idénticos. Esta bandera únicamente controla la explicación textual, nunca cambia los casos calculados.
- **Historial personal vacío:** el detalle indica «Sin atribución verificada», no un 100/100 calculado sobre ninguna incidencia. Las agrupaciones ya omiten propietarios sin incidentes atribuibles.
- **Fórmula:** sin cambios a `parkingScore`, reglas activas, deduplicación de eventos, ventana de 365 días, cierre congelado o simulaciones.

## Regresiones
`tools/preprod-tests/incident-single-home-owner-index.test.mjs`: propietario con un inmueble y hechos sin responsable (índices distintos), mismo historial acreditado (coincidencia genuina), propietario con varias viviendas, responsable anterior distinto, historial antiguo en otra vivienda, vivienda sin propietario original y leyendas de ambas fichas. Se comprueba que la puntuación del detalle y la agrupación utilizan exactamente los mismos conjuntos.

## Seguridad y alcance
No hay SQL, migración, cambio de responsable histórico, modificación de puntuaciones almacenadas, correo, Cron, Resend, secrets ni Edge en esta corrección. La Edge v68 y las plantillas operativas permanecen como estaban. El cambio frontend requiere revisión de CI y merge autorizado por separado; después verificar en PRE los índices de «Por vivienda», «Por propietario», ficha de vivienda y ficha de incidencia para el mismo conjunto de antecedentes.

## Rectificación final tras validación funcional del usuario (10/12/2026)
**Este apartado sustituye la definición del ámbito anterior en este documento.** El usuario precisó que tener una vivienda significa mismo índice para propietario y vivienda, y con varias debe calcularse el índice conjunto de sus viviendas. Las incidencias de matrículas no registradas que se asocian al dar de alta el vehículo deben computar en la vivienda y en su propietario actual. Es distinto de declarar al propietario responsable histórico del hecho; ese dato no se altera.
- 1 vivienda: `parkingOwnerScoreScope(...).owned` contiene las mismas incidencias que `home`; `parkingScore` devuelve mismo valor.
- 2+ viviendas: unir las incidencias vinculadas a cada vivienda con `ID_Vivienda` y calcular una vez por `parkingScore` (no promedio de porcentajes).
- Matrícula que se regulariza: el trigger DB ya versionado enlaza incidentes «Matrícula no registrada» inicialmente sin vivienda si hay coincidencia única de matrícula en comunidad. Propietario para índice/dossier se obtiene de la vivienda ligada. El ID `responsible_at_event_user_id` sigue representando la situación histórica y no se inventa.
- El dossier «Por propietario» y el detalle de vivienda deben utilizar igual cartera. Las matrículas ambiguas o no vinculadas no se atribuyen al propietario ni se escriben en la DB desde el frontend.
- Tests: vivienda única (incluye incidencia vinculada tarde) = misma nota, dos viviendas = acumulación de deducciones sin duplicados, cambio de propietario actual no reescribe responsable original, sin vivienda no existe propietario atribuible, contrato de trigger SQL versionado intacto.
**Estado:** propuesta en PR #110 sin fusión/merge/despliegue; sin SQL, Cron, Resend, Weekly, Edge o envíos. No se ha comprobado si el trigger está aplicado en Supabase remoto: requiere verificación solo lectura antes de afirmar sincronización de altas reales.
