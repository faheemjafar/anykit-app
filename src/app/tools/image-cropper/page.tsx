import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/image-cropper";
import Client from "./client";

const page = defineToolPage({ id: "image-cropper", Client, content });

export const metadata = page.metadata;
export default page.Page;
