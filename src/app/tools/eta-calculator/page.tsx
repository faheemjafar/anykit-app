import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/eta-calculator";
import Client from "./client";

const page = defineToolPage({ id: "eta-calculator", Client, content });

export const metadata = page.metadata;
export default page.Page;
