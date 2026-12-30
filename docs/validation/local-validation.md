# Validación frontend

## Arranque

Desde este repositorio ejecutar `pnpm install --frozen-lockfile` y `pnpm dev --host localhost --strictPort`.
Copiar `.env.example` a `.env` y configurar `VITE_API_BASE_URL` según la instancia local de API.
Por defecto API es `http://localhost:5106/api` y frontend `http://localhost:5173`.
Si se usa otro origen, debe estar autorizado en CORS del backend. `localhost` y `127.0.0.1` no son el mismo origen.
No guardar claves de firma JWT ni credenciales de base en variables VITE: son públicas.

## Controles automáticos

Ejecutar `pnpm check`. Incluye lint, regresiones controladas y build.
Ejecutar `pnpm audit --prod` para producción y `pnpm audit` para incluir desarrollo, con conexión al registro.
CI ejecuta `pnpm check` y `pnpm audit --audit-level high` en Ubuntu con Node 22.12.0 y pnpm 10.0.0.
Para [SignalR](../agents/realtime.md), usá una API con base aislada. `pnpm test:realtime` apunta al puerto 5117 por defecto. Si la instancia aislada usa el perfil HTTP en 5106, configurá `$env:REALTIME_API_URL = 'http://localhost:5106/api'` en PowerShell.
Axios usa un override transitivo de follow-redirects 1.16.2 para corregir las alertas detectadas.
Revisarlo al actualizar Axios; no eliminarlo sin repetir auditoría y pruebas.

Resultado histórico de las etapas 4 y 5: producción sin alertas; auditoría completa con 0 altas/críticas y
1 moderada en minimatch 10.2.6, transitivo de ESLint/typescript-eslint. El registro propone >=11.0.1,
fuera de la versión mayor declarada por esas herramientas. No se aplicó un override incompatible.
Seguimiento: actualizar las herramientas cuando incorporen la corrección compatible o evaluar
por separado la migración del matcher. Referencia: GHSA-g3hv-75wg-m249.
CI audita todas las dependencias y bloquea severidades altas/críticas; una alerta moderada sigue visible.

## Revisión manual pendiente

Usar usuarios sintéticos creados en una base de desarrollo. La suite backend informa sus emails
e IDs sin almacenar tokens ni contraseñas en el reporte; para crear otros usuarios usar los flujos autorizados.

1. Administrator: ingresar, recargar, abrir los cuatro listados paginados y cambiar tamaño/filtros.
2. Llegar a productos posteriores al número 100; agregarlos a un pedido buscándolos por SKU.
3. Cambiar búsqueda/página y comprobar que la selección siga siendo la enviada.
4. SalesRep: verificar navegación restringida y que solo vea/opere sus propios pedidos.
5. Confirmar y cancelar: comprobar que existencias y detalle se actualicen.
6. Abrir el mismo pedido en dos sesiones, modificarlo y comprobar recuperación del conflicto sin sobrescribir.
7. Desactivar/cambiar rol desde otro administrador: comprobar salida de la sesión revocada.
8. Interrumpir la conexión después de enviar una operación y repetir idénticos datos: comprobar que no se duplique.
9. Modal: Tab/Shift+Tab contenidos, Escape cierra, nombre accesible y foco restaurado al botón que lo abrió.
10. En 390 px y con teclado, comprobar tablas, formularios, navegación y botón de cierre de sesión.

El control de navegador de la etapa 3 se detuvo por no poder verificar la URL con confianza.
Estos puntos no se consideran verificados visualmente. Los tests con módulos simulados no acreditan
el comportamiento real de foco, CSS, adaptabilidad, conexión del navegador o eventos de React Hook Form.
