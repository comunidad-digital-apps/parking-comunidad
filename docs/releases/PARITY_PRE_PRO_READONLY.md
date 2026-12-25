# Prueba autenticada de paridad PRE / PRO

Alcance: ROOT, ADMIN, CONTROL y PROPIETARIO. Ejecuta los mismos tests de login, navegación, carga de pantallas, permisos visibles, perfil y logout para PRE y PRO. No crea ni resuelve solicitudes, no escribe incidencias y no cambia configuración.

Workflow: `.github/workflows/parity-pre-pro-auth.yml`. Disparo manual exclusivo `workflow_dispatch` para evitar contactos inesperados con usuarios reales. Matriz serial PRE y PRO. Si faltan credenciales E2E, el workflow falla expresamente; no declara éxito por tests omitidos.

Requisitos:
- Las ocho variables secretas `E2E_{ROOT,ADMIN,CONTROL,OWNER}_{EMAIL,PASSWORD}` deben pertenecer a cuentas E2E aptas en ambas aplicaciones.
- El acceso E2E debe evitar bloquear cuentas por rate limits; las peticiones de login son reales.
- La prueba verifica navegación y roles, no valida todo el comportamiento de descarga ni backend de notificaciones, backups o Apps Script.
- El flujo actual es lectura/navegación; login/logout y sesiones siguen generando tráfico de autenticación.
- El código del test cambia únicamente el destino configurable de PRE/PRO, manteniendo PRE como valor por defecto.
- No se ejecuta en PRO hasta que el cambio de workflow haya sido revisado y aprobado.

**Contexto histórico del primer corte (no refleja el estado actual):** Contexto verificado: main `4573de10`; PRE `cecb8606`; 200/228 archivos idénticos, fuentes de frontend idénticas. Los bundles publicados se reconstruyen en CI; la versión Git de PRE no tiene todavía el guard del motivo del PR #51.

## Resultado verificable — Parity #10, 25/12/2026

- [Workflow #51698934277](https://github.com/comunidad-digital-apps/parking-comunidad/actions/runs/51698934277): **conclusión global SUCCESS**; job PRE **SUCCESS** y job PRO **SUCCESS**; paso `Navigational authenticated parity (no writes)` también **SUCCESS** en ambos.
- Commit ensayado de `main`: `af31b08b818d291419f3f0f1c470be3ac1afb91e`, posterior a PR #305 (incorporación de `getUserLastActivities` a fuente de `parking-admin`). La regresión anterior mostraba PRE ROOT `VIEW_users_RETRY_OTHER` y PRO en verde. El nuevo resultado confirma que ya no se reproduce el fallo de navegación dentro del alcance del test, **no** que todas las acciones administrativas estén certificadas.
- En la terminal del operador se verificó que la Edge compartida `parking-admin` versión **127**, actualizada el 25/12/2026 00:58:44 UTC, estaba ACTIVE y que su código descargado contiene `getUserLastActivities`. Esta es una **comprobación de código descargado**, no un inventario exhaustivo de los handlers instalados ni una prueba de operación de escritura.
- La suite ejecuta login/logout reales y navegación de ROOT, ADMIN, CONTROL y PROPIETARIO sobre ambos frontend. No crea, modifica ni cierra incidencias; tampoco prueba una regularización positiva en el Supabase compartido. No repetir Parity solo por rutina después de este éxito.

### Próxima aceptación — F11 Corregir, solo lectura

**Estado actual:** los selectores `#root-maint-situation` y `#root-maint-cause`, el formulario `#root-maint-form`, el selector de Tipo y la opción de valores personalizados están presentes en fuente y bundle de PRE y PRO. En `main`, `pro-f11-maintenance-situation-cause-selectors.test.mjs` y `pro-f10-f11-f062-parity.test.mjs` validan contratos estáticos, **no** la apertura del formulario con sesión real. Parity #10 no navega por `Corregir`.

**Secuencia de comprobación visual read-only, sin tocar expedientes ni pulsar Aplicar/Guardar:**

1. En **PRE**, entrar como ADMIN o ROOT, abrir Incidencias, mostrar el detalle de un expediente existente y abrir `Corregir / Unificar`. Comprobar que `Situación` y `Causa` sean desplegables con opciones, que el valor vigente no se pierda y que la opción de valor personalizado muestre su campo. No usar un expediente protegido para probar cambios, no escribir ni guardar nada.
2. Repetir en **PRO** con el mismo tipo de incidencia o equivalente, sin modificar datos. La presentación puede diferir entre ramas, pero las capacidades y la protección deben ser equivalentes.
3. Como CONTROL y PROPIETARIO comprobar **ausencia de acceso a Corregir**; no probar operaciones que requieran modificar permisos. El backend exige rol ADMIN/ROOT; el ocultamiento UI no sustituye la validación de autorización.
4. Registrar resultado por entorno y rol, con capturas sin datos personales cuando sea necesario. Si un selector falta o no ofrece opciones, aislar la vista concreta antes de crear un PR funcional. No aprobar F11 sobre la base de tests estáticos únicamente.

**Orden de trabajo:** cerrar F11 visual; después revisar **F07.1** como flujo independiente (ventana configurable de 7 días desde creación para acreditar regularización real, nunca umbral de antigüedad para cerrar). Los flags `IncidenciaAutoRegularizacionQRActiva` y `IncidenciaAutoRegularizacionVehiculoActiva` deben permanecer **OFF** hasta verificaciones y autorización explícita. No ejecutar `db push`, actualizar cron ni generar cierres, PDFs o correos reales en esta aceptación.
