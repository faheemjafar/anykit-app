import type React from "react";
import type { CategoryDefinition, ToolDefinition } from "./define";
import { registry } from "./registry";

export type CategoryId = (typeof registry)[number]["id"];
export type ToolId = (typeof registry)[number]["tools"][number]["id"];

export interface Tool extends ToolDefinition<ToolId> {
  category: CategoryId;
  path: string;
}

export type Category = Omit<CategoryDefinition<CategoryId>, "tools">;

export interface Subgroup {
  id: string;
  name: string;
  tools: Tool[];
}

/** Categories with this many tools or fewer render as one list instead of sub-sections. */
const MAX_UNGROUPED_TOOLS = 8;

export const categories: readonly Category[] = registry;

export const tools: readonly Tool[] = registry.flatMap((category) =>
  category.tools.map((tool) => ({ ...tool, category: category.id, path: `/tools/${tool.id}` }))
);

const categoriesById = new Map<string, Category>(categories.map((c) => [c.id, c]));
const toolsById = new Map<string, Tool>(tools.map((t) => [t.id, t]));
const toolsByCategory = new Map<string, Tool[]>(categories.map((c) => [c.id, tools.filter((t) => t.category === c.id)]));

/** Known ids always resolve; arbitrary strings (URLs, localStorage) may not. */
export function getCategory(id: CategoryId): Category;
export function getCategory(id: string): Category | undefined;
export function getCategory(id: string): Category | undefined {
  return categoriesById.get(id);
}

export function getToolById(id: ToolId): Tool;
export function getToolById(id: string): Tool | undefined;
export function getToolById(id: string): Tool | undefined {
  return toolsById.get(id);
}

export function getToolsByCategory(categoryId: string): Tool[] {
  return toolsByCategory.get(categoryId) ?? [];
}

/** Tools whose name, description or tags contain the query; an empty query keeps them all. */
export function filterTools(list: readonly Tool[], query: string): Tool[] {
  const q = query.trim().toLowerCase();
  return list.filter((tool) => [tool.name, tool.description, ...(tool.tags ?? [])].some((text) => text.toLowerCase().includes(q)));
}

/** Inline style that tints `.cat-chip` elements with the category hue. */
export function categoryStyle(category?: Category | CategoryId): React.CSSProperties {
  const cat = typeof category === "string" ? getCategory(category) : category;
  return { "--cat-h": cat?.hue ?? 190 } as React.CSSProperties;
}

const slugifyGroup = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Splits a category into its declared groups; small or ungrouped categories return a single "All Tools" group. */
export function getSubgroups(categoryId: string): Subgroup[] {
  const categoryTools = getToolsByCategory(categoryId);
  const groups = getCategory(categoryId)?.groups;

  if (!groups || categoryTools.length <= MAX_UNGROUPED_TOOLS) {
    return [{ id: "all", name: "All Tools", tools: categoryTools }];
  }

  return [...new Set([...groups, "Other"])]
    .map((name) => ({ id: slugifyGroup(name), name, tools: categoryTools.filter((t) => (t.group ?? "Other") === name) }))
    .filter((group) => group.tools.length > 0);
}
