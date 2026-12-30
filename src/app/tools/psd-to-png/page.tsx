import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/psd-to-png";
import Client from "./client";

const page = defineToolPage({ id: "psd-to-png", Client, content });

export const metadata = page.metadata;
export default page.Page;
