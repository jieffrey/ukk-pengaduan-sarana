import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { Pressable } from "react-native";
import { cn } from "@/lib/utils";
import { TextClassContext } from "./text";

const kelasTombol = cva(
  "min-h-[44px] shrink-0 flex-row items-center justify-center gap-2 rounded-md px-[18px]",
  {
    variants: {
      variant: {
        default: "bg-aksi active:bg-aksi-tekan",
        outline: "border border-garis-tombol bg-permukaan active:bg-lembut",
        destructive: "active:bg-lembut",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

const kelasTulisan = cva("font-semibold", {
  variants: {
    variant: { default: "text-permukaan", outline: "text-teks", destructive: "text-bahaya" },
  },
  defaultVariants: { variant: "default" },
});

type Props = ComponentProps<typeof Pressable> & VariantProps<typeof kelasTombol>;

/** Tombol. Isinya komponen Text. `variant` default dipakai sekali per layar, untuk aksi utamanya. */
export function Button({ className, variant, ...sisa }: Props) {
  return (
    <TextClassContext.Provider value={kelasTulisan({ variant })}>
      <Pressable
        role="button"
        className={cn(kelasTombol({ variant }), sisa.disabled && "opacity-60", className)}
        {...sisa}
      />
    </TextClassContext.Provider>
  );
}
