import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/salary-calculator";
import Client from "./client";

const page = defineToolPage({ id: "salary-calculator", Client, content });

export const metadata = page.metadata;
export default page.Page;
