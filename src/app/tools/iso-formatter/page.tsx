import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/iso-formatter";
import Client from "./client";

const page = defineToolPage({ id: "iso-formatter", Client, content });

export const metadata = page.metadata;
export default page.Page;
