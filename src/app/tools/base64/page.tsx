import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/base64";
import Client from "./client";

const page = defineToolPage({ id: "base64", Client, content });

export const metadata = page.metadata;
export default page.Page;
