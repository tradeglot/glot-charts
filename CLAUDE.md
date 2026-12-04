# glot-charts: rules for AI agents and developers

Open Glot Charts library (Apache 2.0 with an attribution NOTICE). 0.1 is a Canvas 2D web package; a GPU renderer and native packages come later (`docs/roadmap.md`).

## Commands

| Task                        | Command                                                                                     |
| --------------------------- | ------------------------------------------------------------------------------------------- |
| Check before reporting done | `just check` (format, lint, typecheck, tests of changed packages, repository checks)        |
| Test the library            | `pnpm --filter @tradeglotnpm/charts test`                                                   |
| Test one case               | `pnpm --filter @tradeglotnpm/charts test -t "attribution"`                                  |
| Build and check `dist/`     | `pnpm --filter @tradeglotnpm/charts build && pnpm --filter @tradeglotnpm/charts check-dist` |
| Try the demo                | build, then `python3 -m http.server` at the root and open `/examples/vanilla/`              |

## Module map

| Path              | Responsibility                                                   | May depend on |
| ----------------- | ---------------------------------------------------------------- | ------------- |
| `packages/charts` | `@tradeglotnpm/charts`: chart component, drawing, scales, themes | none          |
| `examples/`       | Plain HTML, React, Vue examples (not workspace packages)         | the package   |
| `docs/`           | Getting started, API reference, attribution rules, roadmap       | none          |

## Rules

- Attribution logo on by default (`attributionLogo: true`); never weaken the NOTICE or hide the logo by default.
- Up is blue, down is orange. Gold and teal are never chart colors (they mark real money and paper trading in TradeGlot products).
- A change to the public API updates `docs/api.md` and `CHANGELOG.md` in the same pull request.
- Publishing (npm, release tags, Pages) only with the owner's approval; the release workflow runs on `v*` tags or by hand on main.
- Colors a program sets are its author's content and are drawn as written; chart chrome uses the theme.
- No tracking code: the logo link sends no user data.
- Public repository rules: no internal paths, records or plan details (`python3 scripts/check_public.py`).
- Files under 400 lines; functions under ~80 lines. Docs, comments and commits in US English.
- Do not read `pnpm-lock.yaml`, `**/node_modules/**`, `**/dist/**`.
