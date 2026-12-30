# Actualización en tiempo real

## Archivos agregados o modificados para este cambio

- `.gitignore`, `package.json`, `pnpm-lock.yaml`.
- `src/app/layouts/authenticated-layout.tsx`.
- `src/app/realtime/realtime-client.ts`, `realtime-events.ts`, `realtime-provider.tsx`.
- `src/features/orders/hooks/subscribe-order-updates.ts`.
- `src/features/orders/components/order-detail.tsx`, `order-line-form.tsx`, `order-action-modal.tsx`.
- `src/features/orders/container/orders-page-container.tsx`.
- `src/features/stock/hooks/subscribe-stock-updates.ts`, `use-stock.ts`.
- `src/features/stock/services/stock.service.ts`.
- `scripts/verify-stage-two.mjs`, `verify-realtime-client.mjs`, `verify-realtime.mjs`.
- `docs/agents/realtime.md`.

La sesión autenticada monta un `RealtimeProvider`, con una conexión de SignalR por pestaña. Usa la base de la API configurada para HTTP y agrega `/hubs/operations`; con la configuración habitual resulta `/api/hubs/operations`.

## Responsabilidades

- `app/realtime/realtime-client.ts`: token de esa sesión, arranque, reintentos, reconexión y limpieza.
- `app/realtime/realtime-provider.tsx`: ciclo de vida por token y vencimiento. Cierra la conexión al desmontarse o cambiar sesión.
- `features/orders/hooks/subscribe-order-updates.ts`: agrupa eventos durante 100 ms e invalida el dashboard, los listados y los detalles afectados.
- `features/stock/hooks/subscribe-stock-updates.ts`: agrupa eventos e invalida stock y productos, incluidos los selectores de pedidos.
- Los services siguen operando por HTTP. Los avisos no escriben datos de negocio en Zustand ni reemplazan respuestas HTTP.

Se registran listeners antes de abrir la conexión. Al conectar o reconectar se invalidan pedidos, stock y productos y se consulta `/Auth/me`. Se reintenta también el arranque inicial fallido. Al cerrar se quitan listeners y temporizadores, evitando que una sesión vieja actualice otra.

## Pedidos abiertos

El detalle muestra un aviso cuando cambia la versión y actualiza las acciones según el estado recibido por HTTP. El formulario de líneas captura su versión al abrir: si el pedido cambia, conserva los campos y bloquea guardar, pidiendo cerrar y revisar antes de editar nuevamente. No adopta automáticamente el nuevo `rowVersion`. Confirmar, cancelar y quitar una línea también bloquean acciones sobre versiones desactualizadas. El backend conserva la última validación de concurrencia.

La disponibilidad del producto seleccionado se consulta por su ID para actualizarse aunque ya no aparezca en la página actual del selector. Una consulta fallida no presenta como vigente la disponibilidad guardada en la selección.

## Comprobaciones

- `pnpm check` ejecuta lint, pruebas y build.
- `pnpm test` incluye pruebas controladas de agrupación de eventos, reconexión, reintentos, limpieza y bloqueo del formulario ante cambios de versión/estado.
- `pnpm test:realtime` requiere una API local recién compilada con una base aislada y descartable, predeterminadamente `http://localhost:5117/api`; admite `REALTIME_API_URL` solo para localhost/127.0.0.1. Crea tenants sintéticos con prefijo `realtime-`, usuarios y operaciones en esa base. No usa producción ni elimina datos previos.

Se verificó la integración real con cinco conexiones. Falta la validación visual en navegador con dos sesiones; las pruebas controladas de componentes no la reemplazan. La entrega es eventual y los avisos no tienen persistencia. El despliegue inicial admite una sola instancia de API.
