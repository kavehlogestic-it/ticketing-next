import { type ClassValue, clsx } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * tailwind-merge configured for the Nova UI scale: `text-md` and `text-2xs`
 * are font sizes there (not colors), so they must not be merged away by a
 * `text-foreground`-style color class.
 */
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: ["2xs", "md"],
    },
  },
});

// Merges Tailwind classes safely, resolving conflicting utility classes.
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
