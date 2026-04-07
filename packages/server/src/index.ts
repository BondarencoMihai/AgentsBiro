import { createServer } from "./server.js";
import { DEFAULT_PORT } from "@agentsbiro/shared";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const args = process.argv.slice(2);

function getArg(flag: string): string | undefined {
  const idx = args.indexOf(flag);
  return idx !== -1 ? args[idx + 1] : undefined;
}

const port = Number(getArg("--port")) || DEFAULT_PORT;
const projectPath = getArg("--project") || process.cwd();

const __dirname = dirname(fileURLToPath(import.meta.url));
const clientDistPath = resolve(__dirname, "../../client/dist");

async function main() {
  const server = await createServer({ port, projectPath, clientDistPath });
  console.log(`AgentsBiro running at http://localhost:${server.port}`);
  console.log(`Project: ${projectPath}`);

  try {
    const open = await import("open");
    await open.default(`http://localhost:${server.port}`);
  } catch {
    // open is optional
  }

  process.on("SIGINT", async () => {
    console.log("\nShutting down...");
    await server.close();
    process.exit(0);
  });
}

main().catch(console.error);
