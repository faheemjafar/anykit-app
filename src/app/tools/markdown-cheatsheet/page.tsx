import { defineToolPage } from "@/components/tool-page";
import Client from "./client";

const page = defineToolPage({ id: "markdown-cheatsheet", Client });

export const metadata = page.metadata;
export default page.Page;
