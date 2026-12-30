import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/mute-video";
import Client from "./client";

const page = defineToolPage({ id: "mute-video", Client, content });

export const metadata = page.metadata;
export default page.Page;
