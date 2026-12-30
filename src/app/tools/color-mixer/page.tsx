import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/color-mixer";
import Client from "./client";

const page = defineToolPage({ id: "color-mixer", Client, content });

export const metadata = page.metadata;
export default page.Page;
