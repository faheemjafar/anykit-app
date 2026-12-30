import { cva } from "class-variance-authority";

/** Classes for the site's bordered card. A helper, not a component, so it works on Link, ul, dl and details. */
export const surface = cva("rounded-md border border-border bg-card", {
  variants: {
    /** Whole card is a link or button. */
    interactive: {
      true: "transition-colors hover:border-ring/50 hover:bg-muted/40 focus:outline-none focus-visible:ring-1 focus-visible:ring-ring",
    },
    /** Hairlines between children. */
    divided: { true: "divide-y divide-border" },
  },
});
