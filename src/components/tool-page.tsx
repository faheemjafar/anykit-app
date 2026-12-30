import type { ComponentType } from "react";
import type { ToolContent } from "@/content/tools/types";
import { JsonLd } from "@/components/json-ld";
import { ToolLayout } from "@/components/tool-layout";
import { ToolSeoContent } from "@/components/tool-seo-content";
import { generateToolJsonLd, generateToolMetadata } from "@/lib/seo";
import type { ToolId } from "@/lib/tools";

interface ToolPageDefinition {
  id: ToolId;
  Client: ComponentType;
  /** Guide content from src/content/tools/<id>.ts. */
  content?: ToolContent;
}

/** Builds a tool route's metadata and page: structured data, the tool inside the shared layout, then its guide. */
export function defineToolPage({ id, Client, content }: ToolPageDefinition) {
  return {
    metadata: generateToolMetadata(id, content),
    Page: function ToolPage() {
      return (
        <>
          <JsonLd data={generateToolJsonLd(id, content)} />
          <ToolLayout toolId={id}>
            <Client />
          </ToolLayout>
          <ToolSeoContent toolId={id} content={content} />
        </>
      );
    },
  };
}
