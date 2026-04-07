interface AgentCardProps {
  agent: { id: string; name: string; color: string; state: string; zone: string; action: string; tokens: number; startedAt: number };
  onClick: () => void;
}

export function AgentCard({ agent, onClick }: AgentCardProps) {
  const elapsed = Math.round((Date.now() - agent.startedAt) / 60000);
  return (
    <div onClick={onClick} style={{
      background: `${agent.color}10`, border: `1px solid ${agent.color}30`,
      borderRadius: 6, padding: 8, marginBottom: 8, cursor: "pointer",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
        <div style={{ width: 10, height: 12, background: agent.color, borderRadius: "4px 4px 2px 2px" }} />
        <span style={{ color: agent.color, fontWeight: "bold", fontSize: 11 }}>{agent.name}</span>
      </div>
      <div style={{ color: "#a6e3a1", fontSize: 10 }}>{agent.action}</div>
      <div style={{ color: "#585b70", fontSize: 9, marginTop: 2 }}>📍 {agent.zone.replace("_", " ")}</div>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 9, marginTop: 4 }}>
        <span style={{ color: "#f9e2af" }}>🪙 {(agent.tokens / 1000).toFixed(1)}k</span>
        <span style={{ color: "#89b4fa" }}>⏱ {elapsed}min</span>
      </div>
      <div style={{ marginTop: 4, height: 3, background: "#1e1e2e", borderRadius: 2 }}>
        <div style={{ width: `${Math.min(100, (agent.tokens / 200000) * 100)}%`, height: "100%", background: "linear-gradient(90deg, #a6e3a1, #f9e2af)", borderRadius: 2 }} />
      </div>
    </div>
  );
}
