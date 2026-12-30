import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/voice-isolator";
import Client from "./client";

const page = defineToolPage({ id: "voice-isolator", Client, content });

export const metadata = page.metadata;
export default page.Page;
