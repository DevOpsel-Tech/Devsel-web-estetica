# Devsel Estética

> **Una mirada abierta a un proyecto en construcción.**
> Web, gestión y atención con IA para centros de belleza. Sin prisa, con pruebas y con un horizonte claro.

Este repositorio está abierto para que cualquiera pueda ver cómo se está construyendo una plataforma pensada para que cada peluquería o centro de estética tenga su propia web, su panel de gestión y, más adelante, un asistente que ayude a sus clientes.

**Estado:** proyecto personal en desarrollo activo. Todavía no está listo para uso en producción ni para varios centros reales.

---

## ✨ La idea

Cada negocio de belleza merece algo más que una web bonita. La visión es un **SaaS multiempresa** donde convivan:

- **Web pública propia:** servicios, perfil del centro, contacto y, más adelante, galería y reservas.
- **Panel de gestión:** servicios, mensajes, perfil del negocio y, con el tiempo, agenda y clientes.
- **Atención digital:** un asistente con IA que oriente y ayude, siempre con supervisión humana y sin mezclar datos entre negocios.

Cada centro tendrá su espacio y sus datos; la plataforma, una base técnica común, segura y mantenible.

## 🚧 Estado actual

| Área | Ahora mismo |
| --- | --- |
| **Funciona** | Catálogo público de servicios activos, perfil público del centro, formulario de contacto y panel con acceso, recuperación de contraseña, perfil, servicios y mensajes. |
| **En construcción** | Aislamiento completo entre negocios, roles y permisos, agenda y clientes, web editable y notificaciones. |
| **Experimental** | Asistente con IA local (`qwen2.5:0.5b`). Está **desactivado** tras una primera prueba de seguridad; no se expone a visitantes. |
| **Horizonte** | WhatsApp, recordatorios, voz, proveedores, inventario y suscripciones. |

La hoja de ruta detallada y los criterios de cada fase están en [`docs/plan-saas.md`](docs/plan-saas.md). Lo que aún no está marcado como hecho allí, no está hecho.

## 🧰 Tecnologías

| Capa | Herramientas |
| --- | --- |
| **Backend** | PHP 8.3, Laravel 13, PostgreSQL, Eloquent, sesiones con cookies y CSRF, OpenAPI con Scramble, Scalar y Swagger, PHPUnit 12 y Pint |
| **Bases de datos** | SGBD: PostgreSQL · PL/pgSQL (pgAdmin 4) · MariaDB · SQL (MySQL Workbench · DBeaver) |
| **Frontend** | Next.js 16, React 19, TypeScript 5.9 y Tailwind CSS 4 |
| **Calidad** | Git y GitHub, GitHub Actions: pruebas Laravel contra PostgreSQL y compilación de Next.js |
| **IA (exploratoria)** | Ollama local; integración desactivada por defecto |
| **Contenedores** | Archivos de exclusión preparados; Docker aún no está configurado ni validado en este proyecto |

## 🚀 Despliegue en QNAP

La experiencia de despliegue viene de otros proyectos del mismo entorno, pensados para ejecutarse en un **QNAP** y actualizarse solos sin perder datos:

| Herramienta | Uso |
| --- | --- |
| **QNAP · Container Station** | Ejecución de servicios en contenedores sobre el NAS |
| **Docker Compose** | Servicios, redes privadas y volúmenes persistentes |
| **GitHub Actions** | Pruebas, construcción y publicación de imágenes |
| **GHCR** | Registro de imágenes versionadas por commit |
| **Nginx Proxy Manager** | Proxy inverso y certificados HTTPS |
| **Cron del NAS** | Comprobación y despliegue automático cada 5 minutos |
| **PostgreSQL · pg_dump / pg_restore** | Copia previa y verificación de los volcados |
| **Flyway y DBeaver** | Migraciones versionadas y acceso auxiliar a la base de datos |

### Implementado en DevOpsel

- Proyecto Compose independiente con frontend, API y PostgreSQL; migraciones versionadas con Flyway.
- Imágenes publicadas en GHCR tras superar las pruebas, con reutilización por árbol Git y opción de reconstrucción manual.
- Actualizador automático cada 5 minutos: compara imágenes, hace `pg_dump` y verifica la copia antes de cambiar la API, no reinicia PostgreSQL y deja `PAUSA` ante un fallo.
- DBeaver auxiliar aislado con TLS y proxy inverso para consultas controladas.

### Implementado en Devsel-Trivia

- Workflow que construye y publica las imágenes de backend y frontend en GHCR, etiquetadas por commit, con etiquetas OCI `org.opencontainers.image.revision` para detectar la revisión exacta.
- Actualizador automático cada 5 minutos: detecta commits nuevos en `main`, genera y verifica un backup del backend, recrea solo backend y frontend, conserva PostgreSQL y DBeaver, deja `PAUSA` si algo falla y recarga Nginx Proxy Manager.
- Flujo probado de extremo a extremo con un commit real en `main`.

### Este proyecto

Aún no tiene despliegue ni imágenes Docker configuradas; el CI ya ejecuta pruebas y compilación. El despliegue se incorporará más adelante con el mismo enfoque de copias verificadas y actualización controlada.

## 🧭 Cómo avanza

Sin fechas impuestas. Cada fase se cierra cuando está implementada, probada y verificada:

1. **Base fiable:** entorno local reproducible, seguridad, pruebas y copias.
2. **Negocios aislados:** usuarios, roles y datos separados de verdad.
3. **Clientes y agenda:** disponibilidad, reservas sin conflictos e historial.
4. **Web editable:** galería, textos, colores, páginas legales y notificaciones.
5. **Asistente con IA:** salvaguardas, evaluación y supervisión antes de exponerlo.
6. **Más canales:** WhatsApp, recordatorios y voz.
7. **Plataforma:** proveedores, inventario, suscripciones y operación.

### Principios

- La seguridad y el aislamiento entre negocios van antes que las funcionalidades.
- Los datos reales solo se tratan cuando existen garantías.
- La IA acompaña y propone; no decide ni sustituye a las personas.
- Cada avance se demuestra con pruebas, no con promesas.

## 📁 Estructura del repositorio

```text
backend/   API Laravel, autenticación, migraciones y pruebas
frontend/  Interfaz Next.js y TypeScript
docs/      Guía de migración/configuración y plan SaaS
AGENTS.md  Pautas de ingeniería del proyecto
```

- [`docs/migracion-laravel-next.md`](docs/migracion-laravel-next.md): estado técnico, arranque local, pruebas y contrato de la API.
- [`docs/plan-saas.md`](docs/plan-saas.md): fases, prioridades y criterios para evolucionar a SaaS.
- [`AGENTS.md`](AGENTS.md): instrucciones de ingeniería del repositorio.

## 🚀 Asomarse al código

Requisitos principales: PHP 8.3+, Composer con extensiones de Laravel y `pdo_pgsql`, PostgreSQL, Node.js 20.9+ y npm.

```bash
# Backend
cd backend
composer install
cp .env.example .env          # configurar la base PostgreSQL local
php artisan key:generate
php artisan migrate
php artisan serve --host=127.0.0.1 --port=8000

# Frontend (en otra terminal)
cd frontend
npm install
npm run dev                   # http://localhost:3000
```

Para crear un administrador o configurar un centro, consulta la [guía de configuración](docs/migracion-laravel-next.md).

### Pruebas

```bash
cd backend && php artisan test
cd frontend && npm run build
```

El flujo de GitHub Actions ejecuta las pruebas del backend contra PostgreSQL y compila Next.js. No despliega ni aplica migraciones a producción.

## 🔍 Notas sobre el repositorio

- No hay credenciales reales ni datos personales en el repositorio; los ejemplos y pruebas usan valores locales o ficticios.
- La aplicación PHP anterior se retiró de la raíz y se conserva en una copia local privada fuera de Git.
- Si algo no está documentado como terminado, probablemente siga en el camino.

---

**Devsel Estética** · *Un proyecto en construcción, sin prisa, con la vista puesta en el futuro.*
