import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/lottie-preview";
import Client from "./client";

const page = defineToolPage({ id: "lottie-preview", Client, content });

export const metadata = page.metadata;
export default page.Page;
