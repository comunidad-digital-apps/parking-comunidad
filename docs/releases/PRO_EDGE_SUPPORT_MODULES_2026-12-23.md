# PRO: Módulos auxiliares Edge de notificaciones (paso 1, sin despliegue)

Contexto (23/12/2026): `main` tiene F09/F10/F11/F06.2 y F07.1 UI; `supabase-poc` posee los módulos TS usados por la Edge `parking-notifications` **v160 ya instalada en el Supabase compartido PRE/PRO**. `main` aún no posee 19 módulos auxiliares.

## Este PR

- Incorpora **únicamente los 19 módulos TS auxiliares idénticos a los blobs revisados en PRE**, sin modificaciones de código.
- **No modifica `supabase/functions/parking-notifications/index.ts`**, ni la otra función `parking-admin`. Sin cambio de ruta ni alteración de la Edge v160 ya desplegada.
- No toca migraciones, secretos, permisos, configuración, Resend, cron, correos, frontend ni el estado de los dos switches F07.1 (ambos OFF).
- Estos archivos, sin importar aún desde el `index.ts` actual de PRO, no cambian el comportamiento de ejecución. La prueba offline adjunta controla que no se modifique ningún `index.ts` ni se elimine un archivo de PRO.

## Pendiente en un PR separado

`supabase/functions/parking-notifications/index.ts` diverge: PRE ya integra DOC-01, F11.3 y F11.4, pero `main` mantiene lógica y salvaguardas de reportes y correos. Se identificaron líneas presentes **solo en main**, entre ellas `OPERATIONAL_EMAILS_DISABLED = true`, construcción de informe semanal e integración de outbox. **Nunca copiar el `index.ts` entero desde PRE a `main`** sin revisar y conservar estas diferencias operativas.

Plan: comparar la lógica de handlers y transporte de ambos index, preservar explícitamente las salvaguardas y generar un PR de adaptación con tests offline. **No desplegar Edge de nuevo al promover código**; v160 ya está operativa.

### Puertas operativas

- CI de PR; verificar lista de archivos: 19 archivos `*.ts` auxiliares, un test, este documento; **0 puntos de entrada modificados**.
- No fusionar hasta que las comprobaciones pertinentes estén verdes y el usuario revise.
- No ejecutar SQL ni `supabase functions deploy`.
