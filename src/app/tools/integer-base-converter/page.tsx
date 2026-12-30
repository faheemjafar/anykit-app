import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/integer-base-converter";
import Client from "./client";

const page = defineToolPage({ id: "integer-base-converter", Client, content });

export const metadata = page.metadata;
export default page.Page;
