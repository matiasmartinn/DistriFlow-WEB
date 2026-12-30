# Archivos frontend — Etapas 4 y 5

- `.github/workflows/check.yml`: CI (nuevo).
- `.gitignore`: documentación mantenida versionable; reportes locales ignorados.
- `README.md`: comandos y alcance.
- `package.json`: scripts test/check, pnpm fijado y actualizaciones compatibles.
- `pnpm-lock.yaml`: versiones efectivas y corrección transitiva de seguridad.
- `vite.config.ts`: directorio ESM compatible con el cargador nativo.
- `scripts/verify-stage-one.mjs`: regresiones de errores y ciclo de vida de dialog.
- `src/app/api/api-client.ts`: timeout y mensajes por tipo de fallo.
- `src/shared/components/modal.tsx`: dialog nativo accesible.
- `src/shared/models/api-models.ts`: retirar tipos de historial sin consumidores.
- `src/index.css`: backdrop y cierre de sesión en pantalla pequeña.
- `src/features/dashboard/container/dashboard-page-container.tsx`: textos operativos.
- `src/features/stock/components/stock-management-form.tsx`: textos operativos.
- `src/features/stock/container/stock-page-container.tsx`: retirar historial excluido.
- `src/features/stock/hooks/use-stock.ts`: retirar lectura de movimientos.
- `src/features/stock/services/stock.service.ts`: retirar consulta de movimientos.
- `docs/agents/frontend-development-guide.md`: guía según código real.
- `docs/agents/improvement-progress.md`: resultados y pendientes.
- `docs/ui/distriflow-wireframes.md`: estado funcional vigente.
- `docs/validation/local-validation.md`: reproducción y revisión manual (nuevo).
- `docs/validation/improvement-files.md`: este inventario (nuevo).

Sin rutas nuevas ni métricas ficticias. En esas etapas el dashboard aún no calculaba indicadores. La [integración posterior](operational-improvements.md) agregó métricas reales.
