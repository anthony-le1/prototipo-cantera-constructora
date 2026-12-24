# Cantera

Sistema web para constructoras: **sitio público de proyectos y showroom**, **panel de obra** (avance, unidades, acabados por lote y cotizaciones) y **agente de WhatsApp**.

**Estado:** prototipo visual terminado · sistema en diseño, todavía sin construir · **Actualizado:** 2026-12-24

![Portada de Cantera](docs/portada.jpg)

**Stack:** Next.js (App Router) · TypeScript · Tailwind · shadcn/ui · Supabase (PostgreSQL, RLS, Auth, Storage, Realtime, Edge Functions) · Vercel

## Documentación

- [Base de datos](docs/BASE-DE-DATOS.md): tablas, reglas, permisos y funciones
- [Decisiones](docs/DECISIONES.md): qué se propone, por qué y qué falta preguntar
- [Prototipo](docs/PROTOTIPO.md): cómo abrirlo, manual de uso y créditos

## Qué resuelve

El avance se cuenta por teléfono, dos asesores ofrecen la misma unidad y el material de un cliente termina despachado en otra obra.

**La regla que no se puede romper:** una unidad tiene una sola reserva activa, y un lote nunca compromete más metros de los que tiene.

## Pilares

1. **Una unidad, un comprador.** La reserva es exclusiva y tiene fecha de caducidad.
2. **El tono se controla por lote.** Un despacho no mezcla partidas.
3. **El avance se demuestra.** Cada porcentaje lleva fecha, responsable y fotos.
4. **Listo para más de un cliente.** Toda tabla de negocio lleva `negocio_id`. Aunque se empiece con una sola constructora, queda listo para vender el mismo sistema a otra.
5. **Nada se borra.** Los registros se desactivan o se anulan con motivo. La excepción es el derecho de eliminación de datos personales, que se anonimizan.

## Arquitectura

```mermaid
flowchart LR
  subgraph Personas
    P0["Interesado"]
    U0["Comprador"]
    U1["Asesor comercial"]
    U2["Residente de obra"]
    U3["Bodega"]
    U4["Gerencia"]
    W["Usuario de WhatsApp"]
  end
  subgraph Vercel["Vercel · Next.js"]
    SITIO["Sitio público<br/>Server Components"]
    PROXY["proxy.ts<br/>sesión y CSP"]
    PANEL["Panel privado<br/>TanStack Query"]
  end
  subgraph Supabase
    AUTH["Auth<br/>sesión y dos pasos"]
    DB[("PostgreSQL<br/>RLS, vistas web_*, funciones")]
    ST["Storage"]
    RTM["Realtime"]
    EFC["Edge Function<br/>solicitudes-web"]
    EFW["Edge Function<br/>whatsapp-webhook"]
    EFN["Edge Function<br/>enviar-avisos"]
    CRON["pg_cron"]
  end
  subgraph Terceros
    META["WhatsApp Cloud API"]
    RES["Resend"]
    TS["Turnstile"]
  end
  P0 --> SITIO
  U0 --> PROXY
  U1 --> PROXY
  U2 --> PROXY
  U3 --> PROXY
  U4 --> PROXY
  W --> META --> EFW --> DB
  EFW --> META
  SITIO -->|solo vistas web_*| DB
  SITIO --> EFC --> DB
  EFC -->|verifica| TS
  PROXY --> PANEL
  PANEL --> AUTH
  PANEL -->|RLS y funciones| DB
  PANEL --> ST
  DB --> RTM --> PANEL
  CRON --> EFN
  DB --> EFN
  EFN --> META
  EFN --> RES
```

### Cómo se conecta cada pieza

| De | A | Por dónde | Protección |
|---|---|---|---|
| Sitio público | PostgreSQL | Vistas `web_*`, solo lectura | Sin costos ni datos personales |
| Sitio público | Edge Function `solicitudes-web` | Server Action: reservas, contactos y enlaces seguros | Turnstile, límite por IP y tokens que vencen |
| Panel | PostgreSQL | `supabase-js` con la sesión del usuario | RLS por negocio y por rol |
| Panel | Funciones SQL | `rpc()` | Validan rol, reglas y dejan auditoría |
| PostgreSQL | Panel | Realtime | Respeta las mismas políticas RLS |
| WhatsApp | Edge Function `whatsapp-webhook` | Webhook de Meta | Firma HMAC verificada |
| PostgreSQL | Edge Function `enviar-avisos` | Cola en tabla y `pg_cron` | Secreto en Vault; un aviso no se envía dos veces |
| GitHub | Vercel y Supabase | Integración continua | Migraciones versionadas; nada a mano en producción |

La matriz de unidades usa **Supabase Realtime** para que dos asesores vean al instante una reserva.

### Flujo principal

```mermaid
sequenceDiagram
  actor A as Asesor
  participant N as Next.js
  participant B as PostgreSQL
  participant E as enviar-avisos
  participant C as WhatsApp o correo
  A->>N: envía la cotización
  N->>N: valida los datos con Zod
  N->>B: enviar_cotizacion()
  B->>B: revisa permisos y reglas
  alt No cumple la regla
    B-->>N: error controlado
    N-->>A: explica qué pasó y ofrece otra opción
  else Todo correcto
    B-->>N: resultado
    Note over B: guarda y audita
    B->>E: aviso pendiente en la cola
    E->>C: envía una sola vez
  end
  Note over A,C: los lotes quedan comprometidos hasta la vigencia · despacho o liberación automática
```

## Tecnologías

| Necesidad | Herramienta | Por qué |
|---|---|---|
| Sitio y panel | Next.js + TypeScript | Un solo lenguaje, buen SEO y vista previa al compartir por WhatsApp |
| Estilos | Tailwind CSS + shadcn/ui | Los colores del prototipo pasan a variables del tema |
| Datos en el panel | supabase-js + TanStack Query | Caché, reintentos y estados de carga |
| Formularios | React Hook Form + Zod | La misma validación en el navegador y en el servidor |
| Base de datos | PostgreSQL en Supabase | Permisos por fila y restricciones que impiden cruces |
| Archivos | Supabase Storage | Buckets públicos y privados con enlaces temporales |
| Tareas | pg_cron + Edge Functions | Avisos y limpieza sin un servidor propio |
| Correo | Resend | Avisos y recuperación de contraseña |
| WhatsApp | WhatsApp Business Cloud API | Canal oficial; menú y palabras clave, sin IA al inicio |
| Pruebas | Node test, pgTAP y Playwright | Cálculos, permisos y flujos completos |

Se usan las mismas versiones mayores que GymOS para compartir código y no mantener dos formas de hacer lo mismo.

### Qué se reutiliza de GymOS

- Migración base: perfiles, permisos por rol, auditoría, consentimientos y límites de peticiones.
- `src/proxy.ts`: sesión, cabeceras y CSP con nonce.
- Acceso: bloqueo tras 3 intentos, dos pasos (TOTP) y recuperación de contraseña.
- Formulario de contacto con Turnstile y consentimiento.
- Agente de WhatsApp: `supabase/functions/_shared/agente.ts` y el webhook con firma verificada.
- Integración continua: lint, formato, tipos, build y auditoría de dependencias.

## Módulos

| Módulo | Qué hace | Fase |
|---|---|---|
| Proyectos y avance | Fases, porcentaje y bitácora con fotos | MVP |
| Matriz de unidades | Disponible, reservada o vendida | MVP |
| Visitas | Agenda con asesor | MVP |
| Catálogo de acabados | Formato, rendimiento por caja y precio | MVP |
| Stock por lote | Tono, comprometido y disponible | MVP |
| Cotizaciones | m², desperdicio, cajas completas e IVA; reserva el lote | MVP |
| Portal del comprador | Avance y documentos de su unidad | Fase 2 |
| Posventa y garantías | Casos con fotos por unidad | Fase 2 |
| Showroom 3D | Ambiente con el material elegido | Futuro |

## Roles

| Rol | Alcance |
|---|---|
| **Interesado** | Ve proyectos, calcula acabados y pide una visita, sin cuenta. |
| **Comprador** | Consulta el avance de su unidad con un enlace seguro. Cuenta propia en una fase posterior. |
| **Asesor comercial** | Visitas, reservas y cotizaciones. |
| **Residente de obra** | Registra avance y fotos de sus proyectos. |
| **Bodega** | Lotes, despachos y recepción. |
| **Gerencia** | Todo, incluidos precios, presupuestos y usuarios. |

## Modelo de datos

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

Las tablas comunes (perfiles, auditoría, consentimientos y conversaciones) y el detalle de campos están en [Base de datos](docs/BASE-DE-DATOS.md).

### Estados de `reservas_unidad`

```mermaid
stateDiagram-v2
  [*] --> activa
  activa --> vendida : firma
  activa --> vencida : pasa la fecha
  activa --> cancelada
  vendida --> [*]
```

## Seguridad y datos personales

**Acceso**
- Tres capas: `proxy.ts`, verificación en el servidor y RLS.
- Sin registro público: los usuarios entran por invitación. Bloqueo de 15 minutos tras 3 intentos y dos pasos para gerencia.
- Los secretos viven en Vercel y en Supabase, nunca en el repositorio ni en el navegador.

**Datos personales**
- El presupuesto de obra y los costos no salen en ninguna vista pública.
- El enlace del comprador solo muestra las fotos marcadas para él.
- Las fotos de obra no deben mostrar a trabajadores identificables sin su autorización.
- Contratos, promesas de compraventa y pagos quedan **fuera** de la versión 1.
- Consentimiento separado por finalidad y sin marcar por defecto, según la Ley Orgánica de Protección de Datos Personales.

Esto es una guía técnica, no asesoría legal.

## Ambientes y costos

| Servicio | Al inicio | Con cliente |
|---|---|---|
| Vercel | Hobby, solo para demostraciones | Pro, porque Hobby no admite uso comercial |
| Supabase | Local con Docker; nube gratis para la demo | Pro, desde $25 al mes |
| Resend | Plan gratuito | Según volumen |
| WhatsApp | Número de prueba de Meta | Meta cobra por mensaje; lo paga la constructora |
| Dominio | Subdominio de Vercel | A nombre de la constructora |

- **Supabase gratis permite 2 proyectos activos por cuenta y pausa los que pasan una semana sin uso.** Por eso se desarrolla en local y solo se sube a la nube el que se va a mostrar o vender. [Precios](https://supabase.com/pricing)
- **Desde el 1 de octubre de 2026, Meta también cobra las respuestas dentro de la ventana de 24 horas.** El agente debe responder en pocos mensajes y hay que incluir ese costo en la propuesta. [Precios de WhatsApp](https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing)

Precios revisados el 2026-12-24; confírmalos antes de cotizar.

## Estructura prevista

```text
src/
  app/(sitio)/            Sitio público
  app/panel/(privado)/    Panel, una carpeta por módulo
  components/             Interfaz compartida
  lib/                    Validaciones, fechas, dinero y clientes de Supabase
  proxy.ts                Sesión y cabeceras
supabase/
  migrations/             Cambios de la base, versionados
  functions/              solicitudes-web · whatsapp-webhook · enviar-avisos
  tests/                  Pruebas de permisos y reglas
docs/                     Esta documentación
```

Hoy la raíz contiene el prototipo. En la S0 se mueve a `docs/prototipo/` y queda como guía visual, igual que en GymOS.

## Plan de construcción

| Fase | Entrega | Se da por terminada cuando |
|---|---|---|
| S0 · Cimientos | Next.js, Supabase local, migración base, CI y cabeceras de seguridad | El proyecto compila y las políticas RLS pasan sus pruebas |
| S1 · Acceso | Login, dos pasos, roles, invitación de usuarios y auditoría | Un rol sin permiso no entra ni por la API |
| S2 · Sitio de proyectos | Proyectos, avance público y visitas | Un avance nuevo se ve en la web |
| S3 · Obra y avance | Fases, bitácora y fotos | Cada porcentaje tiene autor y fecha |
| S4 · Unidades y reservas | Matriz en vivo, reserva con caducidad | Dos asesores no reservan la misma unidad |
| S5 · Acabados y lotes | Catálogo, stock, cotización y despacho | Un lote no se sobrevende |
| S6 · WhatsApp y avisos | Agente, visitas y vencimientos | Las reservas vencidas se liberan solas |
| S7 · Cierre | Pruebas completas, OWASP ZAP, accesibilidad, respaldo y manuales | Restaurar un respaldo funciona |

Las fechas se definen cuando un cliente confirme. Hasta entonces solo se usan datos ficticios.

**Fuera de la versión 1:** facturación electrónica, pagos en línea y aplicación móvil nativa.

## Ver el prototipo

```bash
python -m http.server 8000
```

Abre `http://localhost:8000`. El manual de uso está en [Prototipo](docs/PROTOTIPO.md).

---

Proyecto privado de Anthony L.
