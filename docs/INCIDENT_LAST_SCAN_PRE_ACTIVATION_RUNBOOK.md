> **Actualizacion de vigencia — 11/12/2026:** se mantiene el contenido historico de este documento. El [estado operativo actual](ESTADO_OPERATIVO_2026-12-11.md) recoge la prueba ROOT recibida y revocada, las 54 incidencias Abiertas y los bloqueos de envio. No interpretar hitos anteriores como despliegues o entregas actuales.

# Activación controlada de «Último escaneo» (PRE)

## Contexto

- GitHub Pages PRE: `https://floresderiviera.github.io/parking-comunidad/preproduccion/`.
- Base Supabase compartida PRE/PRO: `tefnzjvylcvffnorgzls`.
- Función SQL incluida en el repositorio: `supabase/migrations/20261208140000_incident_last_scan_readonly.sql`.
- El frontend PR de esta rama activa **solo en la ruta PRE** la bandera `PARKING_LAST_SCAN_RPC_ENABLED`; sigue `false` en la URL raíz de PRO.
- **No fusionar este PR antes de verificar que la función SQL está aplicada a Supabase.** Si se activa antes, los 404 volverán a romper la regresión autenticada de PRE.

## 1. Comprobación local de migraciones (sin escritura)

En el Mac, desde el checkout correcto y autenticado:

```bash
cd ~/Documents/Codex/parking-comunidad-mailapp-deploy
git fetch origin
git checkout supabase-poc
git pull --ff-only origin supabase-poc
supabase --version
supabase link --project-ref tefnzjvylcvffnorgzls
supabase migration list --linked
supabase db push --linked --dry-run
```

**Condición para continuar:** el listado y el dry-run muestran que la única migración que se aplicaría es `20261208140000_incident_last_scan_readonly.sql`; no hay migraciones antiguas, cambios de roles/seed/vault, ni un destino distinto de `tefnzjvylcvffnorgzls`. Si hay cualquier discrepancia, **detenerse y revisar**, no usar `--include-all` ni `migration repair` a ciegas.

El CLI v3 mantiene compatibilidad de `--linked` aunque favorece `--remote`; no usar `db reset`, que puede eliminar datos.

## 2. Aplicación (solo tras revisar el dry-run)

```bash
supabase db push --linked
supabase migration list --linked
```

Verificar en Supabase Dashboard / SQL Editor **solo lectura**:

```sql
select p.oid::regprocedure::text as function_signature,
       p.prosecdef as security_definer
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public' and p.proname = 'incident_last_scan_times';
```

Debe existir `public.incident_last_scan_times()` y `security_definer = false`. No ejecutar la función en el SQL Editor con rol elevado para inferir permisos RLS de usuarios: esa prueba no verifica el comportamiento real de perfiles.

## 3. Activar UI solo en PRE

Una vez confirmada la instalación, revisar y mergear el PR de activación PRE. La compilación Pages publica PRE bajo `/preproduccion/`; el flag se evalúa antes de cargar `assets/js/supabase/incidents.js`.

Validar con usuario ADMIN y CONTROL:

- Incidencias → **Lista de incidencias**, columna **Último escaneo** visible.
- Un QR escaneado/control por matrícula asociado a una incidencia muestra fecha real, en hora Madrid.
- Incidencias sin controles asociados muestran `—`.
- Ordenación y exportación CSV/XLSX.
- Regresión autenticada ROOT/ADMIN/CONTROL/PROPIETARIO y Smoke Pages en verde.

## 4. Seguridad/alcance

No modificar notificaciones, correo, adjuntos, RLS ni datos históricos; los correos automáticos siguen desactivados. Si la regresión falla, diagnosticar endpoint redaccionado y **revertir el PR de activación UI**. La función SQL es de lectura y debe respetar RLS existente.
