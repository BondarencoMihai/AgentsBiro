import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/index.ts"],
  format: ["esm"],
  dts: true,
  clean: true,
  external: ["react", "react-dom", "@xterm/xterm", "@xterm/addon-fit"],
  esbuildOptions(options) {
    options.jsx = "automatic";
  },
});
