import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/typing-test";
import Client from "./client";

const page = defineToolPage({ id: "typing-test", Client, content });

export const metadata = page.metadata;
export default page.Page;
