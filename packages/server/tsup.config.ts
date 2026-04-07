import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/index.ts"],
  format: ["esm"],
  dts: true,
  clean: true,
  external: ["node-pty", "@homebridge/node-pty-prebuilt-multiarch"],
});
