import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/color-temperature";
import Client from "./client";

const page = defineToolPage({ id: "color-temperature", Client, content });

export const metadata = page.metadata;
export default page.Page;
