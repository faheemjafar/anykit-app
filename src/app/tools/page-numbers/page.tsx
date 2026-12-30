import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/page-numbers";
import Client from "./client";

const page = defineToolPage({ id: "page-numbers", Client, content });

export const metadata = page.metadata;
export default page.Page;
