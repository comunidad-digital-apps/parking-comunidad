-- SCANNER CONTROL ONLY: security correction for existing public RPC.
-- The PRE/PRO database is shared: version in Git only, no remote execution.
-- ADMIN and ROOT alone must never scan QR or look up plates via CONTROL.
-- A user with CONTROL (including ADMIN+CONTROL) remains authorized.
begin;
do $scanner_gate$
declare
  v_def text;
  v_old text := $old$  select cm.community_id into v_community
    from public.community_members cm
   where cm.user_id = (select auth.uid()) and cm.state = 'Activo'
     and cm.roles && array['ADMIN','CONTROL']::text[]
   order by cm.created_at limit 1;
  if v_community is null and private.is_root() then
    select id into v_community from public.communities where state = 'Activo' order by created_at limit 1;
  end if;
$old$;
  v_new text := $new$  -- SCANNER_CONTROL_ONLY_20261225: scanner needs the actual CONTROL role.
  -- ADMIN and ROOT do not grant scanner privileges on their own.
  select cm.community_id into v_community
    from public.community_members cm
   where cm.user_id = (select auth.uid()) and cm.state = 'Activo'
     and 'CONTROL'=any(cm.roles)
   order by cm.created_at limit 1;
$new$;
begin
  select pg_get_functiondef(
    'public.resolve_parking_control(text,text)'::regprocedure
  ) into v_def;
  if v_def is null then
    raise exception 'Scanner RPC missing: no authorization patch applied';
  end if;
  if position('SCANNER_CONTROL_ONLY_20261225' in v_def)>0 then
    return;
  end if;
  if position(v_old in v_def)=0 or
     (length(v_def)-length(replace(v_def,v_old,'')))<>length(v_old) then
    raise exception 'Scanner role gate differs from reviewed source: no patch applied';
  end if;
  execute replace(v_def,v_old,v_new);
end
$scanner_gate$;
commit;
