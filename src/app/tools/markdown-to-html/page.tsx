import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/markdown-to-html";
import Client from "./client";

const page = defineToolPage({ id: "markdown-to-html", Client, content });

export const metadata = page.metadata;
export default page.Page;
