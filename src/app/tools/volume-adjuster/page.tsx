import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/volume-adjuster";
import Client from "./client";

const page = defineToolPage({ id: "volume-adjuster", Client, content });

export const metadata = page.metadata;
export default page.Page;
