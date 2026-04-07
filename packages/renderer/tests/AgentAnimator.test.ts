import { describe, it, expect } from "vitest";
import { AgentAnimator } from "../src/agents/AgentAnimator.js";
import { AgentState } from "@agentsbiro/shared";

describe("AgentAnimator", () => {
  it("maps Working to typing", () => {
    expect(AgentAnimator.getAnimationName(AgentState.Working)).toBe("typing");
  });
  it("maps Walking to walking", () => {
    expect(AgentAnimator.getAnimationName(AgentState.Walking)).toBe("walking");
  });
  it("maps Thinking to thinking", () => {
    expect(AgentAnimator.getAnimationName(AgentState.Thinking)).toBe("thinking");
  });
  it("maps Reading to reading", () => {
    expect(AgentAnimator.getAnimationName(AgentState.Reading)).toBe("reading");
  });
  it("maps Communicating to talking", () => {
    expect(AgentAnimator.getAnimationName(AgentState.Communicating)).toBe("talking");
  });
  it("maps Idle to idle", () => {
    expect(AgentAnimator.getAnimationName(AgentState.Idle)).toBe("idle");
  });
  it("maps WaitingForInput to idle", () => {
    expect(AgentAnimator.getAnimationName(AgentState.WaitingForInput)).toBe("idle");
  });
  it("maps RunningCommand to typing", () => {
    expect(AgentAnimator.getAnimationName(AgentState.RunningCommand)).toBe("typing");
  });
  it("maps Searching to reading", () => {
    expect(AgentAnimator.getAnimationName(AgentState.Searching)).toBe("reading");
  });
  it("maps Browsing to typing", () => {
    expect(AgentAnimator.getAnimationName(AgentState.Browsing)).toBe("typing");
  });
  it("maps Filing to typing", () => {
    expect(AgentAnimator.getAnimationName(AgentState.Filing)).toBe("typing");
  });
});
