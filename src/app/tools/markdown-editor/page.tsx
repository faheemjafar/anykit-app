import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/markdown-editor";
import Client from "./client";

const page = defineToolPage({ id: "markdown-editor", Client, content });

export const metadata = page.metadata;
export default page.Page;
