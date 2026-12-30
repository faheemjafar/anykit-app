import type { IconName } from "@/components/lucide-icon";

export interface ToolDefinition<Id extends string = string, Group extends string = string> {
  /** URL slug and folder name under src/app/tools. */
  id: Id;
  name: string;
  description: string;
  icon: IconName;
  /** One of the category's `groups`; anything ungrouped is listed under "Other". */
  group?: Group;
  tags?: readonly string[];
}

export interface CategoryDefinition<Id extends string = string, ToolId extends string = string, Group extends string = string> {
  id: Id;
  name: string;
  /** Short label for dense UI (rail tooltips, chips). */
  short: string;
  description: string;
  icon: IconName;
  /** OKLCH hue used to tint this category's icon chip (see .cat-chip). */
  hue: number;
  /** Sub-section names in display order. */
  groups?: readonly Group[];
  tools: readonly ToolDefinition<ToolId, NoInfer<Group>>[];
}

/** Identity helper that type-checks a category while keeping its ids as literal types. */
export function defineCategory<const Id extends string, const ToolId extends string, const Group extends string = never>(
  category: CategoryDefinition<Id, ToolId, Group>
) {
  return category;
}
