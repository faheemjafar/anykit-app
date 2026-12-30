import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/screen-recorder";
import Client from "./client";

const page = defineToolPage({ id: "screen-recorder", Client, content });

export const metadata = page.metadata;
export default page.Page;
