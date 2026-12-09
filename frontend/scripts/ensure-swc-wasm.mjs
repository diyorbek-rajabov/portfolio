/**
 * Some Windows machines block Next.js' native SWC binary (Smart App Control /
 * Application Control). Next then falls back to WebAssembly, but only looks for
 * it in `node_modules/next/wasm`. Copy the installed package there so the
 * fallback works offline. On machines where the native binary loads, this is unused.
 */
import { cpSync, existsSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

const require = createRequire(import.meta.url);

try {
  const source = dirname(require.resolve("@next/swc-wasm-nodejs/package.json"));
  const nextDir = dirname(require.resolve("next/package.json"));
  const target = join(nextDir, "wasm", "@next", "swc-wasm-nodejs");
  if (!existsSync(join(target, "wasm.js"))) {
    cpSync(source, target, { recursive: true });
    console.log("[ensure-swc-wasm] WebAssembly SWC fallback prepared.");
  }
} catch {
  // Optional: the wasm package is not installed (e.g. production installs).
}
