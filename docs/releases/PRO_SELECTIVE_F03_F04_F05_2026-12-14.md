> **CIERRE DE RELEASE — 14/12/2026:** PR [#161](https://github.com/floresderiviera/parking-comunidad/pull/161) **FUSIONADO** a `main` (merge `85238ad25fa3b68a341988681a63d0e0dd711eb0`). Deploy [#49301683293](https://github.com/floresderiviera/parking-comunidad/actions/runs/49301683293): SUCCESS. Smoke [#49301905145](https://github.com/floresderiviera/parking-comunidad/actions/runs/49301905145): SUCCESS. El operador confirmó F03/F04/F05 funcionalmente en PRO. La sección inferior «Estado: propuesta en PR DRAFT» corresponde **al plan anterior a la fusión**, conservado para trazabilidad. Documentación consolidada: [PRO](../production/README.md). La regresión PRE autenticada del último Smoke quedó omitida y no debe presentarse como verde.

---

# Promoción selectiva F03/F04/F05 a PRO — 14/12/2026
**Estado:** propuesta en PR DRAFT, sin publicar ni fusionar.

## Procedencia
- Fuente PRE: `supabase-poc@f4090409075a0a0ffa158b3ec61c399d38ca7205`, Deploy PRE `49290535126` SUCCESS.
- Base de PRO: `main@29e8b3ea957feea7a7799b40308728cc009e3cc1`; F01/F02 ya se promovieron mediante PR #156.
- Ramas divergentes: PRE añade 140 commits y PRO conserva 15 propios respecto del ancestro compartido; el diff general informa más de 260 archivos. NO fusionar PRE completa ni usar el PR #125 antiguo.

## Cambios autorizables en esta promoción
- **F03:** `assets/js/owner/owner.js`, acción Inicio → Avisar permanencia; `ownerLongStayRequest(v)` existente, sin solicitudes duplicadas.
- **F04/F05:** `assets/js/control/control.js`, lector `scanner/` y CSS de la barra de acciones móvil; QR real y búsqueda de matrícula siguen siendo distintos.
- **Traducciones:** exclusivamente las cuatro entradas ES/EN incorporadas en PRE para estas acciones. `assets/js/i18n.js` coincide con esas entradas sobre el diccionario actual de PRO.
- **Bundle:** se reconstruye usando `assets/js/app.bundle.js` de `main` y sustituyendo únicamente las fuentes i18n, CONTROL y OWNER. No se incorpora el bundle completo ni código ajeno de PRE.
- **Cache busting:** solo `index.html` para CSS y bundle; `scanner/index.html` versiona sus propios assets.
- **Documentación:** los manuales ES/EN existentes se actualizan con F03/F04/F05, sin nuevos visores ni PDFs.
- **Regresión:** `control-scanner-navigation.mjs` y `owner-home-longstay-quick-action.mjs` añadidos a `npm test`.

## EXCLUIDO
Sin SQL/migraciones, Edge, Cron, Auth, RLS, Resend, datos, Storage, PDF, infraestructura, Apps Script ni cambios de notificaciones. PRE y PRO comparten Supabase. No liberar correos históricos ni reintentar envíos retenidos.

## Gates para fusionar
1. PR `main` de alcance **exclusivo**: confirmar diff y CI del workflow `Release PRE to PRO - frontend only`: npm test, bundle reproducible y build Vite.
2. Prueba funcional en PRE (F03: vehículo activo, aviso abierto deshabilitado, formulario de fechas y motivos; F04: búsqueda sin QR; F05: dos botones visibles sin solapar menú).
3. Revisión y **autorización explícita de merge** a PRO. Verde técnico no es autorización.
4. Promoción con rollback: en caso de fallo, revertir el merge de este PR en `main` y verificar nuevo Deploy / Smoke Pages. No tocar Supabase.

## Verificaciones posteriores al merge autorizado
- Deploy Pages y Smoke Pages SUCCESS (PRO y PRE).
- Móvil: escáner, búsqueda por matrícula, botones sobre dock, acceso a incidencias, Inicio → Avisar permanencia.
- Verificar manual ES/EN, filtros F01/F02, PDFs y correos existentes sin ejecutar pruebas que creen datos o envíen emails.
