import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/wedding-seating-chart";
import Client from "./client";

const page = defineToolPage({ id: "wedding-seating-chart", Client, content });

export const metadata = page.metadata;
export default page.Page;
