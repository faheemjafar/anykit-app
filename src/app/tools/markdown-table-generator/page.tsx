import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/markdown-table-generator";
import Client from "./client";

const page = defineToolPage({ id: "markdown-table-generator", Client, content });

export const metadata = page.metadata;
export default page.Page;
