import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/heic-to-jpg";
import Client from "./client";

const page = defineToolPage({ id: "heic-to-jpg", Client, content });

export const metadata = page.metadata;
export default page.Page;
