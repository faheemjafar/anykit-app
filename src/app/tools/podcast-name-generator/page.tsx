import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/podcast-name-generator";
import Client from "./client";

const page = defineToolPage({ id: "podcast-name-generator", Client, content });

export const metadata = page.metadata;
export default page.Page;
