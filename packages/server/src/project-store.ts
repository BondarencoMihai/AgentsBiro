// packages/server/src/project-store.ts

import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join } from "node:path";

interface ProjectConfig {
  agents: Array<{ name: string; color: string; deskIndex: number }>;
  uiPreferences: { panelWidth: number };
}

const DEFAULT_CONFIG: ProjectConfig = {
  agents: [],
  uiPreferences: { panelWidth: 180 },
};

export class ProjectStore {
  private configPath: string;
  private config: ProjectConfig;

  constructor(projectPath: string) {
    const dir = join(projectPath, ".agentsbiro");
    this.configPath = join(dir, "config.json");

    if (!existsSync(dir)) {
      mkdirSync(dir, { recursive: true });
    }

    this.config = this.load();
  }

  private load(): ProjectConfig {
    try {
      const data = readFileSync(this.configPath, "utf-8");
      return { ...DEFAULT_CONFIG, ...JSON.parse(data) };
    } catch {
      return { ...DEFAULT_CONFIG };
    }
  }

  save(): void {
    writeFileSync(this.configPath, JSON.stringify(this.config, null, 2));
  }

  getConfig(): ProjectConfig {
    return this.config;
  }

  updatePreferences(prefs: Partial<ProjectConfig["uiPreferences"]>): void {
    this.config.uiPreferences = { ...this.config.uiPreferences, ...prefs };
    this.save();
  }

  saveAgentLayout(agents: ProjectConfig["agents"]): void {
    this.config.agents = agents;
    this.save();
  }
}
