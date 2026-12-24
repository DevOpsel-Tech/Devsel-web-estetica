# Plan de producto e ingeniería: SaaS para centros de belleza

**Estado:** proyecto en desarrollo local. Este documento guía las próximas iteraciones; las casillas solo se marcan tras implementar y verificar el comportamiento. La información de instalación y el contrato actual de la API están en [migración y configuración](migracion-laravel-next.md).

## Objetivo

Una plataforma donde cada peluquería o centro de estética tenga una web pública propia, un panel para gestionar su actividad y, más adelante, un asistente de IA capaz de atender y realizar acciones autorizadas. El propietario de la plataforma tendrá herramientas separadas para operar el servicio. No asumir que una función existe por figurar en este plan.

## Lo que preocupa al negocio

| Problema | Respuesta prevista | Fase |
| --- | --- | --- |
| Agenda en papel, citas solapadas o cambios de última hora | Disponibilidad por profesional, reservas sin conflictos, cambios y cancelaciones | 2 |
| Clientes que no se presentan o preguntan fuera del horario | Confirmaciones, recordatorios y atención digital con escalado a personas | 4–5 |
| Información dispersa sobre servicios, horarios y precios | Catálogo y web editable por cada centro | 1–3 |
| Historial de clientes difícil de consultar | Fichas con datos mínimos, permisos y trazabilidad | 2 |
| Equipo con horarios, vacaciones y descansos distintos | Turnos, excepciones y calendario por profesional | 2 |
| Pérdida de tiempo con proveedores y existencias | Directorio, movimientos y alertas sencillas de inventario | 6 |
| Diferentes centros o personal compartiendo una plataforma | Aislamiento por negocio y permisos comprobados en servidor | 1 |
| Caídas, pérdida de datos o cambio de dispositivo | Copias verificadas, recuperación y operación supervisada | 0–1 |
| Falta de claridad sobre costes | Límites, medición y costes de proveedores por negocio y canal | 4–7 |

Estos problemas son hipótesis iniciales: validarlos con centros reales antes de ampliar el alcance. Datos sanitarios, fotografías de tratamientos y menores requieren una evaluación específica; no convertirlos en campos obligatorios ni introducirlos por defecto.

## Estado verificado

- [x] Backend Laravel y frontend Next.js separados; PostgreSQL local configurado.
- [x] Catálogo público y formulario de contacto; panel inicial de acceso, servicios y mensajes.
- [x] Perfil básico editable por centro: descripción, dirección, teléfono, WhatsApp y horario informativo, con consulta pública solo para centros activos.
- [x] Sesiones, CSRF, límites de acceso y comando interactivo de creación de administrador.
- [x] Tablas de negocios y membresías; consulta autenticada de negocios asociados.
- [x] Filtrado por negocio de las rutas actuales de servicios y contactos, con pruebas de acceso cruzado y asignación explícita de datos antiguos.
- [x] Flujo CI definido para pruebas Laravel con PostgreSQL y compilación de Next.js; pendiente verificar su primera ejecución remota.
- [ ] **Aislamiento completo:** las rutas de servicios y contactos ya comprueban la membresía y filtran por negocio, pero los datos antiguos sin asignar siguen ocultos y los roles todavía no se aplican a todas las operaciones. No usar con varios centros reales hasta completar las pruebas y controles restantes.
- [ ] Agenda, clientes, gestión completa de la web, asistente y suscripciones: todavía no implementados.

## Fases y criterios de finalización

### 0. Base fiable y desarrollo local

- [ ] Arranque documentado y reproducible con PostgreSQL, extensiones PHP y variables locales; datos de ejemplo sin credenciales compartidas.
- [x] Documentación OpenAPI generada en desarrollo y comprobación automática de cobertura de rutas.
- [ ] Revisar exhaustivamente los contratos y respuestas de error y verificar la primera ejecución de CI con PostgreSQL en GitHub.
- [ ] Recuperación de acceso, configuración segura de sesiones, controles de acceso, registro sin datos sensibles y revisión de dependencias.
- [ ] Procedimientos de copia y restauración de base de datos y archivos, probados en un entorno aislado; observabilidad y alertas para el entorno de despliegue.

**Termina cuando:** una instalación limpia arranca siguiendo la guía y pasan las pruebas críticas; la restauración se ha practicado, no solo documentado.

### 1. Negocios aislados y permisos

- [x] Identidad de negocio y asociación de usuarios, con listado de centros activos del usuario.
- [ ] Definir roles iniciales y permisos concretos: propietario, recepción y profesional; decidir qué puede ver cada uno.
- [ ] Seleccionar el negocio activo y verificar su membresía en cada petición; no confiar en un identificador aportado por el cliente.
- [ ] Añadir pertenencia a negocio a todos los datos y archivos. Servicios y contactos ya tienen `business_id` nullable; los datos anteriores se asignan de forma explícita con el comando documentado.
- [ ] Filtrar y autorizar lecturas, escrituras, búsquedas, descargas y tareas en segundo plano; resolver identificadores ajenos sin revelar datos.
- [ ] Pruebas con al menos dos negocios y usuarios de diferentes roles, incluidas lecturas, escrituras y objetos ajenos; revisar uso concurrente.
- [ ] Alta inicial del negocio y propietario con un proceso seguro, sin usuarios predeterminados.

**Termina cuando:** la separación se verifica en todos los recorridos existentes y los datos anteriores están asignados mediante un procedimiento probado. La presencia de una columna o una membresía no basta para garantizar aislamiento.

### 2. Operación diaria: clientes y agenda

- [ ] Profesionales, horarios, descansos, vacaciones, excepciones, zonas horarias y servicios que puede realizar cada profesional.
- [ ] Clientes con datos mínimos, permisos de acceso, búsqueda, historial de citas y reglas de conservación y eliminación.
- [ ] Disponibilidad según duración y recursos; estados de cita, creación, reprogramación y cancelación con registro de cambios.
- [ ] Evitar reservas simultáneas del mismo recurso con garantías en la base de datos o transacciones; probar concurrencia, zonas horarias y cambios de horario.
- [ ] Panel usable en móvil y ordenador, con tratamiento claro de errores y estados vacíos.

**Termina cuando:** dos reservas simultáneas no pueden ocupar el mismo recurso y el negocio puede gestionar una jornada completa con datos de prueba.

### 3. Web pública y reservas

- [ ] Identificador público por negocio y configuración de dominio en un entorno de prueba; diseño adaptable, accesible y textos editables.
- [x] Perfil básico del centro editable por negocio y visible en la web pública; los horarios publicados no son disponibilidad de citas.
- [ ] Equipo, galería, disponibilidad real para reservas y páginas legales configurables con información proporcionada por el centro.
- [ ] Reserva desde la web con confirmación y gestión de errores; protección contra abuso y verificación de disponibilidad en servidor.
- [ ] Medios de contacto y avisos de privacidad acordes con el uso real; evitar prometer cumplimiento legal automático.

**Termina cuando:** dos centros muestran contenido diferente y un cliente puede reservar en el centro correcto de principio a fin.

### 4. Agente de IA en la web

- [ ] Definir para cada negocio las fuentes que puede consultar, instrucciones, límites, horarios y traspaso a una persona.
- [ ] Crear herramientas de servidor autorizadas para consultar servicios y disponibilidad; añadir crear o cambiar citas solo con validación y confirmación adecuadas.
- [ ] Separar historial, memoria y herramientas por negocio; no permitir que instrucciones del visitante cambien permisos ni recuperen datos ajenos.
- [ ] Identificar y verificar al cliente antes de consultar o modificar sus citas; gestionar respuestas inciertas y el fallo del modelo.
- [ ] Probar un modelo local con ejemplos representativos, latencia y consumo medidos; registrar métricas sin guardar secretos ni conversaciones innecesarias.
- [ ] Prueba inicial local: `qwen2.5:0.5b` respondió, pero solicitó datos médicos pese a la instrucción de no hacerlo. La integración experimental permanece desactivada; evaluar otro modelo y salvaguardas antes de exponerla a visitantes.
- [ ] Evaluaciones automáticas de exactitud, acciones no autorizadas, doble reserva y transferencia a una persona. No ofrecer diagnóstico ni consejo médico.

**Termina cuando:** el agente consulta y gestiona citas de prueba de forma segura, y las pruebas demuestran aislamiento y manejo de fallos.

### 5. WhatsApp, llamadas y recordatorios

- [ ] Diseñar adaptadores de canales independientes de la lógica de agenda y agente; verificar firmas, idempotencia, reintentos y entrega de eventos.
- [ ] Conectar WhatsApp primero en sandbox y validar condiciones de plantillas, ventanas de comunicación, consentimiento y costes vigentes antes de operar.
- [ ] Probar atención por voz, transcripción y transferencia a persona; medir latencia, calidad, coste y comportamiento ante fallos.
- [ ] Recordatorios y confirmaciones con zona horaria, preferencias, bajas y prevención de envíos duplicados.
- [ ] Límites de consumo y medición por negocio; nunca asumir que las pruebas gratuitas cubren uso comercial.

**Termina cuando:** cada canal supera pruebas con el proveedor elegido y puede desactivarse sin afectar a la agenda ni a otros centros.

### 6. Proveedores e inventario

- [ ] Proveedores por negocio, productos, unidades, costes y registro de compras; evitar información compartida entre centros.
- [ ] Movimientos de entrada, salida y ajustes, umbrales y alertas; definir cómo afectan los tratamientos al consumo antes de automatizarlo.
- [ ] Pruebas de aislamiento, movimientos concurrentes, correcciones y exportación.

**Termina cuando:** el centro puede reconstruir los movimientos de un producto y corregir existencias con trazabilidad.

### 7. Plataforma y comercialización

- [ ] Panel de operación separado del panel de cada centro, con acceso mínimo, auditoría y soporte sin acceso indiscriminado a datos.
- [ ] Alta, suspensión, exportación y baja de negocios; proceso de soporte y recuperación.
- [ ] Planes, límites y suscripciones cuando se decida el modelo comercial; integración de pagos, webhooks verificados e idempotentes y conciliación.
- [ ] Ensayar costes reales por alojamiento, almacenamiento, IA, mensajes y llamadas antes de fijar precios.

**Termina cuando:** el alta, cobro, soporte y baja se pueden operar y verificar de extremo a extremo en un entorno de pruebas.

## Reglas de ejecución

1. Una fase puede solaparse con otra solo si no elude sus dependencias de seguridad y datos.
2. Mantener cada cambio pequeño, revisar las instrucciones aplicables, preservar datos existentes y documentar migraciones reversibles o su estrategia de recuperación.
3. Para cada función: describir el comportamiento, escribir pruebas relevantes, implementar, ejecutar pruebas con PostgreSQL cuando afecte a datos y verificar el recorrido entre frontend y backend.
4. Registrar en este documento los cambios terminados y sus límites; no marcar como completa una integración solo porque compila.
5. Antes de trabajar con datos reales o publicar: revisar privacidad, contratos con proveedores, seguridad, copias, alertas y requisitos legales aplicables con las personas responsables.

## Próxima tarea

Fase 1: completar la asignación controlada de los datos existentes, definir y aplicar permisos por rol y verificar todas las rutas y archivos con pruebas de acceso cruzado. Servicios y contactos ya se filtran por negocio; el aislamiento global aún no está completo.
