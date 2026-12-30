import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/scanner-effect";
import Client from "./client";

const page = defineToolPage({ id: "scanner-effect", Client, content });

export const metadata = page.metadata;
export default page.Page;
