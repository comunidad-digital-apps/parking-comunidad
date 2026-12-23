# PRO: validación final y divergencia del historial de migraciones (23/12/2026)

## Evidencias verificadas

- Tras merge del PR #272: `main` `82e76fbd4b2e7f1438931c3966afe3e531579a42`. Build y deploy de Pages **success**; el workflow smoke `success`; pruebas del PR #272 de frontend y Edge **success**.
- `Supabase Preview` presentó `Remote migration versions not found in local migrations directory.` Esto corresponde a la comparación del historial de migraciones de Supabase frente a los ficheros locales y **no prueba un fallo de la interfaz o del PDF**. El mensaje no identifica qué versiones concretas están bloqueando el preview.
- Inspección de árboles Git no truncados: `main` tiene **38** archivos `supabase/migrations/*.sql`, `supabase-poc` tiene **81**, con **43** que solo existen en PRE. No se debe inferir que las 43 versiones estén todas instaladas remotamente.
- Las cuatro migraciones F07.1 `20261223170000`, `20261223173000`, `20261223180000`, `20261223181000` sí constan como **instaladas funcionalmente y registradas** en la auditoría remota suministrada el 23/12 a las 16:36 UTC. QR/vehículos OFF; 3/3 cierres históricos F11.4 archivados y abiertos.
- Fuente `main` revisada: F07.1 settings/identidad, selectores F11 Situación/Causa, `prepareOfficialPdf` en UI/router y `prepare-official-pdf` en Edge, bloqueo `OPERATIONAL_EMAILS_DISABLED = true`. La Edge remota v160 ya se desplegó desde PRE; **ningún nuevo despliegue autorizado**.

## Riesgos y alcance de esta entrega

Este PR agrega un comparador **de ficheros Git únicamente** y un workflow `workflow_dispatch` de **QA offline** que ejecuta regresiones contra la versión de `main`; no consulta Supabase remoto ni necesita credenciales de usuario, service-role ni secretos. Publica el inventario de migraciones presentes solo en PRE y las cuatro versiones F07.1 esperadas.

No fusionar las ramas indiscriminadamente, ni copiar e instalar 43 migraciones automáticamente, ni ejecutar `supabase db push` ni `supabase migration repair` masivo. Al mover migraciones a `main`, preservar nombres, hashes y la historia remota y comprobar qué habría intentado aplicar el preview antes de repetirlo.

## Gates para cerrar PRO

1. **Código / CI (offline):** test F07.1 OFF/avisos, F10/F11/F06.2, selectores Situación/Causa, F09 y propietario, PDF oficial y bloqueo correo; build Vite y paridad del bundle.
2. **Base remota (solo lectura):** repetir `tools/f07_1/readonly_shared_supabase_audit.sql` y verificar 4/4 migraciones, 0 habilitaciones, 3/3 protegidas, 0 cierres automáticos. Esto NO se ejecuta en el workflow offline.
3. **Historial remoto:** `supabase migration list --remote=tefnzjvylcvffnorgzls` desde una copia que tenga todas las migraciones de PRE. Clasificar las divergencias de PRO por versión, no asumir que es seguro repararlas ni copiarlas sin más.
4. **QA autenticado real de PRO:** ROOT / ADMIN / CONTROL / PROPIETARIO; configuración F07.1 OFF; crear/incidencias/seguimiento/cierre solo con fixture controlado y autorización específica; situaciones/causas; navegación owner; PDF oficial. No utilizar incidencias históricas ni matricula de prueba 1234ABC como evidencia real.
5. **DOC-01:** 1713MST presenta `METADATA_ONLY_MATCH` en PDF canónico, pero no tiene PDF del evento enlazado; conservar documento y notificación intactos. Las dos incidencias cerradas sin enlace de PDF-evento siguen siendo deuda documental separada.

No marcar QA autenticado ni paridad remota como superados por el resultado de tests estáticos.
