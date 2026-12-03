-- Copia de la migración aplicada en Supabase Block-out (zadhaqfkzrsgycavccvq)
-- versión 20261129083202, nombre gastos_compartidos_party_hub. Ya está aplicada: no volver a ejecutar.

-- Compartidor de gastos de Party Games Hub. Independiente de Block Out.
create table public.gastos_grupos (
  codigo text primary key,
  nombre text not null default 'Viaje',
  miembros jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.gastos_movimientos (
  id uuid primary key default gen_random_uuid(),
  grupo text not null references public.gastos_grupos(codigo) on delete cascade,
  tipo text not null check (tipo in ('gasto','pago')),
  descripcion text not null default '',
  importe_cent integer not null check (importe_cent > 0),
  pagador text not null,
  reparto jsonb not null,          -- {"Nombre": céntimos}
  modo text not null default 'igual',
  config jsonb,                    -- porcentajes/partes tal y como se metieron
  fecha date not null default current_date,
  creado_por text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index gastos_movimientos_grupo_idx on public.gastos_movimientos(grupo);

create table public.gastos_log (
  id bigserial primary key,
  grupo text not null references public.gastos_grupos(codigo) on delete cascade,
  autor text,
  accion text not null,
  detalle text not null,
  created_at timestamptz not null default now()
);
create index gastos_log_grupo_idx on public.gastos_log(grupo, created_at desc);

-- Sin acceso directo: todo pasa por funciones que exigen el código del grupo.
alter table public.gastos_grupos enable row level security;
alter table public.gastos_movimientos enable row level security;
alter table public.gastos_log enable row level security;

create or replace function public.gastos_crear_grupo(p_nombre text, p_miembros jsonb, p_autor text)
returns text language plpgsql security definer set search_path = public as $$
declare v_codigo text;
begin
  if jsonb_typeof(p_miembros) <> 'array' or jsonb_array_length(p_miembros) < 2 or jsonb_array_length(p_miembros) > 30 then
    raise exception 'miembros inválidos';
  end if;
  v_codigo := substr(md5(random()::text || clock_timestamp()::text), 1, 10);
  insert into gastos_grupos(codigo, nombre, miembros) values (v_codigo, left(coalesce(nullif(p_nombre,''),'Viaje'),80), p_miembros);
  insert into gastos_log(grupo, autor, accion, detalle) values (v_codigo, left(p_autor,40), 'grupo', 'Creó el grupo «' || left(coalesce(nullif(p_nombre,''),'Viaje'),80) || '»');
  return v_codigo;
end $$;

create or replace function public.gastos_cargar(p_codigo text)
returns jsonb language sql security definer set search_path = public stable as $$
  select case when g.codigo is null then null else jsonb_build_object(
    'grupo', to_jsonb(g),
    'movimientos', coalesce((select jsonb_agg(to_jsonb(m) order by m.fecha desc, m.created_at desc) from gastos_movimientos m where m.grupo = g.codigo), '[]'::jsonb),
    'log', coalesce((select jsonb_agg(to_jsonb(l) order by l.created_at desc) from (select * from gastos_log where grupo = g.codigo order by created_at desc limit 60) l), '[]'::jsonb)
  ) end
  from (select 1) x left join gastos_grupos g on g.codigo = p_codigo;
$$;

create or replace function public.gastos_guardar(p_codigo text, p_mov jsonb, p_autor text, p_detalle text)
returns uuid language plpgsql security definer set search_path = public as $$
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
end $$;

create or replace function public.gastos_borrar(p_codigo text, p_id uuid, p_autor text, p_detalle text)
returns void language plpgsql security definer set search_path = public as $$
begin
  delete from gastos_movimientos where id = p_id and grupo = p_codigo;
  if found then
    insert into gastos_log(grupo, autor, accion, detalle) values (p_codigo, left(p_autor,40), 'borrado', left(p_detalle,300));
    update gastos_grupos set updated_at = now() where codigo = p_codigo;
  end if;
end $$;

create or replace function public.gastos_editar_grupo(p_codigo text, p_nombre text, p_miembros jsonb, p_autor text, p_detalle text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if jsonb_typeof(p_miembros) <> 'array' or jsonb_array_length(p_miembros) < 2 or jsonb_array_length(p_miembros) > 30 then
    raise exception 'miembros inválidos';
  end if;
  update gastos_grupos set nombre = left(coalesce(nullif(p_nombre,''),nombre),80), miembros = p_miembros, updated_at = now() where codigo = p_codigo;
  if found then
    insert into gastos_log(grupo, autor, accion, detalle) values (p_codigo, left(p_autor,40), 'grupo', left(p_detalle,300));
  end if;
end $$;

revoke all on function public.gastos_crear_grupo(text, jsonb, text) from public;
revoke all on function public.gastos_cargar(text) from public;
revoke all on function public.gastos_guardar(text, jsonb, text, text) from public;
revoke all on function public.gastos_borrar(text, uuid, text, text) from public;
revoke all on function public.gastos_editar_grupo(text, text, jsonb, text, text) from public;
grant execute on function public.gastos_crear_grupo(text, jsonb, text) to anon, authenticated;
grant execute on function public.gastos_cargar(text) to anon, authenticated;
grant execute on function public.gastos_guardar(text, jsonb, text, text) to anon, authenticated;
grant execute on function public.gastos_borrar(text, uuid, text, text) to anon, authenticated;
grant execute on function public.gastos_editar_grupo(text, text, jsonb, text, text) to anon, authenticated;
