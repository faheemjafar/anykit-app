import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { categories, getCategory, getToolsByCategory, getToolById } from "@/lib/tools";
import { generateCategoryMetadata, generateCategoryJsonLd } from "@/lib/seo";
import { categoryContent } from "@/content/categories";
import { JsonLd } from "@/components/json-ld";
import { CategoryBrowser } from "@/components/category-browser";
import { FaqList } from "@/components/site/faq-list";
import { IconChip } from "@/components/site/icon-chip";
import { LinkPill } from "@/components/site/link-pill";
import { PageHeader } from "@/components/site/page-header";
import { SectionHeader } from "@/components/site/section-header";

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateStaticParams() {
  return categories.map((c) => ({ id: c.id }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const category = getCategory(id);
  return category ? generateCategoryMetadata(category.id) : { title: "Category Not Found" };
}

export default async function CategoryPage({ params }: PageProps) {
  const { id } = await params;
  const category = getCategory(id);
  if (!category) notFound();

  const categoryTools = getToolsByCategory(id);
  const jsonLd = generateCategoryJsonLd(category.id);
  const content = categoryContent[category.id];
  const featured = content.featured.map((tid) => getToolById(tid));

  return (
    <div className="px-4 md:px-6 py-6 md:py-8 max-w-[1400px] mx-auto space-y-6">
      <JsonLd data={jsonLd} />

      {/* Header */}
      <PageHeader
        icon={<IconChip icon={category.icon} category={category.id} size="xl" />}
        title={category.name}
        meta={`${categoryTools.length} tools`}
        description={content.tagline}
      />

      {featured.length > 0 && (
        <ul className="flex flex-wrap gap-1.5" aria-label={`Popular ${category.name}`}>
          {featured.map((t) => (
            <li key={t.id}>
              <LinkPill href={t.path} icon={t.icon} category={t.category}>
                {t.name}
              </LinkPill>
            </li>
          ))}
        </ul>
      )}

      <CategoryBrowser categoryId={category.id} tools={categoryTools} />

      {/* SEO prose below the tools */}
      {(content?.intro?.length || content?.faqs?.length) ? (
        <section className="pt-6 border-t border-border grid gap-8 lg:grid-cols-[1.2fr_1fr]">
          {content?.intro && content.intro.length > 0 && (
            <div className="space-y-3 max-w-2xl">
              <h2 className="text-base font-semibold tracking-tight">About {category.name.toLowerCase()}</h2>
              {content.intro.map((para, i) => (
                <p key={i} className="text-sm text-muted-foreground leading-relaxed">
                  {para}
                </p>
              ))}
            </div>
          )}
          {content?.faqs && content.faqs.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-base font-semibold tracking-tight">Frequently asked questions</h2>
              <FaqList faqs={content.faqs} />
            </div>
          )}
        </section>
      ) : null}

      <nav className="pt-4 border-t border-border space-y-2" aria-label="Other categories">
        <SectionHeader title="Other categories" />
        <div className="flex flex-wrap gap-1.5">
          {categories
            .filter((c) => c.id !== id)
            .map((c) => (
              <LinkPill key={c.id} href={`/category/${c.id}`} icon={c.icon} category={c.id}>
                {c.name}
              </LinkPill>
            ))}
        </div>
      </nav>
    </div>
  );
}
