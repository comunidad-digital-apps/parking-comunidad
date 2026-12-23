-- F07.1: PostgreSQL does not provide min(uuid), so select the only
-- eligible incident by array_agg AFTER requiring count(*)=1.
-- This is an additive, guarded migration. PRE and PRO share Supabase.
-- Do not apply remotely without explicit approval.
begin;
do $fix$
declare
  definition text;
  original_expr text := 'count(*),min(i.id)';
  corrected_expr text := 'count(*),(array_agg(i.id))[1]';
begin
  select pg_get_functiondef('public.resolve_parking_control(text,text)'::regprocedure)
    into definition;
  if position('F07_1_QR_VALID_CONTROL_AUTO_CLOSE' in definition)=0 then
    raise exception 'F07.1 QR close patch not installed; refusing unreviewed rewrite';
  end if;
  if position(original_expr in definition)=0 then
    if position(corrected_expr in definition)>0 then return; end if;
    raise exception 'F07.1 QR UUID selection differs from reviewed baseline';
  end if;
  execute replace(definition,original_expr,corrected_expr);
end
$fix$;
commit;
