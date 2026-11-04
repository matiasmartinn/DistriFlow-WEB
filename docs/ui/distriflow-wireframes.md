# DistriFlow — Wireframes y guía visual para agente frontend

> **Uso obligatorio.**  
> Este documento es una **referencia visual y de UX** para implementar el frontend de DistriFlow.  
> La **fuente de verdad funcional** es siempre el backend real en `../DistriFlow-API`: controllers, DTOs, auth, permisos y documentación de dominio/API.
>
> Si este documento o un wireframe muestran algo que el backend no soporta o que está fuera del MVP, **no se implementa**.

---

## 1. Decisión visual aprobada

Estado funcional actual: módulos operativos conectados, listados paginados y búsqueda de
productos en pedidos. Login real pide solo email y contraseña. Las listas tienen versiones,
activación y vigencia según la API. El dashboard calcula indicadores reales de pedidos por rol.
Stock no expone historial de movimientos en la UI; el ledger backend es infraestructura interna.
La guía de desarrollo describe el stack instalado, que usa componentes HTML y CSS propios.

Usar como base visual principal el wireframe con:

- sidebar oscura;
- topbar clara;
- layout ERP/SaaS B2B;
- tablas densas y limpias;
- paneles laterales para formularios;
- modales para confirmaciones;
- tarjetas de métricas simples.

La versión con sidebar clara puede usarse solo como referencia secundaria para detalles de composición, pero la base visual del producto debe ser la de **sidebar oscura**.

---

## 2. Exclusiones MVP

No implementar por ahora:

- facturación;
- cuenta corriente;
- deuda/saldo;
- remitos;
- impresión;
- exportar CSV;
- logística;
- entregas parciales;
- tránsito/envíos;
- almacenes múltiples;
- ubicaciones de stock;
- historial de movimientos de stock;
- auditoría de inventario;
- recomendaciones automáticas de compra;
- recuperación de contraseña;
- invitaciones por email;
- clientes asignados a vendedores, salvo que el backend lo soporte;
- metas comerciales;
- actividad reciente/auditoría;
- categorías de productos, salvo que el backend las exponga;
- mínimos de stock / stock crítico, salvo que el backend los exponga.

Cualquier columna, botón, card, alerta o texto relacionado a lo anterior debe omitirse o quedar como comentario fuera de alcance.

---

## 3. Fuente de verdad funcional

Prioridad de decisión:

1. Backend real: controllers, DTOs, requests/responses, auth, roles.
2. Documentación de dominio/API.
3. Esta guía visual.
4. Wireframes exportados desde Visily.

Reglas:

- No modificar `DistriFlow-API` desde tareas frontend.
- No enviar `DistributorId` en requests tenant-owned si el backend no lo pide.
- El frontend puede guardar `distributorId` solo como contexto de sesión/UI.
- Si el backend pide `DistributorId` en login, mostrarlo como campo “Distribuidora” o “Código de distribuidora” y respetar el contrato real.
- No inventar endpoints.
- No mostrar acciones que el rol no pueda ejecutar.

---

## 4. Roles y permisos visuales

### Administrator

Puede acceder a:

- Dashboard;
- Productos;
- Stock;
- Clientes;
- Listas de precios;
- Pedidos;
- Usuarios.

Puede ejecutar operaciones administrativas:

- crear/editar productos;
- ingresar/ajustar stock;
- crear/editar clientes;
- crear/editar listas de precios;
- crear/editar/desactivar usuarios;
- ver pedidos del tenant;
- crear/editar/confirmar/cancelar pedidos según backend.

### SalesRep

Puede acceder a:

- Dashboard;
- Productos;
- Stock en solo lectura;
- Clientes;
- Pedidos.

No debe ver en sidebar o debe quedar bloqueado por guard:

- Usuarios;
- Listas de precios, si el backend las restringe a Administrator.

No puede ejecutar:

- mutaciones de stock;
- gestión de usuarios;
- configuración administrativa;
- cambios de listas de precios;
- operaciones que el backend proteja como Administrator.

### Regla actual confirmada

- `Listas de precios`: solo Administrator.
- `Usuarios`: solo Administrator.
- `Stock`: visible para Administrator y SalesRep; mutaciones solo Administrator.

---

## 5. Sistema visual

### Paleta

| Token | HEX | Uso |
|---|---:|---|
| `--color-primary` | `#2563EB` | Botones primarios, links, item activo |
| `--color-primary-dark` | `#0F172A` | Sidebar |
| `--color-bg` | `#F8FAFC` | Fondo general |
| `--color-surface` | `#FFFFFF` | Cards, tablas, modales |
| `--color-border` | `#E2E8F0` | Bordes y divisores |
| `--color-text-primary` | `#0F172A` | Títulos y texto principal |
| `--color-text-secondary` | `#64748B` | Texto secundario |
| `--color-danger` | `#EF4444` | Errores, cancelado, stock cero |
| `--color-warning` | `#F59E0B` | Advertencias visuales |
| `--color-success` | `#10B981` | Confirmado, éxito |
| `--color-info` | `#3B82F6` | Información puntual |

### Estados reales

#### Pedidos

| Backend | UI |
|---|---|
| `Draft` | `Borrador` |
| `Confirmed` | `Confirmado` |
| `Cancelled` / `Canceled` | `Cancelado` |

No usar:

- `Pendiente`;
- `Enviado`;
- `En tránsito`;
- `Facturado`;
- `Rechazado`.

#### Productos

| Backend | UI |
|---|---|
| `Active` | `Activo` |
| `Discontinued` | `Discontinuado` |

#### Clientes / Usuarios

Usar solo estados soportados por backend, normalmente:

- `Activo`;
- `Inactivo`.

No usar `Suspendido` salvo que el backend lo soporte para esa entidad.

#### Stock

Usar:

- `Sin stock` cuando available = 0.
- `Disponible` cuando available > 0.

No usar `Stock bajo` como estado funcional si el backend no entrega mínimo/umbral. Si se usa de forma mockeada en dashboard, debe quedar claramente como dato visual no integrado.

---

## 6. Layout base autenticado

Aplicar en todas las pantallas privadas:

- Sidebar fija izquierda, fondo `#0F172A`.
- Logo arriba.
- Navegación vertical con ícono + texto.
- Item activo con fondo azul `#2563EB`.
- `Cerrar sesión` al pie.
- Topbar clara con:
  - nombre de distribuidora;
  - notificaciones si ya existe visualmente;
  - usuario;
  - rol.
- Área principal con fondo `#F8FAFC`.
- Cards/tablas blancas con bordes `#E2E8F0`.

Sidebar:

```txt
Dashboard
Productos
Stock
Clientes
Listas de precios   [Administrator]
Pedidos
Usuarios            [Administrator]
```

Para SalesRep, ocultar o bloquear `Listas de precios` y `Usuarios` según guards actuales.

---

## 7. Pantallas públicas

### 7.1 Login

Ruta sugerida: `/login`  
Acceso: público.

Campos:

- Distribuidora / Código / Id de distribuidora según contrato real del backend.
- Email.
- Contraseña.

Acciones:

- `Ingresar`.
- `Registrar distribuidora`.

No implementar:

- `¿Olvidaste tu contraseña?`
- textos sobre credenciales enviadas por administrador;
- invitación por email.

Notas:

- Si el backend requiere `DistributorId` como GUID en login, usar ese contrato aunque el label visual sea más amigable.
- El login debe guardar token y datos mínimos de sesión según respuesta real del backend.

### 7.2 Onboarding

Ruta sugerida: `/onboarding`  
Acceso: público.

Objetivo funcional:

- crear distribuidora;
- crear primer usuario Administrator;
- enviar el request real de onboarding al backend.

Visual:

- wizard de 3 pasos:
  1. Datos de distribuidora.
  2. Datos del administrador.
  3. Confirmación.

Campos visibles, adaptados al backend real:

#### Paso 1 — Distribuidora

- Nombre de distribuidora.
- Teléfono, si el backend lo soporta.
- Dirección, si el backend lo soporta.
- CUIT/RUT opcional solo si el backend lo soporta; si no, no mostrar.

#### Paso 2 — Administrador

- Nombre completo.
- Email.
- Contraseña.
- Confirmar contraseña, validación frontend.
- Teléfono solo si el backend lo soporta.

#### Paso 3 — Confirmación

- resumen;
- botón `Crear distribuidora y cuenta administradora`.

---

## 8. Dashboard

Ruta: `/dashboard`  
Roles: Administrator y SalesRep.

### Regla general

El dashboard usa `GET /api/Orders/dashboard`: creados hoy, borradores actuales, confirmados hoy
y los últimos diez pedidos. El día corresponde a la zona horaria de la distribuidora. Los confirmados
cancelados se excluyen del contador. No usar mocks ni contadores derivados de una página de resultados.
Las tarjetas abren Pedidos con filtros equivalentes; una fila permite abrir detalle o continuar borrador.

### Administrator

Visual base:

- título `Panel de Control` o `Dashboard`;
- cards de métricas simples;
- tabla de pedidos recientes;
- accesos rápidos.

Indicadores implementados:

- Pedidos creados hoy.
- Borradores actuales.
- Pedidos confirmados hoy que no fueron cancelados.

No mostrar:

- actividad reciente;
- auditoría;
- recomendaciones automáticas;
- stock mínimo/crítico si no existe umbral;
- pedidos pendientes/enviados.

### SalesRep

Visual base:

- título `Mi tablero` o `Mi panel`;
- botón `Nuevo pedido`;
- cards simples:
  - pedidos propios hoy;
  - borradores;
  - pedidos propios confirmados hoy que no fueron cancelados;
- tabla de últimos pedidos propios.

No mostrar:

- clientes asignados si no existe relación backend cliente-vendedor;
- aviso de crédito/deuda;
- metas comerciales como funcionalidad real.

---

## 9. Productos

Ruta: `/productos`  
Roles: Administrator y SalesRep según backend; mutaciones solo Administrator si aplica.

Visual basado en wireframe con sidebar oscura.

### Listado

Columnas recomendadas:

- Código/SKU.
- Nombre del producto.
- Unidad de venta.
- Precio base.
- Stock disponible.
- Estado.
- Acciones.

No mostrar:

- categoría, salvo backend;
- lista base como filtro, salvo backend;
- stock bajo si no hay umbral;
- exportar CSV.

### Acciones

Administrator:

- crear producto;
- editar producto;
- discontinuar/reactivar si backend lo soporta.

SalesRep:

- consultar productos;
- sin acciones administrativas.

### Panel lateral — Nuevo / Editar producto

Campos:

- Nombre.
- Código/SKU opcional si backend lo soporta.
- Unidad de venta.
- Precio base.
- Estado: Activo / Discontinuado.

Validaciones:

- Nombre requerido.
- Precio base >= 0.
- Unidad de venta requerida si backend la exige.

No incluir:

- categoría;
- código de barras;
- imágenes;
- proveedor;
- costo;
- impuestos.

---

## 10. Stock

Ruta: `/stock`  
Roles: Administrator y SalesRep.

### Listado

Columnas recomendadas:

- Producto.
- SKU/código si disponible.
- Stock disponible.
- Unidad de venta si viene de producto.
- Estado visual: `Disponible` / `Sin stock`.
- Acciones.

No mostrar:

- almacén;
- ubicación;
- mínimo requerido;
- última modificación;
- historial;
- auditoría;
- valorizado, salvo backend;
- stock crítico, salvo backend.

### Acciones

Administrator:

- `Ingresar mercadería`.
- `Ajustar stock`.

SalesRep:

- solo lectura.

### Modal — Gestionar stock

Campos:

- Tipo de operación: `Ingreso` / `Ajuste`.
- Cantidad.
- Motivo / observación si backend lo soporta.
- Resumen: stock actual → movimiento → stock final.

No incluir:

- documento referencia;
- factura;
- almacén;
- fecha/hora manual si backend no lo pide.

---

## 11. Clientes

Ruta: `/clientes`  
Roles: Administrator y SalesRep según backend.

### Listado

Columnas recomendadas:

- Nombre / razón social, si backend diferencia ambos.
- Contacto principal.
- Teléfono / email.
- Dirección.
- Lista de precios asignada.
- Estado.
- Último pedido solo si backend lo devuelve.

No mostrar:

- saldo;
- deuda;
- VIP;
- mayorista/minorista/distribuidor como tipo de cliente si no existe;
- suspendido si no existe;
- reporte de rentabilidad;
- notas de distribución si no existe.

### Acciones

- Nuevo cliente.
- Editar.
- Ver detalle.
- Nuevo pedido desde cliente si el flujo está implementado.

### Panel lateral — Nuevo / Editar cliente

Campos adaptados al backend real:

- Nombre.
- Email.
- Teléfono.
- Dirección.
- Lista de precios.
- Estado.

Campos opcionales solo si existen en backend:

- Razón social.
- CUIT/RUT.
- Provincia / ciudad.
- Código postal.

---

## 12. Listas de precios

Ruta: `/listas-de-precios`  
Rol: Administrator.

### Listado

Columnas recomendadas:

- Nombre.
- Cantidad de productos si backend lo devuelve.
- Estado si backend lo devuelve.
- Acciones.

No mostrar:

- tipo `Global` / `Cliente específico` si no existe;
- fecha de creación si no existe;
- estado `Borrador` si no existe;
- exportar.

### Edición / detalle

Usar panel lateral o pantalla de detalle.

Debe permitir, si el backend lo soporta:

- ver productos de la lista;
- editar precio especial por producto;
- mostrar precio base como referencia;
- guardar cambios.

Regla visual:

- Si un producto no tiene precio especial, mostrar fallback conceptual: `Usa precio base`, solo si esa regla existe en backend/dominio.

---

## 13. Pedidos

Ruta: `/pedidos`  
Roles: Administrator y SalesRep.

### Estados

Usar exclusivamente:

- Borrador;
- Confirmado;
- Cancelado.

### Listado

Columnas recomendadas:

- ID de pedido.
- Cliente.
- Total.
- Fecha.
- Responsable / SalesRep si backend lo devuelve.
- Estado.
- Acciones.

Filtros:

- búsqueda;
- estado;
- fecha desde/hasta;
- cliente;
- preventista / salesRep solo para Administrator si backend lo soporta.

No mostrar:

- exportar CSV;
- remito;
- imprimir;
- enviado;
- pendiente;
- tránsito;
- facturado.

### Detalle lateral

Mostrar:

- ID.
- Estado.
- Cliente.
- Responsable.
- Fecha.
- Líneas:
  - producto;
  - SKU/código si disponible;
  - cantidad;
  - precio unitario snapshot;
  - subtotal.
- Total.

Acciones según estado:

- Borrador: editar, confirmar, cancelar.
- Confirmado: cancelar si backend lo permite.
- Cancelado: solo lectura.

### Crear / Editar pedido

Debe estar diseñado aunque no venga del wireframe original.

Flujo:

1. Seleccionar cliente.
2. Buscar producto.
3. Agregar línea.
4. Editar cantidad.
5. Ver precio aplicado.
6. Ver stock disponible.
7. Guardar borrador.
8. Confirmar pedido.
9. Cancelar.

Validaciones visuales:

- cantidad > 0;
- no permitir confirmar si no hay líneas;
- mostrar error si backend devuelve stock insuficiente.

Confirmación:

- modal `Confirmar pedido`;
- mostrar total;
- avisar que al confirmar se descuenta stock.

---

## 14. Usuarios

Ruta: `/usuarios`  
Rol: Administrator.

### Listado

Columnas recomendadas:

- Nombre.
- Email.
- Rol.
- Estado.
- Acciones.

No mostrar:

- último acceso;
- sucursal;
- almacén;
- invitación por email;
- activación por correo.

### Crear / Editar usuario

El backend actual crea usuario con contraseña. Por lo tanto el formulario debe incluir:

- Nombre completo.
- Email.
- Rol: Administrator / SalesRep.
- Contraseña.
- Confirmar contraseña, validación frontend.
- Estado, si backend lo soporta.

Botón principal:

- `Crear usuario` o `Guardar usuario`.

No usar:

- `Confirmar y Enviar Invitación`;
- texto “se enviará automáticamente un enlace de activación”.

---

## 15. Componentes reutilizables recomendados

Crear solo si se usan en al menos dos pantallas o si simplifican claramente la primera etapa.

- `AppShell` / layout autenticado.
- `PublicLayout`.
- `Page`.
- `PageHeader`.
- `PageCard`.
- `MetricCard`.
- `StatusBadge`.
- `DataTable` simple.
- `SidePanel`.
- `ConfirmModal`.
- `LoadingState`.
- `EmptyState`.
- `ErrorState`.

No sobreconstruir componentes genéricos si todavía no hay necesidad real.

---

## 16. Orden recomendado para Codex

Si se está implementando desde cero o retomando una etapa cortada:

1. Infraestructura frontend:
   - rutas;
   - layouts;
   - theme;
   - guards;
   - API client;
   - sesión.

2. Auth real:
   - login;
   - logout;
   - persistencia de token;
   - usuario/rol/distribuidora en contexto UI.

3. Onboarding real.

4. Pantallas base navegables con mocks mínimos:
   - Dashboard;
   - Productos;
   - Stock;
   - Clientes;
   - Listas de precios;
   - Pedidos;
   - Usuarios.

5. Integración por módulo:
   - Productos.
   - Stock.
   - Clientes.
   - Listas de precios.
   - Pedidos.
   - Usuarios.

El dashboard ya dispone de un endpoint específico. Mantener su integración y alcance por rol.

---

## 17. Respuesta esperada del agente frontend

Al terminar una etapa, reportar:

- archivos modificados;
- rutas agregadas;
- endpoints conectados;
- pantallas con datos reales;
- pantallas con mocks;
- funcionalidades omitidas por backend/MVP;
- resultado de `pnpm lint`;
- resultado de `pnpm build`.

