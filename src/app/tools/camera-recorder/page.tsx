import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/camera-recorder";
import Client from "./client";

const page = defineToolPage({ id: "camera-recorder", Client, content });

export const metadata = page.metadata;
export default page.Page;
