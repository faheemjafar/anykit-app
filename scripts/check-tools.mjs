// Cross-checks the tool registry against the files on disk (what TypeScript can't see).
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { root } from "./resolve-src.mjs";

const { tools, categories } = await import("../src/lib/tools/index.ts");
const problems = [];
const seen = new Set();

for (const { id, group, category } of tools) {
  if (seen.has(id)) problems.push(`${id}: registered more than once`);
  seen.add(id);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) problems.push(`${id}: id must be kebab-case`);
  if (!group && categories.find((c) => c.id === category).groups) problems.push(`${id}: missing group`);

  const dir = `${root}src/app/tools/${id}`;
  if (!existsSync(`${dir}/page.tsx`)) {
    problems.push(`${id}: registered but src/app/tools/${id}/page.tsx is missing`);
    continue;
  }
  const page = readFileSync(`${dir}/page.tsx`, "utf8");
  if (!page.includes(`id: "${id}"`)) problems.push(`${id}: page.tsx is defined with a different id`);
  if (existsSync(`${root}src/content/tools/${id}.ts`) && !page.includes(`"@/content/tools/${id}"`)) {
    problems.push(`${id}: guide content exists but page.tsx doesn't import it`);
  }
  const layoutIds = [...readFileSync(`${dir}/client.tsx`, "utf8").matchAll(/<ToolLayout toolId="([^"]+)"/g)].map((m) => m[1]);
  if (!layoutIds.length || layoutIds.some((x) => x !== id)) problems.push(`${id}: client.tsx must render <ToolLayout toolId="${id}">`);
}

for (const dir of readdirSync(`${root}src/app/tools`)) {
  if (existsSync(`${root}src/app/tools/${dir}/page.tsx`) && !seen.has(dir)) problems.push(`${dir}: has a page but isn't in the registry`);
}
for (const file of readdirSync(`${root}src/content/tools`)) {
  const id = file.replace(/\.ts$/, "");
  if (id !== "types" && !seen.has(id)) problems.push(`${id}: has guide content but isn't in the registry`);
}

if (problems.length) {
  console.error(`${problems.length} tool registry problem(s):\n${problems.map((p) => `  - ${p}`).join("\n")}`);
  process.exit(1);
}
console.log(`${tools.length} tools in ${categories.length} categories: registry, pages and content are in sync.`);
