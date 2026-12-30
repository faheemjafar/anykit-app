import { defineToolPage } from "@/components/tool-page";
import content from "@/content/tools/pomodoro-timer";
import Client from "./client";

const page = defineToolPage({ id: "pomodoro-timer", Client, content });

export const metadata = page.metadata;
export default page.Page;
