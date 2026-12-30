import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/slugify";
import Client from "./client";

const page = defineToolPage({ id: "slugify", Client, content });

export const metadata = page.metadata;
export default page.Page;
