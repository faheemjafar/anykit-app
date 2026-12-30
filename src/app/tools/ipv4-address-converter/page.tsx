import { defineToolPage } from "@/components/tool-page";
import Client from "./client";

const page = defineToolPage({ id: "ipv4-address-converter", Client });

export const metadata = page.metadata;
export default page.Page;
