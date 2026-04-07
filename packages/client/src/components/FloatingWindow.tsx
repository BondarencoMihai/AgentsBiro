import { useState, useRef, useCallback } from "react";
import { useAgent } from "../hooks/useAgents.js";

interface FloatingWindowProps {
  agentId: string;
  index: number;
  onClose: () => void;
  onMinimize: () => void;
  children: React.ReactNode;
}

export function FloatingWindow({ agentId, index, onClose, onMinimize, children }: FloatingWindowProps) {
  const agent = useAgent(agentId);
  const [pos, setPos] = useState({ x: 100 + index * 30, y: 80 + index * 30 });
  const [size] = useState({ w: 600, h: 400 });
  const dragging = useRef(false);
  const offset = useRef({ x: 0, y: 0 });

  const onPointerDown = useCallback((e: React.PointerEvent) => {
    dragging.current = true;
    offset.current = { x: e.clientX - pos.x, y: e.clientY - pos.y };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  }, [pos]);

  const onPointerMove = useCallback((e: React.PointerEvent) => {
    if (dragging.current) {
      setPos({ x: e.clientX - offset.current.x, y: e.clientY - offset.current.y });
    }
  }, []);

  const onPointerUp = useCallback(() => { dragging.current = false; }, []);

  if (!agent) return null;

  return (
    <div style={{
      position: "absolute", left: pos.x, top: pos.y, width: size.w, height: size.h,
      background: "#0d0d17", border: `1px solid ${agent.color}40`, borderRadius: 8,
      display: "flex", flexDirection: "column", boxShadow: "0 8px 32px rgba(0,0,0,0.5)",
      zIndex: 100 + index, overflow: "hidden",
    }}>
      <div
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        style={{
          padding: "6px 10px", background: "#1a1a2e", display: "flex", alignItems: "center",
          gap: 8, cursor: "grab", userSelect: "none", flexShrink: 0,
          borderBottom: `1px solid ${agent.color}30`,
        }}
      >
        <div style={{ width: 8, height: 10, background: agent.color, borderRadius: "3px 3px 1px 1px" }} />
        <span style={{ color: agent.color, fontSize: 11, fontWeight: "bold", flex: 1 }}>{agent.name}</span>
        <span style={{ color: "#585b70", fontSize: 9 }}>{agent.action}</span>
        <button onClick={onMinimize} style={{ background: "none", border: "none", color: "#f9e2af", cursor: "pointer", fontSize: 12 }}>─</button>
        <button onClick={onClose} style={{ background: "none", border: "none", color: "#e94560", cursor: "pointer", fontSize: 12 }}>✕</button>
      </div>
      <div style={{ flex: 1, overflow: "hidden" }}>
        {children}
      </div>
    </div>
  );
}
