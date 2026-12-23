-- F07.1: fix incorrect TEXT casts in automatic closure audit INSERTS.
-- public.audit_log.entity_id is UUID since schema migration 20261028011100.
-- Shared PRE/PRO Supabase: no remote execution without approval.
begin;
do $fix$
declare
  def text;
  original_expr text := $pattern$'INCIDENT',v_closed::text,'F07.1: QR autorizado dentro de plazo'$pattern$;
  corrected_expr text := $pattern$'INCIDENT',v_closed,'F07.1: QR autorizado dentro de plazo'$pattern$;
begin
  select pg_get_functiondef('public.resolve_parking_control(text,text)'::regprocedure)
    into def;
  if position('F07_1_QR_VALID_CONTROL_AUTO_CLOSE' in def)=0 then
    raise exception 'F07.1 QR closure patch absent; refusing unreviewed rewrite';
  end if;
  if position(original_expr in def)=0 then
    if position(corrected_expr in def)>0 then return; end if;
    raise exception 'F07.1 QR audit insertion differs from reviewed baseline';
  end if;
  execute replace(def,original_expr,corrected_expr);
end
$fix$;

do $fix$
declare
  def text;
  original_expr text := $pattern$'INCIDENT',closed_id::text,'F07.1: alta acreditada dentro de plazo'$pattern$;
  corrected_expr text := $pattern$'INCIDENT',closed_id,'F07.1: alta acreditada dentro de plazo'$pattern$;
begin
  select pg_get_functiondef('private.parking_f07_auto_close_registration()'::regprocedure)
    into def;
  if position('INCIDENT_VEHICLE_AUTO_REGULARIZED' in def)=0 then
    raise exception 'F07.1 registration closer absent; refusing unreviewed rewrite';
  end if;
  if position(original_expr in def)=0 then
    if position(corrected_expr in def)>0 then return; end if;
    raise exception 'F07.1 registration audit insertion differs from reviewed baseline';
  end if;
  execute replace(def,original_expr,corrected_expr);
end
$fix$;
commit;
