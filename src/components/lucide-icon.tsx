import type { LucideProps } from "lucide-react";
import * as icons from "./tool-icons";

export type IconName = keyof typeof icons;

interface LucideIconProps extends LucideProps {
  name: IconName;
}

export function LucideIcon({ name, ...props }: LucideIconProps) {
  const Icon = icons[name];
  return <Icon {...props} />;
}
