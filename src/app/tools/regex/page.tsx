import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/regex";
import Client from "./client";

const page = defineToolPage({ id: "regex", Client, content });

export const metadata = page.metadata;
export default page.Page;
