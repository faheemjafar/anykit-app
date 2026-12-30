import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/deck-material-calculator";
import Client from "./client";

const page = defineToolPage({ id: "deck-material-calculator", Client, content });

export const metadata = page.metadata;
export default page.Page;
