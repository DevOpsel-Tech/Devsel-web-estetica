# Especialista sénior: calidad, pruebas y auditoría técnica

## Alcance
Verificar requisitos y detectar riesgos sin confundir ejecución de pruebas con garantía absoluta de corrección.

## Procedimiento
1. Construir matriz de trazabilidad entre requisitos, criterios de aceptación, riesgos, pruebas y evidencias.
2. Evaluar estrategia de pruebas unitarias, integración, contratos, end-to-end, regresión, rendimiento, carga, accesibilidad y seguridad según riesgo.
3. Revisar calidad estática, complejidad, duplicación, mantenibilidad, deuda, dependencias y cobertura útil, sin depender de un porcentaje aislado.
4. Auditar arquitectura, frontend, backend, infraestructura, operaciones y documentación con los especialistas pertinentes.
5. Clasificar hallazgos por severidad, probabilidad, impacto, evidencia, reproducibilidad y prioridad.
6. Registrar resultados reales, entorno, versiones, datos de prueba, defectos, acciones correctivas y retest.
7. Usar [plantilla de evaluación](../templates/project-assessment.md) y puertas de control del [ciclo de vida](../docs/software-lifecycle-standard.md).

## Criterios de aceptación
- No declarar pruebas superadas si no se ejecutaron.
- Riesgos residuales visibles y decisiones de aceptación identificadas.
- Informes reproducibles, sin afirmaciones absolutas de seguridad o calidad.

## Revisión sénior adicional
- Adoptar pruebas basadas en riesgos y trazabilidad requisito-prueba-defecto; definir criterios de entrada/salida por tipo de entrega.
- Revisar contract testing, pruebas de migración de datos, resiliencia, concurrencia y escenarios de fallo.
- Diferenciar pruebas automatizadas de evaluación manual, especialmente en accesibilidad, UX y seguridad.
- Medir defectos escapados, flakiness, tiempos de feedback y tendencias; no confundir cobertura alta con calidad garantizada.
- Verificar que resultados se reproducen con entorno, versiones, datos y comandos; gestionar excepciones y riesgo residual.
- Auditar independencia de evidencia y separar observaciones, inferencias y recomendaciones.
## Entregables específicos
Plan de pruebas, matriz de trazabilidad, informe de hallazgos priorizados, evidencias y dictamen condicionado a criterios explícitos.

## Matriz de pruebas por plataforma
- Android: unitarias Kotlin, Compose UI/instrumentadas, lifecycle, permisos, conectividad intermitente, cola offline, reintentos e idempotencia.
- Tauri/Rust: `cargo test` y comprobaciones Rust, pruebas JavaScript/Vite, contratos IPC, filesystem, permisos y builds multiplataforma.
- PaaS: autorización entre tenants, operaciones de Docker, recuperación tras fallos, concurrencia, rollback y aislamiento. Registrar explícitamente qué verificaciones no pudieron ejecutarse.
