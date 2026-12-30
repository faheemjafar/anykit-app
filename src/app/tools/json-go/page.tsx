import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/json-go";
import Client from "./client";

const page = defineToolPage({ id: "json-go", Client, content });

export const metadata = page.metadata;
export default page.Page;
