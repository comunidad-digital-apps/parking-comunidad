# Promotion selectiva PRE a PRO — T05 (16/12/2026)

Alcance de este PR DRAFT: T05.1/T05.2/T05.4a — carga acotada de incidencias del propietario, eliminación de consultas duplicadas, proyección ligera en Dashboard y deduplicación de caché concurrente. Se incluyen cuatro pruebas offline y su ejecución en `npm test`.

Origen: `supabase-poc` tras PR #165/#167/#176/#177; destino `main`. No incluye PR #174, #175, #178–#181 ni cambios de PDF, `parking-admin`, SQL, Edge, Cron, Auth o notificaciones. Estas funcionalidades quedan pendientes de promociones independientes y verificación de compatibilidad. La rama debe conservar todos los cambios propios de PRO.

Validar `npm test`, `npm run check:frontend`, `npm run build:vite`, tests de roles y smoke previo a merge. No hay validación E2E autenticada ni prueba de tiempos remotos en este PR; no afirmar mejoras cuantificadas hasta medir T05.0.

F06.1/F06.2 permanecen en backlog; futura F06.3 (cierre por inactividad 7 días también sobre históricos) acordada, en standby, no activada.
