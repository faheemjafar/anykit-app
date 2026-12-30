import { defineToolPage } from "@/components/tool-page";
import Client from "./client";

const page = defineToolPage({ id: "audio-effects-studio", Client });

export const metadata = page.metadata;
export default page.Page;
