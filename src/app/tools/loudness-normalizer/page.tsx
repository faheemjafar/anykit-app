import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/loudness-normalizer";
import Client from "./client";

const page = defineToolPage({ id: "loudness-normalizer", Client, content });

export const metadata = page.metadata;
export default page.Page;
