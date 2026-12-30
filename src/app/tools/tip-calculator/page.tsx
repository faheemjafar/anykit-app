import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/tip-calculator";
import Client from "./client";

const page = defineToolPage({ id: "tip-calculator", Client, content });

export const metadata = page.metadata;
export default page.Page;
