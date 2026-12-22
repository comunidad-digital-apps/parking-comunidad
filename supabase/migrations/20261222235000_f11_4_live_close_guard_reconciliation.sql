-- F11.4 prerequisite: reconcile shared PRE/PRO runtime without restoring
-- an older version of close_parking_incident. No incident is closed here.
-- SQL Editor installs must be separately approved after read-only review.
begin;
do $guard$
declare
  v_def text;
  v_anchor text := '  if v_incident.state=''Cerrada'' then raise exception ''La incidencia ya fue cerrada por otro usuario o proceso.''; end if;';
  v_check text := $check$
  if v_incident.closed_at is not null then
    raise exception 'Incidencia con cierre histórico: segundo cierre bloqueado hasta F11.4.';
  end if;$check$;
begin
  select pg_get_functiondef('public.close_parking_incident(uuid,text,text)'::regprocedure)
    into v_def;
  if v_def is null then
    raise exception 'F11.4: missing close_parking_incident';
  end if;
  -- Guard is already present in GitHub #225. Preserve that implementation.
  if position('segundo cierre bloqueado hasta F11.4' in v_def)>0 then
    return;
  end if;
  -- Fail closed instead of overwriting unexpected runtime business logic.
  if position(v_anchor in v_def)=0
     or position('La incidencia fue absorbida por otro expediente.' in v_def)=0
     or position('El comentario de cierre es obligatorio.' in v_def)=0 then
    raise exception 'F11.4: live close function differs from reviewed baseline; manual review required';
  end if;
  execute replace(v_def,v_anchor,v_anchor||E'\n'||v_check);
end;
$guard$;
commit;
