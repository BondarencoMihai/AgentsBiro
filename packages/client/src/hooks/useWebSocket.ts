import { useEffect, useRef, useCallback } from "react";
import { isServerMessage, type ClientMessage } from "@agentsbiro/shared";
import { useAgentStore } from "../stores/agentStore.js";

export function useWebSocket(url: string) {
  const wsRef = useRef<WebSocket | null>(null);
  const store = useAgentStore;

  useEffect(() => {
    const ws = new WebSocket(url);
    wsRef.current = ws;

    ws.onmessage = (event) => {
      let msg: unknown;
      try {
        msg = JSON.parse(event.data);
      } catch {
        return;
      }
      if (!isServerMessage(msg)) return;

      switch (msg.type) {
        case "agent:connected":
          store.getState().agentConnected(msg.agentId, msg.name, msg.color);
          break;
        case "agent:disconnected":
          store.getState().agentDisconnected(msg.agentId);
          break;
        case "agent:state":
          store.getState().agentStateChanged(msg.agentId, msg.state, msg.zone, msg.action, msg.tokens);
          break;
        case "terminal:output":
          store.getState().terminalOutput(msg.agentId, msg.data);
          break;
      }
    };

    return () => { ws.close(); };
  }, [url]);

  const send = useCallback((message: ClientMessage) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(message));
    }
  }, []);

  return { send };
}
