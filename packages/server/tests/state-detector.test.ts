import { describe, it, expect } from "vitest";
import { StateDetector } from "../src/state-detector.js";
import { AgentState, Zone } from "@agentsbiro/shared";

describe("StateDetector", () => {
  it("detects Edit tool call as Working", () => {
    const detector = new StateDetector();
    detector.feed('<invoke name="Edit">');
    expect(detector.state).toBe(AgentState.Working);
    expect(detector.zone).toBe(Zone.WorkArea);
  });

  it("detects Bash tool call as RunningCommand", () => {
    const detector = new StateDetector();
    detector.feed('<invoke name="Bash">');
    expect(detector.state).toBe(AgentState.RunningCommand);
    expect(detector.zone).toBe(Zone.WorkArea);
  });

  it("detects Read tool call as Reading", () => {
    const detector = new StateDetector();
    detector.feed('<invoke name="Read">');
    expect(detector.state).toBe(AgentState.Reading);
    expect(detector.zone).toBe(Zone.Library);
  });

  it("detects Grep tool call as Searching", () => {
    const detector = new StateDetector();
    detector.feed('<invoke name="Grep">');
    expect(detector.state).toBe(AgentState.Searching);
    expect(detector.zone).toBe(Zone.Library);
  });

  it("detects Glob tool call as Searching", () => {
    const detector = new StateDetector();
    detector.feed('<invoke name="Glob">');
    expect(detector.state).toBe(AgentState.Searching);
    expect(detector.zone).toBe(Zone.Library);
  });

  it("detects WebSearch as Browsing", () => {
    const detector = new StateDetector();
    detector.feed('<invoke name="WebSearch">');
    expect(detector.state).toBe(AgentState.Browsing);
    expect(detector.zone).toBe(Zone.BrowserStation);
  });

  it("detects WebFetch as Browsing", () => {
    const detector = new StateDetector();
    detector.feed('<invoke name="WebFetch">');
    expect(detector.state).toBe(AgentState.Browsing);
    expect(detector.zone).toBe(Zone.BrowserStation);
  });

  it("detects Write tool call as Filing", () => {
    const detector = new StateDetector();
    detector.feed('<invoke name="Write">');
    expect(detector.state).toBe(AgentState.Filing);
    expect(detector.zone).toBe(Zone.FilingCabinet);
  });

  it("detects waiting for input", () => {
    const detector = new StateDetector();
    detector.feed("Do you want to proceed? [Y/n]");
    expect(detector.state).toBe(AgentState.WaitingForInput);
    expect(detector.zone).toBe(Zone.BreakArea);
  });

  it("detects Agent tool call as Communicating", () => {
    const detector = new StateDetector();
    detector.feed('<invoke name="Agent">');
    expect(detector.state).toBe(AgentState.Communicating);
    expect(detector.zone).toBe(Zone.ConferenceRoom);
  });

  it("defaults to Thinking for plain text output", () => {
    const detector = new StateDetector();
    detector.feed("Let me analyze this code and think about the approach...");
    expect(detector.state).toBe(AgentState.Thinking);
    expect(detector.zone).toBe(Zone.Whiteboard);
  });

  it("becomes Idle after timeout with no input", () => {
    const detector = new StateDetector();
    detector.feed("some output");
    detector.checkIdle(Date.now() + 60_000);
    expect(detector.state).toBe(AgentState.Idle);
    expect(detector.zone).toBe(Zone.BreakArea);
  });

  it("does not become Idle before timeout", () => {
    const detector = new StateDetector();
    detector.feed("some output");
    detector.checkIdle(Date.now() + 10_000);
    expect(detector.state).not.toBe(AgentState.Idle);
  });
});
