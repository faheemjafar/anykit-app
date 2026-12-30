import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/audio-trimmer";
import Client from "./client";

const page = defineToolPage({ id: "audio-trimmer", Client, content });

export const metadata = page.metadata;
export default page.Page;
