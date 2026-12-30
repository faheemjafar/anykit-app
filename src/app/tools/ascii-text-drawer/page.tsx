import { defineToolPage } from "@/components/tool-page";
import Client from "./client";

const page = defineToolPage({ id: "ascii-text-drawer", Client });

export const metadata = page.metadata;
export default page.Page;
