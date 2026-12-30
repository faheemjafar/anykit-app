import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/otp-generator";
import Client from "./client";

const page = defineToolPage({ id: "otp-generator", Client, content });

export const metadata = page.metadata;
export default page.Page;
