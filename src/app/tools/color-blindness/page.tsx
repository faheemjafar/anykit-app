import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/color-blindness";
import Client from "./client";

const page = defineToolPage({ id: "color-blindness", Client, content });

export const metadata = page.metadata;
export default page.Page;
