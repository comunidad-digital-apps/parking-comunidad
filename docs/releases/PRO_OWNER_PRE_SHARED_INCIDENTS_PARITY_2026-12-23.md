# Paridad «Mis incidencias» PRE → PRO — 23/12/2026

**No se rediseña:** se transporta la misma presentación compartida existente en PRE, basada en `incidents('',{owner:true})`: indicadores, navegación Por vivienda/Por matrícula/Lista, filtros, agrupación, expediente, fotos, seguimientos, resolución, PDF provisional/final.

**Implementación:** `ownerSharedIncidents()` es la copia de la ruta compartida PRE exclusiva para propietario; `ownerIncidents()` de PRO la invoca con `{owner:true}`. `incidents()` de ADMIN/CONTROL **no se sustituye**. Se añaden los cinco helpers de presentación comunes, el helper de fotos HTTPS y cadenas ES/EN originales. Se mantiene la anterior pantalla de PRO renombrada `ownerIncidentsLegacy()` e inactiva para comparación/rollback, sin navegación hacia ella.

**Seguridad:** identidad visual de propietario nunca da acceso a consultas administrativas. Rutas owner solo obtienen `ownerData()` (bundle RLS); guard `activeUiRole()==='PROPIETARIO'`, `canSeeActors=false`, sin botones Corregir/Unificar, cierres, assign vivienda, últimos escaneos o búsquedas. PDF se consulta a través de `openIncidentPdfForRow`, sin regenerar oficiales. Los tests previos de autorización y privacidad continúan.

**Dependencia #275:** este PR parte del HEAD del hotfix de `ownerMode is not defined` y `async is not defined`. Hay que fusionar **#275 primero**, después validar y fusionar este PR. Se actualiza el query del bundle para invalidar caché. Los estilos CSS son idénticos entre PRE/PRO.

**Sin escrituras remotas:** sin SQL, Edge, cron, correos, cambios de expedientes ni activar F07.1. Tras CI, smoke propietario autenticado para tarjetas, vistas, filtros, detalle, fotografías, PDF, privacidad, y regresión ADMIN/CONTROL.
