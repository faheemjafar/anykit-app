import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/color-converter";
import Client from "./client";

const page = defineToolPage({ id: "color-converter", Client, content });

export const metadata = page.metadata;
export default page.Page;
