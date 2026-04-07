import { useEffect, useRef } from "react";
import { OfficeScene } from "@agentsbiro/renderer";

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

  return <canvas ref={canvasRef} style={{ flex: 1, display: "block" }} />;
}
