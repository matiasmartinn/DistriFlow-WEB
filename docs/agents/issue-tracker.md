# GitHub Issues

## Cuenta y destino

- Para tareas exclusivas de WEB usá `matiasmartinn/DistriFlow-WEB`.
- Para tareas de backend o compartidas usá `matiasmartinn/DistriFlow-API`.
  Buscá primero el issue existente. Conservá un solo ticket para ambos repositorios.

En este clon usá `git df-gh` en lugar de `gh`. El alias local obtiene la credencial de
`matiasmartinn` para ese proceso y selecciona WEB por defecto. En otro clon,
comprobá si existe con `git config --get alias.df-gh`. Si falta, usá `gh` con la
cuenta y el destino verificados. No cambies la cuenta global ni guardes tokens en Git.

Antes de escribir, comprobá `git df-gh api user --jq .login` y
`git df-gh repo view --json nameWithOwner,viewerPermission`. Para un issue compartido
verificá también `git df-gh repo view matiasmartinn/DistriFlow-API --json nameWithOwner,viewerPermission`.
Si la cuenta, el destino o los permisos no corresponden, detené la escritura.
Conservá los borradores locales hasta tener autorización para publicar.

Los ejemplos apuntan a WEB. Para tickets compartidos agregá
`-R matiasmartinn/DistriFlow-API` a **cada** comando `issue` y sustituí
`repos/{owner}/{repo}` por `repos/matiasmartinn/DistriFlow-API` en cada llamada REST.
Por ejemplo, `git df-gh issue list -R matiasmartinn/DistriFlow-API --state all --search "<tema>"`.
El PR de WEB siempre se abre en WEB.

## Operaciones

- Buscar con `git df-gh issue list --state all --search "<tema>"` y usar las [etiquetas de triage](triage-labels.md).
- Publicar con `git df-gh issue create --title "..." --body-file -` y la plantilla
  correspondiente de `.github/ISSUE_TEMPLATE/`.
- Leer con `git df-gh issue view <n> --json number,title,body,labels,comments`.
- Listar con `git df-gh issue list --state open` y filtrar con `--label`.
- Comentar con `git df-gh issue comment <n> --body "..."`.
- Usar `git df-gh issue edit <n>` con `--add-label` o `--remove-label`.
- Comentar el motivo antes de ejecutar `git df-gh issue close <n>`.

## Épicas y bloqueos

Si una tarea cruza API y WEB, usá `Refs matiasmartinn/DistriFlow-API#<n>` en el PR de WEB.
Enlazá ambos PR en el ticket y registrá el orden de integración y la evidencia.
Evitá el cierre automático del issue compartido. Seguí las [reglas de entrega](../../.agent-workflow/project.md#coordinación-con-api).
Para dependencias dentro de la misma publicación de API, documentá el orden en la épica
y verificá el requisito en `develop`. Reservá el bloqueo nativo para requisitos
que deban publicarse antes.
Para una épica, vinculá cada entrega como sub-issue del padre.
Con `git df-gh api`, obtené el ID de base de datos del hijo o bloqueante con
`git df-gh api 'repos/{owner}/{repo}/issues/<n>' --jq .id`.

- Vincular con `git df-gh api --method POST 'repos/{owner}/{repo}/issues/<padre>/sub_issues' -F sub_issue_id=<id-hijo>`.
- Bloquear con `git df-gh api --method POST 'repos/{owner}/{repo}/issues/<hijo>/dependencies/blocked_by' -F issue_id=<id-bloqueante>`.
- Contar bloqueos abiertos con `git df-gh api 'repos/{owner}/{repo}/issues/<n>' --jq .issue_dependencies_summary.blocked_by`.

Si no hay soporte nativo, escribí `Part of #<padre>` o `Blocked by: #<n>`
al inicio del ticket. Avanzá cuando todos los bloqueantes estén cerrados.

## Pull requests

**PRs as a request surface: no.**

Excluí los PR externos de la cola de triage.

## Wayfinder

Usá un issue `wayfinder:map` con notas, decisiones y dudas. Vinculá los
tickets como sub-issues o mediante una lista de tareas en el mapa.
Usá `wayfinder:research`, `wayfinder:prototype`, `wayfinder:grilling` o
`wayfinder:task` según corresponda. Tomá el primer ticket abierto en orden
del mapa sin responsable ni bloqueos abiertos. Asignátelo con
`git df-gh issue edit <n> --add-assignee "@me"`. Al resolverlo, comentá el
resultado, cerralo y enlazá la decisión desde el mapa.
