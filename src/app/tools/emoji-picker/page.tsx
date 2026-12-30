import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/emoji-picker";
import Client from "./client";

const page = defineToolPage({ id: "emoji-picker", Client, content });

export const metadata = page.metadata;
export default page.Page;
