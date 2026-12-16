"use client";

import { useEffect } from "react";
import Clarity from "@microsoft/clarity";

export function MicrosoftClarity({ projectId }: { projectId: string }) {
  useEffect(() => {
    if (process.env.NODE_ENV === "production") Clarity.init(projectId);
  }, [projectId]);
  return null;
}
