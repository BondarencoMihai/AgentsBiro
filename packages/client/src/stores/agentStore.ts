import { create } from "zustand";

interface AgentEntry {
  id: string;
  name: string;
  color: string;
  state: string;
  zone: string;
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
  agentStateChanged: (id: string, state: string, zone: string, action: string, tokens: number) => void;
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
          state: "connecting",
          zone: "entrance",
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
    set((s) => {
      const MAX_BUFFER = 100_000;
      const existing = s.terminalBuffers[agentId] ?? "";
      const combined = existing + data;
      return {
        terminalBuffers: {
          ...s.terminalBuffers,
          [agentId]: combined.length > MAX_BUFFER ? combined.slice(-MAX_BUFFER) : combined,
        },
      };
    }),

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
