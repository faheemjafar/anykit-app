import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/compressor";
import Client from "./client";

const page = defineToolPage({ id: "compressor", Client, content });

export const metadata = page.metadata;
export default page.Page;
