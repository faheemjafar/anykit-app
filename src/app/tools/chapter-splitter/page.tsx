import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/chapter-splitter";
import Client from "./client";

const page = defineToolPage({ id: "chapter-splitter", Client, content });

export const metadata = page.metadata;
export default page.Page;
