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
