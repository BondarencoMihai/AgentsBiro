import { useAgentStore } from "../stores/agentStore.js";

export function MinimizedBar() {
  const minimizedWindows = useAgentStore((s) => s.minimizedWindows);
  const agents = useAgentStore((s) => s.agents);
  const restoreWindow = useAgentStore((s) => s.restoreWindow);

  if (minimizedWindows.length === 0) return null;

  return (
    <div style={{
      display: "flex", gap: 4, padding: "4px 8px", background: "#06060c",
      borderTop: "1px solid #1e1e2e",
    }}>
      {minimizedWindows.map((id) => {
        const agent = agents[id];
        if (!agent) return null;
        return (
          <button key={id} onClick={() => restoreWindow(id)} style={{
            padding: "4px 10px", background: "#1a1a2e", border: `1px solid ${agent.color}30`,
            borderRadius: 4, color: agent.color, fontSize: 10, cursor: "pointer",
            display: "flex", alignItems: "center", gap: 4,
          }}>
            <div style={{ width: 6, height: 8, background: agent.color, borderRadius: "2px 2px 1px 1px" }} />
            {agent.name}
          </button>
        );
      })}
    </div>
  );
}
