import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/channel-mixer";
import Client from "./client";

const page = defineToolPage({ id: "channel-mixer", Client, content });

export const metadata = page.metadata;
export default page.Page;
