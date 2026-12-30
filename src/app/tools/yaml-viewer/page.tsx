import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/yaml-viewer";
import Client from "./client";

const page = defineToolPage({ id: "yaml-viewer", Client, content });

export const metadata = page.metadata;
export default page.Page;
