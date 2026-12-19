# F09 CONTROL UI integration — disabled by default

- Extends **existing** incident form and **existing** saveIncident adapter; does not introduce a second incident flow.
- Optional dwelling/reason appears only if `F09_CONTROL_UI_ENABLED` is enabled and type is **Matrícula no registrada** with no registered vehicle; changing the type clears the selection.
- Reference is passed separately as `F09Reference`, never as `ID_Vivienda` or `related_dwelling_id`.
- Adapter uses existing RPC when there is no reference, and proposed wrapper RPC only with a reference.
- **Both `F09_CONTROL_UI_ENABLED` and `F09_BACKEND_ENABLED` are false**. The second gate rejects reference requests before contacting DB. The UI remains hidden for all end users.
- SQL prototype in PR #215 is not installed. Do not enable either gate before isolated database integration tests, code review, authorization and shared Supabase migration approval.
- ROOT UI is not modified in this PR. ROOT integration remains a distinct next development increment.
