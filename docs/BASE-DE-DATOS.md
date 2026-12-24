# Base de datos de Cantera

Diseño propuesto para PostgreSQL en Supabase. Todavía no hay migraciones. Vuelve al [README](../README.md).

## Convenciones

- Llave primaria `uuid default gen_random_uuid()`.
- `negocio_id uuid not null` en toda tabla de negocio. En las tablas de abajo no se repite.
- Dinero en `numeric(10,2)`; momentos en `timestamptz`; días en `date`. Zona horaria del negocio: `America/Guayaquil`.
- Nombres en español y `snake_case`.
- Los catálogos usan `activo`; los movimientos usan `anulado`, `motivo_anulacion`, `anulado_por` y `anulado_en`.
- El precio se copia al registrar la operación, para que un cambio de tarifa no altere el historial.

## Tablas comunes

| Tabla | Contenido |
|---|---|
| **whatsapp_numeros / ia_configuracion** | Un número por negocio e IA apagada; definición en Seguridad §2 e IA |
| **negocios** | nombre, slug, logo_url, colores, direccion, whatsapp, correo, razon_social, ruc, zona_horaria, activo |
| **modulos / negocio_modulos** | Módulos contratados por cada negocio |
| **perfiles** | id (= auth.users.id), negocio_id, nombre, rol, activo |
| **horario_atencion / excepciones_horario** | Horario semanal, feriados y cierres |
| **contactos** | nombre, celular, interes, mensaje, consentimiento_id, estado |
| **consentimientos** | titular, finalidad, version_politica, aceptado_en, retirado_en |
| **auditoria** | usuario_id, accion, tabla, registro_id, detalle jsonb, creado_en — **solo insert, desde funciones**; definición en Seguridad §4 |
| **intentos_login / limites_peticiones** | Bloqueo de acceso y límites de uso |
| **avisos** | tipo, canal, destinatario, datos, clave_unica, estado, intentos, enviado_en |
| **conversaciones / mensajes** | Historial del agente y estado `bot` o `humano`; `wa_message_id` único |

## Tablas propias

| Tabla | Campos principales |
|---|---|
| **proyectos** | nombre, slug, ubicacion, fase, presupuesto (privado), entrega_estimada, visible_en_web |
| **avances** | proyecto_id, fase, porcentaje, nota, fecha, creado_por — **solo insert** |
| **avance_fotos** | avance_id, url, visible_para_comprador |
| **unidades** | proyecto_id, codigo, piso, area_m2, precio, estado (`disponible` / `reservada` / `vendida`) |
| **interesados** | nombre, celular, correo, consentimiento_id |
| **visitas** | interesado_id, proyecto_id, asesor_id, periodo, estado |
| **reservas_unidad** | unidad_id, interesado_id, asesor_id, vence_en, estado (`activa` / `vencida` / `cancelada` / `vendida`) |
| **materiales** | codigo, nombre, formato, acabado, m2_por_caja, precio_m2 |
| **lotes** | material_id, codigo, tono, stock_m2, comprometido_m2 |
| **cotizaciones** | numero, interesado_id, proyecto_id, subtotal, tasa_iva, total, vence_en, estado |
| **cotizacion_items** | cotizacion_id, lote_id, area_m2, desperdicio_pct, cajas, precio_m2 |
| **despachos** | cotizacion_id, lote_id, m2, entregado_en, recibido_por |
| **casos_posventa** | unidad_id, descripcion, estado, creado_en |

## Relaciones

```mermaid
erDiagram
  negocios ||--o{ proyectos : construye
  proyectos ||--o{ avances : registra
  avances ||--o{ avance_fotos : muestra
  proyectos ||--|{ unidades : contiene
  unidades ||--o{ reservas_unidad : aparta
  interesados ||--o{ reservas_unidad : solicita
  interesados ||--o{ visitas : agenda
  proyectos ||--o{ visitas : recibe
  materiales ||--o{ lotes : ingresa
  interesados ||--o{ cotizaciones : pide
  cotizaciones ||--|{ cotizacion_items : detalla
  lotes ||--o{ cotizacion_items : compromete
  lotes ||--o{ despachos : sale
  unidades ||--o{ casos_posventa : reporta
```

## La regla principal, en la base

> Una unidad tiene una sola reserva activa, y un lote nunca compromete más metros de los que tiene.

```sql
-- Una sola reserva activa por unidad
create unique index una_reserva_activa
  on reservas_unidad (unidad_id) where estado = 'activa';

-- El lote no compromete más de lo que tiene
alter table lotes add constraint lote_no_sobrevendido
  check (comprometido_m2 >= 0 and comprometido_m2 <= stock_m2);

create function comprometer_lote(p_lote uuid, p_m2 numeric) returns void
language plpgsql as $$
begin
  if p_m2 <= 0 then raise exception 'La cantidad debe ser mayor que cero'; end if;
  update lotes set comprometido_m2 = comprometido_m2 + p_m2
  where id = p_lote and stock_m2 - comprometido_m2 >= p_m2;
  if not found then raise exception 'El lote no tiene metros suficientes'; end if;
end $$;
```

La condición y la suma ocurren en una sola instrucción, así que dos cotizaciones simultáneas no pueden tomar los mismos metros.

## Funciones

El dinero, el stock y los cupos solo cambian mediante funciones. Cada una valida el rol, aplica la regla y escribe en `auditoria`.

| Función | Qué hace |
|---|---|
| `reservar_unidad(unidad, interesado, dias)` | Crea la reserva exclusiva y cambia el estado de la unidad |
| `liberar_vencidos()` | Tarea diaria: libera reservas y lotes vencidos |
| `cotizar_acabados(items)` | Calcula desperdicio, cajas completas e IVA en el servidor |
| `enviar_cotizacion(id)` | Congela precios y compromete los lotes |
| `registrar_avance(proyecto, fase, porcentaje)` | Guarda el avance con autor y fotos |

## Permisos (RLS)

RLS va activado en todas las tablas desde su creación. Ejemplo del patrón:

```sql
create function mi_negocio() returns uuid
language sql stable security definer set search_path = '' as $$
  select negocio_id from public.perfiles
  where id = (select auth.uid()) and activo
$$;

create function mi_rol() returns text
language sql stable security definer set search_path = '' as $$
  select rol from public.perfiles
  where id = (select auth.uid()) and activo
$$;

alter table reservas_unidad enable row level security;

create policy reservas_unidad_lectura on reservas_unidad for select
  using (negocio_id = (select mi_negocio())
         and (select mi_rol()) in ('asesor','gerencia'));

-- Sin políticas de insert, update ni delete: solo cambian mediante funciones
```

Como en GymOS, para los roles con dos pasos estas funciones deben devolver `null` si la sesión no completó el segundo factor (`aal2`).

- Las vistas públicas `web_*` exponen solo columnas elegidas, sin costos ni datos personales.
- El usuario `anon` no lee ninguna tabla directamente.
- Toda función `security definer` fija su `search_path` y revoca `execute` a `public`.

## Tareas programadas

| Cuándo | Qué hace |
|---|---|
| Cada minuto | `enviar-avisos` toma los avisos pendientes; `clave_unica` evita duplicados |
| Cada día, 03:00 | Respaldo cifrado con `pg_dump` fuera de Supabase |
| Cada día, 04:00 | Limpieza: vencimientos, direcciones IP y datos que ya cumplieron su plazo |

## Pruebas mínimas

- Dos operaciones simultáneas no rompen la regla principal.
- Un usuario de otro negocio no lee ni modifica nada.
- Cada rol accede solo a lo que indica la tabla de roles del README.
- Una función pública con token vencido o usado no devuelve datos.
