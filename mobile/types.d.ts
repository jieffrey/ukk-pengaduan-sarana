/// <reference types="expo/types" />

declare module "*.css";

// NativeWind tidak menyertakan tipe untuk preset Tailwind-nya.
declare module "nativewind/preset" {
  const preset: import("tailwindcss").Config;
  export default preset;
}
