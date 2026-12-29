#!/usr/bin/env node
/**
 * Lets `next build` survive Google font addresses without a file extension.
 *
 * next/font 15.5 names each font file it downloads after the extension at the end of its
 * Google address. Google sometimes answers with addresses that have none
 * (https://fonts.gstatic.com/l/font?kit=…), and the build then stops with "Cannot read
 * properties of null (reading '1')"; it did in CI on 29 December 2026. Next fixed this in
 * 16.5 (vercel/next.js#100158); the backport to 15.x (vercel/next.js#101175) is still open.
 *
 * Runs after a bare `npm install` or `npm ci` (package.json "postinstall") and before every
 * `npm run build` ("prebuild"): a targeted `npm install <package>` or `npm update` skips
 * postinstall, so a Next reinstalled that way would otherwise build unpatched. It rewrites one
 * line of this project's installed loader: the extension is read from the address's path, and
 * is woff2 when there is none, which is what next/font's Chrome user agent is always served
 * and what upstream falls back to. When the line is not there, as in a Next release with the
 * fix, it changes nothing and says so: remove this script, "postinstall" and "prebuild" then.
 * It never fails an install or a build.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const TARGET = "next/dist/compiled/@next/font/dist/google/loader.js";
const BROKEN = "const ext = /\\.(woff|woff2|eot|ttf|otf)$/.exec(googleFontFileUrl)[1];";
const FIXED =
  "const ext = /\\.(woff|woff2|eot|ttf|otf)$/.exec(googleFontFileUrl.split(/[?#]/, 1)[0])?.[1] ?? \"woff2\"; // scripts/patch-next-font.mjs";

try {
  // This project's own copy, never one found further up the folder tree.
  const file = fileURLToPath(new URL(`../node_modules/${TARGET}`, import.meta.url));
  if (!existsSync(file)) {
    console.warn(`patch-next-font: no ${TARGET} in this project's node_modules; nothing to patch`);
  } else {
    const source = readFileSync(file, "utf8");
    if (source.includes(FIXED)) {
      // Patched already.
    } else if (source.split(BROKEN).length === 2) {
      writeFileSync(file, source.replace(BROKEN, FIXED));
      console.log(`patch-next-font: ${TARGET} now accepts font addresses without an extension`);
    } else {
      console.warn(
        `patch-next-font: the line to patch is not in ${TARGET}. If this Next release handles ` +
          `extensionless Google font addresses, remove scripts/patch-next-font.mjs, "postinstall" and "prebuild".`,
      );
    }
  }
} catch (error) {
  console.warn(`patch-next-font: skipped (${error instanceof Error ? error.message : error})`);
}
