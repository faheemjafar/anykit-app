import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/audio-metadata-editor";
import Client from "./client";

const page = defineToolPage({ id: "audio-metadata-editor", Client, content });

export const metadata = page.metadata;
export default page.Page;
