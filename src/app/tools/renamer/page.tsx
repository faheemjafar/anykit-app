import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/renamer";
import Client from "./client";

const page = defineToolPage({ id: "renamer", Client, content });

export const metadata = page.metadata;
export default page.Page;
