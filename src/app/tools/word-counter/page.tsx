import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/word-counter";
import Client from "./client";

const page = defineToolPage({ id: "word-counter", Client, content });

export const metadata = page.metadata;
export default page.Page;
