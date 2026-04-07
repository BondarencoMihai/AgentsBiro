import { describe, it, expect } from "vitest";
import {
  type ServerMessage,
  type ClientMessage,
  isServerMessage,
  isClientMessage,
} from "../src/protocol.js";
import { AgentState, Zone } from "../src/types.js";

describe("protocol", () => {
  describe("isServerMessage", () => {
    it("validates agent:state message", () => {
      const msg = {
        type: "agent:state" as const,
        agentId: "a1",
        state: AgentState.Working,
        zone: Zone.WorkArea,
        action: "Editing file",
        tokens: 1200,
      };
      expect(isServerMessage(msg)).toBe(true);
    });

    it("validates agent:connected message", () => {
      const msg = {
        type: "agent:connected" as const,
        agentId: "a1",
        name: "Principal",
        color: "#e94560",
      };
      expect(isServerMessage(msg)).toBe(true);
    });

    it("validates agent:disconnected message", () => {
      const msg = {
        type: "agent:disconnected" as const,
        agentId: "a1",
      };
      expect(isServerMessage(msg)).toBe(true);
    });

    it("validates terminal:output message", () => {
      const msg = {
        type: "terminal:output" as const,
        agentId: "a1",
        data: "Hello world\n",
      };
      expect(isServerMessage(msg)).toBe(true);
    });

    it("rejects unknown type", () => {
      expect(isServerMessage({ type: "unknown" })).toBe(false);
    });

    it("rejects missing fields", () => {
      expect(isServerMessage({ type: "agent:state" })).toBe(false);
    });
  });

  describe("isClientMessage", () => {
    it("validates terminal:input message", () => {
      const msg = {
        type: "terminal:input" as const,
        agentId: "a1",
        data: "ls\n",
      };
      expect(isClientMessage(msg)).toBe(true);
    });

    it("validates agent:spawn message", () => {
      const msg = {
        type: "agent:spawn" as const,
        projectPath: "/home/user/project",
      };
      expect(isClientMessage(msg)).toBe(true);
    });

    it("validates agent:spawn with optional name", () => {
      const msg = {
        type: "agent:spawn" as const,
        projectPath: "/home/user/project",
        name: "Explorer",
      };
      expect(isClientMessage(msg)).toBe(true);
    });

    it("validates terminal:resize message", () => {
      const msg = {
        type: "terminal:resize" as const,
        agentId: "a1",
        cols: 80,
        rows: 24,
      };
      expect(isClientMessage(msg)).toBe(true);
    });

    it("rejects unknown type", () => {
      expect(isClientMessage({ type: "bad" })).toBe(false);
    });
  });
});
