# AgentsBiro

Interactive office simulation with AI agents visualized in an isometric 2D environment.

## Architecture

TypeScript monorepo (npm workspaces + Turbo) with 5 packages:

- **`@agentsbiro/shared`** — Types, message protocol, constants (AgentState, Zone enums)
- **`@agentsbiro/server`** — Express 5 + WebSocket server, PTY/agent management, project persistence
- **`@agentsbiro/client`** — React 19 SPA (Vite), Zustand store, UI components
- **`@agentsbiro/renderer`** — PixiJS 8 isometric office scene, sprites, pathfinding, effects
- **`@agentsbiro/terminal`** — xterm.js React wrapper with WebGL

**Data flow:** Server spawns agent PTY processes, detects state from output, broadcasts via WebSocket to client. Client updates Zustand store, renderer visualizes agents on isometric grid.

## Commands

```bash
npm run build          # Build all packages (Turbo)
npm run dev            # Dev mode, all packages in parallel
npm run test           # Run all tests (Vitest via Turbo)
npm run start          # Start server (serves client from dist)
npx turbo run build --filter=@agentsbiro/shared   # Build single package
npx vitest run         # Run tests in current package
```

## Code style

- TypeScript strict mode, ES2022 target, ESM throughout
- Prettier for formatting (no custom config)
- No ESLint — TypeScript strict is the primary checker
- Library packages bundle with tsup (ESM + declarations), client uses Vite

## Testing

- Vitest 3.1 across all packages
- Test files live in `packages/*/tests/` directories
- Run `npm run test` from root or `npx vitest run` in a package

## Key conventions

- Shared types/enums go in `@agentsbiro/shared`, imported by all packages
- WebSocket message protocol defined in `shared/src/protocol.ts` with type guards
- Isometric grid coords handled by `renderer/src/IsoGrid.ts`
- Agent state machine: Working, Thinking, Reading, Idle, Walking, etc. (see `shared/src/types.ts`)
- Server persists office config to `.agentsbiro/` directory (gitignored)
