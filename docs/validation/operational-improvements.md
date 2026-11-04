# Mejoras operativas: nombres, pedidos y dashboard

## Pantallas y contratos

- Clientes: el administrador puede editar el nombre en el formulario existente; se envía como `name`
  dentro de `PUT /Customers/{id}/commercial-info`. Tras guardar se refrescan clientes y pedidos.
- Mi perfil: modal desde la barra superior para ambos roles; `PUT /Auth/me/name` actualiza nombre propio,
  sesión persistida, barra superior y consultas de responsables. No se añaden campos de credenciales.
- Pedidos: título «Mis pedidos» para preventista y «Pedidos de la distribuidora» para administrador.
  El formulario de alta explica quién queda como responsable. Los permisos existentes se conservan.
- Dashboard: datos reales de `GET /Orders/dashboard`, tres tarjetas y últimos diez pedidos. Tarjetas
  enlazan a filtros equivalentes; las filas abren detalle/edición y el acceso rápido abre Nuevo pedido.
- Los filtros de pedidos se conservan en la URL (`status`, `customerId`, `salesRepId`, `dateFrom`, `dateTo`,
  `dateField`), junto con `orderId` para abrir detalle y `new=1` para iniciar un borrador.
  Las fechas se envían como `localDateFrom`/`localDateTo` sin convertirlas con el reloj del navegador.
- Dashboard se invalida con eventos `OrderChanged`, mutaciones de pedidos y cambios de configuración.
  Se reconsulta como máximo cada minuto y al inicio del nuevo día si la pestaña está activa; al volver
  al foco se aplican las reglas de React Query. Los errores muestran mensaje y reintento, sin ceros ficticios.
- No se agregaron rutas, dependencias de frontend, mocks, selector geográfico ni historial de stock.

## Validación

```powershell
pnpm lint
pnpm build
pnpm test
```

Se amplió la regresión de fechas del servicio y la comprobación de invalidación del dashboard por eventos.
La revisión en navegador local usa únicamente una distribuidora sintética; cubre edición de nombre propio,
persistencia al recargar, edición de cliente, contadores y enlaces a filtros/detalle. No usa cuentas reales.
El build puede advertir sobre el tamaño del bloque principal; no impide generar producción.
Resultado final: `pnpm check` correcto (lint, pruebas y build). La revisión visual confirmó nombre propio
actualizado y persistente tras recarga, corrección del cliente, filtro de confirmación, apertura de borrador
y acceso rápido a Nuevo pedido. La integración backend verificó ambos roles y aislamiento entre tenants.

## Archivos de esta entrega

- `.gitignore` (incluir esta guía mantenida)
- `src/app/layouts/authenticated-layout.tsx`
- `src/features/auth/services/auth.service.ts`
- `src/features/auth/schema/profile.schema.ts` (nuevo)
- `src/features/auth/hooks/use-update-current-name.ts` (nuevo)
- `src/features/auth/components/profile-form.tsx` (nuevo)
- `src/features/customers/components/customer-form.tsx`
- `src/features/customers/hooks/use-update-customer-commercial-info.ts`
- `src/features/customers/schema/customer.schema.ts`
- `src/features/customers/services/customers.service.ts`
- `src/features/dashboard/container/dashboard-page-container.tsx`
- `src/features/dashboard/hooks/use-dashboard.ts` (nuevo)
- `src/features/dashboard/services/dashboard.service.ts` (nuevo)
- `src/features/orders/components/order-filters.tsx`
- `src/features/orders/components/start-order-form.tsx`
- `src/features/orders/container/orders-page-container.tsx`
- `src/features/orders/hooks/subscribe-order-updates.ts`
- `src/features/orders/orders-page.tsx`
- `src/features/orders/services/orders.service.ts`
- `src/features/settings/hooks/use-update-distributor-configuration.ts`
- `src/shared/models/api-models.ts`
- `src/index.css`
- `scripts/verify-stage-two.mjs`
- `scripts/verify-realtime-client.mjs`
- `docs/agents/frontend-development-guide.md`
- `docs/ui/distriflow-wireframes.md`
- `docs/validation/operational-improvements.md` (este archivo)

Los restantes cambios previos del workspace se conservaron.
