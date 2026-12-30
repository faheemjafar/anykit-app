import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/keywords";
import Client from "./client";

const page = defineToolPage({ id: "keywords", Client, content });

export const metadata = page.metadata;
export default page.Page;
