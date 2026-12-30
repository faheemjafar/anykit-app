import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/url-parser";
import Client from "./client";

const page = defineToolPage({ id: "url-parser", Client, content });

export const metadata = page.metadata;
export default page.Page;
