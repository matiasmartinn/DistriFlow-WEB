# Seguimiento de mejoras

Registro histórico por etapa. Para el estado actual consultá la [guía de desarrollo](frontend-development-guide.md) y las [mejoras operativas](../validation/operational-improvements.md).

## Etapa 1 — Integridad y acceso

Implementación frontend:

- Pedidos (alta, confirmación y cancelación), stock y activación de listas conservan la clave de idempotencia ante resultados inciertos. Se guarda por usuario, tenant, operación y payload en la pestaña, incluso al recargar. Una respuesta exitosa o un rechazo definitivo libera la clave.
- Ante un 403 se consulta la sesión para distinguir revocación de falta de permisos. Un 401/403 de una sesión anterior no cierra una sesión nueva.
- Stock negativo tiene etiqueta y estilo explícitos.
- Conflictos 409 de pedidos y stock actualizan las consultas. El mensaje indica cerrar y reabrir el formulario para revisar los datos antes de repetir; no se reenvían cambios automáticamente.

Validación: `pnpm lint`, `pnpm build` y `node scripts/verify-stage-one.mjs`.

Limitaciones: las pruebas usan dependencias controladas, sin base de datos ni navegador real. La idempotencia conserva solicitudes idénticas dentro de la pestaña; cambiar el payload inicia otra operación y cerrar la pestaña pierde las claves pendientes. No se modificó backend.

## Etapa 2 — Paginación y selección de productos

Implementación frontend:

- Productos, existencias, pedidos y usuarios envían página y tamaño al servidor. La UI permite 20, 50 o 100 filas, informa el total y habilita anterior/siguiente.
- Los cambios de filtros y tamaño reinician la página. Los controles siguen visibles en resultados vacíos para permitir volver si la última página queda sin registros.
- Agregar líneas admite búsqueda por nombre/SKU y navegación por resultados activos. La selección se conserva al buscar o cambiar de página. El botón de agregar línea ya no depende de encontrar productos en la primera página.
- El filtro de responsables obtiene todas las páginas de usuarios, solamente para administradores. El catálogo de productos usado en otros selectores queda separado de la página visible de existencias. Los endpoints de clientes y listas devuelven listas completas y no requirieron cambios.
- No se agregaron rutas, endpoints ni dependencias. Se reutilizan `/Products/with-stock`, `/Products`, `/Orders` y `/Users`. Las pantallas operativas continúan con datos reales; el dashboard conserva su estado previo.
- La paginación del historial de movimientos queda fuera de esta entrega por la exclusión vigente del workspace; su alcance sigue pendiente de resolver en la etapa 4.

Validación: `pnpm lint`, `pnpm build`, `node scripts/verify-stage-two.mjs`, regresión `node scripts/verify-stage-one.mjs` y `git diff --check`.

Las comprobaciones controladas usan 125 registros: acceso posterior al registro 100, búsqueda por SKU, catálogo completo de responsables, límites/carga de paginación y selección conservada al cambiar de página. Falta verificar interacción y presentación en navegador con API/base reales (etapa 3). El catálogo de responsables recorre todas las páginas; para equipos muy grandes convendría un selector con búsqueda paginada.

Archivos modificados en esta etapa:

- `src/shared/components/pagination.tsx` (nuevo)
- `src/shared/models/api-models.ts`
- `src/index.css`
- `src/features/products/services/products.service.ts`
- `src/features/products/container/products-page-container.tsx`
- `src/features/users/services/users.service.ts`
- `src/features/users/hooks/use-users.ts`
- `src/features/users/hooks/index.ts`
- `src/features/users/container/users-page-container.tsx`
- `src/features/orders/services/orders.service.ts`
- `src/features/orders/container/orders-page-container.tsx`
- `src/features/orders/components/order-detail.tsx`
- `src/features/orders/components/order-line-form.tsx`
- `src/features/stock/services/stock.service.ts`
- `src/features/stock/hooks/use-stock.ts`
- `src/features/stock/container/stock-page-container.tsx`
- `scripts/verify-stage-two.mjs` (nuevo)
- `docs/agents/improvement-progress.md`

## Etapa 3 — Validación integrada

La suite HTTP del repositorio backend pasó 18/18 escenarios con PostgreSQL real.
El reporte local y su guía viven en `../DistriFlow-API/docs/validation/`.
Las ejecuciones dejaron tenants sintéticos identificados; no se modificaron registros existentes.
La revisión de interfaz quedó pendiente: la herramienta se detuvo por no verificar la URL con confianza.
No se consideran verificadas presentación, foco real, adaptabilidad ni recuperación de red desde navegador.

## Etapa 4 — Alineación de alcance y documentación

- Guía frontend ajustada al stack real; sin refresh token ni dependencias inexistentes.
- Referencia visual actualizada: login email/contraseña, listas versionadas y módulos paginados.
- Retirada pantalla y consulta de movimientos. Se conservan saldo, ingreso y ajuste.
- Backend conserva ledger interno y endpoint heredado; esto no habilita una pantalla MVP.
- Guías por proyecto y allowlists de Git para versionarlas; reportes locales siguen ignorados.

## Etapa 5 — Consolidación de calidad

- `pnpm test` agrupa regresiones; `pnpm check` ejecuta lint, tests y build.
- CI frontend: instalación congelada, controles y auditoría.
- CI backend: auditoría, build, checks del dominio e integración con PostgreSQL efímero.
- Backend dispone de 12 checks del dominio sin paquetes nuevos de pruebas.
- Modal usa dialog nativo con etiquetas accesibles y Escape; el navegador administra foco y fondo inerte.
- Cierre de sesión visible en pantalla pequeña y textos operativos sin detalles técnicos.
- Timeout HTTP de 20 segundos y mensajes distintos para permisos, sesión, servidor y conexión.
- Dependencias actualizadas dentro de sus rangos; override de seguridad para follow-redirects.

Validación final: pnpm check correcto, 12 checks del dominio correctos y build API correcto.
Auditoría frontend: producción sin alertas; completa con 1 moderada de desarrollo en minimatch,
sin altas/críticas. No se forzó su versión mayor fuera de los rangos de ESLint/typescript-eslint.
CI frontend bloquea alertas altas/críticas incluyendo desarrollo. Vite usa import.meta.dirname
para evitar la advertencia del cargador de configuración nativo.

Al cerrar esta etapa aún no se habían ejecutado los workflows en GitHub. Auditoría backend limitada por
NU1900/acceso a NuGet. Revisión manual pendiente: `../validation/local-validation.md`.
Inventario de cambios de estas etapas: `../validation/improvement-files.md`.

## Archivos de la etapa 1

- `src/app/api/api-client.ts`
- `src/app/api/idempotency.ts` (nuevo)
- `src/app/api/problem-details.ts`
- `src/features/orders/services/orders.service.ts`
- `src/features/orders/hooks/use-add-order-line.ts`
- `src/features/orders/hooks/use-change-order-line-quantity.ts`
- `src/features/orders/hooks/use-remove-order-line.ts`
- `src/features/orders/hooks/use-confirm-order.ts`
- `src/features/orders/hooks/use-cancel-order.ts`
- `src/features/price-lists/services/price-lists.service.ts`
- `src/features/stock/services/stock.service.ts`
- `src/features/stock/hooks/use-stock.ts`
- `src/features/stock/container/stock-page-container.tsx`
- `src/shared/components/status-badge.tsx`
- `src/index.css`
- `scripts/verify-stage-one.mjs` (nuevo)
- `docs/agents/improvement-progress.md` (nuevo; habilitado para versionado en etapa 4)
