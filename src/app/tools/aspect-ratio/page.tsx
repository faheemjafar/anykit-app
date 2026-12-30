import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/aspect-ratio";
import Client from "./client";

const page = defineToolPage({ id: "aspect-ratio", Client, content });

export const metadata = page.metadata;
export default page.Page;
