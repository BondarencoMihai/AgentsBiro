import { describe, it, expect, beforeEach } from "vitest";
import { useAgentStore } from "../src/stores/agentStore.js";

describe("agentStore", () => {
  beforeEach(() => {
    useAgentStore.getState().reset();
  });

  it("adds agent on connected", () => {
    useAgentStore.getState().agentConnected("a1", "Principal", "#e94560");
    const agents = useAgentStore.getState().agents;
    expect(agents["a1"]).toBeDefined();
    expect(agents["a1"].name).toBe("Principal");
  });

  it("updates agent state", () => {
    useAgentStore.getState().agentConnected("a1", "Principal", "#e94560");
    useAgentStore.getState().agentStateChanged("a1", "working", "work_area", "Writing code", 5000);
    const agent = useAgentStore.getState().agents["a1"];
    expect(agent.state).toBe("working");
    expect(agent.zone).toBe("work_area");
    expect(agent.tokens).toBe(5000);
  });

  it("removes agent on disconnected", () => {
    useAgentStore.getState().agentConnected("a1", "Principal", "#e94560");
    useAgentStore.getState().agentDisconnected("a1");
    expect(useAgentStore.getState().agents["a1"]).toBeUndefined();
  });

  it("appends terminal output", () => {
    useAgentStore.getState().agentConnected("a1", "Principal", "#e94560");
    useAgentStore.getState().terminalOutput("a1", "hello");
    useAgentStore.getState().terminalOutput("a1", " world");
    expect(useAgentStore.getState().terminalBuffers["a1"]).toBe("hello world");
  });

  it("manages active project", () => {
    useAgentStore.getState().setActiveProject("/home/user/project");
    expect(useAgentStore.getState().activeProject).toBe("/home/user/project");
  });

  it("manages open windows", () => {
    useAgentStore.getState().openWindow("a1");
    expect(useAgentStore.getState().openWindows).toContain("a1");
    useAgentStore.getState().closeWindow("a1");
    expect(useAgentStore.getState().openWindows).not.toContain("a1");
  });

  it("manages minimized windows", () => {
    useAgentStore.getState().openWindow("a1");
    useAgentStore.getState().minimizeWindow("a1");
    expect(useAgentStore.getState().minimizedWindows).toContain("a1");
    expect(useAgentStore.getState().openWindows).not.toContain("a1");
    useAgentStore.getState().restoreWindow("a1");
    expect(useAgentStore.getState().openWindows).toContain("a1");
    expect(useAgentStore.getState().minimizedWindows).not.toContain("a1");
  });
});
