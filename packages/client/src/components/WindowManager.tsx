import { useEffect, useRef } from "react";
import { useAgentStore } from "../stores/agentStore.js";
import { FloatingWindow } from "./FloatingWindow.js";
import { terminalTheme } from "@agentsbiro/terminal";
import type { ClientMessage } from "@agentsbiro/shared";
import type { Terminal } from "@xterm/xterm";

interface WindowManagerProps {
  send: (msg: ClientMessage) => void;
}

function InlineTerminal({ agentId, send }: { agentId: string; send: (msg: ClientMessage) => void }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const termRef = useRef<Terminal | null>(null);
  const lastWritten = useRef(0);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let disposed = false;
    let observer: ResizeObserver | null = null;

    (async () => {
      const { Terminal } = await import("@xterm/xterm");
      const { FitAddon } = await import("@xterm/addon-fit");
      if (disposed) return;

      const term = new Terminal({
        theme: terminalTheme,
        fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
        fontSize: 13,
        cursorBlink: true,
        convertEol: true,
      });

      const fitAddon = new FitAddon();
      term.loadAddon(fitAddon);
      term.open(container);
      fitAddon.fit();

      term.onData((data: string) => {
        send({ type: "terminal:input", agentId, data });
      });
      term.onResize(({ cols, rows }: { cols: number; rows: number }) => {
        send({ type: "terminal:resize", agentId, cols, rows });
      });

      termRef.current = term;

      observer = new ResizeObserver(() => fitAddon.fit());
      observer.observe(container);
    })();

    return () => {
      disposed = true;
      observer?.disconnect();
      termRef.current?.dispose();
      termRef.current = null;
    };
  }, [agentId, send]);

  // Write new buffer data without re-rendering
  useEffect(() => {
    return useAgentStore.subscribe((state) => {
      const buffer = state.terminalBuffers[agentId] ?? "";
      if (termRef.current && buffer.length > lastWritten.current) {
        termRef.current.write(buffer.slice(lastWritten.current));
        lastWritten.current = buffer.length;
      }
    });
  }, [agentId]);

  return <div ref={containerRef} style={{ width: "100%", height: "100%", overflow: "hidden" }} />;
}

export function WindowManager({ send }: WindowManagerProps) {
  const openWindows = useAgentStore((s) => s.openWindows);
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
          <InlineTerminal agentId={agentId} send={send} />
        </FloatingWindow>
      ))}
    </>
  );
}
