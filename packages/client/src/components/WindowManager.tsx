import { useAgentStore } from "../stores/agentStore.js";
import { FloatingWindow } from "./FloatingWindow.js";
import { TerminalPanel } from "@agentsbiro/terminal";
import type { ClientMessage } from "@agentsbiro/shared";

interface WindowManagerProps {
  send: (msg: ClientMessage) => void;
}

export function WindowManager({ send }: WindowManagerProps) {
  const openWindows = useAgentStore((s) => s.openWindows);
  const terminalBuffers = useAgentStore((s) => s.terminalBuffers);
  const closeWindow = useAgentStore((s) => s.closeWindow);
  const minimizeWindow = useAgentStore((s) => s.minimizeWindow);

  return (
    <>
      {openWindows.map((agentId, i) => (
        <FloatingWindow
          key={agentId}
          agentId={agentId}
          index={i}
          onClose={() => closeWindow(agentId)}
          onMinimize={() => minimizeWindow(agentId)}
        >
          <TerminalPanel
            onData={(data) => send({ type: "terminal:input", agentId, data })}
            onResize={(cols, rows) => send({ type: "terminal:resize", agentId, cols, rows })}
            writeData={terminalBuffers[agentId]}
          />
        </FloatingWindow>
      ))}
    </>
  );
}
