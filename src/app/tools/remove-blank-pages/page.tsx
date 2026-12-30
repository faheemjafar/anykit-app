import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/remove-blank-pages";
import Client from "./client";

const page = defineToolPage({ id: "remove-blank-pages", Client, content });

export const metadata = page.metadata;
export default page.Page;
