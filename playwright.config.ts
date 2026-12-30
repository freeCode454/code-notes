import "dotenv/config";
import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests",
  testMatch: "**/*.spec.ts",
  workers: 1,
  timeout: 100000,
  use: {
    baseURL: process.env.BETTER_AUTH_URL || "http://localhost:3000",
    channel: process.env.CHROME_CHANNEL || undefined,
  },
});
