import type { Metadata } from "next";
import { getCategory, getToolById, getToolsByCategory, type CategoryId, type ToolId } from "@/lib/tools";
import type { ToolContent } from "@/content/tools/types";
import { categoryContent } from "@/content/categories";

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "https://anykit.app";

// Near-duplicate tools that split ranking signals. The secondary (key) points
// its canonical at the primary (value) and is left out of the sitemap so Google
// consolidates the two URLs instead of choosing between them.
export const CANONICAL_TOOL: Partial<Record<ToolId, ToolId>> = {};

export function getCanonicalToolId(toolId: ToolId): ToolId {
  return CANONICAL_TOOL[toolId] ?? toolId;
}

export function generateToolMetadata(toolId: ToolId, content?: ToolContent): Metadata {
  const tool = getToolById(toolId);
  const canonicalTool = getToolById(getCanonicalToolId(toolId));
  const { titleSuffix } = categoryContent[tool.category];
  const title = content?.seoTitle ?? `${tool.name} - Free Online ${titleSuffix}`;
  const descBase = tool.description.replace(/\.$/, "");
  const description =
    content?.seoDescription ?? `${descBase}. Free ${titleSuffix.toLowerCase()} that runs in your browser — no upload, no sign-up, instant results.`;
  const enhancedKeywords = [
    ...(tool.tags || []),
    "free online tool",
    "browser based",
    "no signup",
    "privacy first",
    titleSuffix.toLowerCase(),
  ];

  return {
    title,
    description,
    keywords: enhancedKeywords,
    alternates: {
      canonical: `${BASE_URL}${canonicalTool.path}`,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    appleWebApp: {
      capable: true,
      statusBarStyle: "default",
      title: tool.name,
    },
    openGraph: {
      title,
      description,
      url: `${BASE_URL}${tool.path}`,
      siteName: "AnyKit App",
      type: "website",
      images: [{ url: `/og/tool/${tool.id}.png`, width: 1200, height: 630, alt: `${tool.name} — free online tool on AnyKit App` }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [`/og/tool/${tool.id}.png`],
    },
  };
}

export function generateToolJsonLd(toolId: ToolId, content?: ToolContent) {
  const tool = getToolById(toolId);
  const category = getCategory(tool.category);
  const url = `${BASE_URL}${getToolById(getCanonicalToolId(toolId)).path}`;

  const graph: Record<string, unknown>[] = [
    {
      "@type": "WebApplication",
      "@id": `${url}#app`,
      name: tool.name,
      description: content?.seoDescription ?? tool.description,
      url,
      applicationCategory: category.name,
      operatingSystem: "Any",
      browserRequirements: "Requires JavaScript",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      isPartOf: { "@type": "WebSite", name: "AnyKit App", url: BASE_URL },
      publisher: { "@type": "Organization", name: "AnyKit App", url: BASE_URL },
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${url}#breadcrumb`,
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: BASE_URL,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: category.name,
          item: `${BASE_URL}/category/${category.id}`,
        },
        {
          "@type": "ListItem",
          position: 3,
          name: tool.name,
          item: url,
        },
      ],
    },
  ];

  if (content?.faqs.length) {
    graph.push({
      "@type": "FAQPage",
      "@id": `${url}#faq`,
      mainEntity: content.faqs.map((f) => ({
        "@type": "Question",
        name: f.question,
        acceptedAnswer: { "@type": "Answer", text: f.answer },
      })),
    });
  }

  if (content?.howTo.length) {
    graph.push({
      "@type": "HowTo",
      "@id": `${url}#howto`,
      name: `How to use the ${tool.name}`,
      description: content.intro,
      totalTime: "PT1M",
      tool: { "@type": "HowToTool", name: tool.name },
      step: content.howTo.map((s, i) => ({
        "@type": "HowToStep",
        position: i + 1,
        name: s.name,
        text: s.text,
        url: `${url}#step-${i + 1}`,
      })),
    });
  }

  return { "@context": "https://schema.org", "@graph": graph };
}

export function generateCategoryJsonLd(categoryId: CategoryId) {
  const category = getCategory(categoryId);
  const content = categoryContent[categoryId];
  const url = `${BASE_URL}/category/${category.id}`;
  const categoryTools = getToolsByCategory(categoryId);

  const graph: Record<string, unknown>[] = [
    {
      "@type": "CollectionPage",
      "@id": `${url}#page`,
      name: `${category.name} - Free Online Tools`,
      description: content.tagline,
      url,
      isPartOf: { "@type": "WebSite", name: "AnyKit App", url: BASE_URL },
      mainEntity: {
        "@type": "ItemList",
        numberOfItems: categoryTools.length,
        itemListElement: categoryTools.map((t, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: t.name,
          url: `${BASE_URL}${t.path}`,
        })),
      },
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${url}#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: BASE_URL },
        { "@type": "ListItem", position: 2, name: category.name, item: url },
      ],
    },
  ];

  if (content.faqs.length) {
    graph.push({
      "@type": "FAQPage",
      "@id": `${url}#faq`,
      mainEntity: content.faqs.map((f) => ({
        "@type": "Question",
        name: f.question,
        acceptedAnswer: { "@type": "Answer", text: f.answer },
      })),
    });
  }

  return { "@context": "https://schema.org", "@graph": graph };
}

export function generateCategoryMetadata(categoryId: CategoryId): Metadata {
  const category = getCategory(categoryId);
  const content = categoryContent[categoryId];
  const toolCount = getToolsByCategory(categoryId).length;
  const description = `${content.tagline} Browse ${toolCount} free online ${category.name.toLowerCase()} on AnyKit App — private, browser-based, no sign-up.`;

  return {
    title: `${category.name} - ${toolCount} Free Online Tools`,
    description,
    keywords: [
      category.name.toLowerCase(),
      "free online tools",
      "developer tools",
      "utility tools",
      "web tools",
      "no signup",
      "browser based",
      "privacy first",
      ...content.keywords,
    ],
    alternates: { canonical: `/category/${categoryId}` },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    openGraph: {
      title: `${category.name} - ${toolCount} Free Online Tools | AnyKit App`,
      description,
      url: `/category/${categoryId}`,
      siteName: "AnyKit App",
      type: "website",
      images: [{ url: `/og/category/${categoryId}.png`, width: 1200, height: 630, alt: `${category.name} on AnyKit App` }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${category.name} - ${toolCount} Free Online Tools | AnyKit App`,
      description,
      images: [`/og/category/${categoryId}.png`],
    },
  };
}
