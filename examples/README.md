# Examples

Each folder is a complete, small app that draws synthetic bars (a seeded random walk, not market prices). Build the library first:

```bash
pnpm install
pnpm --filter @tradeglotnpm/charts build
```

| Folder                | Shows                                                                                | Run                                                                                |
| --------------------- | ------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------- |
| [`vanilla`](vanilla/) | One HTML file with the script-tag build: EMA line, live bars, light/dark switch      | From the repository root: `python3 -m http.server`, then open `/examples/vanilla/` |
| [`react`](react/)     | A `GlotChartView` component (create once, `setData` on change, `dispose` on unmount) | `cd examples/react && npm install && npm run dev`                                  |
| [`vue`](vue/)         | The same component for Vue 3                                                         | `cd examples/vue && npm install && npm run dev`                                    |

The React and Vue examples depend on the local package (`file:../../packages/charts`). In your own app, use `npm install @tradeglotnpm/charts` once it is published.

Charts show past prices. Trading involves risk of loss.
