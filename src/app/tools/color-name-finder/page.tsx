import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/color-name-finder";
import Client from "./client";

const page = defineToolPage({ id: "color-name-finder", Client, content });

export const metadata = page.metadata;
export default page.Page;
