import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";
import { Slot } from "radix-ui";
import type { ComponentProps } from "react";

/** Kelas tampilan tombol, untuk elemen lain yang harus terlihat seperti tombol. */
export const buttonVariants = cva(
  "inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-md text-sm transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-60 aria-disabled:pointer-events-none aria-disabled:opacity-60 [&_svg]:size-4.5 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-primary px-4.5 font-semibold text-primary-foreground hover:bg-aksi-tekan",
        outline: "border border-garis-tombol bg-background px-4 font-medium hover:bg-latar",
        ghost: "px-3 font-medium hover:bg-latar",
        destructive: "px-3 font-medium text-destructive hover:bg-latar",
      },
      size: { default: "", icon: "size-11 px-0" },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

type Props = ComponentProps<"button"> & VariantProps<typeof buttonVariants> & { asChild?: boolean };

/**
 * Tombol. `variant` default dipakai sekali per form, untuk aksi terpentingnya.
 * `asChild` memindahkan tampilannya ke elemen di dalamnya, misalnya Link.
 */
export function Button({ className, variant, size, asChild, type = "button", ...sisa }: Props) {
  const kelas = cn(buttonVariants({ variant, size }), className);
  if (asChild) return <Slot.Root className={kelas} {...sisa} />;
  return <button type={type} className={kelas} {...sisa} />;
}
