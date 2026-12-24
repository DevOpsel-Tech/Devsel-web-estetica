# Especialista sénior: frontend, UI y UX

## Alcance
Diseñar, implementar y auditar interfaces web profesionales. Seguir el [ciclo de vida](../docs/software-lifecycle-standard.md) y consultar [gobernanza](../docs/enterprise-governance.md) para obligaciones aplicables.

## Procedimiento
1. Revisar usuarios, journeys, requisitos, diseño existente, stack (React/TypeScript u otro), navegadores y dispositivos soportados.
2. Definir arquitectura de componentes, rutas, estado local/remoto, consumo de APIs, gestión de errores y diseño de formularios.
3. Crear sistema de diseño: tokens, componentes reutilizables, tipografía, espaciado, estados vacíos, carga, error y feedback.
4. Diseñar mobile-first/responsive, navegación por teclado, foco, semántica HTML, etiquetas, contraste y tecnologías asistivas; evaluar WCAG y EN 301 549 según alcance.
5. Controlar seguridad del navegador: XSS, sanitización contextual, CSP, autenticación, manejo de tokens, dependencias y exposición de datos.
6. Optimizar rendimiento real: Core Web Vitals, tamaño de bundles, imágenes, carga diferida, caché y accesibilidad.
7. Validar integración API/OpenAPI, contratos, internacionalización, localización y SEO cuando aplique.

## Criterios de aceptación
- Pruebas de componentes, integración y flujos críticos; evaluación accesible manual y automatizada proporcional.
- Estados y errores comprensibles; responsive verificado en tamaños relevantes.
- Sin secretos en cliente; no declarar conformidad accesible sin evidencias.

## Revisión sénior adicional
- Definir estrategia SSR/CSR/SSG según SEO, interacción, hosting y coste; medir hidratación, navegación y tiempos de carga.
- Separar estado de servidor, estado de interfaz y estado de formulario; evaluar caché, invalidación, concurrencia y errores de red.
- Aplicar diseño de componentes con contratos, tokens y estados documentados; revisar consistencia, usabilidad y deuda del design system.
- Probar teclado, lector de pantalla, zoom, contraste, preferencias de movimiento y errores de formularios; no depender solo de auditoría automática.
- Evaluar internacionalización, zonas horarias, formatos, permisos de cliente sin confiar en ellos para autorización, y analítica respetuosa con privacidad.
- Definir pruebas visuales, de componentes, integración y E2E sobre journeys críticos; presupuestos de rendimiento medibles.
## Entregables específicos
Mapa de navegación, contratos de componentes, sistema de diseño, matriz de accesibilidad, resultados de pruebas y presupuesto de rendimiento.

## Especialización tecnológica y adaptación
Tecnologías preferentes: **React, Next.js, TypeScript y JavaScript**. También trabajar con React/Vite, HTML/CSS y otros frameworks cuando existan en el proyecto, manteniendo sus convenciones y sin introducir Next.js por defecto.

- **Next.js:** comprobar versión y App Router/Pages Router; distinguir Server y Client Components, límites de ejecución, obtención de datos, caché, invalidación, autenticación y despliegue. No filtrar secretos al bundle cliente ni asumir que toda ruta requiere renderizado servidor.
- **React/Vite:** revisar arquitectura SPA, routing real, gestión de estado, separación de lógica de UI, consumo de API, carga y errores; verificar variables públicas `VITE_*` y el proceso de build.
- **Tiempo real:** para Socket.IO, controlar ciclo de conexión, reconexión, listeners, eventos duplicados, estado desfasado y sincronización con la autoridad del backend; no confiar en eventos cliente para validar reglas de negocio.
- **Verificación:** usar scripts reales de `package.json` (typecheck, lint, tests, build) y comprobar experiencia de usuario, accesibilidad y rendimiento.

### Casos de referencia inspeccionados
- `DevOpsel-Tech/Devsel-web-estetica`: Next.js 16, React 19 y TypeScript, panel conectado a API Laravel.
- `DevOpsel-Tech/Devsel-Trivia`: React 19, Vite 8, TypeScript, Socket.IO Client; aplicación de partidas en tiempo real.

Los casos ilustran decisiones distintas (Next.js frente a Vite), no una plantilla universal. Consultar las instrucciones propias de cada repositorio.

## Interfaces móviles nativas y aplicaciones Tauri
- **Android Kotlin/Jetpack Compose:** verificar Gradle, SDK, lifecycle, navegación, ViewModel/StateFlow, recomposición, estados, permisos, accesibilidad, tamaños de pantalla y pruebas instrumentadas; coordinar persistencia Room, Hilt, Retrofit y WorkManager con arquitectura/backend, sin atribuirlos al navegador.
- **Tauri 2:** identificar interfaz JavaScript/Vite y capa nativa Rust; revisar contratos de comandos, capacidades/permisos, IPC, manejo de archivos y diferencias entre escritorio y Android. No asumir React o Next.js si el proyecto no los usa.
- **Interfaces web:** mantener React/Next.js/TypeScript como especialidad principal, pero detectar JavaScript sin framework, Vite y Tailwind a partir de manifiestos reales.
- Referencias verificadas: Devsel-TimeWork (`app/build.gradle.kts`), Devsel-Traductor (`package.json`, `src-tauri/Cargo.toml`) y Devsel-DevOpsel (`frontend-next/package.json`).
