import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/text-to-speech";
import Client from "./client";

const page = defineToolPage({ id: "text-to-speech", Client, content });

export const metadata = page.metadata;
export default page.Page;
