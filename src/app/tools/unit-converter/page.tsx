import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/unit-converter";
import Client from "./client";

const page = defineToolPage({ id: "unit-converter", Client, content });

export const metadata = page.metadata;
export default page.Page;
