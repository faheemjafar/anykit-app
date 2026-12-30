import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/ringtone-maker";
import Client from "./client";

const page = defineToolPage({ id: "ringtone-maker", Client, content });

export const metadata = page.metadata;
export default page.Page;
