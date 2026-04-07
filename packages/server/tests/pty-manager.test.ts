import { describe, it, expect, afterEach } from "vitest";
import { PtyManager } from "../src/pty-manager.js";

describe("PtyManager", () => {
  const manager = new PtyManager();

  afterEach(() => {
    manager.destroyAll();
  });

  it("spawns a process and returns an id", () => {
    const id = manager.spawn("echo", ["hello"], { cwd: "/tmp" });
    expect(typeof id).toBe("string");
    expect(id.length).toBeGreaterThan(0);
  });

  it("lists active processes", () => {
    const id = manager.spawn("sleep", ["10"], { cwd: "/tmp" });
    expect(manager.list()).toContain(id);
  });

  it("receives output via onData", async () => {
    const output: string[] = [];
    const id = manager.spawn("echo", ["test_output"], { cwd: "/tmp" });
    manager.onData(id, (data) => output.push(data));
    await new Promise((r) => setTimeout(r, 500));
    expect(output.join("")).toContain("test_output");
  });

  it("writes input to process", () => {
    const id = manager.spawn("cat", [], { cwd: "/tmp" });
    expect(() => manager.write(id, "hello\n")).not.toThrow();
    manager.destroy(id);
  });

  it("destroys a process", () => {
    const id = manager.spawn("sleep", ["60"], { cwd: "/tmp" });
    manager.destroy(id);
    expect(manager.list()).not.toContain(id);
  });

  it("resizes a process", () => {
    const id = manager.spawn("sleep", ["10"], { cwd: "/tmp" });
    expect(() => manager.resize(id, 120, 40)).not.toThrow();
    manager.destroy(id);
  });

  it("throws on unknown id", () => {
    expect(() => manager.write("nonexistent", "hi")).toThrow();
  });

  it("emits exit event when process ends", async () => {
    let exitCode: number | undefined;
    const id = manager.spawn("true", [], { cwd: "/tmp" });
    manager.onExit(id, (code) => { exitCode = code; });
    await new Promise((r) => setTimeout(r, 500));
    expect(exitCode).toBe(0);
  });
});
