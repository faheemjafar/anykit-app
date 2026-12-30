import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/color-distance";
import Client from "./client";

const page = defineToolPage({ id: "color-distance", Client, content });

export const metadata = page.metadata;
export default page.Page;
