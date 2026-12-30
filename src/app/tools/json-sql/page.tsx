import { defineToolPage } from "@/components/tool-page";
import Client from "./client";

const page = defineToolPage({ id: "json-sql", Client });

export const metadata = page.metadata;
export default page.Page;
