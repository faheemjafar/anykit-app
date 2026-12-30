import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/base64-image-to-file";
import Client from "./client";

const page = defineToolPage({ id: "base64-image-to-file", Client, content });

export const metadata = page.metadata;
export default page.Page;
