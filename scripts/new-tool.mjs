// Scaffolds a tool: npm run new:tool -- <id> <category> "<Name>" ["<Group>"]
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { root } from "./resolve-src.mjs";

const { categories, getCategory, getToolById } = await import("../src/lib/tools/index.ts");

const fail = (message) => {
  console.error(message);
  process.exit(1);
};

const [id, categoryId, name, group] = process.argv.slice(2);
if (!id || !categoryId || !name) fail('Usage: npm run new:tool -- <id> <category> "<Name>" ["<Group>"]');
if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) fail(`"${id}" must be kebab-case.`);
if (getToolById(id) || existsSync(`${root}src/app/tools/${id}/page.tsx`)) fail(`"${id}" already exists.`);

const category = getCategory(categoryId);
if (!category) fail(`Unknown category "${categoryId}". Use one of: ${categories.map((c) => c.id).join(", ")}`);
if (category.groups && !category.groups.includes(group)) fail(`Pick a group for ${category.name}: ${category.groups.map((g) => `"${g}"`).join(", ")}`);
if (group && !category.groups) fail(`${category.name} has no groups; leave the group out.`);

const component = id.split("-").map((part) => part[0].toUpperCase() + part.slice(1)).join("").replace(/^(?=\d)/, "Tool");
const registryFile = `${root}src/lib/tools/registry/${categoryId}.ts`;
const registry = readFileSync(registryFile, "utf8");
const end = registry.lastIndexOf("  ],\n});");
if (end === -1) fail(`Couldn't find the end of the tools list in ${registryFile}.`);

const entry = `    {
      id: ${JSON.stringify(id)},
      name: ${JSON.stringify(name)},
      description: "TODO: one-line description",
${group ? `      group: ${JSON.stringify(group)},\n` : ""}      icon: ${JSON.stringify(category.icon)},
      tags: [],
    },
`;

const dir = `${root}src/app/tools/${id}`;
mkdirSync(dir, { recursive: true });
writeFileSync(registryFile, registry.slice(0, end) + entry + registry.slice(end));
writeFileSync(
  `${dir}/page.tsx`,
  `import { defineToolPage } from "@/components/tool-page";
import Client from "./client";

const page = defineToolPage({ id: "${id}", Client });

export const metadata = page.metadata;
export default page.Page;
`
);
writeFileSync(
  `${dir}/client.tsx`,
  `"use client";

import { ToolLayout } from "@/components/tool-layout";
import { ToolPanel } from "@/components/tool";

export default function ${component}() {
  return (
    <ToolLayout toolId="${id}">
      <ToolPanel bodyClassName="p-4">TODO</ToolPanel>
    </ToolLayout>
  );
}
`
);

console.log(`Created src/app/tools/${id}/ and registered it in src/lib/tools/registry/${categoryId}.ts.
Next: fill in the TODOs, pick an icon and tags, then run npm run check.`);
