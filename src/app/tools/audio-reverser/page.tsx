import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/audio-reverser";
import Client from "./client";

const page = defineToolPage({ id: "audio-reverser", Client, content });

export const metadata = page.metadata;
export default page.Page;
