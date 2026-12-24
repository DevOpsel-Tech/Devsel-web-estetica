# Panel de administración

El panel Next.js usa llamadas del mismo origen bajo `/api/admin`; `next.config.ts`
las reescribe al backend indicado por `API_ORIGIN`. La sesión vive en una cookie
`HttpOnly`. La interfaz no persiste credenciales ni tokens en `localStorage`.

## Integración del panel

El contrato implementado está en `../docs/migracion-laravel-next.md`, sección
«Contrato del panel». Laravel expone las rutas desde `backend/routes/web.php`;
los controladores de administración están en `backend/app/Http/Controllers/Admin/`.
La interfaz llama al mismo origen para que el proxy de Next.js reenvíe `/api/*`
al backend.

Antes de mutar datos, el cliente solicita `GET /api/admin/csrf-cookie`, lee la
cookie `XSRF-TOKEN` y envía su valor decodificado en `X-XSRF-TOKEN`. Las cookies
de sesión se envían con cada llamada. No se almacenan credenciales ni tokens en
`localStorage`.

## Sitio público y solicitudes de cita

La página pública ofrece un flujo guiado en `/reservar`, además de los canales de
WhatsApp, teléfono y formulario. Configura `BUSINESS_SLUG` para cargar el
catálogo y los datos públicos del centro. La descripción, dirección, teléfono,
WhatsApp y horarios se gestionan desde «Perfil web» en el panel; los enlaces de
teléfono y WhatsApp solo aparecen cuando el centro ha configurado números
válidos. WhatsApp abre una conversación `wa.me` con un mensaje inicial preparado;
no usa API, automatización ni servicios de pago.

El contrato público permite consultar el perfil y los servicios con
`GET /api/businesses/{slug}/profile` y
`GET /api/businesses/{slug}/services`, y enviar contactos con
`POST /api/businesses/{slug}/contacts`. Los horarios del perfil son informativos:
el asistente actual recopila una fecha y franja preferidas como mensaje pendiente
de confirmación; no muestra horarios disponibles ni confirma citas, y no está
conectado a un agente de IA.

El panel protege la lectura y edición del perfil con sesión, CSRF, selección de
centro y comprobación de membresía en el servidor.

Para habilitar conversación con agente y reservas reales, el backend necesita
exponer al menos:

- Un endpoint de disponibilidad que reciba servicio y rango de fechas y devuelva
  franjas realmente reservables, con zona horaria y duración.
- Un endpoint de creación/confirmación de cita que vuelva a validar la franja de
  forma atómica para evitar reservas duplicadas y devuelva la cita confirmada.
- Un endpoint de conversación que devuelva mensajes del agente y opciones
  sugeridas, con límites y validación de datos.

Hasta que existan esos endpoints, el frontend no debe tratar una solicitud como
una cita confirmada ni inventar horarios.
