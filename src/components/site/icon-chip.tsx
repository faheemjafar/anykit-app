import { LucideIcon, type IconName } from "@/components/lucide-icon";
import { categoryStyle, type CategoryId } from "@/lib/tools";
import { cn } from "@/lib/utils";

const SIZE = {
  xs: { chip: "size-4.5 rounded-xs", icon: "size-3" },
  sm: { chip: "size-5 rounded-sm", icon: "size-3" },
  md: { chip: "size-6 rounded-sm", icon: "size-3.5" },
  lg: { chip: "size-8 rounded-md", icon: "size-4" },
  xl: { chip: "size-10 rounded-md", icon: "size-5" },
};

/** Tool or category icon on its category-tinted square. */
export function IconChip({ icon, category, size = "md", className }: { icon: IconName; category: CategoryId; size?: keyof typeof SIZE; className?: string }) {
  return (
    <span style={categoryStyle(category)} className={cn("cat-chip flex items-center justify-center shrink-0", SIZE[size].chip, className)}>
      <LucideIcon name={icon} className={SIZE[size].icon} />
    </span>
  );
}
