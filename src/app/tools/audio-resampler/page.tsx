import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/audio-resampler";
import Client from "./client";

const page = defineToolPage({ id: "audio-resampler", Client, content });

export const metadata = page.metadata;
export default page.Page;
