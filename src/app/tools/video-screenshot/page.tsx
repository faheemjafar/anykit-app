import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/video-screenshot";
import Client from "./client";

const page = defineToolPage({ id: "video-screenshot", Client, content });

export const metadata = page.metadata;
export default page.Page;
