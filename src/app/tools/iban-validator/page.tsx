import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/iban-validator";
import Client from "./client";

const page = defineToolPage({ id: "iban-validator", Client, content });

export const metadata = page.metadata;
export default page.Page;
