import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/svg-path";
import Client from "./client";

const page = defineToolPage({ id: "svg-path", Client, content });

export const metadata = page.metadata;
export default page.Page;
