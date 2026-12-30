import { defineConfig, globalIgnores } from "eslint/config";
import next from "eslint-config-next/core-web-vitals";
import types from "eslint-config-next/typescript";
export default defineConfig([
  ...next,
  ...types,
  globalIgnores([".local/**", "test-results/**", "playwright-report/**"]),
]);
