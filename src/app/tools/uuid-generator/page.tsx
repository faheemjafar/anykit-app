import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/uuid-generator";
import Client from "./client";

const page = defineToolPage({ id: "uuid-generator", Client, content });

export const metadata = page.metadata;
export default page.Page;
