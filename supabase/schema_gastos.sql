-- Esquema de referencia del compartidor de gastos (Supabase, proyecto zadhaqfkzrsgycavccvq).
-- Copia del estado de la base de datos a 29-11-2026, sacada de Supabase.
-- No incluye claves primarias/ajenas, índices ni políticas RLS: es una referencia, no una migración lista para aplicar.

create table if not exists gastos_grupos (
  codigo text not null,
  nombre text not null default 'Viaje',
  miembros jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists gastos_movimientos (
  id uuid not null default gen_random_uuid(),
  grupo text not null,
  tipo text not null,
  descripcion text not null default '',
  importe_cent integer not null,
  pagador text not null,
  reparto jsonb not null,
  modo text not null default 'igual',
  config jsonb,
  fecha date not null default current_date,
  creado_por text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists gastos_log (
  id bigserial not null,
  grupo text not null,
  autor text,
  accion text not null,
  detalle text not null,
  created_at timestamptz not null default now()
);

CREATE OR REPLACE FUNCTION public.gastos_cargar(p_codigo text)
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select case when g.codigo is null then null else jsonb_build_object(
    'grupo', to_jsonb(g),
    'movimientos', coalesce((select jsonb_agg(to_jsonb(m) order by m.fecha desc, m.created_at desc) from gastos_movimientos m where m.grupo = g.codigo), '[]'::jsonb),
    'log', coalesce((select jsonb_agg(to_jsonb(l) order by l.created_at desc) from (select * from gastos_log where grupo = g.codigo order by created_at desc limit 60) l), '[]'::jsonb)
  ) end
  from (select 1) x left join gastos_grupos g on g.codigo = p_codigo;
$function$;

CREATE OR REPLACE FUNCTION public.gastos_crear_grupo(p_nombre text, p_miembros jsonb, p_autor text)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare v_codigo text;
begin
  if jsonb_typeof(p_miembros) <> 'array' or jsonb_array_length(p_miembros) < 2 or jsonb_array_length(p_miembros) > 30 then
    raise exception 'miembros inválidos';
  end if;
  v_codigo := substr(md5(random()::text || clock_timestamp()::text), 1, 10);
  insert into gastos_grupos(codigo, nombre, miembros) values (v_codigo, left(coalesce(nullif(p_nombre,''),'Viaje'),80), p_miembros);
  insert into gastos_log(grupo, autor, accion, detalle) values (v_codigo, left(p_autor,40), 'grupo', 'Creó el grupo «' || left(coalesce(nullif(p_nombre,''),'Viaje'),80) || '»');
  return v_codigo;
end $function$;

CREATE OR REPLACE FUNCTION public.gastos_editar_grupo(p_codigo text, p_nombre text, p_miembros jsonb, p_autor text, p_detalle text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if jsonb_typeof(p_miembros) <> 'array' or jsonb_array_length(p_miembros) < 2 or jsonb_array_length(p_miembros) > 30 then
    raise exception 'miembros inválidos';
  end if;
  update gastos_grupos set nombre = left(coalesce(nullif(p_nombre,''),nombre),80), miembros = p_miembros, updated_at = now() where codigo = p_codigo;
  if found then
    insert into gastos_log(grupo, autor, accion, detalle) values (p_codigo, left(p_autor,40), 'grupo', left(p_detalle,300));
  end if;
end $function$;

CREATE OR REPLACE FUNCTION public.gastos_guardar(p_codigo text, p_mov jsonb, p_autor text, p_detalle text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare v_id uuid; v_nuevo boolean;
begin
  if not exists (select 1 from gastos_grupos where codigo = p_codigo) then raise exception 'grupo no existe'; end if;
  v_id := nullif(p_mov->>'id','')::uuid;
  v_nuevo := v_id is null or not exists (select 1 from gastos_movimientos where id = v_id and grupo = p_codigo);
  if v_nuevo then
    insert into gastos_movimientos(grupo, tipo, descripcion, importe_cent, pagador, reparto, modo, config, fecha, creado_por)
    values (p_codigo, p_mov->>'tipo', left(coalesce(p_mov->>'descripcion',''),120), (p_mov->>'importe_cent')::int, p_mov->>'pagador',
            p_mov->'reparto', coalesce(p_mov->>'modo','igual'), p_mov->'config', coalesce((p_mov->>'fecha')::date, current_date), left(p_autor,40))
    returning id into v_id;
  else
    update gastos_movimientos set tipo = p_mov->>'tipo', descripcion = left(coalesce(p_mov->>'descripcion',''),120),
      importe_cent = (p_mov->>'importe_cent')::int, pagador = p_mov->>'pagador', reparto = p_mov->'reparto',
      modo = coalesce(p_mov->>'modo','igual'), config = p_mov->'config', fecha = coalesce((p_mov->>'fecha')::date, fecha), updated_at = now()
    where id = v_id and grupo = p_codigo;
  end if;
  insert into gastos_log(grupo, autor, accion, detalle) values (p_codigo, left(p_autor,40), case when v_nuevo then 'alta' else 'edicion' end, left(p_detalle,300));
  update gastos_grupos set updated_at = now() where codigo = p_codigo;
  return v_id;
end $function$;

CREATE OR REPLACE FUNCTION public.gastos_borrar(p_codigo text, p_id uuid, p_autor text, p_detalle text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  delete from gastos_movimientos where id = p_id and grupo = p_codigo;
  if found then
    insert into gastos_log(grupo, autor, accion, detalle) values (p_codigo, left(p_autor,40), 'borrado', left(p_detalle,300));
    update gastos_grupos set updated_at = now() where codigo = p_codigo;
  end if;
end $function$;
