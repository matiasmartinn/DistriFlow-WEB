# Guía de desarrollo React de DistriFlow WEB

El frontend está organizado por features e integrado por HTTP. Antes de modificarlo,
leer esta guía y consultar los [wireframes](../ui/distriflow-wireframes.md) para la referencia visual.
Respetar las restricciones del workspace. Para confirmar el comportamiento de una operación,
consultar los controllers, DTOs, autenticación y `Program.cs` del checkout activo de `../DistriFlow-API/`.

**Aplicar estas convenciones al flujo que se crea o modifica.** Algunos módulos existentes
todavía siguen patrones anteriores. Tomar la feature más parecida como referencia y limitar
el cambio al alcance de la tarea. Evitar migraciones por uniformidad.

Para empezar, consultá el [orden de implementación](#orden-de-implementación).
Para decidir dónde ubicar cada responsabilidad, revisá [datos y estado](#datos-y-estado)
y la [estructura de archivos](#dónde-ubicar-cada-archivo). Antes de entregar, usá los
[criterios de revisión](#criterios-de-revisión).

## Stack instalado

- React 19, TypeScript 6 estricto, Vite 8 y React Router 7 con objetos de ruta, carga diferida y guards.
- React Query 5, Axios 1, SignalR y Zustand 5.
- React Hook Form 7 (RHF), Zod 4 y `zodResolver`.
- CSS global en `src/index.css`, componentes HTML propios y `dialog` nativo.
- ESLint 10, Prettier disponible y pnpm 10.0.0 fijado en `packageManager`.

Mantine, Tailwind, Recharts, dayjs y Font Awesome no están instalados. Incorporar herramientas
o capas nuevas solo cuando la tarea lo requiera explícitamente.

## Cómo desarrollar una feature

Tomar [Usuarios](../../src/features/users) como referencia de CRUD y listado paginado,
[Pedidos](../../src/features/orders) para los filtros en la URL y
[Configuración](../../src/features/settings) para un formulario que delega el envío.

### Orden de implementación

1. **Contrato y alcance.** Identificar rol, acción y resultado observable. Verificar endpoint,
   permisos, DTOs y errores. Definir un caso aceptado y otro rechazado.
2. **Service.** Comprobar parámetros, cuerpo y respuesta con el cliente HTTP común.
3. **Hook.** Definir la clave de la consulta, cuándo se habilita y qué lecturas debe
   actualizar cada escritura.
4. **Formulario.** Si hay captura de datos, definir validación, valores iniciales,
   transformación al request y recuperación ante errores.
5. **Componentes.** Encapsular cada operación y reutilizar los controles visuales.
   Resolver carga, error, vacío y éxito donde se consume el dato.
6. **Container, si hace falta.** Coordinar solo las selecciones, acciones o transiciones
   que comparten varios módulos.
7. **Page y ruta.** Componer la pantalla y verificar sus enlaces, layout y permisos.
8. **Verificación.** Probar el flujo y su rechazo desde la interfaz. Revisar el efecto
   de un cambio de recurso o un refresco durante la operación.

El orden es orientativo. Agregar un filtro a una ruta existente no requiere otra Page.
Una vista de solo lectura puede prescindir de mutaciones, formularios y schemas.

## 1. Pages y rutas

Mantener una Page por pantalla de ruta como punto de entrada para el router y la carga diferida.
Centralizar los [paths](../../src/app/router/paths.ts) y registrar cada [ruta](../../src/app/router/routes.tsx)
bajo el layout y guard correctos.

La Page compone la pantalla y define su encabezado. Puede leer la sesión y los parámetros
de ruta para adaptar la presentación o identificar el recurso. Delegar las consultas de negocio,
filtros operativos, campos, mutaciones e invalidaciones. Una Page puede montar directamente
un formulario autónomo.

El [layout autenticado](../../src/app/layouts/authenticated-layout.tsx) mantiene
la navegación, el perfil y el marco compartido entre rutas. El componente
[`Page`](../../src/shared/layout/page.tsx) aporta el elemento `main`, el encabezado,
la descripción y las acciones opcionales. Cada Page de ruta decide cómo componerlos.

Así compone [UsersPage](../../src/features/users/users-page.tsx) el encabezado y el listado.

```tsx
export function UsersPage() {
  return (
    <Page title="Usuarios" description="Gestión administrativa de accesos, roles y estado del equipo.">
      <UsersPageContainer />
    </Page>
  );
}
```

Para pantallas autenticadas nuevas, ubicar el encabezado en la Page de ruta.
[OrdersPage](../../src/features/orders/orders-page.tsx) lo adapta al rol.
[SettingsPage](../../src/features/settings/settings-page.tsx) ya delega el encabezado
a su Container y las pantallas públicas de `auth` ya integran formularios. Al hacer cambios
puntuales, evitar duplicar encabezados, anidar elementos `main` o migrar pantallas ajenas.

**Ejemplos de acceso a datos**

- `Route → Page → Container → hook → service → apiClient → API`
- `Route → Page → componente funcional → hook → service → apiClient → API`

Un Container también puede componer módulos funcionales que consumen sus propios hooks.

## 2. Containers

Usar un Container para coordinar funcionalidades que comparten selección,
navegación o acciones, como en [UsersPageContainer](../../src/features/users/container/users-page-container.tsx).
Una feature puede tener cero, uno o varios. Mantener cada decisión cerca de quien la necesita
y elevarla al padre común cuando haya coordinación real.

En Pedidos, el listado y el detalle necesitan compartir qué pedido está seleccionado.
El selector de productos del alta de línea puede resolver su propia búsqueda y paginación.
Solo el formulario de línea necesita recibir el producto elegido.

Revisar la distribución de responsabilidades cuando las props solo atraviesan el padre,
se repiten ciclos de apertura y cierre o conviven operaciones que cambian por separado.
Extraer un hook cuando encapsule un comportamiento identificable. Evitar un hook controlador
por cada Container y límites arbitrarios de líneas, estados o props.

### Cuándo dividir un Container

- Extraer un componente si una sección tiene interacción propia. Por ejemplo,
  [OrderFilters](../../src/features/orders/components/order-filters.tsx) comunica el cambio
  con `onChange`. La coordinación de Pedidos actualiza la URL y la página.
- Extraer un hook si el estado y las acciones forman un flujo propio, como leer y escribir
  filtros en la URL. Para una transformación sin estado ni hooks, usar una función pura.
- Conservar el JSX local si se entiende mejor junto a la acción que lo controla.
  Evitar intermediarios que solo reenvían props o devuelven el resultado de otro hook.

## 3. Componentes

| Tipo | Responsabilidad | Ejemplo |
|---|---|---|
| Presentacional | Recibe datos y eventos por props. Puede manejar estado visual, foco, accesibilidad, refs y efectos del DOM. Es independiente de React Query, la sesión y las operaciones de negocio. | `DataTable`, `Pagination`, `Modal` |
| Funcional | Encapsula una capacidad concreta. Usa los hooks de su operación para consultar, validar, guardar y presentar errores. Puede componer otros componentes. | `ProductForm`, `CreateUserForm` |

Comunicar intenciones y resultados con callbacks como `onEdit`, `onPageChange` y `onSuccess`.
El padre decide cómo responder. Por ejemplo, `onPageChange={setPage}` es válido porque
`Pagination` solo necesita conocer el número de página solicitado. En componentes presentacionales,
pasar datos y callbacks tipados en lugar del objeto completo de una mutación o del store.

Acceder a datos mediante hooks. Mantener los services, `apiClient` y las invalidaciones fuera
de los componentes. Extraer una pieza cuando encapsule una decisión, un ciclo de vida o un
comportamiento reutilizable. La distinción entre tipos de componentes es conceptual y
no exige carpetas ni sufijos adicionales.

Conservar la sidebar oscura, la topbar clara, tablas y formularios consistentes y el cierre
de sesión accesible en pantallas pequeñas. Usar el `Modal` compartido con `dialog` nativo,
nombre y descripción accesibles, Escape y contención de foco del navegador.

## 4. Formularios, validaciones y mutaciones

### Campos y envío

Elegir un único responsable del envío. [CreateUserForm](../../src/features/users/components/create-user-form.tsx)
ejemplifica la opción predeterminada. Valida `confirmPassword` con su
[schema](../../src/features/users/schema/create-user.schema.ts), envía solo los campos
del DTO con `useCreateUser` y comunica el éxito al padre.

- El formulario administra por defecto valores iniciales, campos, validación, envío mediante
  un hook de mutación y errores. Delegar el guardado al coordinador cuando varias secciones
  participen de una misma operación.
- Unificar alta y edición si comparten campos, reglas y recuperación. Separarlas si difieren
  permisos, pasos o datos relevantes. Compartir campos por accesibilidad, consistencia o
  comportamiento. Usar contexto de RHF si simplifica secciones anidadas. Evitar generadores genéricos.
- Usar RHF, Zod, `zodResolver` y tipos inferidos para entradas de negocio. Mantener los schemas
  por operación separados del JSX y los services. Admitir estado simple para filtros, búsquedas
  y confirmaciones sin campos.
- Validar localmente formatos, rangos y relaciones entre campos. Si Zod transforma tipos,
  distinguir `z.input` de `z.output`. Mostrar errores junto al campo cuando sea identificable.
  Para errores operativos, usar `ProblemDetails` y `getProblemMessage` en español sin exponer
  detalles técnicos de transporte o caché.

### Ediciones y concurrencia

| Situación | Conducta esperada |
|---|---|
| Apertura | Inicializar los campos y capturar el ID del recurso, el objetivo de la acción y la versión original cuando corresponda. |
| Refresco sin cambios locales | Actualizar los valores de referencia si siguen vigentes el recurso y la versión de la operación abierta. |
| Refresco con cambios pendientes o error de lectura | Conservar la edición visible. Evitar un `reset` indiscriminado o desmontar el formulario. Avisar si la nueva información exige revisión. |
| Cambio de recurso | Cerrar o bloquear la acción anterior. Volver de B a A por historial nunca debe redirigir a A una escritura iniciada en B, aunque coincidan producto y versión. |
| Cambio de versión o estado incompatible | Bloquear el envío, conservar los campos y pedir revisión. Ante conflicto, refrescar las lecturas afectadas sin adoptar automáticamente la nueva versión ni reenviar la escritura. |
| Éxito confirmado | Cerrar o establecer los datos confirmados como nueva referencia. Si falla el refresco posterior, comunicar el éxito y ofrecer repetir solo la lectura. |

Enviar el `rowVersion` original cuando el contrato lo exija. Prevenir envíos duplicados
durante toda la escritura. Usar `isPending` de la mutación o esperar
la promesa de envío si se depende de `isSubmitting` de RHF. En operaciones sensibles, proteger
todas las vías de cierre accidental y mantener una salida accesible ante demoras. Pedir confirmación
de descarte cuando se perdería trabajo significativo.

### Operaciones compuestas y resultados inciertos

Encapsular fuera del JSX la coordinación de escrituras encadenadas. Comparar los valores
normalizados, respetar los permisos por operación y guardar solo lo que cambió. En Clientes,
una corrección de nombre por `commercial-info` no requiere reescribir el contacto. Si una parte
se confirma y otra falla, indicar qué se guardó y permitir revisar lo pendiente. La atomicidad
entre escrituras requiere una garantía del backend.

En operaciones con idempotencia, `idempotentRequest` conserva en `sessionStorage` una clave
por pestaña, distribuidora, usuario, ruta y datos enviados. Ante un resultado incierto,
explicar cómo verificarlo. Un reintento de la misma operación debe reutilizar su clave.
El éxito o rechazo definitivo la libera. Cambiar los datos inicia otra operación y cerrar
la pestaña pierde las claves pendientes. Distinguir un conflicto de versión de
`idempotency.key_conflict` mediante el código de problema. Evitar reintentos ciegos.

### Ejemplo de extremo a extremo para editar configuración

Este ejemplo recorre la implementación existente de Configuración. El Container ya
coordina la lectura y la escritura. Para formularios nuevos, delegar el envío solo
cuando el flujo necesite esa coordinación externa.

1. El [service](../../src/features/settings/services/settings.service.ts) lee y
   actualiza `/DistributorConfigurations/current` con GET y PUT. Devuelve
   `response.data` con el tipo `DistributorConfigurationDto`.

   ```ts
   export const settingsService = {
     getCurrentDistributorConfiguration: () =>
       apiClient.get<DistributorConfigurationDto>('/DistributorConfigurations/current')
         .then((response) => response.data),
     updateDistributorConfiguration: (request: UpdateDistributorConfigurationRequestDto) =>
       apiClient.put<DistributorConfigurationDto>('/DistributorConfigurations/current', request)
         .then((response) => response.data),
   };
   ```

2. [La consulta](../../src/features/settings/hooks/use-distributor-configuration.ts)
   identifica el recurso actual. [La mutación](../../src/features/settings/hooks/use-update-distributor-configuration.ts)
   invalida configuración y pedidos al guardar. El dashboard está bajo la clave
   `['orders', 'dashboard']`.
3. El [container](../../src/features/settings/container/settings-page-container.tsx)
   usa `QueryState` para la carga, el error de lectura y la ausencia de datos.
   Cuando hay configuración, conecta el formulario con la mutación.

   ```tsx
   <DistributorConfigurationForm
     configuration={configuration.data}
     error={updateConfiguration.error ?? null}
     isSubmitting={updateConfiguration.isPending}
     onSubmit={(request) => updateConfiguration.mutate(request)}
   />
   ```

4. El [formulario](../../src/features/settings/components/distributor-configuration-form.tsx)
   valida con [Zod](../../src/features/settings/schema/distributor-configuration.schema.ts)
   y `zodResolver`. El próximo número de pedido debe ser un entero positivo.
   Antes de llamar a `onSubmit`, convierte un prefijo vacío en `null`.
5. La [Page](../../src/features/settings/settings-page.tsx) se monta en
   `/configuracion` bajo `AdministratorGuard`. Verificar un guardado válido y el rechazo
   de cero sin enviar un PUT. Como `SalesRep`, entrar directamente a la ruta
   debe redirigir al Dashboard.

Al modificar esta pantalla, distinguir la carga inicial de los refrescos. Probar que
un error de lectura posterior no desmonte el formulario y que actualizar el próximo
número de pedido no borre el prefijo que se está editando. El ejemplo de conexión
entre Container y formulario no cubre por sí solo estos casos.

## 5. Gestión y distribución del estado

### Datos y estado

| Información | Quién la administra |
|---|---|
| Lectura vigente del servidor | React Query. Derivar etiquetas y valores visuales de la consulta sin sincronizar copias mediante efectos ni duplicar la caché en Zustand. |
| Filtros y selección navegables | La URL, interpretada por la feature destino. [Pedidos](../../src/features/orders/container/orders-page-container.tsx) interpreta los enlaces del Dashboard y los cambios del historial. |
| Interacción transitoria | Estado local de React. Agrupar acción y objetivo cuando cambien juntos. Guardar el ID si solo se necesita identificar una fila. |
| Edición en curso | RHF y el contexto local de la operación. La versión inicial protege la edición y se distingue de la lectura vigente. |
| Sesión | Zustand para el contexto mínimo persistido y React Query para el perfil verificado por HTTP. Usar una lectura coherente de identidad y rol en navegación, guards y acciones. |
| Clave de una operación pendiente | La infraestructura de idempotencia de la sección 4. |

### Navegación y paginación

Usar `page`, `pageSize`, `PagedResponseDto` y `Pagination` con tamaños 20, 50 y 100.
Volver a la página 1 al cambiar filtros o tamaño, también al navegar por el historial.
Cambiar solo el detalle conserva página y filtros. Mantener los controles visibles sin resultados.

En Pedidos, conservar en la URL los filtros, `orderId` y la apertura de alta con `new=1`.
Buscar productos activos por nombre o SKU y conservar la selección al buscar o paginar.
El selector de responsables obtiene todas las páginas de usuarios solo para administradores.
Clientes y Listas de precios usan endpoints de colección completa.

### Sesión y cambio de identidad

El login recibe email y contraseña. Validar la sesión persistida con `/Auth/me`. No hay refresh
token ni recuperación de contraseña. Un 401 de la sesión vigente limpia sesión y caché.
Ante un 403, verificar `/Auth/me` para distinguir falta de permisos de revocación.

Al cambiar la identidad, coordinar perfil, caché y conexión de SignalR. Una respuesta anterior
no debe cerrar ni sobrescribir la sesión nueva. Con persistencia compartida, descartar también
las escrituras tardías de otra pestaña que todavía conserva la identidad anterior.

## 6. Hooks, consultas e invalidaciones

- Mantener `useQuery` y `useMutation` en hooks sin JSX. La feature dueña de cada lectura define
  sus claves y reglas de actualización. Incluir filtros, paginación y demás parámetros que
  cambien el resultado. Reutilizar esas definiciones en mutaciones, avisos y reconexión.
- Habilitar consultas con un consumidor activo y los permisos e identificadores necesarios.
  Buscar productos al agregar una línea. Para cambiar cantidad, aprovechar la línea guardada
  y consultar el stock por ID, incluso si el producto quedó fuera de la página visible.
- El hook de mutación gestiona la escritura y los efectos sobre la caché. Las actualizaciones
  necesarias deben sobrevivir al desmontaje del formulario. Reservar los callbacks visuales
  para cerrar, navegar o notificar. Esperar el refresco si la siguiente acción necesita datos vigentes.
- Agrupar avisos de SignalR e invalidar las consultas afectadas. HTTP determina los datos
  y permisos vigentes. Al cambiar de sesión, cerrar la conexión y limpiar listeners y temporizadores.

| Cambio | Lecturas que deben quedar coherentes |
|---|---|
| Crear pedido, cambiar líneas o recibir `OrderChanged` | Listado, detalle afectado cuando exista y resumen del Dashboard. |
| Confirmar o cancelar pedido | Lecturas de Pedidos y, si cambia el saldo, Stock y productos con disponibilidad. |
| Ingreso, ajuste o aviso `StockChanged` | Saldo puntual y listados con disponibilidad, incluido el selector de Pedidos. El éxito local debe actualizar las lecturas aunque nunca llegue el aviso. |
| Corregir el nombre de un cliente o del usuario actual | Datos propios y vistas de Pedidos que muestran ese nombre. Para el perfil, actualizar también la sesión y el catálogo de responsables. |
| Cambiar la configuración de la distribuidora | Configuración y lecturas de Pedidos afectadas, incluido el Dashboard. |
| Reconectar | Revalidar la sesión y sincronizar Pedidos, Stock y Productos por posibles avisos perdidos. |

### Ejemplo de consulta y mutación en Usuarios

[useUsers](../../src/features/users/hooks/use-users.ts) incluye los filtros en la clave
y [useCreateUser](../../src/features/users/hooks/use-create-user.ts) invalida la familia
de consultas para actualizar también los selectores del catálogo. Ambos usan el
[service de Usuarios](../../src/features/users/services/users.service.ts).
Los ejemplos omiten los imports.

```ts
export const useUsers = (filters: UserListFilters = {}, enabled = true) =>
  useQuery<PagedResponseDto<UserDto>, ProblemDetails>({
    queryKey: usersQueryKeys.list(filters),
    queryFn: () => usersService.getPaged(filters),
    enabled,
  });

export const useCreateUser = () => {
  const queryClient = useQueryClient();
  return useMutation<UserDto, ProblemDetails, CreateUserRequestDto>({
    mutationFn: usersService.create,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: usersQueryKeys.all }),
  });
};
```

Llamar a los hooks en el nivel superior de un componente o de otro hook, siempre en el mismo
orden. Usar `enabled` para esperar un identificador o un permiso. Por ejemplo, Pedidos
consume `useUserCatalog(isAdministrator)` desde `features/users/hooks`. Reutilizar el hook
de la feature antes de duplicar la consulta o importar su Container.

## 7. Services, contratos y mappers

El service de la feature define endpoints, requests y parámetros HTTP, y devuelve `response.data`.
Usar la instancia única de `app/api/api-client.ts` con timeout de 20 segundos y, cuando corresponda,
`idempotentRequest`. Mantener el tratamiento común de sesión, transporte y errores en la
infraestructura existente. Dejar la caché y el estado visual fuera del service.

Distinguir los valores del formulario, los DTO de respuesta y los requests cuando tengan motivos
distintos para cambiar. Mantener requests específicos junto al transporte y contratos compartidos
en `shared/models`. Resolver conversiones triviales junto al envío y usar mappers puros para
transformaciones relevantes, como construir una dirección opcional. Evitar duplicar modelos
equivalentes o agregar repositorios genéricos.

### Reglas operativas que deben preservarse

- **Permisos.** El backend obtiene la distribuidora del JWT. Omitir `DistributorId` en operaciones
  propias de la distribuidora. Alinear menú, rutas y acciones con los permisos del backend.
  `Administrator` administra catálogo, usuarios, precios, stock y configuración y opera pedidos
  de su distribuidora. `SalesRep` consulta productos y stock
  y solo accede a sus propios pedidos. Ambos roles pueden crear clientes y editar el contacto.
  Solo el administrador cambia datos comerciales, asigna o quita listas y desactiva o reactiva
  clientes. Listas de precios, Usuarios y Configuración requieren `Administrator`. El servidor
  verifica permisos y aislamiento.
- **Perfil y Clientes.** Ambos roles pueden editar solo su nombre en Mi perfil mediante `/Auth/me/name`.
  El administrador puede corregir el nombre de un cliente mediante `commercial-info`.
- **Dashboard y fechas.** Tomar métricas de `/Orders/dashboard` según rol y día de la distribuidora.
  Evitar inferir contadores desde una página de resultados. Enviar `localDateFrom`, `localDateTo`
  y `dateField` sin convertir las fechas al reloj del navegador. La API aplica la zona horaria.
- **Precios y stock.** El backend resuelve precio efectivo, disponibilidad y transacciones.
  Si falta precio de lista, `UseLastValidPrice` usa el precio base actual al agregar la línea.
  Con `RejectOrder`, el backend impide agregarla. Mostrar el precio capturado en el pedido
  y conservarlo al confirmar.
- **Alcance.** Stock muestra existencias, ingreso y ajuste. El registro interno y el endpoint
  heredado de movimientos no habilitan una pantalla de historial. Siguen fuera del MVP
  facturación, cuenta corriente, remitos, logística, múltiples almacenes e invitaciones.

## 8. Carpetas, imports y reutilización

### Dónde ubicar cada archivo

Estructura abreviada de `src/features/users/` con archivos existentes.

```text
users/
├── users-page.tsx
├── container/
│   └── users-page-container.tsx
├── components/
│   ├── create-user-form.tsx
│   └── change-user-role-form.tsx
├── hooks/
│   ├── query-keys.ts
│   ├── use-users.ts
│   └── use-create-user.ts
├── schema/
│   └── create-user.schema.ts
└── services/
    └── users.service.ts
```

| Ruta | Contenido |
|---|---|
| `src/app` | Cliente HTTP, providers, layouts, router y conexión de tiempo real. |
| `src/features` | `auth`, `dashboard`, `products`, `stock`, `customers`, `price-lists`, `orders`, `users` y `settings`. |
| `src/shared` | Componentes, layout, contratos y utilidades transversales independientes de features concretas. |
| `src/store` | Contexto global de sesión. |

- Usar `features/users` como referencia CRUD, en especial para listados paginados. Crear solo
  las carpetas necesarias siguiendo el patrón existente de la feature más cercana.
- Mantener archivos en kebab-case, componentes en PascalCase, hooks con prefijo `use`,
  exports nombrados e `import type` para tipos.
  No introducir default exports en `src`. Usar imports relativos dentro de la feature y los
  aliases `app`, `features`, `shared` y `store` de `vite.config.ts` entre áreas.
- Mantener el comportamiento de dominio en su feature propietaria aunque otras lo reutilicen.
  Por ejemplo, `DataTable` es transversal, mientras las columnas y acciones de Usuarios
  son locales. Generalizar cuando los consumidores compartan el comportamiento y las props
  se puedan expresar sin condiciones por feature.
- Aprovechar los `index.ts` existentes si aclaran qué se ofrece al resto. Evitar dependencias
  circulares y reexportaciones obligatorias por carpeta.
- Preservar layouts e infraestructura transversal. Cambiar el cliente HTTP, sesión o guards
  o incorporar otro store solo si la tarea lo exige explícitamente. Evitar refactors ajenos
  al flujo solicitado.

## 9. Pruebas, validación y entrega

Cada corrección debe incluir una prueba de regresión que observe el resultado para el usuario
y, cuando corresponda, la solicitud enviada. Cubrir un caso permitido, un rechazo y los cambios
durante la edición que afecten al flujo.

Conservar pruebas rápidas de lógica pura, idempotencia, protección de sesión y agrupación de eventos.
Para navegación, formularios y refrescos, usar React, Router, RHF y `QueryClient` reales cuando
participen de la conducta y controlar HTTP en el transporte. Evitar pruebas atadas al orden de los hooks.

### Escenarios prioritarios al modificar cada flujo

Estos casos definen el resultado esperado. La cobertura automatizada actual es parcial.

| Flujo | Comprobación |
|---|---|
| Identidad del pedido | Abrir A y luego B con el mismo producto y versión. En B, abrir el diálogo de edición o de quita y volver a A antes de confirmar. La acción de B nunca debe escribir en A. Probar también el envío normal en B. |
| Sesión | Iniciar A en dos contextos, pasar a B en uno y actualizar el perfil anterior en el otro. Al recargar, B se conserva. |
| Stock | Precargar el saldo, ajustar y volver a Pedidos sin aviso de SignalR. Verificar el saldo vigente. Si cambia durante un ajuste, preservar la entrada y exigir revisión. |
| Cliente | Cambiar solo el nombre evita escribir contacto. Si se confirma el contacto y falla la parte comercial, informar el resultado parcial y repetir solo lo pendiente. |
| Configuración | Editar el prefijo y refrescar otro campo. El borrador sobrevive al refresco y al error de lectura. El guardado confirmado establece la nueva referencia. |
| Navegación y formularios | Verificar filtros al volver atrás, selección entre páginas, permisos por rol en menú y URL directa y reapertura de diálogos sin errores de otra fila. |

## Criterios de revisión

Revisá los puntos aplicables al cambio. Para cada problema, indicá el archivo,
la acción que lo reproduce y el resultado esperado. Una variante existente fuera
del alcance no obliga a refactorizarla.

### Estructura y React

- [ ] La Page compone la ruta y cada componente recibe solo los datos y callbacks que usa.
  Si hay un Container, coordina decisiones compartidas.
- [ ] Cada dato tiene un responsable claro. No hay copias innecesarias entre
  React Query, Zustand, URL y estado local.
- [ ] Los hooks se llaman siempre en el mismo orden. Los efectos que abren
  suscripciones o temporizadores los liberan al cambiar de recurso o desmontar.
- [ ] Las extracciones tienen una responsabilidad identificable. Los componentes
  de `shared` se pueden usar sin importar una feature ni conocer sus permisos.

### Contrato y estado remoto

- [ ] El request coincide con el DTO. El backend determina la distribuidora y
  valida permisos. Se comprobaron tanto el acceso permitido como el rechazado.
- [ ] La clave de consulta distingue filtros, página y recurso. Una mutación
  actualiza las vistas afectadas, incluidos catálogos, detalles y dashboard.
- [ ] Hay un solo responsable del envío. Se evita el doble clic y se distinguen
  validación local, error remoto, conflicto de versión y resultado incierto.
- [ ] Si hay edición concurrente, un cambio remoto conserva el borrador y bloquea
  el guardado obsoleto. Cambiar la selección nunca redirige una escritura.\n  Se verifica la recuperación antes de volver a enviar.

### Comportamiento observable

- [ ] La ruta, los enlaces y las acciones corresponden al rol. Los filtros y la
  selección responden correctamente al cambiar de página o volver con el navegador.
- [ ] Se comprobaron carga, error, vacío, datos y guardado pendiente. Un listado
  filtrado sin resultados permite modificar o limpiar los filtros.
- [ ] Se puede completar la acción con teclado y en pantalla chica. Los modales
  tienen nombre accesible, gestionan el foco y admiten Escape cuando el cierre es seguro.
- [ ] Las pruebas cubren el resultado observable y las regresiones relevantes.
  La entrega distingue los controles automatizados, las pruebas con API real y
  las verificaciones visuales, e indica lo que quedó pendiente.

## Validación y entrega

Para documentación, verificar los enlaces y ejecutar `git diff --check`. Si se modifican
ejemplos de código, comprobar su sintaxis. Seguir las [decisiones del proyecto](../../.agent-workflow/project.md)
para la revisión y las verificaciones adicionales según el riesgo.

### Comandos desde la raíz de WEB

| Comando | Alcance |
|---|---|
| `pnpm install --frozen-lockfile` | Instalar dependencias cuando haga falta. |
| `pnpm check` | Obligatorio para cambios de código. Ejecuta `pnpm lint` (ESLint), `pnpm test` y `pnpm build` (TypeScript y producción Vite). |
| `pnpm test` | Regresiones controladas de las etapas 1 y 2 y del cliente de tiempo real. |
| `pnpm test:realtime` | Si cambia la integración SignalR, seguir la [guía de tiempo real](realtime.md) y usar una API local aislada. |
| `pnpm audit --audit-level high` | Auditoría completa de CI después de la instalación congelada y `pnpm check`. Para dependencias de producción, usar `pnpm audit --prod`. Ambas requieren red. |

Seguir la [validación local](../validation/local-validation.md) para las comprobaciones integradas.
No agregar dependencias para ejecutar las pruebas existentes. Informar archivos, rutas y endpoints
afectados, exclusiones y resultados aprobados, fallidos o pendientes. Distinguir simulaciones
de validaciones en navegador con API y base reales. Informar los hallazgos de la auditoría.
Si no pudo completarse, registrar la verificación pendiente.
