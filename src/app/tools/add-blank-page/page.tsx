import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/add-blank-page";
import Client from "./client";

const page = defineToolPage({ id: "add-blank-page", Client, content });

export const metadata = page.metadata;
export default page.Page;
