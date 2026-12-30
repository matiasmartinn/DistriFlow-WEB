# Guía de desarrollo React de DistriFlow WEB

## Estado real y fuente de verdad

El frontend está implementado por features, con integración HTTP real. No es un scaffold.
Antes de modificarlo, leer esta guía y los [wireframes](../ui/distriflow-wireframes.md).
Los controllers, DTOs, auth y Program.cs de `../DistriFlow-API` son la fuente funcional de verdad;
los wireframes son referencia visual. Las restricciones explícitas del workspace prevalecen.

Para implementar, empezá por el [orden de trabajo](#orden-de-implementación).
Para decidir dónde va la lógica, consultá [datos y estado](#datos-y-estado).
Antes de entregar, usá la [lista de revisión](#criterios-de-revisión).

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

## Cómo desarrollar una feature

Organizá el código por funcionalidad. Usá [usuarios](../../src/features/users) como
referencia de CRUD, [configuración](../../src/features/settings) para formularios con
`onSubmit` y [pedidos](../../src/features/orders) para filtros en la URL y concurrencia.
Estas convenciones orientan el código nuevo. Al modificar un flujo existente, mantené
su estructura salvo que cambiarla sea necesario para la tarea.

### Orden de implementación

1. **Contrato y alcance.** Identificá el rol, la acción y el resultado observable. Verificá
   endpoint, DTOs, permisos, errores y ejemplos de aceptación y rechazo en la API.
   Reutilizá los tipos de `shared/models/api-models.ts` y definí los filtros y requests
   específicos junto al service de la feature.
2. **Service.** Implementá la operación HTTP con el cliente común. Comprobá los parámetros
   opcionales, el cuerpo enviado y el tipo de respuesta.
3. **Hook.** Conectá el service con React Query. Definí qué identifica la consulta,
   cuándo se habilita y qué datos quedan desactualizados tras una mutación.
4. **Schema, si hay formulario.** Definí la validación con Zod e inferí los tipos.
   Separá los valores de edición de los campos que acepta el backend.
5. **Container.** Coordiná consultas, acciones, selección y estados de la pantalla.
   Determiná qué datos y callbacks necesita cada parte de la interfaz.
6. **Componentes.** Extraé las partes con responsabilidad propia. Reutilizá los
   controles existentes y cubrí los estados de carga, error, vacío y éxito.
7. **Page y ruta.** Componé la pantalla. Si es una ruta nueva, registrala en
   [paths](../../src/app/router/paths.ts) y [routes](../../src/app/router/routes.tsx)
   con carga diferida, layout y guard apropiados. Revisá también la navegación.
8. **Verificación.** Probá el flujo desde la UI, incluido el caso rechazado, y aplicá
   los [criterios de revisión](#criterios-de-revisión).

Es un orden orientativo. Para agregar un filtro a una pantalla existente, recorré
las capas afectadas sin crear otra Page. Una vista de solo lectura puede prescindir
de mutaciones, formularios y schemas.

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

- `src/app` reúne cliente HTTP, providers, layouts, router y conexión en tiempo real.
- `src/features` agrupa cada funcionalidad. Creá solo las carpetas que tengan contenido.
  Si una transformación tiene reglas propias, extraé un mapper puro y probalo con
  entradas y salidas concretas. Un cambio trivial de nombre puede quedarse en el envío.
- `src/shared` reúne layout, controles, contratos y utilidades transversales. Mantené
  la pieza en su feature mientras dependa de su vocabulario o comportamiento.
  Por ejemplo, `DataTable` es genérica y las columnas y acciones de usuarios son locales.
  Generalizá cuando otros consumidores necesiten el mismo comportamiento y la API
  de props pueda expresarse sin condiciones por módulo. Evitá dependencias de
  `shared` hacia `features`.
- `src/store` contiene la sesión global. Usá Zustand para estado global genuinamente
  compartido. Incorporar otro store requiere una necesidad explícita del proyecto.

Usá archivos en kebab-case, componentes en PascalCase, hooks con prefijo `use`,
exports nombrados e `import type` para tipos. Conservá los `index.ts` existentes.
Usá imports relativos dentro de una feature y los aliases `app`, `features`, `shared`
y `store` entre módulos. No introduzcas exports por defecto en `src`.

## Responsabilidades y dependencias

Durante la ejecución, el router monta la Page. El container conecta dos recorridos.

```text
Router → Layout → Page de la ruta → Container
                                      ├─→ Hook de React Query → Service → apiClient → API
                                      └─→ Componentes por props
                                          └─→ Eventos por callbacks al container
```

### Layout, Page y container

El [layout autenticado](../../src/app/layouts/authenticated-layout.tsx) mantiene
la navegación, el perfil y el marco compartido entre rutas. El componente
[`Page`](../../src/shared/layout/page.tsx) aporta el elemento `main`, el encabezado,
la descripción y las acciones opcionales. Cada Page de ruta decide cómo componerlos.

Por ejemplo, [UsersPage](../../src/features/users/users-page.tsx) puede limitarse a lo siguiente.

```tsx
export function UsersPage() {
  return (
    <Page title="Usuarios" description="Gestión administrativa de accesos, roles y estado del equipo.">
      <UsersPageContainer />
    </Page>
  );
}
```

Para nuevas pantallas autenticadas, colocá el encabezado en la Page de ruta.
Puede leer el rol o nombre de la sesión para personalizarlo, como en
[OrdersPage](../../src/features/orders/orders-page.tsx). Puede montar varios
containers si las secciones tienen datos, errores y ciclos de carga independientes.
Si comparten selección o dependen de una misma operación, coordiná el flujo en un
container común. Evitá cargar datos remotos o implementar formularios en la Page.

Hay variantes existentes. [SettingsPage](../../src/features/settings/settings-page.tsx)
delega el encabezado a su container y las pantallas públicas de `auth` integran
formularios. Respetá esas variantes al hacer cambios puntuales. Evitá duplicar
`Page`, encabezados o elementos `main` anidados.

### Datos y estado

| Necesidad | Dónde resolverla | Ejemplo |
| --- | --- | --- |
| Endpoint, parámetros y respuesta | Service con `apiClient`, sin React, navegación ni caché | [users.service.ts](../../src/features/users/services/users.service.ts) |
| Identidad de consultas, habilitación y estado remoto | Hook de React Query, sin JSX | [useUsers](../../src/features/users/hooks/use-users.ts) |
| Escritura e invalidación para todos los consumidores | Hook de mutación | [useCreateUser](../../src/features/users/hooks/use-create-user.ts) |
| Selección, apertura de modales y acciones coordinadas | Container o ancestro común más cercano | [UsersPageContainer](../../src/features/users/container/users-page-container.tsx) |
| Filtros o detalle que deben sobrevivir a la navegación | Parámetros de URL cuando el flujo lo requiera | [OrdersPageContainer](../../src/features/orders/container/orders-page-container.tsx) |
| Campos, errores de validación y edición local | React Hook Form y schema Zod | [create-user.schema.ts](../../src/features/users/schema/create-user.schema.ts) |
| Interacción visual aislada | Estado local del componente | Expandir una sección o mostrar una ayuda |

Derivá los valores calculables de las props o del resultado de la consulta.
Evitá copiar listas de React Query a Zustand o a un `useState` sincronizado con
`useEffect`. Un borrador editable sí puede necesitar una copia inicial y la versión
del recurso. Una actualización remota no debe sobrescribir cambios sin guardar.

Un hook de datos encapsula decisiones de caché, incluso si es corto. Por ejemplo,
el listado de usuarios incluye filtros en la clave y el alta invalida la familia
de consultas para actualizar también los selectores que usan el catálogo.
Fragmentos abreviados, sin imports.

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

Usá las claves de la feature y llamá los hooks en el nivel superior del componente
o de otro hook. Para esperar un identificador o un rol habilitado, usá `enabled`.
Por ejemplo, pedidos consume `useUserCatalog(isAdministrator)` desde
`features/users/hooks`. Reutilizá ese punto de entrada antes de duplicar la consulta
o importar el container de otra feature.

### Cuándo dividir un container

- **Extraé un componente** si una parte tiene una tarea reconocible, varias ramas
  de presentación o una interacción que se puede probar por separado. En
  [OrderFilters](../../src/features/orders/components/order-filters.tsx), el usuario
  cambia un filtro y el componente llama a `onChange`. El container actualiza la
  URL y la página. El mismo criterio sirve para una tabla o un modal de confirmación.
- **Extraé un hook de lógica** cuando un grupo de estados y acciones forma un flujo
  propio. Por ejemplo, si se amplía la sincronización de filtros de pedidos con la
  URL, un hook podría devolver `filters`, `setFilters` y `clearFilters`. Mantené la
  lectura y escritura de la URL en un solo lugar. Para una transformación sin
  estado ni hooks de React, usá una función pura.
- **Conservá el JSX local** si se entiende mejor junto a la acción que lo controla.
  La cantidad de líneas por sí sola no justifica separar archivos. Evitá wrappers
  que se limiten a reenviar todas las props o el resultado de otro hook.

Un componente presentacional recibe datos y callbacks tipados. Puede manejar foco
o estado visual local. Evitá pasarle el cliente HTTP, el objeto completo de una
mutación o el store para que deduzca qué hacer. Ni el container ni los componentes
deben invocar services o `apiClient` directamente.

### Ejemplo de extremo a extremo para editar configuración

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
   `/configuracion` bajo `AdministratorGuard`. Para verificar el flujo, probá
   guardar un valor válido y rechazar el cero sin enviar un PUT. Como SalesRep,
   abrir la ruta directamente debe redirigir al dashboard. Comprobá que los
   errores de escritura permitan corregir la entrada.

Para formularios nuevos, preferí esa separación. El formulario mantiene campos,
validación y preparación del request. El container controla el envío, los errores
remotos y las consecuencias visuales, como cerrar el modal solo al guardar con éxito.
Deshabilitá el envío mientras la mutación esté pendiente.

Un formulario autónomo puede consumir su propio hook de mutación cuando encapsula
la operación completa y el padre solo necesita conocer el éxito o la cancelación.
[CreateUserForm](../../src/features/users/components/create-user-form.tsx) sigue
esta variante. Valida `confirmPassword` localmente y envía solo los campos del DTO.
Elegí un único responsable del envío para evitar mutaciones duplicadas.

## Contratos, permisos y errores

Login recibe email y contraseña; no pide código de distribuidora.
No enviar DistributorId en operaciones tenant-owned: el backend lo obtiene del JWT.
La sesión se valida por `/Auth/me`; no existe refresh token ni recuperación de contraseña.
401 de sesión vigente limpia sesión/caché. Ante 403 se verifica `/Auth/me` para distinguir
revocación de permisos insuficientes; una respuesta vieja no cierra una sesión nueva.
Los errores son ProblemDetails y se presentan con getProblemMessage, en español.
El cliente tiene un timeout de 20 segundos.

Administrator administra catálogo, usuarios, precios, stock y configuración.
SalesRep consulta productos y stock, crea clientes, edita sus datos de contacto y opera solo sus propios pedidos.
Listas de precios, usuarios y configuración requieren Administrator. Ambos roles pueden editar su propio nombre.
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

## Criterios de revisión

Revisá los puntos aplicables al cambio. Para cada problema, indicá el archivo,
la acción que lo reproduce y el resultado esperado. Una variante existente fuera
del alcance no obliga a refactorizarla.

### Estructura y React

- [ ] La Page compone la ruta, el container coordina el flujo y cada componente
  recibe solo los datos y callbacks que usa.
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
  el guardado obsoleto. Se verifica la recuperación antes de volver a enviar.

### Comportamiento observable

- [ ] La ruta, los enlaces y las acciones corresponden al rol. Los filtros y la
  selección responden correctamente al cambiar de página o volver con el navegador.
- [ ] Se comprobaron carga, error, vacío, datos y guardado pendiente. Un listado
  filtrado sin resultados permite modificar o limpiar los filtros.
- [ ] Se puede completar la acción con teclado y en pantalla chica. Los modales
  tienen nombre accesible, gestionan el foco y permiten cerrar con Escape.
- [ ] Las pruebas cubren el resultado observable y las regresiones relevantes.
  La entrega distingue los controles automatizados, las pruebas con API real y
  las verificaciones visuales, e indica lo que quedó pendiente.

## Validación y entrega

Para cambios de código, ejecutá `pnpm check` desde la raíz. Para documentación,
verificá referencias y ejecutá `git diff --check`. Seguí las
[decisiones del proyecto](../../.agent-workflow/project.md) para la revisión y
las verificaciones adicionales según el riesgo.

- `pnpm test`: regresiones de las etapas 1 y 2 y del cliente SignalR con dependencias controladas.
- `pnpm lint`: ESLint.
- `pnpm build`: TypeScript y producción Vite.
- `pnpm check`: lint, pruebas y build.
- `pnpm audit --audit-level high`: auditoría de CI con dependencias de desarrollo. `--prod` restringe el análisis a producción.
- Para integración SignalR, seguir la [guía de tiempo real](realtime.md) y ejecutar `pnpm test:realtime` con una API aislada.

CI ejecuta instalación congelada, pnpm check y auditoría completa con umbral alto.
No agregar dependencias por las pruebas existentes. Las simulaciones no reemplazan la validación
en navegador/API/base real. Consultá la [validación local](../validation/local-validation.md).
Reportar archivos, rutas/endpoints afectados, pantallas reales/mocks, exclusiones y validaciones.
