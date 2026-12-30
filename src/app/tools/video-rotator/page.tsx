import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/video-rotator";
import Client from "./client";

const page = defineToolPage({ id: "video-rotator", Client, content });

export const metadata = page.metadata;
export default page.Page;
