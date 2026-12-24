# Decisiones de Cantera

Son **propuestas** hasta que Anthony las confirme. Al aprobar una, cambia su estado a «Aprobada» y anota la fecha. Vuelve al [README](../README.md).

| # | Decisión | Motivo | Estado |
|---|---|---|---|
| D-01 | Next.js + TypeScript para el sitio y el panel | Es el stack de GymOS: SEO, vista previa al compartir y un solo lenguaje | Propuesta |
| D-02 | Supabase sin backend propio | Autenticación, permisos, archivos y funciones en un mismo servicio | Propuesta |
| D-03 | `negocio_id` en todas las tablas desde el inicio | Añadirlo después obliga a migrar todo | Propuesta |
| D-04 | Las reglas críticas viven en PostgreSQL | Una validación solo en pantalla se puede saltar | Propuesta |
| D-05 | Agente de WhatsApp con menú y palabras clave | Predecible y de bajo costo; la IA se evalúa después | Propuesta |
| D-06 | Desarrollo en local; nube solo al mostrar o vender | El plan gratuito de Supabase permite 2 proyectos activos | Propuesta |
| D-07 | Los cálculos de m², cajas e IVA se hacen en el servidor | El precio que ve el cliente es el que se guarda | Propuesta |
| D-08 | Los pagos y contratos quedan fuera de la versión 1 | Tienen exigencias legales propias | Propuesta |

## Preguntas para el primer cliente

Las respuestas pueden cambiar tablas o fases, así que conviene tenerlas antes de la S2.

- [ ] ¿Cuántos días dura una reserva de unidad y si exige abono?
- [ ] ¿Venden acabados a terceros o solo a compradores de sus proyectos?
- [ ] ¿Cómo miden hoy el avance: por fase, por rubro o por planilla?
- [ ] ¿Qué porcentaje de desperdicio usan por material?
- [ ] ¿Quién aprueba un descuento?

## Pendientes generales

- [ ] Confirmar o reemplazar las fotos del prototipo sin licencia comprobada.
- [ ] Definir el nombre comercial y revisar que no esté registrado.
- [ ] Contrato y anticipo antes de cargar datos reales.
