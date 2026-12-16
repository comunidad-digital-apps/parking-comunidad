# Cierre funcional de incidencias — PRE (PR #39 + #40)

El PR #39 y su corrección de despliegue #40 están fusionados en `supabase-poc`. Este documento registra qué **queda por aceptar manualmente**; ninguna prueba offline representa una ejecución con usuarios reales.

## Cobertura automatizada ya existente

- Comentarios opcionales: `incident-optional-comments.mjs`, SQL de las tres funciones y fotografía obligatoria.
- Collage: `incident-collage-selection.mjs` (todas las abiertas «Matrícula no registrada» con fotos; independiente de filtros).
- PDF individual: `incident-pdf-contract.mjs`; permisos del PDF final: `owner-closed-pdf-authorization.mjs`.
- ZIP: `incident-bulk-pdf-zip.mjs` (incidencias abiertas/cerradas, faltantes, más de 28 archivos).
- Excel: `current-weekly-download-parity.mjs`, `current-weekly-download-behavior.mjs`, `weekly-report-workbook-parity.mjs`, `weekly-report-download-name.mjs`.
- Identidad histórica e índices: `incident-audit-visibility.mjs`, `compliance-flow.mjs`. La **reasignación histórica definitiva** no está incluida en #39.

## Aceptación manual pendiente en PRE

- [ ] **ROOT:** acceso a Excel provisional de semana vigente; PDF y collage; comprobación de autorización sin membresía ordinaria.
- [ ] **ADMIN:** abrir/cerrar incidencia sin comentario cuando está permitido; fotografía obligatoria en seguimiento; collage de TODAS las incidencias abiertas no registradas con fotos aunque haya filtros o selección; PDF con matrícula y ZIP.
- [ ] **CONTROL:** crear/seguir incidencia según permisos; comprobar que no puede generar Excel administrativo ni ver trazabilidad privada de actores.
- [ ] **PROPIETARIO:** solo consultar las incidencias autorizadas y descargar PDF final cuando está cerrado y corresponde a su vivienda; sin acceso al Excel administrativo.
- [ ] **Excel vigente:** descargar en mitad de la semana actual, verificar nombre PROVISIONAL, fechas Madrid, hoja «Resumen semanal» primero, columna «Vivienda» primero en detalle y ausencia de escrituras/versión oficial/notificaciones.
- [ ] **Regularización posterior:** comprobar asociación visual por matrícula y mantener imputación histórica; casos ambiguos no se consideran resueltos.

## Criterio de cierre

Las pruebas offline y CI deben estar verdes, y el checklist anterior debe constar como probado con evidencias sanitizadas en PRE. Si falla algo, crear PR correctivo pequeño contra `supabase-poc`. **No fusionar en `main`, enviar correos ni cambiar Supabase real sin aprobación explícita.**
