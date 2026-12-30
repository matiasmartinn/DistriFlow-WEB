# DistriFlow WEB · decisiones del proyecto

Integrar a `main`. Respetar el `AGENTS.md` local, la [guía de desarrollo](../docs/agents/frontend-development-guide.md) y los [wireframes](../docs/ui/distriflow-wireframes.md). Las pantallas son referencia visual. Confirmar contratos y permisos en DistriFlow-API. Mantener el alcance del MVP, sin agregar facturación, logística, historial visual de stock ni recuperación de contraseña por inferencia.

## Coordinación con API

- Consultar la [guía de GitHub](../docs/agents/issue-tracker.md) y las [etiquetas de triage](../docs/agents/triage-labels.md). Usar `git df-gh` cuando esté configurado. Verificar cuenta y destino antes de publicar.
- Los issues exclusivos de WEB van en `matiasmartinn/DistriFlow-WEB`. Para trabajo conjunto, usar un solo issue en `matiasmartinn/DistriFlow-API`. WEB integra en `main`. API integra en `develop` y publica en `main`. Enlazar ambos PR y cerrar el issue compartido manualmente tras la publicación de API, la integración de WEB y la verificación conjunta.
- Consultar la [guía de dominio](../docs/agents/domain.md) para usar el vocabulario compartido. Los informes de etapas anteriores son históricos.

## Implementación y riesgo

- Tomar `src/features/users` como referencia de CRUD. Mantener page, container, componentes, hooks y services según la feature existente. Conservar React Query para datos remotos, Zustand para sesión, Axios centralizado y CSS global en `src/index.css`.
- Para pedidos y stock, comprobar rol, distribuidora, versión del recurso y errores de concurrencia. Conservar el borrador ante cambios remotos y bloquear el guardado de versiones obsoletas. Tratar permisos e integridad de stock como riesgo alto y exposición entre distribuidoras como riesgo crítico.
- En [tiempo real](../docs/agents/realtime.md), SignalR invalida consultas y HTTP confirma los datos. Verificar reconexión, cierre de sesión y separación entre distribuidoras. Si cambia el contrato, enlazar el PR de API y registrar el orden de integración.

## Validación desde la raíz

- Para documentación, revisar referencias y `git diff --check`. Para código, ejecutar `pnpm check`. Incluye lint, regresiones controladas y build. La [CI](../.github/workflows/check.yml) usa Node 22.12.0, pnpm 10.0.0, instalación con lockfile congelado y `pnpm audit --audit-level high`.
- Para integración SignalR, ejecutar `pnpm test:realtime` con una API local y PostgreSQL aislado. El script crea datos sintéticos. Definir `REALTIME_API_URL` si el puerto difiere de `http://localhost:5117/api`. Si se usa el entorno de API de CI, apuntar a `http://localhost:5116/api`.
- Verificar en navegador los estados afectados y, para cambios de sincronización, usar dos sesiones. Distinguir pruebas controladas, conexión real y evidencia visual. Informar los pasos pendientes.
