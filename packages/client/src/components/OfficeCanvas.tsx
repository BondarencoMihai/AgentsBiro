import { useEffect, useRef } from "react";
import { OfficeScene } from "@agentsbiro/renderer";
import { useAgentStore } from "../stores/agentStore.js";

export function OfficeCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<OfficeScene | null>(null);
  const initedRef = useRef(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || initedRef.current) return;
    initedRef.current = true;

    const scene = new OfficeScene();
    sceneRef.current = scene;

    scene.app.init({
      resizeTo: container,
      background: 0x0a0a14,
      antialias: true,
      preference: "webgl",
    }).then(() => {
      container.appendChild(scene.app.canvas);
      scene.buildScene();

      const unsubscribe = useAgentStore.subscribe((state, prev) => {
        for (const [id, agent] of Object.entries(state.agents)) {
          if (!prev.agents[id]) {
            scene.addAgent(id, agent.name, agent.color);
          }
          const prevAgent = prev.agents[id];
          if (prevAgent && (prevAgent.state !== agent.state || prevAgent.zone !== agent.zone)) {
            scene.updateAgentState(id, agent.state, agent.zone);
          }
        }
        for (const id of Object.keys(prev.agents)) {
          if (!state.agents[id]) {
            scene.removeAgent(id);
          }
        }
      });

      // Store unsubscribe for potential future cleanup
      (scene as any)._unsubscribeStore = unsubscribe;
    }).catch((err) => {
      console.error("PixiJS init failed:", err);
    });
  }, []);

  return (
    <div
      ref={containerRef}
      style={{ flex: 1, position: "relative", overflow: "hidden", minWidth: 0, minHeight: 0, background: "#0a0a14" }}
    />
  );
}
