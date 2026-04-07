import { describe, it, expect, afterEach } from "vitest";
import { AgentManager } from "../src/agent-manager.js";
import { AgentState, Zone } from "@agentsbiro/shared";

describe("AgentManager", () => {
  const manager = new AgentManager();

  afterEach(() => {
    manager.removeAll();
  });

  it("spawns an agent with auto-generated name and color", () => {
    const agent = manager.spawn("/tmp");
    expect(agent.id).toBeTruthy();
    expect(agent.name).toMatch(/^Agent \d+$/);
    expect(agent.color).toMatch(/^#[0-9a-f]{6}$/);
    expect(agent.state).toBe(AgentState.Connecting);
    expect(agent.zone).toBe(Zone.Entrance);
  });

  it("spawns agent with custom name", () => {
    const agent = manager.spawn("/tmp", "Explorer");
    expect(agent.name).toBe("Explorer");
  });

  it("assigns unique colors to sequential agents", () => {
    const a1 = manager.spawn("/tmp");
    const a2 = manager.spawn("/tmp");
    expect(a1.color).not.toBe(a2.color);
  });

  it("lists all agents", () => {
    manager.spawn("/tmp", "A");
    manager.spawn("/tmp", "B");
    expect(manager.list().length).toBe(2);
  });

  it("gets agent by id", () => {
    const agent = manager.spawn("/tmp", "Test");
    const found = manager.get(agent.id);
    expect(found?.name).toBe("Test");
  });

  it("removes an agent", () => {
    const agent = manager.spawn("/tmp");
    manager.remove(agent.id);
    expect(manager.get(agent.id)).toBeUndefined();
  });

  it("updates agent state", () => {
    const agent = manager.spawn("/tmp");
    manager.updateState(agent.id, AgentState.Working, Zone.WorkArea, "Editing file");
    const updated = manager.get(agent.id)!;
    expect(updated.state).toBe(AgentState.Working);
    expect(updated.zone).toBe(Zone.WorkArea);
    expect(updated.action).toBe("Editing file");
  });

  it("updates agent tokens", () => {
    const agent = manager.spawn("/tmp");
    manager.updateTokens(agent.id, 5000);
    expect(manager.get(agent.id)!.tokens).toBe(5000);
  });
});
