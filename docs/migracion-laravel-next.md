# Migración a Laravel, PostgreSQL y Next.js

El nuevo sistema se desarrolla por separado en `backend/` y `frontend/`. La aplicación anterior se ha retirado de la raíz y se conserva en una copia local privada; sus datos e imágenes necesitan una migración preparada y probada antes de incorporarlos.

## Estado actual

- Laravel: API pública para listar servicios activos, consultar el perfil de un centro activo y recibir contactos; API de administración con sesión para perfil, servicios y mensajes.
- Base inicial multiempresa: negocios y membresías de usuarios, con consulta autenticada de negocios asociados. Servicios y contactos nuevos se filtran por negocio; los datos anteriores sin asignación permanecen ocultos. Los roles todavía no se aplican a todas las operaciones: no utilizar con varios centros reales hasta completar el aislamiento.
- Next.js: página pública adaptable y panel conectado a la API para acceso, servicios y mensajes.
- La recuperación de contraseña está implementada mediante correo. Pendiente: galería y subidas, textos y colores editables, notificaciones de contacto, páginas legales e importación de datos e imágenes anteriores. Los contactos se guardan, pero todavía no se notifican por correo.
- Las pruebas automáticas usan SQLite. Las migraciones y los endpoints públicos de servicios y contacto también se han comprobado contra PostgreSQL local.

## Requisitos

- PHP compatible con la versión indicada en `backend/composer.json`, Composer y extensiones PHP de Laravel. Para PostgreSQL, activar `pdo_pgsql` (y, si procede, `pgsql`) en el `php.ini` utilizado por PHP. Reiniciar Apache si se modifica su configuración; comprobar con `php -m`.
- PostgreSQL con una base de datos y usuario dedicados. XAMPP normalmente aporta Apache y MariaDB, no sustituye a PostgreSQL.
- Node.js 20.9 o superior y npm.

## Arranque local

1. Crear una base PostgreSQL vacía y un usuario dedicado. No reutilizar ni borrar bases existentes. Copiar `backend/.env.example` a `backend/.env`, generar una clave con `php artisan key:generate` y configurar `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME` y `DB_PASSWORD` con los datos locales.
2. En `backend/`, ejecutar `composer install`, `php artisan migrate` y `php artisan serve --host=127.0.0.1 --port=8000`.
3. En `frontend/`, ejecutar `npm install` y `npm run dev`; abrir `http://localhost:3000`. `API_ORIGIN` puede configurarse como en `frontend/.env.example`. Si se cambia el destino en una compilación de producción, reconstruir Next.js.

En esta instalación local se ha creado la base `devsel_estetica_local` y un usuario dedicado del mismo nombre; los datos de conexión están en `backend/.env`. Mientras `pdo_pgsql` no esté activado en el `php.ini` de XAMPP, puede iniciarse Laravel en local desde `backend/` con `php -d extension=pdo_pgsql -S 127.0.0.1:8000 -t public public/index.php`. También se puede activar la extensión en el `php.ini` correspondiente y utilizar `php artisan serve` con normalidad.

Para crear una cuenta de administración, ejecutar desde `backend/` el comando interactivo `php -d extension=pdo_pgsql artisan app:create-admin`. Pide el nombre, correo y contraseña sin incluir la contraseña en los argumentos. No modifica cuentas existentes y exige una contraseña de al menos 12 caracteres, con letras y números.

Para que funcione la recuperación de contraseña, configura el transporte de correo (`MAIL_MAILER`, `MAIL_HOST`, `MAIL_PORT` y las credenciales correspondientes) y `FRONTEND_URL` con el origen público de Next.js. Las solicitudes responden con el mismo mensaje tanto si el correo está registrado como si no; los fallos de envío se registran en el log sin revelar si existe la cuenta.

Para crear un centro y asociar un administrador existente, ejecutar `php -d extension=pdo_pgsql artisan app:setup-business "Nombre del centro" identificador-del-centro admin@ejemplo.com`. Añadir `--assign-unassigned` solo cuando se haya comprobado que **todos** los servicios y contactos antiguos sin negocio pertenecen a ese centro; la opción los asigna en una transacción. Sin ella, los registros sin asignar se conservan y quedan ocultos. Configurar `BUSINESS_SLUG=identificador-del-centro` en `frontend/.env.local` para la web pública local. El panel permite seleccionar entre los centros asociados a la cuenta.

En Windows, si PowerShell bloquea `npm.ps1`, usar `npm.cmd`. El servidor de desarrollo no necesita mover el proyecto a `htdocs`. En producción se requiere configurar ambos servicios, TLS, secretos, correo, copias de seguridad y el servidor web; no publicar el backend completo como raíz web.

## Comprobaciones

En `backend/`, ejecutar `php artisan test`. En `frontend/`, ejecutar `npm run build`. La configuración predeterminada de pruebas utiliza SQLite en memoria; la suite también se ha ejecutado sobre una base PostgreSQL temporal independiente.

El flujo `.github/workflows/ci.yml` instala dependencias y ejecuta las pruebas del backend con un servicio PostgreSQL aislado, además de compilar Next.js. Se ejecuta en `push` y `pull_request`; su resultado remoto solo se conoce después de subir los cambios y ejecutarlo en GitHub. No despliega ni aplica migraciones a producción.

### Prueba local de IA y tamaño de contenedores

La interfaz del asistente utiliza un chat libre; mientras la integración está desactivada, informa de ello y ofrece contacto con el centro. La conexión experimental está desactivada por defecto en frontend y backend y el endpoint solo funciona en el entorno local. Cada pregunta se envía de forma independiente: aún no hay memoria conversacional, consulta de agenda ni gestión de citas. El modelo `qwen2.5:0.5b` (aproximadamente 400 MB) no superó una primera prueba de seguridad; no activarlo para clientes ni tratar sus respuestas como fiables hasta evaluar un modelo y salvaguardas mejores.

El modelo de prueba está en `.ollama-models/`, ignorado por Git. Los archivos `.dockerignore` excluyen ese directorio, dependencias instaladas, cachés, bases SQLite, archivos `.env` y la copia de seguridad local de los contextos de construcción. En una futura configuración Docker, ejecutar Ollama en un servicio independiente con su propio volumen persistente para modelos: el peso del modelo permanece en ese volumen, no en las imágenes de Laravel o Next.js. El volumen y la imagen de Ollama siguen ocupando espacio en disco y memoria al ejecutarse; excluirlos de las imágenes de la aplicación no elimina ese coste. Nunca publicar el puerto de Ollama ni su API sin controles de acceso.

Los archivos de exclusión no constituyen por sí solos una configuración de despliegue. Antes de usar contenedores hay que definir y verificar imágenes, redes, secretos, recursos, persistencia y recuperación; esta instalación no ha sido probada con Docker.

## Contrato del panel

La referencia OpenAPI generada está disponible en desarrollo en `http://127.0.0.1:8000/docs/api` y su JSON en `http://127.0.0.1:8000/docs/api.json`. Se genera con Scramble, una dependencia de desarrollo; no está instalada en una instalación `composer install --no-dev` y sus rutas están restringidas fuera del entorno local por defecto. La suite comprueba que las rutas de la API estén documentadas, pero los esquemas inferidos deben revisarse al cambiar el comportamiento.

Para probar el panel desde la documentación, iniciar la sesión en el mismo origen del backend y obtener la cookie CSRF. Las operaciones con estado requieren enviar `X-XSRF-TOKEN` con el valor decodificado de `XSRF-TOKEN`; las rutas de servicios y mensajes también requieren `X-Business-Id`. La interfaz de OpenAPI no sustituye la comprobación de sesión, permisos o pertenencia al negocio.

OpenAPI documenta por operación los errores pertinentes de la aplicación: 400, 401, 404, 419, 422, 429 y 500 según la ruta. Laravel devuelve 405 y una cabecera `Allow` cuando el método no existe para una ruta; este caso no corresponde a una operación válida y por eso no aparece como respuesta de cada operación. La documentación restringida puede devolver 403 fuera de local. Un proxy o proveedor puede responder 502, 503 o 504 antes de llegar a Laravel, posiblemente con HTML u otro formato; se deben probar en el entorno de despliegue y no se presentan como respuestas JSON garantizadas de la API. Los errores de servidor generados por Laravel en rutas `/api/*` no muestran detalles internos en la respuesta.

El navegador debe usar el mismo origen de Next.js, que redirige `/api/*` a Laravel. Primero llamar a `GET /api/admin/csrf-cookie`; para cada POST, PUT, PATCH o DELETE enviar la cookie `XSRF-TOKEN` decodificada en `X-XSRF-TOKEN`, junto a las cookies de sesión. Enviar `Accept: application/json`. En las rutas de servicios y contactos del panel se requiere `X-Business-Id`, validado contra la membresía activa en servidor. La sesión la gestiona Laravel mediante cookies; no guardar contraseñas ni tokens en almacenamiento local. En producción se necesita HTTPS y configuración de cookies segura.

| Método | Ruta | Resultado |
| --- | --- | --- |
| POST | `/api/admin/login` | Recibe `email` y `password`; responde `{ user: { id, name, email } }`. |
| POST | `/api/admin/forgot-password` | Recibe `email` y solicita un enlace de recuperación por correo. La respuesta no revela si la cuenta existe. |
| POST | `/api/admin/reset-password` | Recibe `email`, `token`, `password` y `password_confirmation`; valida el enlace y actualiza la contraseña. |
| GET | `/api/admin/me` | Devuelve el usuario de la sesión. |
| GET | `/api/admin/businesses` | Devuelve únicamente los negocios activos asociados al usuario y su rol. |
| POST | `/api/admin/logout` | Cierra la sesión. |
| GET, PATCH | `/api/admin/business-profile` | Consulta o actualiza descripción, dirección, teléfono, WhatsApp y horario del centro seleccionado. |
| GET, POST | `/api/admin/services` | Lista todos los servicios o crea uno. |
| GET, PUT, PATCH, DELETE | `/api/admin/services/{id}` | Consulta, reemplaza o elimina un servicio. Las actualizaciones requieren `name`. |
| GET | `/api/admin/contacts` | Devuelve mensajes paginados en `data`. |
| GET, PATCH | `/api/admin/contacts/{id}` | Consulta el mensaje o cambia su estado con `{ "read": true }`. |
| GET | `/api/businesses/{slug}/services` | Lista servicios activos de un centro activo. |
| GET | `/api/businesses/{slug}/profile` | Devuelve nombre y datos públicos de un centro activo. |
| POST | `/api/businesses/{slug}/contacts` | Crea un mensaje asociado al centro indicado. |

Los servicios usan `name`, `description`, `price`, `duration`, `sort_order` y `active`. El horario del perfil es texto informativo por día y no representa disponibilidad para reservar. Las operaciones de administración requieren una sesión autenticada; el perfil, servicios y contactos requieren además `X-Business-Id` de un centro activo asociado al usuario. Una petición sin sesión devuelve 401 y los errores de validación devuelven 422. Actualmente todos los usuarios de Laravel son administradores y no existe registro público.
