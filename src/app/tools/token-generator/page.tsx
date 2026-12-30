import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/token-generator";
import Client from "./client";

const page = defineToolPage({ id: "token-generator", Client, content });

export const metadata = page.metadata;
export default page.Page;
