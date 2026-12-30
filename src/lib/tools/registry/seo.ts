import { defineCategory } from "../define";

export const seo = defineCategory({
  id: "seo",
  name: "SEO Tools",
  short: "SEO",
  description: "Free online SEO tools — meta tag generator, Open Graph builder, robots.txt generator, XML sitemap creator, FAQ schema generator, keyword analyzer, URL slug generator, and more.",
  icon: "Search",
  hue: 200,
  tools: [
    {
      id: "meta-tag-generator",
      name: "Meta Tag Generator",
      description: "Generate SEO and social media meta tags",
      icon: "Share2",
      tags: ["seo", "meta", "og", "twitter", "social", "meta tag generator", "seo meta tags", "open graph generator", "online meta tag tool"],
    },
    {
      id: "faq-schema",
      name: "FAQ Schema Generator",
      description: "Create JSON-LD FAQ schema to get rich snippets in Google search results",
      icon: "HelpCircle",
      tags: ["faq schema", "json-ld", "rich snippets", "seo schema", "structured data", "google faq", "schema generator"],
    },
    {
      id: "keywords",
      name: "Keywords Extractor & Analyzer",
      description: "Extract important terms and analyze keyword density for content optimization",
      icon: "Search",
      tags: ["keyword density", "seo analysis", "keyword extractor", "content optimization", "seo keywords", "keyword tool", "content analysis"],
    },
    {
      id: "opengraph",
      name: "Open Graph Generator",
      description: "Create social media preview tags for Facebook, Twitter, and LinkedIn",
      icon: "Share2",
      tags: ["open graph", "og tags", "social media", "facebook preview", "twitter card", "linkedin preview", "social sharing"],
    },
    {
      id: "robots",
      name: "Robots.txt Generator",
      description: "Define crawling policies and control search engine access to your website",
      icon: "Bot",
      tags: ["robots.txt", "crawler", "seo", "search engine", "crawl policy", "block bots", "website indexing"],
    },
    {
      id: "sitemap",
      name: "XML Sitemap Generator",
      description: "Create valid XML sitemaps to help search engines discover and index your website pages",
      icon: "Network",
      tags: ["sitemap", "xml sitemap", "seo", "sitemap generator", "google sitemap", "search engine", "website index"],
    },
  ],
});
