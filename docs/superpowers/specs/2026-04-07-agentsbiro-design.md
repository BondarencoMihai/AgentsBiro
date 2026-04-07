# AgentsBiro -- Design Spec

## Overview

AgentsBiro is a virtual 2D isometric office where AI agents (Claude Code and supplementary agents) are visualized as animated robot characters working at desks, moving between zones, and performing actions that correspond to their real activities. Users can observe agents in real-time, interact with them through floating terminal windows, and monitor resource usage through a side panel dashboard.

## Core Concept

A game-like browser-based application that visualizes the work of Claude Code agents as a living isometric office. Each agent is a robot character with personality, animations, and a physical presence in the virtual space. The office has distinct functional zones, and agents move between them based on what they're doing.

## Architecture

### Platform

- **Web App** running locally (Node.js server + browser client)
- Started via CLI: `npx agentsbiro` or `npx agentsbiro --project /path/to/project`
- Browser opens automatically at `http://localhost:<port>`

### Monorepo Structure (Turborepo)

```
agentsbiro/
├── package.json              (workspace root)
├── packages/
│   ├── server/               (Node.js backend)
│   ├── client/               (React UI shell)
│   ├── renderer/             (PixiJS isometric office)
│   ├── terminal/             (xterm.js wrapper)
│   └── shared/               (types, protocol, constants)
```

### Package Responsibilities

**`packages/server`** -- Node.js backend
- Express HTTP server (serves client build)
- WebSocket server (real-time communication)
- Agent Manager: spawn new agents, attach existing ones, manage lifecycle
- PTY Manager: node-pty pseudo-terminals for each agent process
- State Detector: parses agent output to determine current state/action
- Project Store: persists office config to `.agentsbiro/` in project directory

**`packages/client`** -- React UI shell
- App layout: tab bar (top), office canvas (center), side panel (right)
- TabBar: project tabs, switching between offices
- SidePanel: agent dashboard with status, task, tokens, location
- FloatingWindow + WindowManager: draggable/resizable terminal windows
- State management: Zustand store for agents state
- WebSocket hook for server communication

**`packages/renderer`** -- PixiJS isometric office engine
- OfficeScene: main scene, camera, zoom, pan
- Tile system: isometric floor grid, walls with depth, windows
- Furniture: detailed desk, bookshelf, conference table, coffee machine, filing cabinet, vending machine, whiteboard, plants, door
- AgentSprite: robot character with per-state animations
- Animation system: typing, walking, thinking, reading, talking, idle, searching
- Pathfinding: A* on isometric grid for agent movement between zones
- Effects: screen glow, steam particles, footsteps, antenna LED pulse

**`packages/terminal`** -- xterm.js integration
- TerminalPanel React component wrapping xterm.js
- WebGL renderer addon for performance
- Fit addon for responsive resize
- Dark theme matching office aesthetic

**`packages/shared`** -- Common types and protocol
- TypeScript types: AgentState, AgentAction, Zone, etc.
- WebSocket message protocol definitions
- Constants: zone coordinates, agent colors, config defaults

### Data Flow

```
Agent Process (claude-code CLI)
    ↕ stdin/stdout via node-pty
Server (Node.js)
    │
    ├── State Detector: parses output → extracts agent state
    │
    ├── WebSocket "state" channel: broadcasts agent states to all clients
    │
    └── WebSocket "terminal:{agentId}" channel: dedicated I/O per agent
         ↕
Browser Client
    ├── React UI: tabs, panel, floating windows
    ├── PixiJS Renderer: animates agents based on state
    └── xterm.js: real terminal in floating windows
```

### WebSocket Protocol

```typescript
// Server → Client
{ type: "agent:state", agentId: string, state: AgentState, zone: Zone, action: string, tokens: number }
{ type: "agent:connected", agentId: string, name: string, color: string }
{ type: "agent:disconnected", agentId: string }
{ type: "terminal:output", agentId: string, data: string }

// Client → Server
{ type: "terminal:input", agentId: string, data: string }
{ type: "agent:spawn", projectPath: string, name?: string }
{ type: "agent:attach", pid: number }
{ type: "terminal:resize", agentId: string, cols: number, rows: number }
```

## Visual Design

### Style

Isometric 2.5D with a game-like aesthetic. Dark theme with vibrant accent colors. Detailed furniture and objects with shadows and depth. Ambient lighting effects (monitor glow, steam, lamp light).

### Agent Appearance

Robots with rounded bodies, large expressive eyes, and an antenna with a pulsing LED. Each agent has a unique color. Animations are smooth tweens (not frame-by-frame pixel art).

Robot features:
- Round head with two white eyes (pupils animate based on state)
- Rounded rectangular body
- Simple arms that animate (typing, waving, holding things)
- Simple legs that animate (walking)
- Antenna with colored LED (pulses when active, dims when idle)
- Shadow underneath

### Office Zones

| Zone | Purpose | Furniture/Objects |
|---|---|---|
| **Work Area** | Writing/editing code, running commands | Desks with monitors, keyboards, mice, coffee mugs, chairs |
| **Library** | Reading files, searching codebase | Bookshelves with colored books, reading lamp |
| **Whiteboard** | Planning, thinking, brainstorming | Whiteboard on wall with markers, drawings |
| **Break Area** | Idle, waiting for user input | Coffee machine, round table with snacks, vending machine, chairs |
| **Conference Room** | Agent-to-agent communication | Large oval table, chairs, papers, pens |
| **Browser Station** | Web search, web fetch | Desk with large curved monitor showing browser UI |
| **Filing Cabinet** | Writing files to disk | Metal filing cabinet with drawers |
| **Entrance** | Agent connect/disconnect | Door with handle, welcome mat |

### Agent State → Zone/Animation Mapping

| Detected State | Trigger (from agent output) | Zone | Animation |
|---|---|---|---|
| Writing/editing code | `Edit` tool calls | Work Area | Typing at keyboard, code on monitor |
| Running commands | `Bash` tool calls | Work Area | Monitor shows green terminal |
| Thinking/planning | Text output without tool calls | Whiteboard | Drawing on board, thought bubbles |
| Reading files | `Read` tool calls | Library | Picking book from shelf, reading |
| Searching codebase | `Grep`, `Glob` tool calls | Library | Searching through shelves |
| Web search/fetch | `WebSearch`, `WebFetch` tool calls | Browser Station | Sitting at big monitor, scrolling |
| Creating new files | `Write` tool calls | Filing Cabinet | Opening drawer, placing document |
| Editing existing files | `Edit` tool calls | Work Area | Same as writing code |
| Communicating with agent | Agent-to-agent messages | Conference Room | 2+ agents at table, speech bubbles |
| Waiting for input | Prompt for user input, `[Y/n]` | Break Area | Drinking coffee, relaxed pose |
| Idle/paused | No output for extended period | Break Area | Sitting in chair, resting |
| Connecting | Agent process starts | Entrance | Walks in through door |
| Disconnecting | Agent process ends | Entrance | Walks out, waves goodbye |
| Transitioning | Between any two states | Corridor | Walking animation with pathfinding |

### Information Display

**On agents (minimal):** Name label + small status icon above the robot. No clutter.

**Side Panel (detailed):** Collapsible dashboard on the right side showing:
- Per agent: color dot, name, current status, current task, current zone location, token usage with progress bar, time active
- Totals: combined tokens used / limit, total time, number of active agents, estimated cost
- Actions: "New Agent" button, "Attach Agent" button, "Settings" button

Hovering over an agent in the panel highlights them in the office. Clicking opens their terminal.

## Interaction

### Terminal Windows

Clicking an agent (in office or panel) opens a floating window containing:
- **Title bar:** Agent color + name + current state. Buttons: minimize, maximize, close.
- **Terminal:** Full xterm.js terminal with ANSI color support, showing live agent output.
- **Input:** User can type commands/responses to the agent.

Window features:
- Drag from title bar
- Resize from edges/corners
- Minimize to icon in bottom bar
- Maximize to half-screen (split with office)
- Multiple windows open simultaneously
- Close window does not stop the agent

### Agent Management

**Spawn new agent:** Click "+ Agent Nou" in panel → agent appears at the entrance door, walks to an available desk. Server spawns a new claude-code process via node-pty.

**Attach existing agent:** Click "Ataseaza Agent" → agent must have been started with AgentsBiro awareness. Two mechanisms:
1. **Socket-based:** Agent started with `claude --biro` flag writes a Unix socket path to `.agentsbiro/sockets/`. AgentsBiro connects to this socket for I/O streaming. Requires a Claude Code hook or wrapper script that sets up the socket before launching the agent.
2. **Discovery:** AgentsBiro scans for running claude-code processes in the project directory and offers to monitor them (read-only output via `/proc/<pid>/fd/1` on Linux). Full interaction requires the socket mechanism.

**Hybrid model:** Both spawn-from-UI and attach-existing are supported. Spawn is the primary and simpler path; attach is a secondary convenience feature.

## Multi-Project

- **Tab bar** at top of screen, one tab per project/office
- Each tab is a completely independent office with its own agents
- Click "+" tab to add a new project (select directory)
- Tab shows: project folder name + number of active agents
- Agents in different offices do not interact
- Switching tabs switches the entire view (office + panel)

## Startup & Persistence

### CLI

```bash
# Start with default settings
npx agentsbiro

# Start with specific project
npx agentsbiro --project /path/to/project

# Start on specific port
npx agentsbiro --port 3000
```

### Persistence

Saved to `.agentsbiro/` in each project directory:
- Office layout and furniture positions
- Agent desk assignments
- UI preferences (panel width, etc.)
- Last known agent configurations

On restart: layout is restored, but agents must be reconnected (processes don't survive). Empty desks show a "ghost" outline of the last agent that sat there.

## Tech Stack

### Dependencies

| Package | Key Dependencies |
|---|---|
| server | express, ws, node-pty, typescript |
| client | react, zustand, vite, typescript |
| renderer | pixi.js (v8), @pixi/spritesheet |
| terminal | @xterm/xterm, @xterm/addon-fit, @xterm/addon-webgl |
| tooling | turborepo, tsup |

### Key Technical Decisions

- **PixiJS v8** for renderer: WebGL-based, 60fps capable, good sprite/animation support, large ecosystem
- **Zustand** for state management: lightweight, works well with React + external systems (PixiJS)
- **node-pty** for agent processes: full pseudo-terminal emulation, not just spawn
- **Turborepo** for monorepo: fast builds, good TypeScript monorepo support
- **Vite** for client bundling: fast HMR during development
- **tsup** for library packages: fast TypeScript bundling for server/renderer/terminal/shared
