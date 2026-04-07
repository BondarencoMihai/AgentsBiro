import { useEffect, useRef } from "react";
import { OfficeScene } from "@agentsbiro/renderer";
import { useAgentStore } from "../stores/agentStore.js";

export function OfficeCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<OfficeScene | null>(null);

  useEffect(() => {
    if (!canvasRef.current) return;
    const scene = new OfficeScene();
    sceneRef.current = scene;
    scene.init(canvasRef.current);
    return () => { scene.destroy(); };
  }, []);

  // Subscribe to agent changes
  useEffect(() => {
    if (!sceneRef.current) return;
    const scene = sceneRef.current;

    const unsubscribe = useAgentStore.subscribe((state, prev) => {
      // New agents
      for (const [id, agent] of Object.entries(state.agents)) {
        if (!prev.agents[id]) {
          scene.addAgent(id, agent.name, agent.color);
        }
        const prevAgent = prev.agents[id];
        if (prevAgent && (prevAgent.state !== agent.state || prevAgent.zone !== agent.zone)) {
          scene.updateAgentState(id, agent.state, agent.zone);
        }
      }
      // Removed agents
      for (const id of Object.keys(prev.agents)) {
        if (!state.agents[id]) {
          scene.removeAgent(id);
        }
      }
    });

    return unsubscribe;
  }, []);

  return <canvas ref={canvasRef} style={{ flex: 1, display: "block" }} />;
}
