import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/speed-changer";
import Client from "./client";

const page = defineToolPage({ id: "speed-changer", Client, content });

export const metadata = page.metadata;
export default page.Page;
