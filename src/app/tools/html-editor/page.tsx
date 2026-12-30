import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/html-editor";
import Client from "./client";

const page = defineToolPage({ id: "html-editor", Client, content });

export const metadata = page.metadata;
export default page.Page;
