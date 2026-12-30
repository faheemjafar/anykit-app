import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/audio-equalizer";
import Client from "./client";

const page = defineToolPage({ id: "audio-equalizer", Client, content });

export const metadata = page.metadata;
export default page.Page;
