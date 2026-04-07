import * as pty from "@homebridge/node-pty-prebuilt-multiarch";
import { randomUUID } from "node:crypto";

interface PtyProcess {
  pty: pty.IPty;
  dataListeners: Array<(data: string) => void>;
  exitListeners: Array<(code: number) => void>;
}

export class PtyManager {
  private processes = new Map<string, PtyProcess>();

  spawn(
    command: string,
    args: string[],
    options: { cwd: string; cols?: number; rows?: number },
  ): string {
    const id = randomUUID();
    const proc = pty.spawn(command, args, {
      name: "xterm-256color",
      cols: options.cols ?? 80,
      rows: options.rows ?? 24,
      cwd: options.cwd,
      env: process.env as Record<string, string>,
    });

    const entry: PtyProcess = {
      pty: proc,
      dataListeners: [],
      exitListeners: [],
    };

    proc.onData((data) => {
      for (const listener of entry.dataListeners) {
        listener(data);
      }
    });

    proc.onExit(({ exitCode }) => {
      for (const listener of entry.exitListeners) {
        listener(exitCode);
      }
      this.processes.delete(id);
    });

    this.processes.set(id, entry);
    return id;
  }

  write(id: string, data: string): void {
    const entry = this.get(id);
    entry.pty.write(data);
  }

  resize(id: string, cols: number, rows: number): void {
    const entry = this.get(id);
    entry.pty.resize(cols, rows);
  }

  onData(id: string, callback: (data: string) => void): void {
    const entry = this.get(id);
    entry.dataListeners.push(callback);
  }

  onExit(id: string, callback: (code: number) => void): void {
    const entry = this.get(id);
    entry.exitListeners.push(callback);
  }

  destroy(id: string): void {
    const entry = this.processes.get(id);
    if (entry) {
      entry.pty.kill();
      this.processes.delete(id);
    }
  }

  destroyAll(): void {
    for (const id of [...this.processes.keys()]) {
      this.destroy(id);
    }
  }

  list(): string[] {
    return [...this.processes.keys()];
  }

  private get(id: string): PtyProcess {
    const entry = this.processes.get(id);
    if (!entry) throw new Error(`No PTY process with id: ${id}`);
    return entry;
  }
}
