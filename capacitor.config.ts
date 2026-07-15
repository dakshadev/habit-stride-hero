import type { CapacitorConfig } from "@capacitor/cli";

// Capacitor config for wrapping the built web app into an installable Android APK.
//
// The web app is fully client-side (all data lives in localStorage), so pointing
// Capacitor at the static client build works offline once installed.
//
// Build steps to produce an APK:
//   1. bun install
//   2. bun run build                                # produces .output/
//   3. bun add -d @capacitor/core @capacitor/cli @capacitor/android
//   4. bunx cap add android                         # first time only
//   5. bunx cap sync android
//   6. bunx cap open android                        # opens Android Studio
//   -> In Android Studio: Build > Build App Bundle(s)/APK(s) > Build APK(s)
//
// Re-sync after any web change: bun run build && bunx cap sync android
const config: CapacitorConfig = {
  appId: "app.lovable.shred",
  appName: "Shred",
  // TanStack Start / Nitro outputs the static client bundle here.
  webDir: ".output/public",
  android: {
    // Splash / status bar look right on dark UI.
    backgroundColor: "#1a1f2a",
  },
};

export default config;
