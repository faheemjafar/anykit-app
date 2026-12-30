import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/ssl-decoder";
import Client from "./client";

const page = defineToolPage({ id: "ssl-decoder", Client, content });

export const metadata = page.metadata;
export default page.Page;
