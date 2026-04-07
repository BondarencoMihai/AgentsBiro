import express from "express";
import { createServer as createHttpServer } from "node:http";
import { WebSocketServer, WebSocket } from "ws";
import { isClientMessage, type ServerMessage } from "@agentsbiro/shared";
import { AgentManager } from "./agent-manager.js";
import { PtyManager } from "./pty-manager.js";
import { StateDetector } from "./state-detector.js";

interface ServerOptions {
  port: number;
  projectPath: string;
  clientDistPath?: string;
}

export async function createServer(options: ServerOptions) {
  const app = express();
  const httpServer = createHttpServer(app);

  if (options.clientDistPath) {
    app.use(express.static(options.clientDistPath));
  }

  app.get("/health", (_req, res) => res.json({ status: "ok" }));

  const wss = new WebSocketServer({ server: httpServer, path: "/ws" });
  const clients = new Set<WebSocket>();
  const agentManager = new AgentManager();
  const ptyManager = new PtyManager();
  const detectors = new Map<string, StateDetector>();
  // Maps agentId -> ptyId so terminal:input and terminal:resize can find the right PTY
  const agentToPty = new Map<string, string>();

  function broadcast(message: ServerMessage) {
    const data = JSON.stringify(message);
    for (const client of clients) {
      if (client.readyState === WebSocket.OPEN) {
        client.send(data);
      }
    }
  }

  wss.on("connection", (ws) => {
    clients.add(ws);

    // Send current agent states to new client
    for (const agent of agentManager.list()) {
      ws.send(
        JSON.stringify({
          type: "agent:connected",
          agentId: agent.id,
          name: agent.name,
          color: agent.color,
        } satisfies ServerMessage),
      );
      ws.send(
        JSON.stringify({
          type: "agent:state",
          agentId: agent.id,
          state: agent.state,
          zone: agent.zone,
          action: agent.action,
          tokens: agent.tokens,
        } satisfies ServerMessage),
      );
    }

    ws.on("message", (raw) => {
      let msg: unknown;
      try {
        msg = JSON.parse(raw.toString());
      } catch {
        return;
      }

      if (!isClientMessage(msg)) return;

      switch (msg.type) {
        case "agent:spawn": {
          const agentInfo = agentManager.spawn(msg.projectPath, msg.name);

          // Create PTY process for this agent
          const ptyId = ptyManager.spawn("claude", [], {
            cwd: msg.projectPath,
          });
          // Record the mapping so terminal:input / terminal:resize can use it
          agentToPty.set(agentInfo.id, ptyId);

          const detector = new StateDetector();
          detector.reset();
          detectors.set(agentInfo.id, detector);

          // Wire PTY output to state detection and broadcast
          ptyManager.onData(ptyId, (data) => {
            broadcast({
              type: "terminal:output",
              agentId: agentInfo.id,
              data,
            });
            detector.feed(data);
            const prevState = agentInfo.state;
            const prevZone = agentInfo.zone;
            agentInfo.state = detector.state;
            agentInfo.zone = detector.zone;
            if (
              agentInfo.state !== prevState ||
              agentInfo.zone !== prevZone
            ) {
              broadcast({
                type: "agent:state",
                agentId: agentInfo.id,
                state: agentInfo.state,
                zone: agentInfo.zone,
                action: agentInfo.action,
                tokens: agentInfo.tokens,
              });
            }
          });

          ptyManager.onExit(ptyId, () => {
            broadcast({ type: "agent:disconnected", agentId: agentInfo.id });
            agentManager.remove(agentInfo.id);
            detectors.delete(agentInfo.id);
            agentToPty.delete(agentInfo.id);
          });

          broadcast({
            type: "agent:connected",
            agentId: agentInfo.id,
            name: agentInfo.name,
            color: agentInfo.color,
          });
          break;
        }
        case "terminal:input": {
          const ptyId = agentToPty.get(msg.agentId);
          if (ptyId) {
            try {
              ptyManager.write(ptyId, msg.data);
            } catch {
              // PTY may have already exited
            }
          }
          break;
        }
        case "terminal:resize": {
          const ptyId = agentToPty.get(msg.agentId);
          if (ptyId) {
            try {
              ptyManager.resize(ptyId, msg.cols, msg.rows);
            } catch {
              // PTY may have already exited
            }
          }
          break;
        }
      }
    });

    ws.on("close", () => {
      clients.delete(ws);
    });
  });

  return new Promise<{ port: number; close: () => Promise<void> }>(
    (resolve) => {
      httpServer.listen(options.port, () => {
        const addr = httpServer.address();
        const actualPort =
          typeof addr === "object" && addr ? addr.port : options.port;
        resolve({
          port: actualPort,
          close: async () => {
            ptyManager.destroyAll();
            agentManager.removeAll();
            wss.close();
            httpServer.close();
          },
        });
      });
    },
  );
}
