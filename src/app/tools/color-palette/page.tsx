import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/color-palette";
import Client from "./client";

const page = defineToolPage({ id: "color-palette", Client, content });

export const metadata = page.metadata;
export default page.Page;
