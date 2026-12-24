# Estándar del ciclo de vida de software empresarial

**Responsabilidad única:** definir el proceso de extremo a extremo, sus entregables y puertas de control. La normativa está en [gobernanza y cumplimiento](enterprise-governance.md); los criterios especializados están en [roles](../roles/). El coordinador está en [AGENTS.md](../AGENTS.md).

## Modalidades
- **Proyecto nuevo:** analizar requisitos y riesgos antes de diseñar, desarrollar y publicar.
- **Proyecto existente:** inventariar, auditar, priorizar hallazgos y evolucionar sin introducir regresiones.

## Fases 0 a 10
| Fase | Objetivo | Evidencia mínima |
| --- | --- | --- |
| 0. Viabilidad | Problema, usuarios, objetivos, presupuesto y riesgos | Alcance y decisión de inicio |
| 1. Requisitos | Funcionales, no funcionales, privacidad y criterios de aceptación | Backlog y requisitos trazables |
| 2. Gobierno | Responsables, Scrum/Kanban según contexto, Definition of Done y prioridades | Tablero, responsables y plan |
| 3. Arquitectura | Componentes, datos, APIs, amenazas, integraciones, costes | Diagramas y ADR pertinentes |
| 4. Diseño | UX, accesibilidad, interfaces, contratos y modelos | Prototipos y especificaciones |
| 5. Construcción | Frontend, backend, datos, código revisable y migraciones | Commits, PR y documentación técnica |
| 6. Verificación | Pruebas funcionales, seguridad, rendimiento, accesibilidad y regresión | Resultados y hallazgos |
| 7. Preparación | Infraestructura, CI/CD, backups, rollback, soporte y evaluación legal | Checklist de lanzamiento |
| 8. Publicación | Dominio, DNS, TLS, despliegue controlado y validación | Registro de versión y aprobación |
| 9. Operación | Observabilidad, parches, incidentes, costes y continuidad | Runbooks, métricas y revisiones |
| 10. Evolución o retirada | Cambios, compatibilidad, exportación y eliminación segura | Plan de mantenimiento o cierre |

## Puertas de aprobación
- **G0:** viabilidad y alcance aceptados.
- **G1:** arquitectura, requisitos y amenazas revisados.
- **G2:** implementación y verificaciones trazables.
- **G3:** lanzamiento autorizado tras revisar riesgos técnicos, operativos y legales aplicables.
- **G4:** operación y mejora continua evaluadas.

Cada puerta registra responsable, fecha, evidencia, excepciones y decisión. No se da por superada una puerta sin prueba documental.

## Criterio de aplicación
El tamaño del proyecto determina la profundidad documental, no la obligación de analizar riesgos. Consultar [plantilla de evaluación](../templates/project-assessment.md) para registrar modalidad, fases y hallazgos. Los detalles normativos y de propiedad intelectual **no se duplican aquí**: están en [gobernanza](enterprise-governance.md).
