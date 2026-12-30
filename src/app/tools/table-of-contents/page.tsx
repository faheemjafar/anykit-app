import { defineToolPage } from "@/components/tool-page";
import Client from "./client";

const page = defineToolPage({ id: "table-of-contents", Client });

export const metadata = page.metadata;
export default page.Page;
