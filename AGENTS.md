# Guía de ingeniería del proyecto

## Objetivo y forma de trabajo

Mantener una web de estética funcional, segura y desplegable para un negocio, con su panel de administración. Antes de modificar código, revisar el estado de Git, estas instrucciones y la documentación pertinente; preservar los cambios existentes. Investigar la causa de los problemas, priorizar seguridad y funcionamiento, implementar soluciones proporcionadas y verificar los flujos afectados. Documentar riesgos y limitaciones reales sin declarar completadas pruebas no realizadas.

Para la evolución a SaaS, consultar `docs/plan-saas.md` antes de elegir el siguiente trabajo y actualizar el estado al completar y verificar cada paso. Mantener el aislamiento entre negocios como requisito de seguridad y no darlo por completado sin pruebas de acceso cruzado.

## Arquitectura

La arquitectura separa `backend/` (Laravel y PostgreSQL) de `frontend/` (Next.js y TypeScript). Mantener ambas aplicaciones independientes y no afirmar que se ha migrado una función sin verificarla. La aplicación anterior se ha retirado y existe una copia local privada; utilizar migraciones Laravel y documentar la importación de datos antes de conectar datos existentes.

## Seguridad y datos

- Validar entradas en servidor y escapar la salida según su contexto; utilizar consultas preparadas y evitar SQL construido con entradas externas.
- Exigir autenticación y autorización en el servidor para el panel; proteger toda operación que modifica estado con POST y CSRF. No exponer métodos internos mediante rutas.
- Gestionar sesiones, contraseñas, recuperación y archivos subidos de forma segura. No registrar secretos, contraseñas, tokens ni datos personales innecesarios.
- No incorporar credenciales reales ni archivos `.env` al repositorio. Mantener valores de ejemplo sin secretos.
- Cambiar el esquema mediante scripts explícitos; preservar datos, compatibilidad y posibilidad de recuperación. No importar los volcados antiguos en producción.
- Configurar el servidor web para exponer únicamente el directorio público de Laravel, y documentar las reglas de despliegue.

## Interfaz y calidad

- Conservar la identidad del proyecto y construir interfaces adaptables, accesibles y utilizables con teclado. Validar también en servidor los formularios.
- Ejecutar comprobaciones apropiadas al cambio: al menos `php -l` para PHP modificado y, si es posible, pruebas de integración de rutas, autenticación, contacto y administración sobre una base de datos aislada.
- Revisar el resultado final y mantener actualizadas las instrucciones de instalación, configuración y migración. Indicar cualquier verificación bloqueada y su motivo.
- No desplegar ni modificar datos reales salvo que la solicitud lo autorice; preparar el proyecto para que su propietario pueda desplegarlo.


## Pautas comunes versionadas

Antes de trabajar, consulta también las [pautas comunes](docs/engineering-standards/AGENTS.md), complementarias a las reglas locales y al plan SaaS. Respeta las instrucciones específicas de los directorios afectados. Fuente: `DevOpsel-Tech/codex-mobile-agents` commit `26337ca986a9093764d9e99dd184fe1b17fccd5a`. Para actualizarlas, revisa los cambios en origen, sustituye la copia completa manteniendo su estructura y actualiza este identificador en una propuesta revisable.


## Flujo de ramas

La rama estable es `main` y la rama de integración es `develop`. Para cada cambio, crea una rama de trabajo desde `develop`, realiza allí los cambios y abre una pull request hacia `develop`; revisa y verifica lo que corresponda antes de integrarla. No hagas commits directos en la rama estable ni en `develop`. Los cambios solo pasan de `develop` a `main` mediante una pull request revisada y con autorización explícita del propietario para esa integración. Respeta las protecciones de rama y no sobrescribas trabajo existente.
