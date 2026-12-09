---
name: commits-equipo
description: Formato de commits y ramas del equipo de AvisosCentro. Úsala antes de cada commit, merge o push.
---

# Commits del equipo

## Antes de hacer commit
1. `ng test --no-watch` pasa.
2. `ng build` pasa.
3. La tarea está marcada `- [x]` en `plan.md` con su línea `Comprobado:`.
4. `git status` no muestra `node_modules`, `dist`, contraseñas ni datos reales.

## Formato del mensaje
`prefijo: verbo en presente + qué hace` — en español, en minúsculas tras los dos puntos, sin punto final, máximo ~70 caracteres.

| Prefijo | Para |
|---|---|
| `feat:` | funcionalidad nueva (`feat: añade filtro por módulo y tipo`) |
| `fix:` | corregir un fallo (`fix: corrige el cálculo de días restantes`) |
| `docs:` | documentación y ficheros `.md` (`docs: actualiza el plan`) |
| `test:` | solo pruebas |
| `style:` | solo estilos/diseño |
| `chore:` | configuración, datos de ejemplo, herramientas |

Ejemplo con cuerpo (opcional, para explicar el porqué):
```
feat: añade marcar avisos como leídos (T11)

Guarda los AvisoLeido en localStorage por usuario.
```

## Reglas
- **Un commit por tarea** del plan. Menciona el número de tarea (`T11`) en el cuerpo o al final del título.
- Un cambio en `AGENTS.md` por un fallo del agente va en **su propio commit** (`docs: añade regla ... a AGENTS.md`).
- Una rama por funcionalidad: `feature/lista-avisos`. Se une a `main` solo con `ng build` y `ng test --no-watch` en verde.
- Nunca `git push --force` sobre `main`.
