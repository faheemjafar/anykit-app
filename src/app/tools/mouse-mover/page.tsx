import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/mouse-mover";
import Client from "./client";

const page = defineToolPage({ id: "mouse-mover", Client, content });

export const metadata = page.metadata;
export default page.Page;
