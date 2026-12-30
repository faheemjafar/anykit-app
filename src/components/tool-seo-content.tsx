import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getCategory, getToolById, getToolsByCategory, type Tool, type ToolId } from "@/lib/tools";
import type { ToolContent } from "@/content/tools/types";
import { FaqList } from "@/components/site/faq-list";
import { LinkPill } from "@/components/site/link-pill";
import { SectionHeader } from "@/components/site/section-header";
import { Button } from "@/components/ui/button";
import { SeoDisclosure } from "@/components/seo-disclosure";

interface ToolSeoContentProps {
  toolId: ToolId;
  content?: ToolContent;
}

function pickRelated(toolId: ToolId, explicit: ToolId[] = []): Tool[] {
  const tool = getToolById(toolId);
  const fromExplicit = explicit.filter((id) => id !== toolId).map((id) => getToolById(id));
  if (fromExplicit.length >= 4) return fromExplicit.slice(0, 6);
  const sameCategory = getToolsByCategory(tool.category).filter((t) => t.id !== toolId && !fromExplicit.some((e) => e.id === t.id));
  return [...fromExplicit, ...sameCategory].slice(0, 6);
}

// Server-rendered, crawlable content block shown under every tool workspace.
// Rich sections come from src/content/tools/<id>.ts; related-tool links are
// always rendered so each page has unique internal linking even without prose.
export function ToolSeoContent({ toolId, content }: ToolSeoContentProps) {
  const tool = getToolById(toolId);
  const category = getCategory(tool.category);
  const related = pickRelated(toolId, content?.related);

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-6 pb-10 space-y-5">
      {related.length > 0 && (
        <section className="space-y-2" aria-labelledby="related-tools-heading">
          <SectionHeader
            id="related-tools-heading"
            title="Related tools"
            action={
              <Button asChild variant="ghost" size="xs" className="text-muted-foreground">
                <Link href={`/category/${category.id}`}>
                  All {category.name} <ArrowRight />
                </Link>
              </Button>
            }
          />
          <ul className="flex flex-wrap gap-1.5">
            {related.map((t) => (
              <li key={t.id}>
                <LinkPill href={t.path} icon={t.icon} category={t.category}>
                  {t.name}
                </LinkPill>
              </li>
            ))}
          </ul>
        </section>
      )}

      {content && (
        <SeoDisclosure title={`About the ${tool.name}`}>
          <article className="space-y-8 max-w-3xl">
            <p className="text-sm text-muted-foreground leading-relaxed">{content.intro}</p>

            {content.sections.map((section) => (
              <section key={section.heading} className="space-y-2">
                <h3 className="text-sm font-semibold tracking-tight">{section.heading}</h3>
                {section.paragraphs?.map((p, i) => (
                  <p key={i} className="text-sm text-muted-foreground leading-relaxed">
                    {p}
                  </p>
                ))}
                {section.bullets && (
                  <ul className="list-disc pl-5 space-y-1 text-sm text-muted-foreground leading-relaxed">
                    {section.bullets.map((b, i) => (
                      <li key={i}>{b}</li>
                    ))}
                  </ul>
                )}
              </section>
            ))}

            {content.howTo.length > 0 && (
              <section className="space-y-2">
                <h3 className="text-sm font-semibold tracking-tight">How to use the {tool.name}</h3>
                <ol className="space-y-2">
                  {content.howTo.map((step, i) => (
                    <li key={i} className="flex gap-3 text-sm leading-relaxed">
                      <span className="shrink-0 w-5 h-5 rounded-sm bg-muted text-foreground text-[11px] font-semibold flex items-center justify-center mt-0.5 tabular-nums">
                        {i + 1}
                      </span>
                      <span>
                        <span className="font-medium">{step.name}.</span>{" "}
                        <span className="text-muted-foreground">{step.text}</span>
                      </span>
                    </li>
                  ))}
                </ol>
              </section>
            )}

            {content.faqs.length > 0 && (
              <section className="space-y-2">
                <h3 className="text-sm font-semibold tracking-tight">Frequently asked questions</h3>
                <FaqList faqs={content.faqs} />
              </section>
            )}
          </article>
        </SeoDisclosure>
      )}
    </div>
  );
}
