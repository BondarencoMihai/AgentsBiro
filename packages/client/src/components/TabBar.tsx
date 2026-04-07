import { useAgentStore } from "../stores/agentStore.js";

export function TabBar() {
  const activeProject = useAgentStore((s) => s.activeProject);
  const agents = useAgentStore((s) => Object.keys(s.agents).length);
  const projectName = activeProject.split("/").pop() || "No Project";

  return (
    <div style={{ display: "flex", gap: 2, background: "#06060c", padding: 0 }}>
      <div style={{
        padding: "8px 16px", background: "#1a1a2e", color: "#a6e3a1",
        fontSize: 11, borderRadius: "6px 6px 0 0",
        border: "1px solid #313244", borderBottom: "none",
        display: "flex", alignItems: "center", gap: 8,
      }}>
        <span>📁 {projectName}</span>
        {agents > 0 && <span style={{ color: "#585b70", fontSize: 10 }}>({agents})</span>}
      </div>
      <div style={{
        padding: "8px 16px", background: "#0d0d17", color: "#585b70",
        fontSize: 11, borderRadius: "6px 6px 0 0", cursor: "pointer",
      }}>+</div>
    </div>
  );
}
