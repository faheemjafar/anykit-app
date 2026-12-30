import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/phone-parser";
import Client from "./client";

const page = defineToolPage({ id: "phone-parser", Client, content });

export const metadata = page.metadata;
export default page.Page;
