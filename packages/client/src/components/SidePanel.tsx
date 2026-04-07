import { useAgentStore } from "../stores/agentStore.js";
import { useAgents } from "../hooks/useAgents.js";
import { AgentCard } from "./AgentCard.js";
import type { ClientMessage } from "@agentsbiro/shared";

interface SidePanelProps {
  send: (msg: ClientMessage) => void;
}

export function SidePanel({ send }: SidePanelProps) {
  const { agents, totalTokens, activeCount } = useAgents();
  const activeProject = useAgentStore((s) => s.activeProject);
  const openWindow = useAgentStore((s) => s.openWindow);

  return (
    <div style={{
      width: 180, background: "#0d0d17", borderLeft: "1px solid #1e1e2e",
      padding: 12, fontSize: 11, overflowY: "auto", flexShrink: 0,
    }}>
      <div style={{ color: "#cdd6f4", fontWeight: "bold", marginBottom: 12, fontSize: 12 }}>📊 Dashboard</div>
      {agents.map((a) => (
        <AgentCard key={a.id} agent={a} onClick={() => openWindow(a.id)} />
      ))}
      <div style={{ borderTop: "1px solid #1e1e2e", paddingTop: 10, marginTop: 4 }}>
        <div style={{ color: "#cdd6f4", fontWeight: "bold", marginBottom: 6, fontSize: 11 }}>Totaluri</div>
        <div style={{ color: "#f9e2af", marginBottom: 3, fontSize: 10 }}>🪙 {(totalTokens / 1000).toFixed(1)}k / 200k</div>
        <div style={{ height: 4, background: "#1e1e2e", borderRadius: 2, marginBottom: 6 }}>
          <div style={{ width: `${Math.min(100, (totalTokens / 200000) * 100)}%`, height: "100%", background: "linear-gradient(90deg, #a6e3a1, #f9e2af)", borderRadius: 2 }} />
        </div>
        <div style={{ color: "#a6e3a1", fontSize: 10 }}>🤖 {activeCount} agenti activi</div>
      </div>
      <div style={{ borderTop: "1px solid #1e1e2e", paddingTop: 10, marginTop: 8 }}>
        <button onClick={() => send({ type: "agent:spawn", projectPath: activeProject || "/tmp" })} style={{
          width: "100%", padding: 7, background: "linear-gradient(135deg, #a6e3a1, #70c070)",
          color: "#1e1e2e", border: "none", borderRadius: 5, fontSize: 11, cursor: "pointer", fontWeight: "bold", marginBottom: 6,
        }}>+ Agent Nou</button>
        <button style={{
          width: "100%", padding: 7, background: "#1e1e2e", color: "#cdd6f4",
          border: "1px solid #313244", borderRadius: 5, fontSize: 11, cursor: "pointer",
        }}>🔗 Ataseaza Agent</button>
      </div>
    </div>
  );
}
