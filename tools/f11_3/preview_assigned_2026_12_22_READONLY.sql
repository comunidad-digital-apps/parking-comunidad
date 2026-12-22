-- F11.3: READ ONLY. Which incidents were manually assigned a dwelling
-- on 22 December 2026 in Europe/Madrid? Includes open and closed cases.
-- Madrid 2026-12-22 00:00 <= timestamp < 2026-12-23 00:00.
-- No emails, no inserts, no updates, no retrospective trigger firing.
with assignments as (
 select distinct on (a.community_id,a.entity_id)
   a.id as audit_id,a.community_id,a.entity_id,a.occurred_at,
   a.metadata->>'dwellingId' as audited_dwelling_id
 from public.audit_log a
 where a.action='INCIDENT_DWELLING_ASSIGNMENT'
   and a.entity='INCIDENT'
   and a.occurred_at >= timestamptz '2026-12-21 23:00:00+00'
   and a.occurred_at < timestamptz '2026-12-22 23:00:00+00'
 order by a.community_id,a.entity_id,a.occurred_at
)
select
 a.community_id,
 i.id as incident_id,
 a.occurred_at at time zone 'Europe/Madrid' as vivienda_asignada_madrid,
 i.created_at at time zone 'Europe/Madrid' as incidencia_creada_madrid,
 i.state as estado_incidencia,
 i.type as tipo_incidencia,
 coalesce(i.infraction_plate,i.observed_plate) as matricula,
 h.display_name as vivienda,
 p.email as propietario_actual_email,
 d.event_type as aviso_tipo,
 d.state as aviso_estado,
 d.release_state as aviso_liberacion,
 d.sent_at as aviso_enviado_utc,
 case
  when d.state='sent' then 'YA_ENVIADO_NO_REPETIR'
  when d.id is not null then 'YA_PREPARADO_NO_DUPLICAR'
  when i.id is null then 'REVISAR_INCIDENCIA_INEXISTENTE'
  when i.dwelling_id::text is distinct from a.audited_dwelling_id
    then 'REVISAR_VIVIENDA_CAMBIADA'
  when i.dwelling_attributed_manually is distinct from true
    or i.merged_into_incident_id is not null
    then 'REVISAR_INCIDENCIA'
  when h.id is null then 'REVISAR_VIVIENDA_INEXISTENTE'
  when nullif(i.photo_url,'') is null then 'REVISAR_FOTOGRAFIA_ORIGINAL'
  when h.responsible_user_id is null or coalesce(p.state,'')<>'Activo'
    or coalesce(cm.state,'')<>'Activo'
    or coalesce(cm.roles @> array['PROPIETARIO']::text[],false) is not true
    or nullif(btrim(coalesce(p.email,'')),'') is null
    then 'RETENER_SIN_PROPIETARIO_VALIDO'
  else 'LISTO_PARA_PREPARAR_CON_APROBACION'
 end as veredicto
from assignments a
left join public.incidents i
  on i.id::text=a.entity_id and i.community_id=a.community_id
left join public.dwellings h
  on h.id=i.dwelling_id and h.community_id=i.community_id
left join public.profiles p on p.user_id=h.responsible_user_id
left join public.community_members cm
  on cm.user_id=h.responsible_user_id and cm.community_id=i.community_id
left join public.parking_notification_dispatch d
  on d.entity_id=i.id and d.community_id=i.community_id
  and d.event_type='incident.dwelling_assigned'
order by a.occurred_at,i.id;
