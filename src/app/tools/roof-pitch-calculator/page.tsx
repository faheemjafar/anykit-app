import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/roof-pitch-calculator";
import Client from "./client";

const page = defineToolPage({ id: "roof-pitch-calculator", Client, content });

export const metadata = page.metadata;
export default page.Page;
