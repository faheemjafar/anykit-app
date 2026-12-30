import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/pdf-to-image";
import Client from "./client";

const page = defineToolPage({ id: "pdf-to-image", Client, content });

export const metadata = page.metadata;
export default page.Page;
