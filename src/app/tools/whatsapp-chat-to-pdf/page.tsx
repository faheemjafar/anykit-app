import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/whatsapp-chat-to-pdf";
import Client from "./client";

const page = defineToolPage({ id: "whatsapp-chat-to-pdf", Client, content });

export const metadata = page.metadata;
export default page.Page;
