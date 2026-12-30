import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/text-unicode";
import Client from "./client";

const page = defineToolPage({ id: "text-unicode", Client, content });

export const metadata = page.metadata;
export default page.Page;
