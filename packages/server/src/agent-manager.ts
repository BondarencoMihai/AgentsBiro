import {
  type AgentInfo,
  AgentState,
  Zone,
  AGENT_COLORS,
} from "@agentsbiro/shared";
import { randomUUID } from "node:crypto";

export class AgentManager {
  private agents = new Map<string, AgentInfo>();
  private colorIndex = 0;
  private agentCounter = 0;

  spawn(projectPath: string, name?: string): AgentInfo {
    this.agentCounter++;
    const color = AGENT_COLORS[this.colorIndex % AGENT_COLORS.length];
    this.colorIndex++;

    const agentName = name ?? `Agent ${this.agentCounter}`;
    const id = randomUUID();

    const info: AgentInfo = {
      id,
      name: agentName,
      color,
      state: AgentState.Connecting,
      zone: Zone.Entrance,
      action: "Entering office",
      tokens: 0,
      startedAt: Date.now(),
    };

    this.agents.set(id, info);
    return info;
  }

  get(id: string): AgentInfo | undefined {
    return this.agents.get(id);
  }

  list(): AgentInfo[] {
    return [...this.agents.values()];
  }

  updateState(id: string, state: AgentState, zone: Zone, action: string): void {
    const agent = this.agents.get(id);
    if (agent) {
      agent.state = state;
      agent.zone = zone;
      agent.action = action;
    }
  }

  updateTokens(id: string, tokens: number): void {
    const agent = this.agents.get(id);
    if (agent) {
      agent.tokens = tokens;
    }
  }

  remove(id: string): void {
    this.agents.delete(id);
  }

  removeAll(): void {
    this.agents.clear();
  }
}
