import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/gif-to-video";
import Client from "./client";

const page = defineToolPage({ id: "gif-to-video", Client, content });

export const metadata = page.metadata;
export default page.Page;
