import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/json-schema";
import Client from "./client";

const page = defineToolPage({ id: "json-schema", Client, content });

export const metadata = page.metadata;
export default page.Page;
