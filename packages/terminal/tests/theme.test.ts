import { describe, it, expect } from "vitest";
import { terminalTheme } from "../src/theme.js";

describe("terminalTheme", () => {
  it("has background color", () => {
    expect(terminalTheme.background).toBeDefined();
    expect(terminalTheme.background).toMatch(/^#[0-9a-f]{6}$/i);
  });

  it("has foreground color", () => {
    expect(terminalTheme.foreground).toBeDefined();
  });

  it("has cursor color", () => {
    expect(terminalTheme.cursor).toBeDefined();
  });
});
