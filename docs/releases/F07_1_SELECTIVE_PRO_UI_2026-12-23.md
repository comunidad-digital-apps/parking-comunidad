# F07.1: promoción selectiva frontend PRO — 23/12/2026

**Alcance:** solo UI de F07.1 desde PRE a PRO; base Git `main` posterior a PR #266. Conserva los cambios de F09/F10/F11/F06.2 y las correcciones propias de PRO.

- `assets/js/supabase/settings.js`: cuatro claves de configuración y validación de plazo 1–90 días.
- `assets/js/admin/advanced.js`: panel Identidad con indicador de propuesta, plazo y dos interruptores, renderizados inicialmente en OFF cuando faltan valores.
- `assets/js/i18n.js`: textos ES/EN exclusivos para los controles y propuesta QR.
- `assets/js/admin/incidents.js`: aviso informativo condicionado a `IncidenciaPlazoPropuestaActiva`, solo ADMIN/ROOT, incidentes QR abiertos dentro del plazo, excluidas las 3 incidencias históricas F11.4; no contiene cierre automático.
- `assets/js/app.bundle.js`: reconstruido desde los catorce módulos de la **rama PRO** con el builder reproducible, no copiado de PRE.
- Test de regresión F07.1 y los tests ya existentes de selectores Situación/Causa, F10/F11/F06.2 y F09/propietario.

**Seguridad:** F07.1 ya está instalado y registrado 4/4 en el único Supabase de PRE/PRO, pero ambos interruptores están OFF; la promoción de UI **no debe activarlos**, ni ejecutar migraciones, tocar cron, correos o Edge. No guardar un cambio a los interruptores durante el smoke de PRO. Activación real requiere autorización futura específica.

**Gate de merge:** CI verde, `npm test`, `npm run check:frontend`, `npm run build:vite`; validar que los selectores de Situación y Causa de PR #250 permanecen y que OWNER no ve la propuesta interna.
