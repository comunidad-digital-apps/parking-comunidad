# ROOT técnico en Supabase

## Contrato heredado

La versión estable permite utilizar el mismo email visible con dos credenciales distintas:

- contraseña técnica → sesión ROOT;
- contraseña funcional normal → usuario normal.

La comprobación ROOT ocurre primero y, si no coincide, continúa el login normal.

## Diseño Supabase

Supabase Auth no admite dos usuarios con el mismo email. Por eso:

- ROOT tiene un email Auth interno no mostrado al usuario;
- `private.technical_root_accounts` mapea email técnico visible → usuario Auth interno;
- un verificador PBKDF2-SHA256 privado permite saber si la contraseña introducida es la técnica sin provocar un intento Auth fallido sobre ROOT;
- si el verificador coincide, se autentica la identidad Auth interna con esa misma contraseña;
- si no coincide, se intenta el login normal con el email visible;
- el frontend y la auditoría muestran siempre el email técnico visible, nunca el interno.

No se guarda la contraseña en texto plano.

## Aprovisionamiento

Aplicar primero la migración 127 y después:

```bash
cd tools/sheet-import
read "ROOT_LOGIN_EMAIL?Email técnico ROOT: "
read -s "ROOT_PASSWORD?Contraseña ROOT actual: "
echo
export ROOT_LOGIN_EMAIL ROOT_PASSWORD
export ROOT_DISPLAY_NAME="Administrador"
node --env-file=.env ./root-provision.mjs
unset ROOT_PASSWORD ROOT_LOGIN_EMAIL ROOT_DISPLAY_NAME
```

El script usa `SUPABASE_URL` y `SUPABASE_SERVICE_ROLE_KEY` desde `.env` local.

Nunca copiar ROOT password al repo, documentación, logs ni frontend.

## Tests obligatorios

- contraseña técnica correcta → ROOT;
- contraseña técnica incorrecta + contraseña normal correcta del mismo email → usuario normal;
- contraseña incorrecta para ambos → 401;
- ROOT no aparece en listado normal;
- ROOT no tiene `community_members`;
- ADMIN no puede cambiar ROOT;
- perfil ROOT no puede cambiar contraseña técnica por el flujo normal;
- audit ROOT usa email técnico visible;
- ROOT ve Sistema; ADMIN no.

## Atribución funcional ROOT en incidencias/seguimientos — 16/12/2026

**REMOTO informado por operador:** la función `private.parking_incident_actor(uuid)` se sustituyó directamente en el único Supabase de PRE/PRO para registrar el único CONTROL activo de la comunidad cuyo email coincide con el login visible de ROOT. Los usuarios autenticados no ROOT conservan su propio UUID de membresía. No se fusionaron cuentas Auth. El mapeo devolvió una sola correspondencia válida. Se regularizaron exactamente **70 incidencias y 74 seguimientos** históricos del 01–16/12 (hora Madrid), con 0 `created_by` sin autor en las comprobaciones; otros usuarios conservaron sus registros. **No repetir el backfill.**

**CÓDIGO versionado en PR selectivo:** `supabase/migrations/20261216173000_root_incident_followup_actor_control.sql`, con test pgTAP `supabase/tests/042_root_incident_followup_actor_control.sql`. No contiene updates históricos. La función también es utilizada por rutas de cierre (`closed_by`, `resolved_by`); validar dichos consumidores, no asumir que solo afecta a altas. Este es un cambio exclusivamente SQL/documentación, **no** promoción general de PRE a PRO.

**Pendiente:** prueba autenticada de alta y seguimiento ROOT posteriores al cambio, verificación de cierres/solicitudes, reconciliar historial de migraciones remotas antes de cualquier nuevo despliegue. PRE y PRO comparten base: **no ejecutar `db push` ni SQL manual al fusionar**. El estado SQL remoto no queda demostrado solo por GitHub; la evidencia procede de consultas comunicadas por el operador. Los totales del Excel por día necesitan una exportación posterior, pues se observó pasar de 144 a 145 seguimientos.
