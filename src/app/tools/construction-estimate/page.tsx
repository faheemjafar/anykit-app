import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/construction-estimate";
import Client from "./client";

const page = defineToolPage({ id: "construction-estimate", Client, content });

export const metadata = page.metadata;
export default page.Page;
