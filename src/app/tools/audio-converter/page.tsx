import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/audio-converter";
import Client from "./client";

const page = defineToolPage({ id: "audio-converter", Client, content });

export const metadata = page.metadata;
export default page.Page;
