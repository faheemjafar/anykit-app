// Lets plain Node load the app's TypeScript registry: resolves "@/…" and extensionless imports.
import { existsSync, statSync } from "node:fs";
import { registerHooks } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

export const root = fileURLToPath(new URL("..", import.meta.url));

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (context.parentURL?.includes("/node_modules/")) return nextResolve(specifier, context);
    const isAlias = specifier.startsWith("@/");
    if (!isAlias && !specifier.startsWith(".")) return nextResolve(specifier, context);
    const base = isAlias ? `${root}src/${specifier.slice(2)}` : fileURLToPath(new URL(specifier, context.parentURL));
    const file = [base, `${base}.ts`, `${base}/index.ts`].find((path) => existsSync(path) && statSync(path).isFile());
    if (!file) return nextResolve(specifier, context);
    const resolved = nextResolve(pathToFileURL(file).href, context);
    return file.endsWith(".ts") ? { ...resolved, format: "module-typescript" } : resolved;
  },
});
