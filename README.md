# Cantera

Sistema web para constructoras: **sitio público de proyectos y showroom**, **panel de obra** (avance, unidades, acabados por lote y cotizaciones) y **agente de WhatsApp**.

**Estado:** S0 · Cimientos en curso: Next.js y Supabase local listos, prototipo visual en `docs/prototipo/` · **Actualizado:** 2026-12-24

![Portada de Cantera](docs/portada.jpg)

**Stack:** Next.js (App Router) · TypeScript · Tailwind · shadcn/ui · Supabase (PostgreSQL, RLS, Auth, Storage, Realtime, Edge Functions) · Vercel

## Contenido

[Qué resuelve](#qué-resuelve) · [Pilares](#pilares) · [Diseño](#diseño) · [Arquitectura](#arquitectura) · [Tecnologías](#tecnologías) · [Módulos](#módulos) · [Roles](#roles) · [Modelo de datos](#modelo-de-datos) · [Seguridad](#seguridad-y-datos-personales) · [Costos](#ambientes-y-costos) · [Plan](#plan-de-construcción)

**En archivos aparte**

- [Base de datos](docs/BASE-DE-DATOS.md): tablas, reglas, permisos y funciones
- [Decisiones](docs/DECISIONES.md): qué se propone, por qué y qué falta preguntar
- [Seguridad](docs/SEGURIDAD.md): aislamiento, auditoría, respaldos e incidentes
- [Cumplimiento](docs/CUMPLIMIENTO.md): datos personales, obligaciones y lista previa a la primera venta
- [IA](docs/IA.md): qué puede hacer un modelo, qué no y qué exige activarlo
- [Contrato, borrador](docs/legal/CONTRATO-BORRADOR.md): para revisar con un abogado
- [CLAUDE.md](CLAUDE.md): reglas para trabajar en este repositorio
- [Prototipo](docs/PROTOTIPO.md): cómo abrirlo, manual de uso y créditos

**Alcance sin definir.** Puede venderse como página web, como web con agente de WhatsApp o como sistema con panel. Este README describe el alcance completo; los [niveles](docs/CUMPLIMIENTO.md) indican qué cambia.

## Qué resuelve

El avance se cuenta por teléfono, dos asesores ofrecen la misma unidad y el material de un cliente termina despachado en otra obra.

**La regla que no se puede romper:** una unidad tiene una sola reserva activa, y un lote nunca compromete más metros de los que tiene.

## Pilares

1. **Una unidad, un comprador.** La reserva es exclusiva y tiene fecha de caducidad.
2. **El tono se controla por lote.** Un despacho no mezcla partidas.
3. **El avance se demuestra.** Cada porcentaje lleva fecha, responsable y fotos.
4. **Listo para más de un cliente.** Toda tabla de negocio lleva `negocio_id`. Aunque se empiece con una sola constructora, queda listo para vender el mismo sistema a otra.
5. **Nada se borra.** Los registros se desactivan o se anulan con motivo. La excepción es el derecho de eliminación de datos personales, que se anonimizan.

## Diseño

> El prototipo es la referencia visual. Esta sección describe cómo es hoy y se actualiza cuando algo cambie. Si no coinciden, manda lo que diga el [registro de cambios](#registro-de-cambios-de-diseño); si el cambio no está anotado, manda el prototipo.

![Animación de la portada de Cantera](docs/pantallas/animacion.gif)

El GIF va a 5 cuadros por segundo para que pese poco; en el prototipo el movimiento es fluido.

**Estilo:** Minimalismo técnico, claro. Parece un plano: blanco azulado, líneas finas y cifras. La portada, en azul noche, muestra la obra trabajando.

**Frase de portada:** Cada obra, a la vista, **sin sorpresas.**

### Color

![Paleta de Cantera](docs/pantallas/paleta.svg)

| Nombre | Valor | Dónde se usa |
|---|---|---|
| `fondo` | `#F2F5F9` | Fondo general, blanco de plano |
| `superficie` | `#E4EAF2` | Secciones alternas |
| `superficie-2` | `#D6DFEB` | Selección |
| `tinta` | `#0F1C2E` | Texto y botón principal |
| `tinta-suave` | `#4A5A70` | Texto secundario |
| `línea` | `#C9D4E2` | Separadores |
| `borde-control` | `#6F8299` | Bordes de campos y botones |
| `acento` | `#1D5FA8` | Azul de plano: enlaces, foco y avance |
| `acento-2` | `#C4622E` | Naranja de cota: solo detalles y cifras grandes |
| `barra` | `#EDE4D2` | Crema translúcida de la barra de portada |
| `texto-en-barra` | `#1E1B17` | Texto sobre la crema |
| `destacado` | `#D9BC7A` | Dorado claro de la palabra resaltada |

Contraste calculado con la fórmula de WCAG 2.2:

| Uso | Colores | Contraste | Resultado |
|---|---|---|---|
| Texto | `#0F1C2E` sobre `#F2F5F9` | 15,6:1 | Cumple para texto |
| Texto secundario | `#4A5A70` sobre `#F2F5F9` | 6,4:1 | Cumple para texto |
| Botón principal | `#F2F5F9` sobre `#0F1C2E` | 15,6:1 | Cumple para texto |
| Acento | `#1D5FA8` sobre `#F2F5F9` | 5,9:1 | Cumple para texto |
| Acento 2 | `#C4622E` sobre `#F2F5F9` | 3,7:1 | Texto grande y detalles, no párrafos |
| Borde de control | `#6F8299` sobre `#F2F5F9` | 3,6:1 | Cumple para controles |

### Tipografía

| Uso | Familia | Peso | Medida |
|---|---|---|---|
| Título de portada | Inter | 800 en mayúsculas | `clamp(2.7rem, 9.6vw, 8.8rem)`, interlineado 0.88, espaciado −0.04em |
| Títulos interiores y logotipo | Playfair Display | 400 y 500 | h1 `clamp(2.75rem, 6vw, 5rem)` · h2 `clamp(2rem, 4vw, 3.25rem)`, interlineado 1.1, espaciado −0.018em |
| Texto, tablas y formularios | Inter | 400 y 500 | `1.0625rem`, interlineado 1.7; tablas `0.9375rem` |

En el sistema se cargan con `next/font`, sin pedirlas a Google desde el navegador.

### Formas y espacios

| Elemento | Valor |
|---|---|
| Radio de botones, cajas y campos | 2 px |
| Radio en la portada | Barra de 22 px |
| Botón de portada | Píldora, `999px` |
| Espacio entre secciones | `clamp(72px, 10vw, 180px)` |
| Retícula | 12 columnas, 24 px de separación |
| Menú | 76 px de alto; transparente sobre la foto y con fondo al bajar |
| Bordes | Líneas de 1 px; sin sombras dentro del sitio y del panel |
| Cortes de pantalla | 1180, 980, 860, 640 y 520 px |

### Portada

Torre en construcción sobre azul noche. Título en mayúsculas con el remate en dorado claro. Abajo, barra crema de cristal con torre, plazo y avance, y botón **Ver la obra**.

La barra mide hasta 600 px de ancho, con 22 px de radio y cristal crema (degradado al 80 y 66 %, desenfoque de 22 px), tres datos separados por líneas y un botón oscuro a la derecha.

### Pantallas

**Sitio público**

| | |
|---|---|
| ![Proyectos de Cantera](docs/pantallas/02-proyectos.jpg)<br/>**Proyectos.** Tres obras en un mismo tablero | ![Recorrido de Cantera](docs/pantallas/03-recorrido.jpg)<br/>**Recorrido.** Maqueta isométrica que se construye |
| ![Showroom de Cantera](docs/pantallas/04-showroom.jpg)<br/>**Showroom.** Se elige un acabado, se ve colocado y se calcula |  |

**Panel de gestión**

| | |
|---|---|
| ![Resumen de Cantera](docs/pantallas/05-panel-dash.jpg)<br/>**Resumen.** Avance, unidades y alertas | ![Proyectos de Cantera](docs/pantallas/06-panel-pry.jpg)<br/>**Proyectos.** Fases, avance y presupuesto |
| ![Unidades de Cantera](docs/pantallas/07-panel-uni.jpg)<br/>**Unidades.** Matriz por piso y tipo | ![Catálogo de Cantera](docs/pantallas/08-panel-cat.jpg)<br/>**Catálogo.** Acabados con formato, precio y lote |
| ![Stock por lote de Cantera](docs/pantallas/09-panel-stk.jpg)<br/>**Stock por lote.** El tono se controla por lote | ![Cotizaciones de Cantera](docs/pantallas/10-panel-cot.jpg)<br/>**Cotizaciones.** Área, desperdicio, cajas e IVA |

El **recorrido** tiene cinco actos que avanzan con el desplazamiento: El solar → Cimentación → Estructura → Acabados → Entrega de llaves. Una cifra a la izquierda cambia con cada acto.

### Componentes

| Componente | Cómo es |
|---|---|
| **Menú** | Logotipo a la izquierda, enlaces al centro e interruptor **Sitio / Panel** a la derecha |
| **Botón principal y secundario** | Relleno sólido y solo borde; `0.875rem`, espaciado 0.08em, 16 × 32 px de relleno |
| **Indicador** | Rótulo pequeño en mayúsculas, cifra en Playfair Display y nota debajo; separados por líneas |
| **Tabla** | Encabezado de `0.625rem` en mayúsculas con espaciado 0.16em; filas con línea inferior |
| **Estado** | Glifo y texto juntos, nunca solo color |
| **Panel lateral** | Entra desde la derecha en 0,5 s, hasta 460 px de ancho, con acciones al pie |
| **Menú del panel** | Columna fija a la izquierda, agrupada por área y con contadores |
| **Fondo** | Dibujo lineal del rubro muy tenue detrás del contenido |
| **Matriz de unidades** | Pisos en filas; disponible, reservada o vendida con glifo y tono |
| **Muestrario** | Textura del acabado, aplicada al plano isométrico al elegirla |
| **Fases** | Barra dividida en tramos; los terminados van rellenos |

### Movimiento

| Qué se mueve | Cuándo | Cómo | Técnica |
|---|---|---|---|
| **Grúa** | Ciclo continuo | Avanza, baja la viga, la suelda y vuelve a subir en unos 8,4 s | Canvas · `js/portada-animada.js` |
| **Chispas** | Al soldar | Salen del punto de unión durante 1,6 s | Canvas |
| **Pisos** | Ciclo de 26 s | Se encienden de abajo hacia arriba y se apagan al final | Canvas |
| **Montacargas y baliza** | Siempre | Sube y baja por el mástil; la luz parpadea | Canvas |
| **Título de portada** | Al cargar | Cada línea sube desde abajo en 1,05 s, con 0,16 s entre líneas | CSS |
| **Tarjeta o barra de portada** | Al cargar | Sube 22 px y aparece en 1 s, a los 1,25 s | CSS |
| **Foto de portada** | Al cargar | Acercamiento lento durante 22 s, una sola vez | CSS |
| **Títulos de sección** | Al llegar a ellos | Suben palabra por palabra, con 42 ms entre palabras | JS + CSS |
| **Recorrido** | Al desplazarse | La ilustración SVG avanza con el dedo o la rueda, sin tiempo fijo | JS + SVG |
| **Desplazamiento** | Siempre | Suave, con inercia | Lenis |
| **Botones y enlaces** | Al pasar el cursor | Cambio de fondo u opacidad en 0,3 s; el de portada sube 2 px | CSS |

- **Curva:** `cubic-bezier(.22, 1, .36, 1)`: arranca rápido y frena suave.
- **Movimiento reducido:** cuadro fijo con la torre a medio iluminar.
- **Rendimiento:** la animación de la portada se detiene cuando sale de la pantalla.

### Agente de WhatsApp

| | |
|---|---|
| ![Cantera en celular](docs/pantallas/celular-portada.jpg) | ![Agente de WhatsApp de Cantera en celular](docs/pantallas/celular-whatsapp.jpg) |

- **Posición:** abajo a la derecha. No oscurece ni tapa la página; el mismo botón abre y cierra.
- **Botón:** círculo de 54 px, verde `#25D366`.
- **Ventana:** 304 × 448 px como máximo, radio de 18 px; en celular, 276 px de ancho.
- **Verde de WhatsApp** `#008069` en la cabecera y en los mensajes de la persona, con texto blanco.
- **Colores de la marca** en el resto: fondo `#F6F4EE`, texto `#0F1C2E`, mensajes del agente `#E8E6DE` y avisos urgentes `#7A5A1E`.
- **Contenido:** menú con opciones y chat con respuestas por palabras clave.

### Celular y accesibilidad

- Se usa completo en celular: las columnas pasan a una y las tablas se desplazan dentro de su caja.
- Todo se maneja con teclado, con foco visible.
- Ningún estado depende solo del color: lleva texto o glifo.
- Las animaciones decorativas no se anuncian a los lectores de pantalla.

### Cómo pasa el diseño al sistema

Estos son los valores del prototipo con los nombres que usa shadcn/ui. Van en `src/app/globals.css`:

```css
:root {
  --background: #F2F5F9;
  --foreground: #0F1C2E;
  --card: #F2F5F9;
  --card-foreground: #0F1C2E;
  --popover: #F2F5F9;
  --popover-foreground: #0F1C2E;
  --primary: #0F1C2E;
  --primary-foreground: #F2F5F9;
  --secondary: #E4EAF2;
  --secondary-foreground: #0F1C2E;
  --muted: #D6DFEB;
  --muted-foreground: #4A5A70;
  --accent: #E4EAF2;
  --accent-foreground: #0F1C2E;
  --border: #C9D4E2;
  --input: #6F8299;
  --ring: #1D5FA8;
  --radius: 2px;

  /* propios de la marca */
  --marca-acento-2: #C4622E;
  --marca-barra: #EDE4D2;
  --marca-texto-en-barra: #1E1B17;
  --marca-destacado: #D9BC7A;
}
```

- Cada componente usa estas variables; ningún color se escribe suelto. Así, cambiar un tono es cambiar una línea.
- Las animaciones en Canvas o WebGL se reutilizan como componentes de cliente que cargan después del texto. Lenis se conserva para el desplazamiento suave.
- El panel no lleva animaciones de portada: ahí importa trabajar rápido.

### Qué se mantiene y qué puede cambiar

**Se mantiene**
- La palabra clave destacada del título y su entrada por líneas.
- Playfair Display para títulos interiores e Inter para lo demás.
- Radios de 2 px dentro del sitio y del panel; formas redondeadas solo en la portada y en WhatsApp.
- Mucho aire, líneas finas y sin sombras en tablas y cajas.
- La barra crema de cristal y el dorado claro: se eligieron en lugar del naranja.
- La obra en movimiento de la portada.

**Puede cambiar**
- Fotos, textos, precios y datos de ejemplo: hoy son ficticios.
- Nombre, logotipo y color de acento, cuando exista una marca real.
- Orden de las secciones y cantidad de módulos visibles, según lo que contrate el cliente.
- Las tablas en celular: pueden pasar a tarjetas si las pruebas con usuarios lo piden.

### Registro de cambios de diseño

Cada cambio se anota aquí, con su captura actualizada en `docs/pantallas/`.

| Fecha | Cambio | Motivo |
|---|---|---|
| 2026-12-24 | Se documenta el diseño del prototipo | Punto de partida |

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
| Estilos | Tailwind CSS + shadcn/ui | Los valores del [diseño](#cómo-pasa-el-diseño-al-sistema) pasan a variables del tema |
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

**Inteligencia artificial:** apagada por defecto. Se activa por escrito, después de evaluar riesgos.

El detalle está en [Seguridad](docs/SEGURIDAD.md), [Cumplimiento](docs/CUMPLIMIENTO.md) e [IA](docs/IA.md). Es una guía técnica, no asesoría legal.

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

**S0 empezó el 2026-12-24** por pedido de Anthony; el avance está en [Estado](docs/ESTADO.md). Las fases S1 en adelante esperan a que Anthony lo decida o un cliente confirme, y antes se revisan las preguntas de [Decisiones](docs/DECISIONES.md). Hasta entonces solo se usan datos ficticios.

**Fuera de la versión 1:** facturación electrónica, pagos en línea y aplicación móvil nativa.

## Ver el prototipo

```bash
cd docs/prototipo
python -m http.server 8000
```

Abre `http://localhost:8000`.

## Levantar el sistema en local

Necesita Node 24 y Docker Desktop abierto.

```bash
npm install
cp .env.example .env.local      # pega la anon key que muestra el paso siguiente
npx supabase start              # base local: API en :55321, Studio en :55323
npx supabase db reset           # migraciones y datos ficticios
npm run tipos:bd                # regenera src/types/database.ts
npm run dev                     # http://localhost:3004
npm run test:bd                 # pruebas de permisos y RLS
```

Cada prototipo usa puertos propios, así que pueden correr a la vez sin chocar con GymOS. El manual de uso está en [Prototipo](docs/PROTOTIPO.md).

---

Proyecto privado de Anthony L.
