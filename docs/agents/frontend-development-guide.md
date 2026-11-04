# Frontend Development Guide

## Estado real y fuente de verdad

El frontend está implementado por features, con integración HTTP real. No es un scaffold.
Antes de modificarlo, leer esta guía y `docs/ui/distriflow-wireframes.md`.
Los controllers, DTOs, auth y Program.cs de `../DistriFlow-API` son la fuente funcional de verdad;
los wireframes son referencia visual. Las restricciones explícitas del workspace prevalecen.

## Stack instalado

- React 19, TypeScript 6 estricto, Vite 8.
- React Router 7: objetos de ruta, lazy loading y guards.
- React Query 5: estado del servidor y caché.
- Axios 1: instancia única `app/api/api-client.ts`.
- Zustand 5: sesión persistida. No guardar datos del servidor en stores.
- React Hook Form 7, Zod 4 y zodResolver: formularios y validación.
- CSS global en `src/index.css`, componentes HTML propios y dialog nativo.
- ESLint 10, Prettier disponible, pnpm 10.0.0 fijado en packageManager.
- Aliases configurados en vite.config.ts: app, features, shared y store.

Mantine, Tailwind, Recharts, dayjs y Font Awesome no están instalados. No agregarlos
por referencias históricas de esta guía. Incorporar herramientas solo cuando una tarea
lo requiera y sin cambiar la arquitectura por preferencia.

## Estructura y responsabilidades

`src/app`: API, providers, layouts y router.
`src/features`: auth, dashboard, products, stock, customers, price-lists, orders, users y settings.
`src/shared`: componentes, layout, contratos API y utilidades reutilizables.
`src/store`: sesión global.

Flujo: route → page → container → hook → service → apiClient → API.
El container compone componentes presentacionales y coordina sus callbacks.

- Page: monta Page y el container; sin fetching ni formularios.
- Container: hooks, estado local de selección/filtros/modales y composición.
- Component: props, presentación y formularios; no llama apiClient ni services directamente.
- Hook: useQuery/useMutation, claves e invalidaciones; sin JSX.
- Service: endpoints, requests y response.data; sin estado visual ni caché.
- Schema: Zod y tipos inferidos; no mezclarlo con services o UI.
- Mapper: solo si existe transformación real; función pura sin side effects.

Referencia CRUD: `features/users`. Replicar patrones existentes antes de crear nuevos.
Los componentes de formulario existentes usan hooks de mutación; mantener consistencia.
No refactorizar módulos ajenos ni agregar wrappers o abstracciones sin necesidad.
Archivos en kebab-case, exports nombrados e imports con aliases existentes.
Tipos importados con import type. No introducir default exports en src.

## Contratos, permisos y errores

Login recibe email y contraseña; no pide código de distribuidora.
No enviar DistributorId en operaciones tenant-owned: el backend lo obtiene del JWT.
La sesión se valida por `/Auth/me`; no existe refresh token ni recuperación de contraseña.
401 de sesión vigente limpia sesión/caché. Ante 403 se verifica `/Auth/me` para distinguir
revocación de permisos insuficientes; una respuesta vieja no cierra una sesión nueva.
Los errores son ProblemDetails y se presentan con getProblemMessage, en español.
El cliente tiene un timeout de 20 segundos.

Administrator administra catálogo, usuarios, precios, stock y configuración.
SalesRep consulta productos/stock, opera clientes según backend y solo sus propios pedidos.
Los guards y la navegación deben coincidir con los permisos de la API.
Stock muestra existencias e ingreso/ajuste; historial de movimientos está fuera del MVP.
El ledger y endpoint heredado del backend no habilitan una pantalla de historial.
Sin facturación, cuenta corriente, remitos, logística, múltiples almacenes ni invitaciones.

## Paginación, mutaciones y formularios

Usar page/pageSize de la API, PagedResponseDto y Pagination; tamaños 20, 50 y 100.
Reiniciar página al cambiar filtros/tamaño. Mantener controles visibles con resultados vacíos.
Incluir filtros y paginación en query keys. Invalidar módulos afectados al mutar.
Pedidos busca productos activos por nombre/SKU; la selección se conserva entre páginas.
El selector de responsables obtiene todas las páginas de usuarios, solo para administradores.
Los clientes y listas usan endpoints que devuelven colecciones completas.

No mezclar schemas, servicios y JSX. Usar React Hook Form, zodResolver y tipos inferidos.
Enviar rowVersion en las operaciones que lo exigen. Ante conflicto refrescar consultas y pedir
revisar los valores antes de repetir; nunca reintentar una mutación de forma ciega.
Las operaciones idempotentes conservan su clave por tenant, usuario, ruta y payload en
sessionStorage durante resultados inciertos. Éxito/rechazo definitivo libera la clave.
Cambiar payload inicia otra operación; cerrar la pestaña pierde las claves pendientes.

## Rutas y presentación

Paths centralizados en `app/router/paths.ts`. Registrar rutas dentro del layout/guard correcto.
Sidebar oscura, topbar clara, tablas y formularios consistentes con los módulos existentes.
Modal usa dialog nativo: nombre/descripción accesibles, Escape y contención de foco del navegador.
Conservar el cierre de sesión en pantallas pequeñas. No mostrar detalles técnicos de API/caché
al usuario operativo. Dashboard obtiene métricas reales de `/Orders/dashboard`, con alcance por rol
y día de la distribuidora. No calcular contadores usando una página del listado.

Mi perfil permite editar únicamente el nombre propio mediante `/Auth/me/name`; actualizar la consulta
de sesión y los nombres en pedidos tras guardar. Clientes permite al administrador corregir el nombre
mediante `commercial-info`. Pedidos conserva filtros y selección en la URL; los filtros de fechas envían
`localDateFrom`/`localDateTo` y `dateField` para que la API aplique la zona horaria de la distribuidora.

## Validación y entrega

- `pnpm test`: regresiones de las etapas 1 y 2 con dependencias controladas.
- `pnpm lint`: ESLint.
- `pnpm build`: TypeScript y producción Vite.
- `pnpm check`: lint, pruebas y build.
- `pnpm audit --prod`: auditoría con red; no afirmar ausencia de vulnerabilidades si falla.

CI ejecuta instalación congelada, pnpm check y auditoría completa con umbral alto.
No agregar dependencias por las pruebas existentes. Las simulaciones no reemplazan la validación
en navegador/API/base real; ver `docs/validation/local-validation.md`.
Reportar archivos, rutas/endpoints afectados, pantallas reales/mocks, exclusiones y validaciones.
