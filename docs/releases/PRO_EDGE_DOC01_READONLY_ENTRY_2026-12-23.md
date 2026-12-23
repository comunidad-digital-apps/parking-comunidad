# PRO: paridad parcial del inspector DOC-01 en entrypoint Edge (23/12/2026)

Esta promoción es **código fuente, no un despliegue**. La Edge `parking-notifications` v160 ya fue publicada en el único Supabase de PRE/PRO desde PRE y devolvió para 1713MST `METADATA_ONLY_MATCH`.

## Alcance exacto
- Se importa el módulo `official-pdf-readonly-inspector.ts` ya incorporado por PR #268.
- Se añade **solo** el handler `inspect-doc01-1713mst-readonly` para el UUID permitido, autenticación ROOT y perfil Activo. Su helper descarga PDF y evidencias, compara en memoria y devuelve un resumen sin exponer los bytes.
- No se cambia `tick`, informes semanales, Gmail/outbox, secretos, configuración, Resend, SQL, ni `download-official-pdf`; se conserva en **main** `const OPERATIONAL_EMAILS_DISABLED = true;`.
- No se importa `index.ts` entero de PRE: los puntos de entrada siguen teniendo diferencias de arquitectura y lógica de correo y deben reconciliarse por separado.

## Condiciones
Tests fuente y tipado Deno en CI. **No** ejecutar `supabase functions deploy` tras merge ni alterar el remoto v160. Ningún correo ni PDF se modifica, y F07.1 sigue con ambos switches OFF. No reparar ni recrear el PDF de 1713MST; su enlace de evento continúa pendiente.
