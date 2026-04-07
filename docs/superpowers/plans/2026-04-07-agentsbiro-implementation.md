# AgentsBiro Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a browser-based isometric virtual office that visualizes Claude Code AI agents as animated robot characters, with real-time terminal interaction and resource monitoring.

**Architecture:** Turborepo monorepo with 5 packages: `shared` (types/protocol), `server` (Express + WebSocket + node-pty), `renderer` (PixiJS isometric engine), `terminal` (xterm.js wrapper), `client` (React UI shell). Server spawns agent processes via PTY, detects their state from output, broadcasts to browser clients via WebSocket. PixiJS renders agents moving between office zones based on state.

**Tech Stack:** TypeScript, Node.js, Express, ws, node-pty, React, Zustand, Vite, PixiJS v8, xterm.js, Turborepo, tsup

**Design spec:** `docs/superpowers/specs/2026-04-07-agentsbiro-design.md`

---

## File Structure

```
agentsbiro/
├── package.json                          (workspace root, turborepo config)
├── turbo.json                            (pipeline config)
├── tsconfig.base.json                    (shared TS config)
├── packages/
│   ├── shared/
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   ├── tsup.config.ts
│   │   ├── src/
│   │   │   ├── index.ts                  (re-exports)
│   │   │   ├── types.ts                  (AgentState, Zone, AgentInfo, etc.)
│   │   │   ├── protocol.ts              (WebSocket message types)
│   │   │   └── constants.ts             (zone coords, colors, config defaults)
│   │   └── tests/
│   │       └── protocol.test.ts
│   │
│   ├── server/
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   ├── tsup.config.ts
│   │   ├── src/
│   │   │   ├── index.ts                  (entry: start server, open browser)
│   │   │   ├── server.ts                 (Express + WebSocket setup)
│   │   │   ├── pty-manager.ts            (node-pty spawn/manage)
│   │   │   ├── agent-manager.ts          (agent lifecycle, spawn/attach/remove)
│   │   │   ├── state-detector.ts         (parse output → agent state)
│   │   │   └── project-store.ts          (persistence to .agentsbiro/)
│   │   └── tests/
│   │       ├── state-detector.test.ts
│   │       ├── agent-manager.test.ts
│   │       └── server.test.ts
│   │
│   ├── renderer/
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   ├── tsup.config.ts
│   │   ├── src/
│   │   │   ├── index.ts                  (re-exports)
│   │   │   ├── OfficeScene.ts            (main scene, camera, isometric transforms)
│   │   │   ├── IsoGrid.ts               (isometric coordinate system + tile rendering)
│   │   │   ├── tiles/
│   │   │   │   ├── Floor.ts              (floor tile grid)
│   │   │   │   ├── Walls.ts              (back walls with windows)
│   │   │   │   └── Zones.ts             (colored zone overlays)
│   │   │   ├── furniture/
│   │   │   │   ├── Desk.ts               (desk + monitor + keyboard + chair)
│   │   │   │   ├── Bookshelf.ts          (bookshelf with colored books)
│   │   │   │   ├── ConferenceTable.ts    (large oval table + chairs)
│   │   │   │   ├── CoffeeMachine.ts      (coffee machine + LED)
│   │   │   │   ├── BrowserStation.ts     (desk with large curved monitor)
│   │   │   │   ├── FilingCabinet.ts      (metal cabinet with drawers)
│   │   │   │   ├── Whiteboard.ts         (whiteboard on wall)
│   │   │   │   ├── Door.ts              (entrance door)
│   │   │   │   ├── Plant.ts             (decorative plant)
│   │   │   │   └── VendingMachine.ts     (vending machine)
│   │   │   ├── agents/
│   │   │   │   ├── AgentSprite.ts        (robot: head, body, arms, legs, antenna)
│   │   │   │   ├── AgentAnimator.ts      (state → animation dispatcher)
│   │   │   │   ├── animations/
│   │   │   │   │   ├── typing.ts         (arms move up/down, keys flash)
│   │   │   │   │   ├── walking.ts        (legs + arms swing, body bounce)
│   │   │   │   │   ├── thinking.ts       (hand on chin, thought bubbles)
│   │   │   │   │   ├── reading.ts        (holds book, eyes move)
│   │   │   │   │   ├── talking.ts        (speech bubble, gestures)
│   │   │   │   │   └── idle.ts           (subtle breathing, blink)
│   │   │   │   └── Pathfinder.ts         (A* on isometric grid)
│   │   │   └── effects/
│   │   │       ├── ScreenGlow.ts         (monitor light)
│   │   │       ├── Steam.ts             (coffee steam particles)
│   │   │       └── Particles.ts          (footsteps, sparkle)
│   │   └── tests/
│   │       ├── IsoGrid.test.ts
│   │       ├── Pathfinder.test.ts
│   │       └── AgentAnimator.test.ts
│   │
│   ├── terminal/
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   ├── tsup.config.ts
│   │   ├── src/
│   │   │   ├── index.ts                  (re-exports)
│   │   │   ├── TerminalPanel.tsx          (React component wrapping xterm)
│   │   │   └── theme.ts                  (dark theme config)
│   │   └── tests/
│   │       └── theme.test.ts
│   │
│   └── client/
│       ├── package.json
│       ├── tsconfig.json
│       ├── vite.config.ts
│       ├── index.html
│       ├── src/
│       │   ├── main.tsx                   (React entry)
│       │   ├── App.tsx                    (layout: tabs + office + panel)
│       │   ├── stores/
│       │   │   └── agentStore.ts          (Zustand: agents, projects, UI state)
│       │   ├── hooks/
│       │   │   ├── useWebSocket.ts        (WS connection + message dispatch)
│       │   │   └── useAgents.ts           (convenience selectors)
│       │   ├── components/
│       │   │   ├── TabBar.tsx             (project tabs)
│       │   │   ├── SidePanel.tsx          (agent dashboard)
│       │   │   ├── AgentCard.tsx          (single agent info card in panel)
│       │   │   ├── OfficeCanvas.tsx       (mounts PixiJS renderer)
│       │   │   ├── FloatingWindow.tsx     (single draggable/resizable window)
│       │   │   ├── WindowManager.tsx      (manages multiple floating windows)
│       │   │   └── MinimizedBar.tsx       (minimized window icons)
│       │   └── styles/
│       │       └── global.css             (dark theme base styles)
│       └── tests/
│           ├── agentStore.test.ts
│           └── useWebSocket.test.ts
```

---

## Task 1: Monorepo Scaffold

**Files:**
- Create: `package.json`, `turbo.json`, `tsconfig.base.json`, `.gitignore`
- Create: `packages/shared/package.json`, `packages/shared/tsconfig.json`, `packages/shared/tsup.config.ts`
- Create: `packages/server/package.json`, `packages/server/tsconfig.json`, `packages/server/tsup.config.ts`
- Create: `packages/renderer/package.json`, `packages/renderer/tsconfig.json`, `packages/renderer/tsup.config.ts`
- Create: `packages/terminal/package.json`, `packages/terminal/tsconfig.json`, `packages/terminal/tsup.config.ts`
- Create: `packages/client/package.json`, `packages/client/tsconfig.json`, `packages/client/vite.config.ts`, `packages/client/index.html`

- [ ] **Step 1: Create root workspace config**

```json
// package.json
{
  "name": "agentsbiro",
  "private": true,
  "workspaces": ["packages/*"],
  "scripts": {
    "dev": "turbo run dev",
    "build": "turbo run build",
    "test": "turbo run test",
    "lint": "turbo run lint"
  },
  "devDependencies": {
    "turbo": "^2.5.0",
    "typescript": "^5.8.0"
  }
}
```

```json
// turbo.json
{
  "$schema": "https://turbo.build/schema.json",
  "tasks": {
    "build": {
      "dependsOn": ["^build"],
      "outputs": ["dist/**"]
    },
    "dev": {
      "dependsOn": ["^build"],
      "cache": false,
      "persistent": true
    },
    "test": {
      "dependsOn": ["^build"]
    },
    "lint": {}
  }
}
```

```json
// tsconfig.base.json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true,
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "isolatedModules": true
  }
}
```

```gitignore
// .gitignore
node_modules/
dist/
.turbo/
.agentsbiro/
.superpowers/
*.tsbuildinfo
```

- [ ] **Step 2: Create shared package scaffold**

```json
// packages/shared/package.json
{
  "name": "@agentsbiro/shared",
  "version": "0.0.1",
  "type": "module",
  "main": "./dist/index.js",
  "types": "./dist/index.d.ts",
  "exports": {
    ".": { "import": "./dist/index.js", "types": "./dist/index.d.ts" }
  },
  "scripts": {
    "build": "tsup",
    "dev": "tsup --watch",
    "test": "vitest run"
  },
  "devDependencies": {
    "tsup": "^8.4.0",
    "vitest": "^3.1.0"
  }
}
```

```json
// packages/shared/tsconfig.json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "outDir": "dist",
    "rootDir": "src"
  },
  "include": ["src"]
}
```

```typescript
// packages/shared/tsup.config.ts
import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/index.ts"],
  format: ["esm"],
  dts: true,
  clean: true,
});
```

```typescript
// packages/shared/src/index.ts
export * from "./types.js";
export * from "./protocol.js";
export * from "./constants.js";
```

- [ ] **Step 3: Create server package scaffold**

```json
// packages/server/package.json
{
  "name": "@agentsbiro/server",
  "version": "0.0.1",
  "type": "module",
  "main": "./dist/index.js",
  "bin": { "agentsbiro": "./dist/index.js" },
  "scripts": {
    "build": "tsup",
    "dev": "tsup --watch --onSuccess 'node dist/index.js'",
    "test": "vitest run",
    "start": "node dist/index.js"
  },
  "dependencies": {
    "@agentsbiro/shared": "workspace:*",
    "express": "^5.1.0",
    "ws": "^8.18.0",
    "node-pty": "^1.0.0",
    "open": "^10.1.0"
  },
  "devDependencies": {
    "@types/express": "^5.0.0",
    "@types/ws": "^8.18.0",
    "tsup": "^8.4.0",
    "vitest": "^3.1.0"
  }
}
```

```json
// packages/server/tsconfig.json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "outDir": "dist",
    "rootDir": "src"
  },
  "include": ["src"]
}
```

```typescript
// packages/server/tsup.config.ts
import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/index.ts"],
  format: ["esm"],
  dts: true,
  clean: true,
  external: ["node-pty"],
});
```

- [ ] **Step 4: Create renderer package scaffold**

```json
// packages/renderer/package.json
{
  "name": "@agentsbiro/renderer",
  "version": "0.0.1",
  "type": "module",
  "main": "./dist/index.js",
  "types": "./dist/index.d.ts",
  "exports": {
    ".": { "import": "./dist/index.js", "types": "./dist/index.d.ts" }
  },
  "scripts": {
    "build": "tsup",
    "dev": "tsup --watch",
    "test": "vitest run"
  },
  "dependencies": {
    "@agentsbiro/shared": "workspace:*",
    "pixi.js": "^8.9.0"
  },
  "devDependencies": {
    "tsup": "^8.4.0",
    "vitest": "^3.1.0"
  }
}
```

```json
// packages/renderer/tsconfig.json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "outDir": "dist",
    "rootDir": "src"
  },
  "include": ["src"]
}
```

```typescript
// packages/renderer/tsup.config.ts
import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/index.ts"],
  format: ["esm"],
  dts: true,
  clean: true,
});
```

- [ ] **Step 5: Create terminal package scaffold**

```json
// packages/terminal/package.json
{
  "name": "@agentsbiro/terminal",
  "version": "0.0.1",
  "type": "module",
  "main": "./dist/index.js",
  "types": "./dist/index.d.ts",
  "exports": {
    ".": { "import": "./dist/index.js", "types": "./dist/index.d.ts" }
  },
  "scripts": {
    "build": "tsup",
    "dev": "tsup --watch",
    "test": "vitest run"
  },
  "dependencies": {
    "@xterm/xterm": "^5.5.0",
    "@xterm/addon-fit": "^0.10.0",
    "@xterm/addon-webgl": "^0.18.0",
    "react": "^19.1.0"
  },
  "devDependencies": {
    "@types/react": "^19.1.0",
    "tsup": "^8.4.0",
    "vitest": "^3.1.0"
  },
  "peerDependencies": {
    "react": "^19.1.0"
  }
}
```

```json
// packages/terminal/tsconfig.json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "outDir": "dist",
    "rootDir": "src",
    "jsx": "react-jsx"
  },
  "include": ["src"]
}
```

```typescript
// packages/terminal/tsup.config.ts
import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/index.ts"],
  format: ["esm"],
  dts: true,
  clean: true,
  external: ["react", "react-dom"],
});
```

- [ ] **Step 6: Create client package scaffold**

```json
// packages/client/package.json
{
  "name": "@agentsbiro/client",
  "version": "0.0.1",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "test": "vitest run"
  },
  "dependencies": {
    "@agentsbiro/shared": "workspace:*",
    "@agentsbiro/renderer": "workspace:*",
    "@agentsbiro/terminal": "workspace:*",
    "react": "^19.1.0",
    "react-dom": "^19.1.0",
    "zustand": "^5.0.0"
  },
  "devDependencies": {
    "@types/react": "^19.1.0",
    "@types/react-dom": "^19.1.0",
    "@vitejs/plugin-react": "^4.4.0",
    "vite": "^6.3.0",
    "vitest": "^3.1.0"
  }
}
```

```json
// packages/client/tsconfig.json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "outDir": "dist",
    "rootDir": "src",
    "jsx": "react-jsx"
  },
  "include": ["src"]
}
```

```typescript
// packages/client/vite.config.ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/ws": {
        target: "ws://localhost:3100",
        ws: true,
      },
    },
  },
});
```

```html
<!-- packages/client/index.html -->
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>AgentsBiro</title>
</head>
<body>
  <div id="root"></div>
  <script type="module" src="/src/main.tsx"></script>
</body>
</html>
```

- [ ] **Step 7: Install dependencies and verify build**

Run:
```bash
npm install
npx turbo run build
```

Expected: All packages build successfully with `dist/` directories created.

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "feat: scaffold turborepo monorepo with 5 packages"
```

---

## Task 2: Shared Types and Protocol

**Files:**
- Create: `packages/shared/src/types.ts`
- Create: `packages/shared/src/protocol.ts`
- Create: `packages/shared/src/constants.ts`
- Create: `packages/shared/tests/protocol.test.ts`

- [ ] **Step 1: Write protocol validation test**

```typescript
// packages/shared/tests/protocol.test.ts
import { describe, it, expect } from "vitest";
import {
  type ServerMessage,
  type ClientMessage,
  isServerMessage,
  isClientMessage,
} from "../src/protocol.js";
import { AgentState, Zone } from "../src/types.js";

describe("protocol", () => {
  describe("isServerMessage", () => {
    it("validates agent:state message", () => {
      const msg = {
        type: "agent:state" as const,
        agentId: "a1",
        state: AgentState.Working,
        zone: Zone.WorkArea,
        action: "Editing file",
        tokens: 1200,
      };
      expect(isServerMessage(msg)).toBe(true);
    });

    it("validates agent:connected message", () => {
      const msg = {
        type: "agent:connected" as const,
        agentId: "a1",
        name: "Principal",
        color: "#e94560",
      };
      expect(isServerMessage(msg)).toBe(true);
    });

    it("validates agent:disconnected message", () => {
      const msg = {
        type: "agent:disconnected" as const,
        agentId: "a1",
      };
      expect(isServerMessage(msg)).toBe(true);
    });

    it("validates terminal:output message", () => {
      const msg = {
        type: "terminal:output" as const,
        agentId: "a1",
        data: "Hello world\n",
      };
      expect(isServerMessage(msg)).toBe(true);
    });

    it("rejects unknown type", () => {
      expect(isServerMessage({ type: "unknown" })).toBe(false);
    });

    it("rejects missing fields", () => {
      expect(isServerMessage({ type: "agent:state" })).toBe(false);
    });
  });

  describe("isClientMessage", () => {
    it("validates terminal:input message", () => {
      const msg = {
        type: "terminal:input" as const,
        agentId: "a1",
        data: "ls\n",
      };
      expect(isClientMessage(msg)).toBe(true);
    });

    it("validates agent:spawn message", () => {
      const msg = {
        type: "agent:spawn" as const,
        projectPath: "/home/user/project",
      };
      expect(isClientMessage(msg)).toBe(true);
    });

    it("validates agent:spawn with optional name", () => {
      const msg = {
        type: "agent:spawn" as const,
        projectPath: "/home/user/project",
        name: "Explorer",
      };
      expect(isClientMessage(msg)).toBe(true);
    });

    it("validates terminal:resize message", () => {
      const msg = {
        type: "terminal:resize" as const,
        agentId: "a1",
        cols: 80,
        rows: 24,
      };
      expect(isClientMessage(msg)).toBe(true);
    });

    it("rejects unknown type", () => {
      expect(isClientMessage({ type: "bad" })).toBe(false);
    });
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd packages/shared && npx vitest run tests/protocol.test.ts`
Expected: FAIL — modules not found.

- [ ] **Step 3: Implement types**

```typescript
// packages/shared/src/types.ts

export enum AgentState {
  /** Writing or editing code at desk */
  Working = "working",
  /** Running bash commands */
  RunningCommand = "running_command",
  /** Thinking, planning at whiteboard */
  Thinking = "thinking",
  /** Reading files at library */
  Reading = "reading",
  /** Searching codebase at library */
  Searching = "searching",
  /** Web search/fetch at browser station */
  Browsing = "browsing",
  /** Creating new files at filing cabinet */
  Filing = "filing",
  /** Talking with other agents at conference table */
  Communicating = "communicating",
  /** Waiting for user input at break area */
  WaitingForInput = "waiting_for_input",
  /** Idle / no activity at break area */
  Idle = "idle",
  /** Walking between zones */
  Walking = "walking",
  /** Just connected, entering office */
  Connecting = "connecting",
  /** Disconnecting, leaving office */
  Disconnecting = "disconnecting",
}

export enum Zone {
  WorkArea = "work_area",
  Library = "library",
  Whiteboard = "whiteboard",
  BreakArea = "break_area",
  ConferenceRoom = "conference_room",
  BrowserStation = "browser_station",
  FilingCabinet = "filing_cabinet",
  Entrance = "entrance",
  Corridor = "corridor",
}

export interface AgentInfo {
  id: string;
  name: string;
  color: string;
  state: AgentState;
  zone: Zone;
  action: string;
  tokens: number;
  startedAt: number;
}

export interface ProjectInfo {
  path: string;
  name: string;
  agents: AgentInfo[];
}

/** Isometric grid position (tile coordinates) */
export interface GridPos {
  col: number;
  row: number;
}

/** Screen pixel position */
export interface ScreenPos {
  x: number;
  y: number;
}
```

- [ ] **Step 4: Implement protocol**

```typescript
// packages/shared/src/protocol.ts

import { type AgentState, type Zone } from "./types.js";

// --- Server → Client messages ---

export interface AgentStateMessage {
  type: "agent:state";
  agentId: string;
  state: AgentState;
  zone: Zone;
  action: string;
  tokens: number;
}

export interface AgentConnectedMessage {
  type: "agent:connected";
  agentId: string;
  name: string;
  color: string;
}

export interface AgentDisconnectedMessage {
  type: "agent:disconnected";
  agentId: string;
}

export interface TerminalOutputMessage {
  type: "terminal:output";
  agentId: string;
  data: string;
}

export type ServerMessage =
  | AgentStateMessage
  | AgentConnectedMessage
  | AgentDisconnectedMessage
  | TerminalOutputMessage;

// --- Client → Server messages ---

export interface TerminalInputMessage {
  type: "terminal:input";
  agentId: string;
  data: string;
}

export interface AgentSpawnMessage {
  type: "agent:spawn";
  projectPath: string;
  name?: string;
}

export interface AgentAttachMessage {
  type: "agent:attach";
  pid: number;
}

export interface TerminalResizeMessage {
  type: "terminal:resize";
  agentId: string;
  cols: number;
  rows: number;
}

export type ClientMessage =
  | TerminalInputMessage
  | AgentSpawnMessage
  | AgentAttachMessage
  | TerminalResizeMessage;

// --- Validators ---

const SERVER_TYPES = new Set([
  "agent:state",
  "agent:connected",
  "agent:disconnected",
  "terminal:output",
]);

const CLIENT_TYPES = new Set([
  "terminal:input",
  "agent:spawn",
  "agent:attach",
  "terminal:resize",
]);

export function isServerMessage(msg: unknown): msg is ServerMessage {
  if (!msg || typeof msg !== "object" || !("type" in msg)) return false;
  const m = msg as Record<string, unknown>;
  if (!SERVER_TYPES.has(m.type as string)) return false;

  switch (m.type) {
    case "agent:state":
      return (
        typeof m.agentId === "string" &&
        typeof m.state === "string" &&
        typeof m.zone === "string" &&
        typeof m.action === "string" &&
        typeof m.tokens === "number"
      );
    case "agent:connected":
      return (
        typeof m.agentId === "string" &&
        typeof m.name === "string" &&
        typeof m.color === "string"
      );
    case "agent:disconnected":
      return typeof m.agentId === "string";
    case "terminal:output":
      return typeof m.agentId === "string" && typeof m.data === "string";
    default:
      return false;
  }
}

export function isClientMessage(msg: unknown): msg is ClientMessage {
  if (!msg || typeof msg !== "object" || !("type" in msg)) return false;
  const m = msg as Record<string, unknown>;
  if (!CLIENT_TYPES.has(m.type as string)) return false;

  switch (m.type) {
    case "terminal:input":
      return typeof m.agentId === "string" && typeof m.data === "string";
    case "agent:spawn":
      return typeof m.projectPath === "string";
    case "agent:attach":
      return typeof m.pid === "number";
    case "terminal:resize":
      return (
        typeof m.agentId === "string" &&
        typeof m.cols === "number" &&
        typeof m.rows === "number"
      );
    default:
      return false;
  }
}
```

- [ ] **Step 5: Implement constants**

```typescript
// packages/shared/src/constants.ts

import { Zone } from "./types.js";

/** Default agent colors, assigned in order */
export const AGENT_COLORS = [
  "#e94560",
  "#58a6ff",
  "#a6e3a1",
  "#f9e2af",
  "#cba6f7",
  "#fab387",
  "#94e2d5",
  "#f38ba8",
] as const;

/** Zone positions on the isometric grid (col, row) */
export const ZONE_POSITIONS: Record<Zone, { col: number; row: number }> = {
  [Zone.WorkArea]: { col: 3, row: 3 },
  [Zone.Library]: { col: 1, row: 2 },
  [Zone.Whiteboard]: { col: 5, row: 1 },
  [Zone.BreakArea]: { col: 2, row: 7 },
  [Zone.ConferenceRoom]: { col: 7, row: 3 },
  [Zone.BrowserStation]: { col: 8, row: 6 },
  [Zone.FilingCabinet]: { col: 9, row: 4 },
  [Zone.Entrance]: { col: 5, row: 9 },
  [Zone.Corridor]: { col: 5, row: 5 },
};

export const DEFAULT_PORT = 3100;
export const DEFAULT_TOKEN_LIMIT = 200_000;

/** Isometric tile dimensions in pixels */
export const TILE_WIDTH = 64;
export const TILE_HEIGHT = 32;

/** Office grid dimensions (in tiles) */
export const GRID_COLS = 12;
export const GRID_ROWS = 10;
```

- [ ] **Step 6: Run tests to verify they pass**

Run: `cd packages/shared && npx vitest run tests/protocol.test.ts`
Expected: All tests PASS.

- [ ] **Step 7: Build shared package**

Run: `cd packages/shared && npx tsup`
Expected: `dist/index.js` and `dist/index.d.ts` generated.

- [ ] **Step 8: Commit**

```bash
git add packages/shared/
git commit -m "feat(shared): add types, WebSocket protocol, and constants"
```

---

## Task 3: State Detector

**Files:**
- Create: `packages/server/src/state-detector.ts`
- Create: `packages/server/tests/state-detector.test.ts`

- [ ] **Step 1: Write state detector tests**

```typescript
// packages/server/tests/state-detector.test.ts
import { describe, it, expect } from "vitest";
import { StateDetector } from "../src/state-detector.js";
import { AgentState, Zone } from "@agentsbiro/shared";

describe("StateDetector", () => {
  it("detects Edit tool call as Working", () => {
    const detector = new StateDetector();
    detector.feed('<invoke name="Edit">');
    expect(detector.state).toBe(AgentState.Working);
    expect(detector.zone).toBe(Zone.WorkArea);
  });

  it("detects Bash tool call as RunningCommand", () => {
    const detector = new StateDetector();
    detector.feed('<invoke name="Bash">');
    expect(detector.state).toBe(AgentState.RunningCommand);
    expect(detector.zone).toBe(Zone.WorkArea);
  });

  it("detects Read tool call as Reading", () => {
    const detector = new StateDetector();
    detector.feed('<invoke name="Read">');
    expect(detector.state).toBe(AgentState.Reading);
    expect(detector.zone).toBe(Zone.Library);
  });

  it("detects Grep tool call as Searching", () => {
    const detector = new StateDetector();
    detector.feed('<invoke name="Grep">');
    expect(detector.state).toBe(AgentState.Searching);
    expect(detector.zone).toBe(Zone.Library);
  });

  it("detects Glob tool call as Searching", () => {
    const detector = new StateDetector();
    detector.feed('<invoke name="Glob">');
    expect(detector.state).toBe(AgentState.Searching);
    expect(detector.zone).toBe(Zone.Library);
  });

  it("detects WebSearch as Browsing", () => {
    const detector = new StateDetector();
    detector.feed('<invoke name="WebSearch">');
    expect(detector.state).toBe(AgentState.Browsing);
    expect(detector.zone).toBe(Zone.BrowserStation);
  });

  it("detects WebFetch as Browsing", () => {
    const detector = new StateDetector();
    detector.feed('<invoke name="WebFetch">');
    expect(detector.state).toBe(AgentState.Browsing);
    expect(detector.zone).toBe(Zone.BrowserStation);
  });

  it("detects Write tool call as Filing", () => {
    const detector = new StateDetector();
    detector.feed('<invoke name="Write">');
    expect(detector.state).toBe(AgentState.Filing);
    expect(detector.zone).toBe(Zone.FilingCabinet);
  });

  it("detects waiting for input", () => {
    const detector = new StateDetector();
    detector.feed("Do you want to proceed? [Y/n]");
    expect(detector.state).toBe(AgentState.WaitingForInput);
    expect(detector.zone).toBe(Zone.BreakArea);
  });

  it("detects Agent tool call as Communicating", () => {
    const detector = new StateDetector();
    detector.feed('<invoke name="Agent">');
    expect(detector.state).toBe(AgentState.Communicating);
    expect(detector.zone).toBe(Zone.ConferenceRoom);
  });

  it("defaults to Thinking for plain text output", () => {
    const detector = new StateDetector();
    detector.feed("Let me analyze this code and think about the approach...");
    expect(detector.state).toBe(AgentState.Thinking);
    expect(detector.zone).toBe(Zone.Whiteboard);
  });

  it("becomes Idle after timeout with no input", () => {
    const detector = new StateDetector();
    detector.feed("some output");
    detector.checkIdle(Date.now() + 60_000);
    expect(detector.state).toBe(AgentState.Idle);
    expect(detector.zone).toBe(Zone.BreakArea);
  });

  it("does not become Idle before timeout", () => {
    const detector = new StateDetector();
    detector.feed("some output");
    detector.checkIdle(Date.now() + 10_000);
    expect(detector.state).not.toBe(AgentState.Idle);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd packages/server && npx vitest run tests/state-detector.test.ts`
Expected: FAIL — module not found.

- [ ] **Step 3: Implement state detector**

```typescript
// packages/server/src/state-detector.ts

import { AgentState, Zone } from "@agentsbiro/shared";

const TOOL_CALL_PATTERN = /<invoke name="(\w+)">/;
const INPUT_PROMPT_PATTERN = /\[Y\/n\]|\[y\/N\]|Press Enter|Enter .*:/i;
const IDLE_TIMEOUT_MS = 30_000;

interface ToolStateMapping {
  state: AgentState;
  zone: Zone;
}

const TOOL_MAP: Record<string, ToolStateMapping> = {
  Edit: { state: AgentState.Working, zone: Zone.WorkArea },
  Bash: { state: AgentState.RunningCommand, zone: Zone.WorkArea },
  Read: { state: AgentState.Reading, zone: Zone.Library },
  Grep: { state: AgentState.Searching, zone: Zone.Library },
  Glob: { state: AgentState.Searching, zone: Zone.Library },
  WebSearch: { state: AgentState.Browsing, zone: Zone.BrowserStation },
  WebFetch: { state: AgentState.Browsing, zone: Zone.BrowserStation },
  Write: { state: AgentState.Filing, zone: Zone.FilingCabinet },
  Agent: { state: AgentState.Communicating, zone: Zone.ConferenceRoom },
};

export class StateDetector {
  private _state: AgentState = AgentState.Idle;
  private _zone: Zone = Zone.Entrance;
  private _lastActivityAt: number = Date.now();

  get state(): AgentState {
    return this._state;
  }

  get zone(): Zone {
    return this._zone;
  }

  feed(chunk: string): void {
    this._lastActivityAt = Date.now();

    const toolMatch = chunk.match(TOOL_CALL_PATTERN);
    if (toolMatch) {
      const toolName = toolMatch[1];
      const mapping = TOOL_MAP[toolName];
      if (mapping) {
        this._state = mapping.state;
        this._zone = mapping.zone;
        return;
      }
    }

    if (INPUT_PROMPT_PATTERN.test(chunk)) {
      this._state = AgentState.WaitingForInput;
      this._zone = Zone.BreakArea;
      return;
    }

    if (chunk.trim().length > 0) {
      this._state = AgentState.Thinking;
      this._zone = Zone.Whiteboard;
    }
  }

  checkIdle(now: number = Date.now()): void {
    if (now - this._lastActivityAt > IDLE_TIMEOUT_MS) {
      this._state = AgentState.Idle;
      this._zone = Zone.BreakArea;
    }
  }

  reset(): void {
    this._state = AgentState.Connecting;
    this._zone = Zone.Entrance;
    this._lastActivityAt = Date.now();
  }
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `cd packages/server && npx vitest run tests/state-detector.test.ts`
Expected: All tests PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/server/src/state-detector.ts packages/server/tests/state-detector.test.ts
git commit -m "feat(server): add state detector that maps agent output to states and zones"
```

---

## Task 4: PTY Manager

**Files:**
- Create: `packages/server/src/pty-manager.ts`
- Create: `packages/server/tests/pty-manager.test.ts`

- [ ] **Step 1: Write PTY manager tests**

```typescript
// packages/server/tests/pty-manager.test.ts
import { describe, it, expect, afterEach } from "vitest";
import { PtyManager } from "../src/pty-manager.js";

describe("PtyManager", () => {
  const manager = new PtyManager();

  afterEach(() => {
    manager.destroyAll();
  });

  it("spawns a process and returns an id", () => {
    const id = manager.spawn("echo", ["hello"], { cwd: "/tmp" });
    expect(typeof id).toBe("string");
    expect(id.length).toBeGreaterThan(0);
  });

  it("lists active processes", () => {
    const id = manager.spawn("sleep", ["10"], { cwd: "/tmp" });
    expect(manager.list()).toContain(id);
  });

  it("receives output via onData", async () => {
    const output: string[] = [];
    const id = manager.spawn("echo", ["test_output"], { cwd: "/tmp" });
    manager.onData(id, (data) => output.push(data));
    await new Promise((r) => setTimeout(r, 500));
    expect(output.join("")).toContain("test_output");
  });

  it("writes input to process", () => {
    const id = manager.spawn("cat", [], { cwd: "/tmp" });
    expect(() => manager.write(id, "hello\n")).not.toThrow();
    manager.destroy(id);
  });

  it("destroys a process", () => {
    const id = manager.spawn("sleep", ["60"], { cwd: "/tmp" });
    manager.destroy(id);
    expect(manager.list()).not.toContain(id);
  });

  it("resizes a process", () => {
    const id = manager.spawn("sleep", ["10"], { cwd: "/tmp" });
    expect(() => manager.resize(id, 120, 40)).not.toThrow();
    manager.destroy(id);
  });

  it("throws on unknown id", () => {
    expect(() => manager.write("nonexistent", "hi")).toThrow();
  });

  it("emits exit event when process ends", async () => {
    let exitCode: number | undefined;
    const id = manager.spawn("true", [], { cwd: "/tmp" });
    manager.onExit(id, (code) => { exitCode = code; });
    await new Promise((r) => setTimeout(r, 500));
    expect(exitCode).toBe(0);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd packages/server && npx vitest run tests/pty-manager.test.ts`
Expected: FAIL — module not found.

- [ ] **Step 3: Implement PTY manager**

```typescript
// packages/server/src/pty-manager.ts

import * as pty from "node-pty";
import { randomUUID } from "node:crypto";

interface PtyProcess {
  pty: pty.IPty;
  dataListeners: Array<(data: string) => void>;
  exitListeners: Array<(code: number) => void>;
}

export class PtyManager {
  private processes = new Map<string, PtyProcess>();

  spawn(
    command: string,
    args: string[],
    options: { cwd: string; cols?: number; rows?: number },
  ): string {
    const id = randomUUID();
    const proc = pty.spawn(command, args, {
      name: "xterm-256color",
      cols: options.cols ?? 80,
      rows: options.rows ?? 24,
      cwd: options.cwd,
      env: process.env as Record<string, string>,
    });

    const entry: PtyProcess = {
      pty: proc,
      dataListeners: [],
      exitListeners: [],
    };

    proc.onData((data) => {
      for (const listener of entry.dataListeners) {
        listener(data);
      }
    });

    proc.onExit(({ exitCode }) => {
      for (const listener of entry.exitListeners) {
        listener(exitCode);
      }
      this.processes.delete(id);
    });

    this.processes.set(id, entry);
    return id;
  }

  write(id: string, data: string): void {
    const entry = this.get(id);
    entry.pty.write(data);
  }

  resize(id: string, cols: number, rows: number): void {
    const entry = this.get(id);
    entry.pty.resize(cols, rows);
  }

  onData(id: string, callback: (data: string) => void): void {
    const entry = this.get(id);
    entry.dataListeners.push(callback);
  }

  onExit(id: string, callback: (code: number) => void): void {
    const entry = this.get(id);
    entry.exitListeners.push(callback);
  }

  destroy(id: string): void {
    const entry = this.processes.get(id);
    if (entry) {
      entry.pty.kill();
      this.processes.delete(id);
    }
  }

  destroyAll(): void {
    for (const id of [...this.processes.keys()]) {
      this.destroy(id);
    }
  }

  list(): string[] {
    return [...this.processes.keys()];
  }

  private get(id: string): PtyProcess {
    const entry = this.processes.get(id);
    if (!entry) throw new Error(`No PTY process with id: ${id}`);
    return entry;
  }
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `cd packages/server && npx vitest run tests/pty-manager.test.ts`
Expected: All tests PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/server/src/pty-manager.ts packages/server/tests/pty-manager.test.ts
git commit -m "feat(server): add PTY manager for spawning and managing agent processes"
```

---

## Task 5: Agent Manager

**Files:**
- Create: `packages/server/src/agent-manager.ts`
- Create: `packages/server/tests/agent-manager.test.ts`

- [ ] **Step 1: Write agent manager tests**

```typescript
// packages/server/tests/agent-manager.test.ts
import { describe, it, expect, afterEach } from "vitest";
import { AgentManager } from "../src/agent-manager.js";
import { AgentState, Zone } from "@agentsbiro/shared";

describe("AgentManager", () => {
  const manager = new AgentManager();

  afterEach(() => {
    manager.removeAll();
  });

  it("spawns an agent with auto-generated name and color", () => {
    const agent = manager.spawn("/tmp");
    expect(agent.id).toBeTruthy();
    expect(agent.name).toMatch(/^Agent \d+$/);
    expect(agent.color).toMatch(/^#[0-9a-f]{6}$/);
    expect(agent.state).toBe(AgentState.Connecting);
    expect(agent.zone).toBe(Zone.Entrance);
  });

  it("spawns agent with custom name", () => {
    const agent = manager.spawn("/tmp", "Explorer");
    expect(agent.name).toBe("Explorer");
  });

  it("assigns unique colors to sequential agents", () => {
    const a1 = manager.spawn("/tmp");
    const a2 = manager.spawn("/tmp");
    expect(a1.color).not.toBe(a2.color);
  });

  it("lists all agents", () => {
    manager.spawn("/tmp", "A");
    manager.spawn("/tmp", "B");
    expect(manager.list().length).toBe(2);
  });

  it("gets agent by id", () => {
    const agent = manager.spawn("/tmp", "Test");
    const found = manager.get(agent.id);
    expect(found?.name).toBe("Test");
  });

  it("removes an agent", () => {
    const agent = manager.spawn("/tmp");
    manager.remove(agent.id);
    expect(manager.get(agent.id)).toBeUndefined();
  });

  it("updates agent state", () => {
    const agent = manager.spawn("/tmp");
    manager.updateState(agent.id, AgentState.Working, Zone.WorkArea, "Editing file");
    const updated = manager.get(agent.id)!;
    expect(updated.state).toBe(AgentState.Working);
    expect(updated.zone).toBe(Zone.WorkArea);
    expect(updated.action).toBe("Editing file");
  });

  it("updates agent tokens", () => {
    const agent = manager.spawn("/tmp");
    manager.updateTokens(agent.id, 5000);
    expect(manager.get(agent.id)!.tokens).toBe(5000);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd packages/server && npx vitest run tests/agent-manager.test.ts`
Expected: FAIL — module not found.

- [ ] **Step 3: Implement agent manager**

```typescript
// packages/server/src/agent-manager.ts

import {
  type AgentInfo,
  AgentState,
  Zone,
  AGENT_COLORS,
} from "@agentsbiro/shared";
import { PtyManager } from "./pty-manager.js";
import { StateDetector } from "./state-detector.js";

interface ManagedAgent {
  info: AgentInfo;
  ptyId: string;
  detector: StateDetector;
}

export class AgentManager {
  private agents = new Map<string, ManagedAgent>();
  private ptyManager = new PtyManager();
  private colorIndex = 0;
  private agentCounter = 0;
  private onStateChange?: (agent: AgentInfo) => void;
  private onOutput?: (agentId: string, data: string) => void;
  private onDisconnect?: (agentId: string) => void;

  setOnStateChange(cb: (agent: AgentInfo) => void): void {
    this.onStateChange = cb;
  }

  setOnOutput(cb: (agentId: string, data: string) => void): void {
    this.onOutput = cb;
  }

  setOnDisconnect(cb: (agentId: string) => void): void {
    this.onDisconnect = cb;
  }

  spawn(projectPath: string, name?: string): AgentInfo {
    this.agentCounter++;
    const color = AGENT_COLORS[this.colorIndex % AGENT_COLORS.length];
    this.colorIndex++;

    const agentName = name ?? `Agent ${this.agentCounter}`;

    const ptyId = this.ptyManager.spawn("claude", [], { cwd: projectPath });

    const info: AgentInfo = {
      id: ptyId,
      name: agentName,
      color,
      state: AgentState.Connecting,
      zone: Zone.Entrance,
      action: "Entering office",
      tokens: 0,
      startedAt: Date.now(),
    };

    const detector = new StateDetector();
    detector.reset();

    const managed: ManagedAgent = { info, ptyId, detector };
    this.agents.set(info.id, managed);

    this.ptyManager.onData(ptyId, (data) => {
      this.onOutput?.(info.id, data);
      detector.feed(data);
      const prevState = info.state;
      const prevZone = info.zone;
      info.state = detector.state;
      info.zone = detector.zone;
      if (info.state !== prevState || info.zone !== prevZone) {
        info.action = this.describeAction(info.state);
        this.onStateChange?.(info);
      }
    });

    this.ptyManager.onExit(ptyId, () => {
      this.onDisconnect?.(info.id);
      this.agents.delete(info.id);
    });

    return info;
  }

  writeToAgent(agentId: string, data: string): void {
    this.ptyManager.write(agentId, data);
  }

  resizeAgent(agentId: string, cols: number, rows: number): void {
    this.ptyManager.resize(agentId, cols, rows);
  }

  get(id: string): AgentInfo | undefined {
    return this.agents.get(id)?.info;
  }

  list(): AgentInfo[] {
    return [...this.agents.values()].map((a) => a.info);
  }

  updateState(id: string, state: AgentState, zone: Zone, action: string): void {
    const managed = this.agents.get(id);
    if (managed) {
      managed.info.state = state;
      managed.info.zone = zone;
      managed.info.action = action;
    }
  }

  updateTokens(id: string, tokens: number): void {
    const managed = this.agents.get(id);
    if (managed) {
      managed.info.tokens = tokens;
    }
  }

  remove(id: string): void {
    const managed = this.agents.get(id);
    if (managed) {
      this.ptyManager.destroy(managed.ptyId);
      this.agents.delete(id);
    }
  }

  removeAll(): void {
    for (const id of [...this.agents.keys()]) {
      this.remove(id);
    }
  }

  private describeAction(state: AgentState): string {
    switch (state) {
      case AgentState.Working: return "Writing code";
      case AgentState.RunningCommand: return "Running command";
      case AgentState.Thinking: return "Thinking";
      case AgentState.Reading: return "Reading files";
      case AgentState.Searching: return "Searching codebase";
      case AgentState.Browsing: return "Web browsing";
      case AgentState.Filing: return "Creating files";
      case AgentState.Communicating: return "Talking to agent";
      case AgentState.WaitingForInput: return "Waiting for input";
      case AgentState.Idle: return "Resting";
      case AgentState.Connecting: return "Entering office";
      case AgentState.Disconnecting: return "Leaving office";
      default: return "";
    }
  }
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `cd packages/server && npx vitest run tests/agent-manager.test.ts`
Expected: All tests PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/server/src/agent-manager.ts packages/server/tests/agent-manager.test.ts
git commit -m "feat(server): add agent manager with spawn, lifecycle, and state tracking"
```

---

## Task 6: WebSocket Server

**Files:**
- Create: `packages/server/src/server.ts`
- Create: `packages/server/src/index.ts`
- Create: `packages/server/tests/server.test.ts`

- [ ] **Step 1: Write server tests**

```typescript
// packages/server/tests/server.test.ts
import { describe, it, expect, afterAll, beforeAll } from "vitest";
import { createServer } from "../src/server.js";
import WebSocket from "ws";

describe("Server", () => {
  let cleanup: () => Promise<void>;
  let port: number;

  beforeAll(async () => {
    const result = await createServer({ port: 0, projectPath: "/tmp" });
    cleanup = result.close;
    port = result.port;
  });

  afterAll(async () => {
    await cleanup();
  });

  it("starts HTTP server and returns port", () => {
    expect(port).toBeGreaterThan(0);
  });

  it("accepts WebSocket connections", async () => {
    const ws = new WebSocket(`ws://localhost:${port}/ws`);
    await new Promise<void>((resolve, reject) => {
      ws.on("open", () => { ws.close(); resolve(); });
      ws.on("error", reject);
    });
  });

  it("sends agent:connected on spawn", async () => {
    const ws = new WebSocket(`ws://localhost:${port}/ws`);
    const messages: unknown[] = [];

    await new Promise<void>((resolve, reject) => {
      ws.on("open", () => {
        ws.on("message", (data) => {
          messages.push(JSON.parse(data.toString()));
          if (messages.length >= 1) resolve();
        });
        ws.send(JSON.stringify({
          type: "agent:spawn",
          projectPath: "/tmp",
          name: "TestAgent",
        }));
      });
      ws.on("error", reject);
      setTimeout(() => resolve(), 3000);
    });

    ws.close();
    const connectMsg = messages.find(
      (m: any) => m.type === "agent:connected"
    ) as any;
    expect(connectMsg).toBeDefined();
    expect(connectMsg.name).toBe("TestAgent");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd packages/server && npx vitest run tests/server.test.ts`
Expected: FAIL — module not found.

- [ ] **Step 3: Implement server**

```typescript
// packages/server/src/server.ts

import express from "express";
import { createServer as createHttpServer } from "node:http";
import { WebSocketServer, WebSocket } from "ws";
import { isClientMessage, type ServerMessage } from "@agentsbiro/shared";
import { AgentManager } from "./agent-manager.js";

interface ServerOptions {
  port: number;
  projectPath: string;
  clientDistPath?: string;
}

export async function createServer(options: ServerOptions) {
  const app = express();
  const httpServer = createHttpServer(app);

  if (options.clientDistPath) {
    app.use(express.static(options.clientDistPath));
  }

  app.get("/health", (_req, res) => res.json({ status: "ok" }));

  const wss = new WebSocketServer({ server: httpServer, path: "/ws" });
  const clients = new Set<WebSocket>();
  const agentManager = new AgentManager();

  function broadcast(message: ServerMessage) {
    const data = JSON.stringify(message);
    for (const client of clients) {
      if (client.readyState === WebSocket.OPEN) {
        client.send(data);
      }
    }
  }

  agentManager.setOnStateChange((agent) => {
    broadcast({
      type: "agent:state",
      agentId: agent.id,
      state: agent.state,
      zone: agent.zone,
      action: agent.action,
      tokens: agent.tokens,
    });
  });

  agentManager.setOnOutput((agentId, data) => {
    broadcast({
      type: "terminal:output",
      agentId,
      data,
    });
  });

  agentManager.setOnDisconnect((agentId) => {
    broadcast({ type: "agent:disconnected", agentId });
  });

  wss.on("connection", (ws) => {
    clients.add(ws);

    // Send current agent states to new client
    for (const agent of agentManager.list()) {
      ws.send(JSON.stringify({
        type: "agent:connected",
        agentId: agent.id,
        name: agent.name,
        color: agent.color,
      } satisfies ServerMessage));
      ws.send(JSON.stringify({
        type: "agent:state",
        agentId: agent.id,
        state: agent.state,
        zone: agent.zone,
        action: agent.action,
        tokens: agent.tokens,
      } satisfies ServerMessage));
    }

    ws.on("message", (raw) => {
      let msg: unknown;
      try {
        msg = JSON.parse(raw.toString());
      } catch {
        return;
      }

      if (!isClientMessage(msg)) return;

      switch (msg.type) {
        case "agent:spawn": {
          const agent = agentManager.spawn(msg.projectPath, msg.name);
          broadcast({
            type: "agent:connected",
            agentId: agent.id,
            name: agent.name,
            color: agent.color,
          });
          break;
        }
        case "terminal:input": {
          agentManager.writeToAgent(msg.agentId, msg.data);
          break;
        }
        case "terminal:resize": {
          agentManager.resizeAgent(msg.agentId, msg.cols, msg.rows);
          break;
        }
      }
    });

    ws.on("close", () => {
      clients.delete(ws);
    });
  });

  return new Promise<{ port: number; close: () => Promise<void> }>((resolve) => {
    httpServer.listen(options.port, () => {
      const addr = httpServer.address();
      const actualPort = typeof addr === "object" && addr ? addr.port : options.port;
      resolve({
        port: actualPort,
        close: async () => {
          agentManager.removeAll();
          wss.close();
          httpServer.close();
        },
      });
    });
  });
}
```

- [ ] **Step 4: Implement CLI entry point**

```typescript
// packages/server/src/index.ts

import { createServer } from "./server.js";
import { DEFAULT_PORT } from "@agentsbiro/shared";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const args = process.argv.slice(2);

function getArg(flag: string): string | undefined {
  const idx = args.indexOf(flag);
  return idx !== -1 ? args[idx + 1] : undefined;
}

const port = Number(getArg("--port")) || DEFAULT_PORT;
const projectPath = getArg("--project") || process.cwd();

const __dirname = dirname(fileURLToPath(import.meta.url));
const clientDistPath = resolve(__dirname, "../../client/dist");

async function main() {
  const server = await createServer({ port, projectPath, clientDistPath });
  console.log(`AgentsBiro running at http://localhost:${server.port}`);
  console.log(`Project: ${projectPath}`);

  try {
    const open = await import("open");
    await open.default(`http://localhost:${server.port}`);
  } catch {
    // open is optional
  }

  process.on("SIGINT", async () => {
    console.log("\nShutting down...");
    await server.close();
    process.exit(0);
  });
}

main().catch(console.error);
```

- [ ] **Step 5: Run tests to verify they pass**

Run: `cd packages/server && npx vitest run tests/server.test.ts`
Expected: All tests PASS.

- [ ] **Step 6: Commit**

```bash
git add packages/server/src/server.ts packages/server/src/index.ts packages/server/tests/server.test.ts
git commit -m "feat(server): add Express + WebSocket server with agent spawn and terminal streaming"
```

---

## Task 7: Isometric Grid and Coordinate System

**Files:**
- Create: `packages/renderer/src/IsoGrid.ts`
- Create: `packages/renderer/tests/IsoGrid.test.ts`
- Create: `packages/renderer/src/index.ts`

- [ ] **Step 1: Write isometric grid tests**

```typescript
// packages/renderer/tests/IsoGrid.test.ts
import { describe, it, expect } from "vitest";
import { IsoGrid } from "../src/IsoGrid.js";

describe("IsoGrid", () => {
  const grid = new IsoGrid(64, 32);

  describe("gridToScreen", () => {
    it("converts origin (0,0) to screen center offset", () => {
      const pos = grid.gridToScreen(0, 0);
      expect(pos.x).toBe(0);
      expect(pos.y).toBe(0);
    });

    it("converts (1,0) to right-down diagonal", () => {
      const pos = grid.gridToScreen(1, 0);
      expect(pos.x).toBe(32);
      expect(pos.y).toBe(16);
    });

    it("converts (0,1) to left-down diagonal", () => {
      const pos = grid.gridToScreen(0, 1);
      expect(pos.x).toBe(-32);
      expect(pos.y).toBe(16);
    });

    it("converts (1,1) to straight down", () => {
      const pos = grid.gridToScreen(1, 1);
      expect(pos.x).toBe(0);
      expect(pos.y).toBe(32);
    });
  });

  describe("screenToGrid", () => {
    it("inverts gridToScreen for (1,0)", () => {
      const screen = grid.gridToScreen(1, 0);
      const back = grid.screenToGrid(screen.x, screen.y);
      expect(back.col).toBe(1);
      expect(back.row).toBe(0);
    });

    it("inverts gridToScreen for (3,5)", () => {
      const screen = grid.gridToScreen(3, 5);
      const back = grid.screenToGrid(screen.x, screen.y);
      expect(back.col).toBe(3);
      expect(back.row).toBe(5);
    });

    it("rounds to nearest tile", () => {
      const back = grid.screenToGrid(35, 20);
      expect(typeof back.col).toBe("number");
      expect(typeof back.row).toBe("number");
    });
  });

  describe("isWalkable", () => {
    it("returns true for open tiles", () => {
      expect(grid.isWalkable(5, 5)).toBe(true);
    });

    it("returns false for out of bounds", () => {
      expect(grid.isWalkable(-1, 0)).toBe(false);
      expect(grid.isWalkable(100, 100)).toBe(false);
    });

    it("returns false after blocking a tile", () => {
      grid.setBlocked(3, 3, true);
      expect(grid.isWalkable(3, 3)).toBe(false);
      grid.setBlocked(3, 3, false);
    });
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd packages/renderer && npx vitest run tests/IsoGrid.test.ts`
Expected: FAIL — module not found.

- [ ] **Step 3: Implement isometric grid**

```typescript
// packages/renderer/src/IsoGrid.ts

import { GRID_COLS, GRID_ROWS } from "@agentsbiro/shared";
import type { GridPos, ScreenPos } from "@agentsbiro/shared";

export class IsoGrid {
  private blocked: Set<string> = new Set();

  constructor(
    public readonly tileWidth: number = 64,
    public readonly tileHeight: number = 32,
    public readonly cols: number = GRID_COLS,
    public readonly rows: number = GRID_ROWS,
  ) {}

  gridToScreen(col: number, row: number): ScreenPos {
    return {
      x: (col - row) * (this.tileWidth / 2),
      y: (col + row) * (this.tileHeight / 2),
    };
  }

  screenToGrid(x: number, y: number): GridPos {
    const col = Math.round(
      (x / (this.tileWidth / 2) + y / (this.tileHeight / 2)) / 2,
    );
    const row = Math.round(
      (y / (this.tileHeight / 2) - x / (this.tileWidth / 2)) / 2,
    );
    return { col, row };
  }

  isWalkable(col: number, row: number): boolean {
    if (col < 0 || row < 0 || col >= this.cols || row >= this.rows) {
      return false;
    }
    return !this.blocked.has(`${col},${row}`);
  }

  setBlocked(col: number, row: number, blocked: boolean): void {
    const key = `${col},${row}`;
    if (blocked) {
      this.blocked.add(key);
    } else {
      this.blocked.delete(key);
    }
  }

  getNeighbors(col: number, row: number): GridPos[] {
    const dirs = [
      { col: col - 1, row },
      { col: col + 1, row },
      { col, row: row - 1 },
      { col, row: row + 1 },
      { col: col - 1, row: row - 1 },
      { col: col + 1, row: row - 1 },
      { col: col - 1, row: row + 1 },
      { col: col + 1, row: row + 1 },
    ];
    return dirs.filter((p) => this.isWalkable(p.col, p.row));
  }
}
```

```typescript
// packages/renderer/src/index.ts
export { IsoGrid } from "./IsoGrid.js";
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `cd packages/renderer && npx vitest run tests/IsoGrid.test.ts`
Expected: All tests PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/renderer/
git commit -m "feat(renderer): add isometric grid with coordinate conversion and walkability"
```

---

## Task 8: A* Pathfinder

**Files:**
- Create: `packages/renderer/src/agents/Pathfinder.ts`
- Create: `packages/renderer/tests/Pathfinder.test.ts`

- [ ] **Step 1: Write pathfinder tests**

```typescript
// packages/renderer/tests/Pathfinder.test.ts
import { describe, it, expect } from "vitest";
import { Pathfinder } from "../src/agents/Pathfinder.js";
import { IsoGrid } from "../src/IsoGrid.js";

describe("Pathfinder", () => {
  it("finds direct path on open grid", () => {
    const grid = new IsoGrid(64, 32);
    const finder = new Pathfinder(grid);
    const path = finder.findPath({ col: 0, row: 0 }, { col: 3, row: 3 });
    expect(path).not.toBeNull();
    expect(path!.length).toBeGreaterThan(0);
    expect(path![path!.length - 1]).toEqual({ col: 3, row: 3 });
  });

  it("returns path starting from start position", () => {
    const grid = new IsoGrid(64, 32);
    const finder = new Pathfinder(grid);
    const path = finder.findPath({ col: 1, row: 1 }, { col: 4, row: 4 });
    expect(path![0]).toEqual({ col: 1, row: 1 });
  });

  it("navigates around obstacles", () => {
    const grid = new IsoGrid(64, 32);
    // Block a wall
    grid.setBlocked(2, 0, true);
    grid.setBlocked(2, 1, true);
    grid.setBlocked(2, 2, true);

    const finder = new Pathfinder(grid);
    const path = finder.findPath({ col: 0, row: 1 }, { col: 4, row: 1 });
    expect(path).not.toBeNull();
    // Should not contain any blocked tile
    for (const p of path!) {
      expect(grid.isWalkable(p.col, p.row)).toBe(true);
    }
    expect(path![path!.length - 1]).toEqual({ col: 4, row: 1 });
  });

  it("returns null when no path exists", () => {
    const grid = new IsoGrid(64, 32, 5, 5);
    // Completely surround the goal
    for (let c = 0; c < 5; c++) {
      grid.setBlocked(c, 2, true);
    }
    const finder = new Pathfinder(grid);
    const path = finder.findPath({ col: 0, row: 0 }, { col: 0, row: 4 });
    expect(path).toBeNull();
  });

  it("returns single-element path when start equals goal", () => {
    const grid = new IsoGrid(64, 32);
    const finder = new Pathfinder(grid);
    const path = finder.findPath({ col: 3, row: 3 }, { col: 3, row: 3 });
    expect(path).toEqual([{ col: 3, row: 3 }]);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd packages/renderer && npx vitest run tests/Pathfinder.test.ts`
Expected: FAIL — module not found.

- [ ] **Step 3: Implement A* pathfinder**

```typescript
// packages/renderer/src/agents/Pathfinder.ts

import type { GridPos } from "@agentsbiro/shared";
import { IsoGrid } from "../IsoGrid.js";

interface Node {
  pos: GridPos;
  g: number;
  h: number;
  f: number;
  parent: Node | null;
}

function heuristic(a: GridPos, b: GridPos): number {
  // Chebyshev distance (allows diagonal movement)
  return Math.max(Math.abs(a.col - b.col), Math.abs(a.row - b.row));
}

function posKey(pos: GridPos): string {
  return `${pos.col},${pos.row}`;
}

export class Pathfinder {
  constructor(private grid: IsoGrid) {}

  findPath(start: GridPos, goal: GridPos): GridPos[] | null {
    if (start.col === goal.col && start.row === goal.row) {
      return [{ ...start }];
    }

    const open: Node[] = [];
    const closed = new Set<string>();

    const startNode: Node = {
      pos: start,
      g: 0,
      h: heuristic(start, goal),
      f: heuristic(start, goal),
      parent: null,
    };
    open.push(startNode);

    while (open.length > 0) {
      // Find node with lowest f
      let lowestIdx = 0;
      for (let i = 1; i < open.length; i++) {
        if (open[i].f < open[lowestIdx].f) lowestIdx = i;
      }
      const current = open.splice(lowestIdx, 1)[0];
      const currentKey = posKey(current.pos);

      if (current.pos.col === goal.col && current.pos.row === goal.row) {
        return this.reconstructPath(current);
      }

      closed.add(currentKey);

      for (const neighbor of this.grid.getNeighbors(current.pos.col, current.pos.row)) {
        const key = posKey(neighbor);
        if (closed.has(key)) continue;

        const isDiagonal =
          neighbor.col !== current.pos.col && neighbor.row !== current.pos.row;
        const moveCost = isDiagonal ? 1.414 : 1;
        const g = current.g + moveCost;
        const h = heuristic(neighbor, goal);
        const f = g + h;

        const existing = open.find((n) => posKey(n.pos) === key);
        if (existing) {
          if (g < existing.g) {
            existing.g = g;
            existing.f = f;
            existing.parent = current;
          }
        } else {
          open.push({ pos: neighbor, g, h, f, parent: current });
        }
      }
    }

    return null;
  }

  private reconstructPath(node: Node): GridPos[] {
    const path: GridPos[] = [];
    let current: Node | null = node;
    while (current) {
      path.unshift({ col: current.pos.col, row: current.pos.row });
      current = current.parent;
    }
    return path;
  }
}
```

- [ ] **Step 4: Update renderer index**

```typescript
// packages/renderer/src/index.ts
export { IsoGrid } from "./IsoGrid.js";
export { Pathfinder } from "./agents/Pathfinder.js";
```

- [ ] **Step 5: Run tests to verify they pass**

Run: `cd packages/renderer && npx vitest run tests/Pathfinder.test.ts`
Expected: All tests PASS.

- [ ] **Step 6: Commit**

```bash
git add packages/renderer/
git commit -m "feat(renderer): add A* pathfinder for agent movement between zones"
```

---

## Task 9: PixiJS Office Scene with Floor, Walls, and Zones

**Files:**
- Create: `packages/renderer/src/OfficeScene.ts`
- Create: `packages/renderer/src/tiles/Floor.ts`
- Create: `packages/renderer/src/tiles/Walls.ts`
- Create: `packages/renderer/src/tiles/Zones.ts`

- [ ] **Step 1: Implement OfficeScene (main entry point)**

```typescript
// packages/renderer/src/OfficeScene.ts

import { Application, Container } from "pixi.js";
import { IsoGrid } from "./IsoGrid.js";
import { Floor } from "./tiles/Floor.js";
import { Walls } from "./tiles/Walls.js";
import { Zones } from "./tiles/Zones.js";
import { TILE_WIDTH, TILE_HEIGHT, GRID_COLS, GRID_ROWS } from "@agentsbiro/shared";

export class OfficeScene {
  public app: Application;
  public grid: IsoGrid;
  public world: Container;

  private floor!: Floor;
  private walls!: Walls;
  private zones!: Zones;
  private agentLayer!: Container;
  private effectLayer!: Container;

  constructor() {
    this.app = new Application();
    this.grid = new IsoGrid(TILE_WIDTH, TILE_HEIGHT, GRID_COLS, GRID_ROWS);
    this.world = new Container();
  }

  async init(canvas: HTMLCanvasElement): Promise<void> {
    await this.app.init({
      canvas,
      resizeTo: canvas.parentElement ?? undefined,
      background: 0x0a0a14,
      antialias: true,
    });

    this.app.stage.addChild(this.world);

    // Center the world so the office is visible
    this.world.x = this.app.screen.width / 2;
    this.world.y = 80;

    // Build layers in order (back to front for isometric sorting)
    this.floor = new Floor(this.grid);
    this.world.addChild(this.floor.container);

    this.zones = new Zones(this.grid);
    this.world.addChild(this.zones.container);

    this.walls = new Walls(this.grid);
    this.world.addChild(this.walls.container);

    this.agentLayer = new Container();
    this.agentLayer.sortableChildren = true;
    this.world.addChild(this.agentLayer);

    this.effectLayer = new Container();
    this.world.addChild(this.effectLayer);

    // Enable mouse wheel zoom
    canvas.addEventListener("wheel", (e) => {
      e.preventDefault();
      const scale = this.world.scale.x + (e.deltaY > 0 ? -0.05 : 0.05);
      this.world.scale.set(Math.max(0.3, Math.min(2.0, scale)));
    });

    // Enable drag pan
    let dragging = false;
    let lastX = 0, lastY = 0;
    canvas.addEventListener("pointerdown", (e) => {
      if (e.button === 1 || e.button === 2) {
        dragging = true;
        lastX = e.clientX;
        lastY = e.clientY;
      }
    });
    canvas.addEventListener("pointermove", (e) => {
      if (dragging) {
        this.world.x += e.clientX - lastX;
        this.world.y += e.clientY - lastY;
        lastX = e.clientX;
        lastY = e.clientY;
      }
    });
    canvas.addEventListener("pointerup", () => { dragging = false; });

    this.app.ticker.add(() => this.update());
  }

  getAgentLayer(): Container {
    return this.agentLayer;
  }

  getEffectLayer(): Container {
    return this.effectLayer;
  }

  private update(): void {
    // Sort agents by Y position for correct isometric overlap
    this.agentLayer.children.sort((a, b) => a.y - b.y);
  }

  destroy(): void {
    this.app.destroy(true);
  }
}
```

- [ ] **Step 2: Implement Floor tiles**

```typescript
// packages/renderer/src/tiles/Floor.ts

import { Container, Graphics } from "pixi.js";
import { IsoGrid } from "../IsoGrid.js";

export class Floor {
  public container: Container;

  constructor(private grid: IsoGrid) {
    this.container = new Container();
    this.draw();
  }

  private draw(): void {
    for (let col = 0; col < this.grid.cols; col++) {
      for (let row = 0; row < this.grid.rows; row++) {
        const pos = this.grid.gridToScreen(col, row);
        const tile = new Graphics();
        const hw = this.grid.tileWidth / 2;
        const hh = this.grid.tileHeight / 2;

        const color = (col + row) % 2 === 0 ? 0x1e1e30 : 0x222238;
        tile
          .poly([
            { x: 0, y: -hh },
            { x: hw, y: 0 },
            { x: 0, y: hh },
            { x: -hw, y: 0 },
          ])
          .fill(color)
          .stroke({ color: 0x2a2a42, width: 0.5 });

        tile.x = pos.x;
        tile.y = pos.y;
        this.container.addChild(tile);
      }
    }
  }
}
```

- [ ] **Step 3: Implement Walls**

```typescript
// packages/renderer/src/tiles/Walls.ts

import { Container, Graphics } from "pixi.js";
import { IsoGrid } from "../IsoGrid.js";

const WALL_HEIGHT = 60;

export class Walls {
  public container: Container;

  constructor(private grid: IsoGrid) {
    this.container = new Container();
    this.draw();
  }

  private draw(): void {
    const hw = this.grid.tileWidth / 2;
    const hh = this.grid.tileHeight / 2;

    // Back-left wall (along row=0, from col=0 to col=max)
    const leftWall = new Graphics();
    const startLeft = this.grid.gridToScreen(0, 0);
    const endLeft = this.grid.gridToScreen(0, this.grid.rows);

    leftWall
      .poly([
        { x: startLeft.x, y: startLeft.y - WALL_HEIGHT },
        { x: endLeft.x, y: endLeft.y - WALL_HEIGHT },
        { x: endLeft.x, y: endLeft.y },
        { x: startLeft.x, y: startLeft.y },
      ])
      .fill(0x2a2a48)
      .stroke({ color: 0x3a3a58, width: 1 });
    this.container.addChild(leftWall);

    // Back-right wall (along col=0, from row=0 to row=max)
    const rightWall = new Graphics();
    const startRight = this.grid.gridToScreen(0, 0);
    const endRight = this.grid.gridToScreen(this.grid.cols, 0);

    rightWall
      .poly([
        { x: startRight.x, y: startRight.y - WALL_HEIGHT },
        { x: endRight.x, y: endRight.y - WALL_HEIGHT },
        { x: endRight.x, y: endRight.y },
        { x: startRight.x, y: startRight.y },
      ])
      .fill(0x222240)
      .stroke({ color: 0x3a3a58, width: 1 });
    this.container.addChild(rightWall);

    // Wall top edge (cap)
    const topCap = new Graphics();
    topCap
      .poly([
        { x: startLeft.x, y: startLeft.y - WALL_HEIGHT },
        { x: endRight.x, y: endRight.y - WALL_HEIGHT },
        { x: endRight.x - 4, y: endRight.y - WALL_HEIGHT - 4 },
        { x: startLeft.x - 4, y: startLeft.y - WALL_HEIGHT - 4 },
      ])
      .fill(0x35355a);
    this.container.addChild(topCap);

    // Windows on left wall
    this.addWindow(leftWall, 0, 3, true);
    this.addWindow(leftWall, 0, 6, true);

    // Windows on right wall
    this.addWindow(rightWall, 4, 0, false);
    this.addWindow(rightWall, 8, 0, false);
  }

  private addWindow(
    _parent: Graphics,
    col: number,
    row: number,
    isLeftWall: boolean,
  ): void {
    const pos = this.grid.gridToScreen(col, row);
    const pos2 = isLeftWall
      ? this.grid.gridToScreen(col, row + 2)
      : this.grid.gridToScreen(col + 2, row);

    const win = new Graphics();
    const topY = -WALL_HEIGHT + 15;
    const bottomY = -15;

    win
      .poly([
        { x: pos.x, y: pos.y + topY },
        { x: pos2.x, y: pos2.y + topY },
        { x: pos2.x, y: pos2.y + bottomY },
        { x: pos.x, y: pos.y + bottomY },
      ])
      .fill(0x0d1520)
      .stroke({ color: 0x4a4a6a, width: 1.5 });

    // Glass reflection
    win
      .poly([
        { x: pos.x + 3, y: pos.y + topY + 5 },
        { x: (pos.x + pos2.x) / 2, y: (pos.y + pos2.y) / 2 + topY + 5 },
        { x: (pos.x + pos2.x) / 2, y: (pos.y + pos2.y) / 2 + bottomY - 5 },
        { x: pos.x + 3, y: pos.y + bottomY - 5 },
      ])
      .fill({ color: 0x1a2a40, alpha: 0.3 });

    this.container.addChild(win);
  }
}
```

- [ ] **Step 4: Implement Zones**

```typescript
// packages/renderer/src/tiles/Zones.ts

import { Container, Graphics } from "pixi.js";
import { IsoGrid } from "../IsoGrid.js";
import { Zone, ZONE_POSITIONS } from "@agentsbiro/shared";

interface ZoneDefinition {
  zone: Zone;
  startCol: number;
  startRow: number;
  endCol: number;
  endRow: number;
  color: number;
  alpha: number;
}

const ZONE_DEFS: ZoneDefinition[] = [
  { zone: Zone.WorkArea, startCol: 2, startRow: 2, endCol: 5, endRow: 5, color: 0x1a2535, alpha: 0.3 },
  { zone: Zone.Library, startCol: 0, startRow: 1, endCol: 2, endRow: 4, color: 0x2a1a1a, alpha: 0.2 },
  { zone: Zone.Whiteboard, startCol: 5, startRow: 0, endCol: 7, endRow: 2, color: 0x1a2a1a, alpha: 0.2 },
  { zone: Zone.BreakArea, startCol: 0, startRow: 6, endCol: 3, endRow: 9, color: 0x2a2218, alpha: 0.25 },
  { zone: Zone.ConferenceRoom, startCol: 7, startRow: 1, endCol: 10, endRow: 4, color: 0x251a1a, alpha: 0.2 },
  { zone: Zone.BrowserStation, startCol: 7, startRow: 5, endCol: 10, endRow: 7, color: 0x1a1a2a, alpha: 0.2 },
  { zone: Zone.FilingCabinet, startCol: 10, startRow: 3, endCol: 12, endRow: 5, color: 0x1a1a1a, alpha: 0.2 },
  { zone: Zone.Entrance, startCol: 4, startRow: 8, endCol: 7, endRow: 10, color: 0x1a1a1a, alpha: 0.15 },
];

export class Zones {
  public container: Container;

  constructor(private grid: IsoGrid) {
    this.container = new Container();
    this.draw();
  }

  private draw(): void {
    for (const def of ZONE_DEFS) {
      const g = new Graphics();
      const hw = this.grid.tileWidth / 2;
      const hh = this.grid.tileHeight / 2;

      const topLeft = this.grid.gridToScreen(def.startCol, def.startRow);
      const topRight = this.grid.gridToScreen(def.endCol, def.startRow);
      const bottomRight = this.grid.gridToScreen(def.endCol, def.endRow);
      const bottomLeft = this.grid.gridToScreen(def.startCol, def.endRow);

      g.poly([
        { x: topLeft.x, y: topLeft.y },
        { x: topRight.x, y: topRight.y },
        { x: bottomRight.x, y: bottomRight.y },
        { x: bottomLeft.x, y: bottomLeft.y },
      ]).fill({ color: def.color, alpha: def.alpha });

      this.container.addChild(g);
    }
  }
}
```

- [ ] **Step 5: Update renderer index exports**

```typescript
// packages/renderer/src/index.ts
export { IsoGrid } from "./IsoGrid.js";
export { Pathfinder } from "./agents/Pathfinder.js";
export { OfficeScene } from "./OfficeScene.js";
```

- [ ] **Step 6: Commit**

```bash
git add packages/renderer/
git commit -m "feat(renderer): add PixiJS office scene with isometric floor, walls, windows, and zone overlays"
```

---

## Task 10: Furniture Objects

**Files:**
- Create: `packages/renderer/src/furniture/Desk.ts`
- Create: `packages/renderer/src/furniture/Bookshelf.ts`
- Create: `packages/renderer/src/furniture/ConferenceTable.ts`
- Create: `packages/renderer/src/furniture/CoffeeMachine.ts`
- Create: `packages/renderer/src/furniture/BrowserStation.ts`
- Create: `packages/renderer/src/furniture/FilingCabinet.ts`
- Create: `packages/renderer/src/furniture/Whiteboard.ts`
- Create: `packages/renderer/src/furniture/Door.ts`
- Create: `packages/renderer/src/furniture/Plant.ts`
- Create: `packages/renderer/src/furniture/VendingMachine.ts`

This task creates all furniture as PixiJS Graphics objects positioned on the isometric grid. Each furniture piece is a Container with detailed shapes (desk surfaces, legs, monitors, books, etc.) matching the mockup from brainstorming.

- [ ] **Step 1: Create Desk furniture**

Create `packages/renderer/src/furniture/Desk.ts`. A Desk is a Container that draws: desk surface (isometric diamond), 4 legs, monitor on stand, keyboard, mouse, coffee mug with steam, and chair. Accepts a grid position and uses `IsoGrid.gridToScreen()` for placement. The monitor should have animated screen content (colored lines representing code).

- [ ] **Step 2: Create Bookshelf furniture**

Create `packages/renderer/src/furniture/Bookshelf.ts`. A Bookshelf is a Container drawn against the wall: wooden frame with 3 shelves, colorful book spines (rectangles with varied widths and colors from AGENT_COLORS). Includes a reading lamp with glow effect.

- [ ] **Step 3: Create ConferenceTable furniture**

Create `packages/renderer/src/furniture/ConferenceTable.ts`. Large oval table surface with wood texture gradient, 4 chairs around it, scattered papers, and a pen. Uses isometric ellipse for the table top.

- [ ] **Step 4: Create CoffeeMachine, VendingMachine, and break area items**

Create `packages/renderer/src/furniture/CoffeeMachine.ts` (box with dispenser and animated green LED) and `packages/renderer/src/furniture/VendingMachine.ts` (taller box with colored product circles). Also create a small round table with snacks.

- [ ] **Step 5: Create BrowserStation, FilingCabinet, Whiteboard, Door, Plant**

Create remaining furniture files:
- `BrowserStation.ts`: desk with large curved monitor showing browser-like UI (URL bar, colored circles, text lines)
- `FilingCabinet.ts`: metal box with 3 drawers and handles
- `Whiteboard.ts`: rectangle on wall with colored line scribbles and marker tray
- `Door.ts`: door frame with door, handle, and welcome mat
- `Plant.ts`: pot with leaves (3 ellipses in green shades)

- [ ] **Step 6: Add furniture placement to OfficeScene**

Update `packages/renderer/src/OfficeScene.ts` to import all furniture classes and place them on the grid at the correct zone positions. Add furniture between the `zones` and `agentLayer` in the rendering order.

- [ ] **Step 7: Commit**

```bash
git add packages/renderer/src/furniture/ packages/renderer/src/OfficeScene.ts
git commit -m "feat(renderer): add all office furniture - desks, bookshelves, conference table, coffee machine, browser station, filing cabinet, whiteboard, door, plants, vending machine"
```

---

## Task 11: Agent Sprite and Animation System

**Files:**
- Create: `packages/renderer/src/agents/AgentSprite.ts`
- Create: `packages/renderer/src/agents/AgentAnimator.ts`
- Create: `packages/renderer/src/agents/animations/typing.ts`
- Create: `packages/renderer/src/agents/animations/walking.ts`
- Create: `packages/renderer/src/agents/animations/thinking.ts`
- Create: `packages/renderer/src/agents/animations/reading.ts`
- Create: `packages/renderer/src/agents/animations/talking.ts`
- Create: `packages/renderer/src/agents/animations/idle.ts`
- Create: `packages/renderer/tests/AgentAnimator.test.ts`

- [ ] **Step 1: Write AgentAnimator test**

```typescript
// packages/renderer/tests/AgentAnimator.test.ts
import { describe, it, expect } from "vitest";
import { AgentAnimator } from "../src/agents/AgentAnimator.js";
import { AgentState } from "@agentsbiro/shared";

describe("AgentAnimator", () => {
  it("maps Working state to typing animation", () => {
    expect(AgentAnimator.getAnimationName(AgentState.Working)).toBe("typing");
  });

  it("maps Walking state to walking animation", () => {
    expect(AgentAnimator.getAnimationName(AgentState.Walking)).toBe("walking");
  });

  it("maps Thinking state to thinking animation", () => {
    expect(AgentAnimator.getAnimationName(AgentState.Thinking)).toBe("thinking");
  });

  it("maps Reading state to reading animation", () => {
    expect(AgentAnimator.getAnimationName(AgentState.Reading)).toBe("reading");
  });

  it("maps Communicating state to talking animation", () => {
    expect(AgentAnimator.getAnimationName(AgentState.Communicating)).toBe("talking");
  });

  it("maps Idle state to idle animation", () => {
    expect(AgentAnimator.getAnimationName(AgentState.Idle)).toBe("idle");
  });

  it("maps WaitingForInput to idle animation", () => {
    expect(AgentAnimator.getAnimationName(AgentState.WaitingForInput)).toBe("idle");
  });

  it("maps RunningCommand to typing animation", () => {
    expect(AgentAnimator.getAnimationName(AgentState.RunningCommand)).toBe("typing");
  });

  it("maps Searching to reading animation", () => {
    expect(AgentAnimator.getAnimationName(AgentState.Searching)).toBe("reading");
  });

  it("maps Browsing to typing animation", () => {
    expect(AgentAnimator.getAnimationName(AgentState.Browsing)).toBe("typing");
  });

  it("maps Filing to typing animation", () => {
    expect(AgentAnimator.getAnimationName(AgentState.Filing)).toBe("typing");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd packages/renderer && npx vitest run tests/AgentAnimator.test.ts`
Expected: FAIL — module not found.

- [ ] **Step 3: Implement AgentAnimator (state → animation mapping)**

```typescript
// packages/renderer/src/agents/AgentAnimator.ts

import { AgentState } from "@agentsbiro/shared";

export type AnimationName = "typing" | "walking" | "thinking" | "reading" | "talking" | "idle";

export class AgentAnimator {
  static getAnimationName(state: AgentState): AnimationName {
    switch (state) {
      case AgentState.Working:
      case AgentState.RunningCommand:
      case AgentState.Browsing:
      case AgentState.Filing:
        return "typing";
      case AgentState.Walking:
      case AgentState.Connecting:
      case AgentState.Disconnecting:
        return "walking";
      case AgentState.Thinking:
        return "thinking";
      case AgentState.Reading:
      case AgentState.Searching:
        return "reading";
      case AgentState.Communicating:
        return "talking";
      case AgentState.Idle:
      case AgentState.WaitingForInput:
      default:
        return "idle";
    }
  }
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd packages/renderer && npx vitest run tests/AgentAnimator.test.ts`
Expected: All tests PASS.

- [ ] **Step 5: Implement AgentSprite**

Create `packages/renderer/src/agents/AgentSprite.ts`. The AgentSprite is a Container that draws the robot character using Graphics:
- Round head (circle) with two white eye circles and animated pupils
- Rounded rectangular body
- Two arms (lines with stroke-linecap round)
- Two legs (lines)
- Antenna on top (line + small circle with glow)
- Shadow ellipse underneath
- Name label (BitmapText or Text) above the head
- Status icon next to name

The sprite accepts a `color` parameter that tints the body and head. It exposes methods:
- `playAnimation(name: AnimationName)`: switches animation
- `setPosition(x: number, y: number)`: set screen position
- `update(dt: number)`: called each frame to advance animations

Each animation is imported from `animations/` and applied as tween-like property changes on the sprite parts per frame.

- [ ] **Step 6: Implement animation files**

Create each animation file in `packages/renderer/src/agents/animations/`:

- `typing.ts`: Arms move up/down alternating (y offset oscillation), body has subtle bounce
- `walking.ts`: Legs swing back and forth, arms swing opposite, body bounces up/down, antenna bounces
- `thinking.ts`: One arm raised to chin area, thought bubble circles appear/fade above head, eyes look up
- `reading.ts`: Arms positioned as if holding something, eyes move left-right slowly
- `talking.ts`: Arms gesture outward, small speech bubble appears periodically
- `idle.ts`: Subtle breathing (body scale oscillation), occasional eye blink (eyes close briefly)

Each animation exports a function: `(sprite: AgentSpriteParts, dt: number, elapsed: number) => void`

- [ ] **Step 7: Commit**

```bash
git add packages/renderer/src/agents/ packages/renderer/tests/AgentAnimator.test.ts
git commit -m "feat(renderer): add agent sprite with robot character design and 6 animation states"
```

---

## Task 12: Visual Effects

**Files:**
- Create: `packages/renderer/src/effects/ScreenGlow.ts`
- Create: `packages/renderer/src/effects/Steam.ts`
- Create: `packages/renderer/src/effects/Particles.ts`

- [ ] **Step 1: Implement effects**

- `ScreenGlow.ts`: A semi-transparent colored ellipse that pulses alpha, placed near monitors
- `Steam.ts`: Small circles that rise and fade from coffee machine/mugs, using a simple particle pool
- `Particles.ts`: Footstep dust puffs (small gray circles that appear at agent feet while walking and fade out), antenna sparkle (small star shape that flashes)

Each effect is a Container with an `update(dt: number)` method.

- [ ] **Step 2: Integrate effects into OfficeScene**

Add effects to the effect layer in `OfficeScene.ts`. Screen glows near desk monitors and browser station. Steam near coffee machine. Particle spawner available for agents.

- [ ] **Step 3: Commit**

```bash
git add packages/renderer/src/effects/
git commit -m "feat(renderer): add visual effects - screen glow, coffee steam, footstep particles"
```

---

## Task 13: Terminal Panel (xterm.js)

**Files:**
- Create: `packages/terminal/src/index.ts`
- Create: `packages/terminal/src/TerminalPanel.tsx`
- Create: `packages/terminal/src/theme.ts`
- Create: `packages/terminal/tests/theme.test.ts`

- [ ] **Step 1: Write theme test**

```typescript
// packages/terminal/tests/theme.test.ts
import { describe, it, expect } from "vitest";
import { terminalTheme } from "../src/theme.js";

describe("terminalTheme", () => {
  it("has background color", () => {
    expect(terminalTheme.background).toBeDefined();
    expect(terminalTheme.background).toMatch(/^#[0-9a-f]{6}$/i);
  });

  it("has foreground color", () => {
    expect(terminalTheme.foreground).toBeDefined();
  });

  it("has cursor color", () => {
    expect(terminalTheme.cursor).toBeDefined();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd packages/terminal && npx vitest run tests/theme.test.ts`
Expected: FAIL — module not found.

- [ ] **Step 3: Implement theme**

```typescript
// packages/terminal/src/theme.ts

import type { ITheme } from "@xterm/xterm";

export const terminalTheme: ITheme = {
  background: "#0d0d17",
  foreground: "#cdd6f4",
  cursor: "#a6e3a1",
  cursorAccent: "#0d0d17",
  selectionBackground: "#45475a",
  selectionForeground: "#cdd6f4",
  black: "#1e1e2e",
  red: "#e94560",
  green: "#a6e3a1",
  yellow: "#f9e2af",
  blue: "#58a6ff",
  magenta: "#cba6f7",
  cyan: "#94e2d5",
  white: "#cdd6f4",
  brightBlack: "#585b70",
  brightRed: "#f38ba8",
  brightGreen: "#a6e3a1",
  brightYellow: "#f9e2af",
  brightBlue: "#89b4fa",
  brightMagenta: "#cba6f7",
  brightCyan: "#94e2d5",
  brightWhite: "#ffffff",
};
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd packages/terminal && npx vitest run tests/theme.test.ts`
Expected: PASS.

- [ ] **Step 5: Implement TerminalPanel**

```typescript
// packages/terminal/src/TerminalPanel.tsx

import { useEffect, useRef } from "react";
import { Terminal } from "@xterm/xterm";
import { FitAddon } from "@xterm/addon-fit";
import { WebglAddon } from "@xterm/addon-webgl";
import { terminalTheme } from "./theme.js";
import "@xterm/xterm/css/xterm.css";

interface TerminalPanelProps {
  onData: (data: string) => void;
  onResize: (cols: number, rows: number) => void;
  writeData?: string;
}

export function TerminalPanel({ onData, onResize, writeData }: TerminalPanelProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const terminalRef = useRef<Terminal | null>(null);
  const fitAddonRef = useRef<FitAddon | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const terminal = new Terminal({
      theme: terminalTheme,
      fontFamily: "'JetBrains Mono', 'Fira Code', 'Cascadia Code', monospace",
      fontSize: 13,
      cursorBlink: true,
      convertEol: true,
    });

    const fitAddon = new FitAddon();
    terminal.loadAddon(fitAddon);

    terminal.open(containerRef.current);

    try {
      const webglAddon = new WebglAddon();
      terminal.loadAddon(webglAddon);
    } catch {
      // WebGL not available, fallback to canvas
    }

    fitAddon.fit();
    onResize(terminal.cols, terminal.rows);

    terminal.onData(onData);
    terminal.onResize(({ cols, rows }) => onResize(cols, rows));

    terminalRef.current = terminal;
    fitAddonRef.current = fitAddon;

    const resizeObserver = new ResizeObserver(() => {
      fitAddon.fit();
    });
    resizeObserver.observe(containerRef.current);

    return () => {
      resizeObserver.disconnect();
      terminal.dispose();
    };
  }, []);

  useEffect(() => {
    if (writeData && terminalRef.current) {
      terminalRef.current.write(writeData);
    }
  }, [writeData]);

  return (
    <div
      ref={containerRef}
      style={{ width: "100%", height: "100%", overflow: "hidden" }}
    />
  );
}
```

```typescript
// packages/terminal/src/index.ts
export { TerminalPanel } from "./TerminalPanel.js";
export { terminalTheme } from "./theme.js";
```

- [ ] **Step 6: Commit**

```bash
git add packages/terminal/
git commit -m "feat(terminal): add xterm.js terminal panel with dark theme and WebGL renderer"
```

---

## Task 14: Zustand Store and WebSocket Hook

**Files:**
- Create: `packages/client/src/stores/agentStore.ts`
- Create: `packages/client/src/hooks/useWebSocket.ts`
- Create: `packages/client/src/hooks/useAgents.ts`
- Create: `packages/client/tests/agentStore.test.ts`

- [ ] **Step 1: Write store tests**

```typescript
// packages/client/tests/agentStore.test.ts
import { describe, it, expect, beforeEach } from "vitest";
import { useAgentStore } from "../src/stores/agentStore.js";

describe("agentStore", () => {
  beforeEach(() => {
    useAgentStore.getState().reset();
  });

  it("adds agent on connected", () => {
    useAgentStore.getState().agentConnected("a1", "Principal", "#e94560");
    const agents = useAgentStore.getState().agents;
    expect(agents["a1"]).toBeDefined();
    expect(agents["a1"].name).toBe("Principal");
  });

  it("updates agent state", () => {
    useAgentStore.getState().agentConnected("a1", "Principal", "#e94560");
    useAgentStore.getState().agentStateChanged("a1", "working", "work_area", "Writing code", 5000);
    const agent = useAgentStore.getState().agents["a1"];
    expect(agent.state).toBe("working");
    expect(agent.zone).toBe("work_area");
    expect(agent.tokens).toBe(5000);
  });

  it("removes agent on disconnected", () => {
    useAgentStore.getState().agentConnected("a1", "Principal", "#e94560");
    useAgentStore.getState().agentDisconnected("a1");
    expect(useAgentStore.getState().agents["a1"]).toBeUndefined();
  });

  it("appends terminal output", () => {
    useAgentStore.getState().agentConnected("a1", "Principal", "#e94560");
    useAgentStore.getState().terminalOutput("a1", "hello");
    useAgentStore.getState().terminalOutput("a1", " world");
    expect(useAgentStore.getState().terminalBuffers["a1"]).toBe("hello world");
  });

  it("manages active project", () => {
    useAgentStore.getState().setActiveProject("/home/user/project");
    expect(useAgentStore.getState().activeProject).toBe("/home/user/project");
  });

  it("manages open windows", () => {
    useAgentStore.getState().openWindow("a1");
    expect(useAgentStore.getState().openWindows).toContain("a1");
    useAgentStore.getState().closeWindow("a1");
    expect(useAgentStore.getState().openWindows).not.toContain("a1");
  });

  it("manages minimized windows", () => {
    useAgentStore.getState().openWindow("a1");
    useAgentStore.getState().minimizeWindow("a1");
    expect(useAgentStore.getState().minimizedWindows).toContain("a1");
    expect(useAgentStore.getState().openWindows).not.toContain("a1");
    useAgentStore.getState().restoreWindow("a1");
    expect(useAgentStore.getState().openWindows).toContain("a1");
    expect(useAgentStore.getState().minimizedWindows).not.toContain("a1");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd packages/client && npx vitest run tests/agentStore.test.ts`
Expected: FAIL — module not found.

- [ ] **Step 3: Implement Zustand store**

```typescript
// packages/client/src/stores/agentStore.ts

import { create } from "zustand";
import type { AgentState, Zone } from "@agentsbiro/shared";

interface AgentEntry {
  id: string;
  name: string;
  color: string;
  state: AgentState;
  zone: Zone;
  action: string;
  tokens: number;
  startedAt: number;
}

interface AgentStoreState {
  agents: Record<string, AgentEntry>;
  terminalBuffers: Record<string, string>;
  activeProject: string;
  openWindows: string[];
  minimizedWindows: string[];

  agentConnected: (id: string, name: string, color: string) => void;
  agentDisconnected: (id: string) => void;
  agentStateChanged: (id: string, state: AgentState, zone: Zone, action: string, tokens: number) => void;
  terminalOutput: (agentId: string, data: string) => void;
  setActiveProject: (path: string) => void;
  openWindow: (agentId: string) => void;
  closeWindow: (agentId: string) => void;
  minimizeWindow: (agentId: string) => void;
  restoreWindow: (agentId: string) => void;
  reset: () => void;
}

const initialState = {
  agents: {} as Record<string, AgentEntry>,
  terminalBuffers: {} as Record<string, string>,
  activeProject: "",
  openWindows: [] as string[],
  minimizedWindows: [] as string[],
};

export const useAgentStore = create<AgentStoreState>((set) => ({
  ...initialState,

  agentConnected: (id, name, color) =>
    set((s) => ({
      agents: {
        ...s.agents,
        [id]: {
          id, name, color,
          state: "connecting" as AgentState,
          zone: "entrance" as Zone,
          action: "Entering office",
          tokens: 0,
          startedAt: Date.now(),
        },
      },
      terminalBuffers: { ...s.terminalBuffers, [id]: "" },
    })),

  agentDisconnected: (id) =>
    set((s) => {
      const { [id]: _, ...rest } = s.agents;
      const { [id]: __, ...bufRest } = s.terminalBuffers;
      return {
        agents: rest,
        terminalBuffers: bufRest,
        openWindows: s.openWindows.filter((w) => w !== id),
        minimizedWindows: s.minimizedWindows.filter((w) => w !== id),
      };
    }),

  agentStateChanged: (id, state, zone, action, tokens) =>
    set((s) => {
      const agent = s.agents[id];
      if (!agent) return s;
      return {
        agents: { ...s.agents, [id]: { ...agent, state, zone, action, tokens } },
      };
    }),

  terminalOutput: (agentId, data) =>
    set((s) => ({
      terminalBuffers: {
        ...s.terminalBuffers,
        [agentId]: (s.terminalBuffers[agentId] ?? "") + data,
      },
    })),

  setActiveProject: (path) => set({ activeProject: path }),

  openWindow: (agentId) =>
    set((s) => ({
      openWindows: s.openWindows.includes(agentId) ? s.openWindows : [...s.openWindows, agentId],
      minimizedWindows: s.minimizedWindows.filter((w) => w !== agentId),
    })),

  closeWindow: (agentId) =>
    set((s) => ({
      openWindows: s.openWindows.filter((w) => w !== agentId),
    })),

  minimizeWindow: (agentId) =>
    set((s) => ({
      openWindows: s.openWindows.filter((w) => w !== agentId),
      minimizedWindows: s.minimizedWindows.includes(agentId) ? s.minimizedWindows : [...s.minimizedWindows, agentId],
    })),

  restoreWindow: (agentId) =>
    set((s) => ({
      minimizedWindows: s.minimizedWindows.filter((w) => w !== agentId),
      openWindows: s.openWindows.includes(agentId) ? s.openWindows : [...s.openWindows, agentId],
    })),

  reset: () => set(initialState),
}));
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `cd packages/client && npx vitest run tests/agentStore.test.ts`
Expected: All tests PASS.

- [ ] **Step 5: Implement WebSocket hook**

```typescript
// packages/client/src/hooks/useWebSocket.ts

import { useEffect, useRef, useCallback } from "react";
import { isServerMessage, type ClientMessage } from "@agentsbiro/shared";
import { useAgentStore } from "../stores/agentStore.js";

export function useWebSocket(url: string) {
  const wsRef = useRef<WebSocket | null>(null);
  const store = useAgentStore;

  useEffect(() => {
    const ws = new WebSocket(url);
    wsRef.current = ws;

    ws.onmessage = (event) => {
      let msg: unknown;
      try {
        msg = JSON.parse(event.data);
      } catch {
        return;
      }
      if (!isServerMessage(msg)) return;

      switch (msg.type) {
        case "agent:connected":
          store.getState().agentConnected(msg.agentId, msg.name, msg.color);
          break;
        case "agent:disconnected":
          store.getState().agentDisconnected(msg.agentId);
          break;
        case "agent:state":
          store.getState().agentStateChanged(msg.agentId, msg.state, msg.zone, msg.action, msg.tokens);
          break;
        case "terminal:output":
          store.getState().terminalOutput(msg.agentId, msg.data);
          break;
      }
    };

    ws.onclose = () => {
      // Reconnect after 2 seconds
      setTimeout(() => {
        wsRef.current = new WebSocket(url);
      }, 2000);
    };

    return () => {
      ws.close();
    };
  }, [url]);

  const send = useCallback((message: ClientMessage) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(message));
    }
  }, []);

  return { send };
}
```

- [ ] **Step 6: Implement useAgents convenience hook**

```typescript
// packages/client/src/hooks/useAgents.ts

import { useAgentStore } from "../stores/agentStore.js";

export function useAgents() {
  const agents = useAgentStore((s) => Object.values(s.agents));
  const totalTokens = agents.reduce((sum, a) => sum + a.tokens, 0);
  const activeCount = agents.length;

  return { agents, totalTokens, activeCount };
}

export function useAgent(id: string) {
  return useAgentStore((s) => s.agents[id]);
}
```

- [ ] **Step 7: Commit**

```bash
git add packages/client/src/stores/ packages/client/src/hooks/ packages/client/tests/
git commit -m "feat(client): add Zustand agent store, WebSocket hook, and agent selectors"
```

---

## Task 15: React UI Components

**Files:**
- Create: `packages/client/src/main.tsx`
- Create: `packages/client/src/App.tsx`
- Create: `packages/client/src/styles/global.css`
- Create: `packages/client/src/components/TabBar.tsx`
- Create: `packages/client/src/components/SidePanel.tsx`
- Create: `packages/client/src/components/AgentCard.tsx`
- Create: `packages/client/src/components/OfficeCanvas.tsx`
- Create: `packages/client/src/components/FloatingWindow.tsx`
- Create: `packages/client/src/components/WindowManager.tsx`
- Create: `packages/client/src/components/MinimizedBar.tsx`

- [ ] **Step 1: Create global CSS**

```css
/* packages/client/src/styles/global.css */
* { margin: 0; padding: 0; box-sizing: border-box; }

html, body, #root {
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: #0a0a14;
  color: #cdd6f4;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
}

::-webkit-scrollbar { width: 6px; }
::-webkit-scrollbar-track { background: #0d0d17; }
::-webkit-scrollbar-thumb { background: #313244; border-radius: 3px; }
```

- [ ] **Step 2: Create main entry and App layout**

```tsx
// packages/client/src/main.tsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App.js";
import "./styles/global.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

```tsx
// packages/client/src/App.tsx
import { TabBar } from "./components/TabBar.js";
import { OfficeCanvas } from "./components/OfficeCanvas.js";
import { SidePanel } from "./components/SidePanel.js";
import { WindowManager } from "./components/WindowManager.js";
import { MinimizedBar } from "./components/MinimizedBar.js";
import { useWebSocket } from "./hooks/useWebSocket.js";

export function App() {
  const wsUrl = `ws://${window.location.host}/ws`;
  const { send } = useWebSocket(wsUrl);

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh" }}>
      <TabBar />
      <div style={{ display: "flex", flex: 1, overflow: "hidden", position: "relative" }}>
        <OfficeCanvas />
        <SidePanel send={send} />
        <WindowManager send={send} />
      </div>
      <MinimizedBar />
    </div>
  );
}
```

- [ ] **Step 3: Create TabBar**

```tsx
// packages/client/src/components/TabBar.tsx
import { useAgentStore } from "../stores/agentStore.js";

export function TabBar() {
  const activeProject = useAgentStore((s) => s.activeProject);
  const projectName = activeProject.split("/").pop() || "Unnamed";

  return (
    <div style={{
      display: "flex", gap: 2, background: "#06060c", padding: 0,
    }}>
      <div style={{
        padding: "8px 16px", background: "#1a1a2e", color: "#a6e3a1",
        fontSize: 11, borderRadius: "6px 6px 0 0",
        border: "1px solid #313244", borderBottom: "none",
      }}>
        📁 {projectName}
      </div>
      <div style={{
        padding: "8px 16px", background: "#0d0d17", color: "#585b70",
        fontSize: 11, borderRadius: "6px 6px 0 0", cursor: "pointer",
      }}>
        +
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Create SidePanel and AgentCard**

Create `packages/client/src/components/AgentCard.tsx`: displays one agent's info card with color dot, name, status icon, current task, zone location, token progress bar, and time active. Click handler calls `useAgentStore.getState().openWindow(agent.id)`.

Create `packages/client/src/components/SidePanel.tsx`: renders the right-side panel with:
- Title "Dashboard"
- List of `<AgentCard>` for each agent
- Totals section (combined tokens, time, count, estimated cost)
- "Agent Nou" button (sends `agent:spawn` via `send` prop)
- "Ataseaza Agent" button (placeholder for now)
- "Setari" button

Width: 180px, background `#0d0d17`, border-left.

- [ ] **Step 5: Create OfficeCanvas**

```tsx
// packages/client/src/components/OfficeCanvas.tsx
import { useEffect, useRef } from "react";
import { OfficeScene } from "@agentsbiro/renderer";

export function OfficeCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<OfficeScene | null>(null);

  useEffect(() => {
    if (!canvasRef.current) return;
    const scene = new OfficeScene();
    sceneRef.current = scene;
    scene.init(canvasRef.current);

    return () => {
      scene.destroy();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{ flex: 1, display: "block" }}
    />
  );
}
```

- [ ] **Step 6: Create FloatingWindow, WindowManager, MinimizedBar**

Create `packages/client/src/components/FloatingWindow.tsx`: a single draggable/resizable window containing:
- Title bar with agent color + name + state + minimize/maximize/close buttons
- Body containing `<TerminalPanel>` from `@agentsbiro/terminal`
- Drag implemented via pointer events on title bar
- Resize via pointer events on edges (8px border zone)
- Default size: 600x400, default position: center of screen offset by window index

Create `packages/client/src/components/WindowManager.tsx`: reads `openWindows` from store, renders a `<FloatingWindow>` for each. Passes `send` for terminal input/resize messages.

Create `packages/client/src/components/MinimizedBar.tsx`: renders minimized window icons at the bottom. Each icon shows agent color + name. Click calls `restoreWindow`.

- [ ] **Step 7: Commit**

```bash
git add packages/client/src/
git commit -m "feat(client): add React UI - App layout, TabBar, SidePanel, OfficeCanvas, floating terminal windows"
```

---

## Task 16: Integration -- Wire Renderer to Store

**Files:**
- Modify: `packages/client/src/components/OfficeCanvas.tsx`
- Modify: `packages/renderer/src/OfficeScene.ts`

- [ ] **Step 1: Add agent management methods to OfficeScene**

Add methods to `OfficeScene`:
- `addAgent(id: string, name: string, color: string)`: creates an `AgentSprite`, adds to `agentLayer`, places at Entrance zone position
- `removeAgent(id: string)`: removes sprite from `agentLayer`
- `updateAgentState(id: string, state: AgentState, zone: Zone)`: triggers pathfinding to new zone, changes animation
- `highlightAgent(id: string)`: adds a glow/pulse effect to the agent (for hover in panel)
- Internal agent registry: `Map<string, AgentSprite>`

When `updateAgentState` is called with a new zone, the scene:
1. Calculates path from current position to zone target position using `Pathfinder`
2. Starts walking animation
3. Moves agent along path over time (lerp between grid positions)
4. On arrival, switches to the target state animation

- [ ] **Step 2: Connect OfficeCanvas to Zustand store**

Update `OfficeCanvas.tsx` to subscribe to agent changes:

```tsx
// Add to OfficeCanvas component
useEffect(() => {
  if (!sceneRef.current) return;
  const scene = sceneRef.current;

  const unsubscribe = useAgentStore.subscribe((state, prev) => {
    // Detect new agents
    for (const [id, agent] of Object.entries(state.agents)) {
      if (!prev.agents[id]) {
        scene.addAgent(id, agent.name, agent.color);
      }
      // Detect state changes
      const prevAgent = prev.agents[id];
      if (prevAgent && (prevAgent.state !== agent.state || prevAgent.zone !== agent.zone)) {
        scene.updateAgentState(id, agent.state, agent.zone);
      }
    }
    // Detect removed agents
    for (const id of Object.keys(prev.agents)) {
      if (!state.agents[id]) {
        scene.removeAgent(id);
      }
    }
  });

  return unsubscribe;
}, []);
```

- [ ] **Step 3: Add click handler for agents in renderer**

When an agent sprite is clicked in the PixiJS canvas, call `useAgentStore.getState().openWindow(agentId)` to open the floating terminal.

- [ ] **Step 4: Commit**

```bash
git add packages/client/src/components/OfficeCanvas.tsx packages/renderer/src/OfficeScene.ts
git commit -m "feat: wire PixiJS renderer to Zustand store - agents appear, move, and animate based on state"
```

---

## Task 17: Project Store (Persistence)

**Files:**
- Create: `packages/server/src/project-store.ts`

- [ ] **Step 1: Implement project store**

```typescript
// packages/server/src/project-store.ts

import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join } from "node:path";

interface ProjectConfig {
  agents: Array<{ name: string; color: string; deskIndex: number }>;
  uiPreferences: { panelWidth: number };
}

const DEFAULT_CONFIG: ProjectConfig = {
  agents: [],
  uiPreferences: { panelWidth: 180 },
};

export class ProjectStore {
  private configPath: string;
  private config: ProjectConfig;

  constructor(projectPath: string) {
    const dir = join(projectPath, ".agentsbiro");
    this.configPath = join(dir, "config.json");

    if (!existsSync(dir)) {
      mkdirSync(dir, { recursive: true });
    }

    this.config = this.load();
  }

  private load(): ProjectConfig {
    try {
      const data = readFileSync(this.configPath, "utf-8");
      return { ...DEFAULT_CONFIG, ...JSON.parse(data) };
    } catch {
      return { ...DEFAULT_CONFIG };
    }
  }

  save(): void {
    writeFileSync(this.configPath, JSON.stringify(this.config, null, 2));
  }

  getConfig(): ProjectConfig {
    return this.config;
  }

  updatePreferences(prefs: Partial<ProjectConfig["uiPreferences"]>): void {
    this.config.uiPreferences = { ...this.config.uiPreferences, ...prefs };
    this.save();
  }

  saveAgentLayout(agents: ProjectConfig["agents"]): void {
    this.config.agents = agents;
    this.save();
  }
}
```

- [ ] **Step 2: Integrate into server**

Update `packages/server/src/server.ts` to create a `ProjectStore` on startup and save agent layout on agent connect/disconnect.

- [ ] **Step 3: Commit**

```bash
git add packages/server/src/project-store.ts packages/server/src/server.ts
git commit -m "feat(server): add project store for persisting office config to .agentsbiro/"
```

---

## Task 18: End-to-End Integration and CLI

**Files:**
- Modify: `packages/server/src/index.ts`
- Modify: root `package.json`

- [ ] **Step 1: Build all packages**

Run: `npx turbo run build`
Expected: All packages build successfully.

- [ ] **Step 2: Add root dev script**

Update root `package.json` scripts:
```json
{
  "scripts": {
    "dev": "turbo run dev --parallel",
    "build": "turbo run build",
    "start": "node packages/server/dist/index.js",
    "test": "turbo run test"
  }
}
```

- [ ] **Step 3: Test end-to-end manually**

Run: `npm run build && npm start -- --project /tmp/test-project`

Expected:
1. Server starts and prints URL
2. Browser opens showing the isometric office with floor, walls, zones, and furniture
3. Side panel visible on right with "Agent Nou" button
4. Click "Agent Nou" → agent robot appears at entrance door
5. Agent walks to a desk
6. Click on agent → floating terminal window opens
7. Terminal shows agent output

- [ ] **Step 4: Commit**

```bash
git add package.json
git commit -m "feat: add root dev/build/start scripts for end-to-end workflow"
```

---

## Task 19: Run Full Test Suite

- [ ] **Step 1: Run all tests**

Run: `npx turbo run test`

Expected: All tests pass across all packages:
- `packages/shared`: protocol validation tests
- `packages/server`: state-detector, pty-manager, agent-manager, server tests
- `packages/renderer`: IsoGrid, Pathfinder, AgentAnimator tests
- `packages/terminal`: theme tests
- `packages/client`: agentStore tests

- [ ] **Step 2: Fix any failures**

If any tests fail, fix the failing code and re-run.

- [ ] **Step 3: Final commit**

```bash
git add -A
git commit -m "test: verify all packages pass test suite"
```
