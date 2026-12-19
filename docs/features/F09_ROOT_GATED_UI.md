# F09.1 ROOT UI behind disabled gate

Adds dormant markup inside the existing ROOT maintenance panel, only for incidents of type `Matrícula no registrada`. Both buttons are disabled, the section is hidden by the constant `F09_ROOT_UI_ENABLED=false`, and no new RPC is invoked. No changes to existing corrections, scores, incidents, PDFs or notifications. This is a staged UI skeleton, not an operational feature. Activation requires SQL integration tests, approved shared backend migration, secure staff read API, and a distinct code review. The frontend bundle is synced with source modules.
