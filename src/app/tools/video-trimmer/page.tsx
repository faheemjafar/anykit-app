import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/video-trimmer";
import Client from "./client";

const page = defineToolPage({ id: "video-trimmer", Client, content });

export const metadata = page.metadata;
export default page.Page;
