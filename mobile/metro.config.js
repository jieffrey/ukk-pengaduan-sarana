const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require("nativewind/metro");

/** inlineRem 16 membuat ukuran Tailwind sama dengan di web. Bawaan NativeWind 14. */
module.exports = withNativeWind(getDefaultConfig(__dirname), {
  input: "./src/global.css",
  configPath: "./tailwind.config.ts",
  inlineRem: 16,
});
