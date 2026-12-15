import type { NextConfig } from "next";
import { readFileSync } from "node:fs";

// Written by scripts/build-sw.mjs before every dev and build run.
function appVersion(): { version: string; builtAt: string } {
  try {
    return JSON.parse(readFileSync("public/version.json", "utf8"));
  } catch {
    return { version: "dev", builtAt: "" };
  }
}
const build = appVersion();

const nextConfig: NextConfig = {
  env: { NEXT_PUBLIC_APP_VERSION: build.version, NEXT_PUBLIC_BUILT_AT: build.builtAt },
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
