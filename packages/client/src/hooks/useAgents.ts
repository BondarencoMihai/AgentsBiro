import { useMemo } from "react";
import { useAgentStore } from "../stores/agentStore.js";

export function useAgents() {
  const agentsMap = useAgentStore((s) => s.agents);
  const agents = useMemo(() => Object.values(agentsMap), [agentsMap]);
  const totalTokens = useMemo(() => agents.reduce((sum, a) => sum + a.tokens, 0), [agents]);
  const activeCount = agents.length;
  return { agents, totalTokens, activeCount };
}

export function useAgent(id: string) {
  return useAgentStore((s) => s.agents[id]);
}
