import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/fade-in-out";
import Client from "./client";

const page = defineToolPage({ id: "fade-in-out", Client, content });

export const metadata = page.metadata;
export default page.Page;
