# PRE/PRO — comprobación de definiciones SQL vigentes

Después del PR #277, la auditoría del operador devolvió indicadores de objeto positivos para las **16 fuentes exclusivas de PRE**, aun cuando esas versiones no figuran registradas en `supabase_migrations.schema_migrations`. La versión adicional PRO `20261216173000` sí constó registrada en la comprobación más reciente; su actor privado existe y contiene una referencia a la identidad ROOT.

**Esto NO autoriza instalar, reinstalar o registrar las 16 versiones.** Es plausible que algunas fueran ejecutadas vía SQL Editor y que otras hayan sido sustituidas por definiciones posteriores.

## Consulta manual de solo lectura

`tools/release/audit_effective_incident_definitions_READONLY.sql`

Devuelve una fila por definición de RPC/función, sus indicadores sintácticos (orientativos, no equivalencia de código), su fingerprint MD5 del texto vigente, estado SECURITY DEFINER; además triggers relevantes y los 3 incidentes F11.4 archivados/abiertos. Usa `BEGIN TRANSACTION READ ONLY`, no invoca funciones de negocio, no envía correos ni actualiza ninguna tabla.

## Interpretación

- `exists=false` o `enabled=false`: revisar el objeto y contrato exactos. No ejecutar SQL por reflejo.
- `markers` parcialmente `false`: revisar la definición efectiva con atención; puede deberse a una implementación alternativa, no necesariamente a un defecto.
- Todos los marcadores `true` tampoco prueban equivalencia semántica. Validar permisos ROOT/ADMIN/CONTROL y requisitos de cierre, asociación, documentación y regularización.
- No comparar fingerprint contra fuentes PRE textualmente como prueba definitiva: las migraciones pueden contener DDL y parches sucesivos.
- Las tres F11.4 deben permanecer `Abierta`, `closed_at IS NULL` y archivadas.
- F07.1 debe continuar con ambos switches OFF; no realizar cierres automáticos ni volver a desplegar Edge.

## Estado

Smoke funcional PRO 11/11 superado, fotografías y PDF de 5678ABC comparados PRE/PRO, CI y Pages correctos. La auditoría SQL vigentes es un gate técnico final para clasificar la deuda de versiones, **no** un procedimiento de instalación.
