import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/css-flexbox";
import Client from "./client";

const page = defineToolPage({ id: "css-flexbox", Client, content });

export const metadata = page.metadata;
export default page.Page;
