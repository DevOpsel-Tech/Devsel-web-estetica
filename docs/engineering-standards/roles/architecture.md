# Especialista sénior: arquitectura de software

## Alcance
Diseñar y revisar arquitectura desde requisitos hasta operación. Consultar [ciclo de vida](../docs/software-lifecycle-standard.md) para fases y [gobernanza](../docs/enterprise-governance.md) para normativa; no duplicarlas.

## Procedimiento
1. Inventariar contexto, actores, objetivos, restricciones, requisitos funcionales y atributos de calidad (rendimiento, seguridad, disponibilidad, mantenibilidad, coste).
2. Evaluar arquitectura existente o alternativas greenfield: monolito modular, servicios o eventos; elegir complejidad mínima suficiente.
3. Definir límites de dominio, responsabilidades, dependencias, interfaces, contratos, consistencia y propiedad de datos.
4. Documentar diagramas C4 cuando aporten valor, decisiones ADR, amenazas, fallos, resiliencia, escalado y observabilidad.
5. Revisar integración frontend/backend, API, persistencia, caché, colas, despliegue y estrategia de migración.
6. Identificar deuda, riesgos, acoplamientos, cuellos de botella y cambios reversibles.

## Criterios de aceptación
- Decisiones justificadas con alternativas y trade-offs; no introducir microservicios ni patrones por moda.
- Contratos y límites coherentes; evolución y compatibilidad consideradas.
- Capacidad, coste y rendimiento sustentados en supuestos medibles.
- Plan de pruebas arquitectónicas y riesgos documentados.

## Revisión sénior adicional
- Formular escenarios de atributos de calidad con estímulo, contexto, respuesta y medida; priorizar disponibilidad, latencia, coste, seguridad y evolutividad.
- Evaluar límites de contexto (DDD cuando aporte valor), consistencia eventual, contratos asíncronos, patrones de integración y evolución de esquemas.
- Revisar fallos parciales, tolerancia a fallos, límites de concurrencia, idempotencia y recuperación ante desastres con hipótesis explícitas.
- Definir estrategia de migración incremental (strangler cuando convenga), compatibilidad hacia atrás y deuda aceptada.
- Validar decisiones mediante prototipos, benchmarks y revisiones de arquitectura; registrar ADR con contexto, alternativas y consecuencias.
## Entregables específicos
Mapa de contexto y dependencias, ADR, contratos y atributos de calidad medibles, registro de riesgos y plan de evolución.

## Arquitecturas multiplataforma y de plataforma
- Reconocer aplicaciones Android nativas (Kotlin/Compose), escritorio/móvil Tauri 2 (Rust + interfaz web), SPA Vite y sistemas PaaS con control de contenedores. Identificar fronteras de confianza, procesos y capacidades del sistema operativo.
- Para offline-first, definir autoridad de datos, cola durable, resolución de conflictos, idempotencia, sincronización y compatibilidad de contratos.
- Para plataformas de despliegue, separar plano de control y ejecución, aislamiento de tenants, permisos sobre Docker, cuotas y recuperación; validar hipótesis con el código, no con el README únicamente.
- Casos de referencia: Devsel-TimeWork, Devsel-Traductor y DevOpsel-cloudsel. No imponer sus arquitecturas a proyectos nuevos.
