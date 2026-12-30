import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/crop-pdf";
import Client from "./client";

const page = defineToolPage({ id: "crop-pdf", Client, content });

export const metadata = page.metadata;
export default page.Page;
