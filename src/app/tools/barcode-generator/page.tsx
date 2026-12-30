import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/barcode-generator";
import Client from "./client";

const page = defineToolPage({ id: "barcode-generator", Client, content });

export const metadata = page.metadata;
export default page.Page;
