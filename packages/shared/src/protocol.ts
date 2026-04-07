import { type AgentState, type Zone } from "./types.js";

export interface AgentStateMessage {
  type: "agent:state";
  agentId: string;
  state: AgentState;
  zone: Zone;
  action: string;
  tokens: number;
}

export interface AgentConnectedMessage {
  type: "agent:connected";
  agentId: string;
  name: string;
  color: string;
}

export interface AgentDisconnectedMessage {
  type: "agent:disconnected";
  agentId: string;
}

export interface TerminalOutputMessage {
  type: "terminal:output";
  agentId: string;
  data: string;
}

export type ServerMessage =
  | AgentStateMessage
  | AgentConnectedMessage
  | AgentDisconnectedMessage
  | TerminalOutputMessage;

export interface TerminalInputMessage {
  type: "terminal:input";
  agentId: string;
  data: string;
}

export interface AgentSpawnMessage {
  type: "agent:spawn";
  projectPath: string;
  name?: string;
}

export interface AgentAttachMessage {
  type: "agent:attach";
  pid: number;
}

export interface TerminalResizeMessage {
  type: "terminal:resize";
  agentId: string;
  cols: number;
  rows: number;
}

export type ClientMessage =
  | TerminalInputMessage
  | AgentSpawnMessage
  | AgentAttachMessage
  | TerminalResizeMessage;

const SERVER_TYPES = new Set([
  "agent:state",
  "agent:connected",
  "agent:disconnected",
  "terminal:output",
]);

const CLIENT_TYPES = new Set([
  "terminal:input",
  "agent:spawn",
  "agent:attach",
  "terminal:resize",
]);

export function isServerMessage(msg: unknown): msg is ServerMessage {
  if (!msg || typeof msg !== "object" || !("type" in msg)) return false;
  const m = msg as Record<string, unknown>;
  if (!SERVER_TYPES.has(m.type as string)) return false;

  switch (m.type) {
    case "agent:state":
      return (
        typeof m.agentId === "string" &&
        typeof m.state === "string" &&
        typeof m.zone === "string" &&
        typeof m.action === "string" &&
        typeof m.tokens === "number"
      );
    case "agent:connected":
      return (
        typeof m.agentId === "string" &&
        typeof m.name === "string" &&
        typeof m.color === "string"
      );
    case "agent:disconnected":
      return typeof m.agentId === "string";
    case "terminal:output":
      return typeof m.agentId === "string" && typeof m.data === "string";
    default:
      return false;
  }
}

export function isClientMessage(msg: unknown): msg is ClientMessage {
  if (!msg || typeof msg !== "object" || !("type" in msg)) return false;
  const m = msg as Record<string, unknown>;
  if (!CLIENT_TYPES.has(m.type as string)) return false;

  switch (m.type) {
    case "terminal:input":
      return typeof m.agentId === "string" && typeof m.data === "string";
    case "agent:spawn":
      return typeof m.projectPath === "string";
    case "agent:attach":
      return typeof m.pid === "number";
    case "terminal:resize":
      return (
        typeof m.agentId === "string" &&
        typeof m.cols === "number" &&
        typeof m.rows === "number"
      );
    default:
      return false;
  }
}
