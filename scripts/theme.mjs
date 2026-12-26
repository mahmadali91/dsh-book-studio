#!/usr/bin/env node
/**
 * Book Studio theme CLI.
 *
 *   node scripts/theme.mjs list
 *   node scripts/theme.mjs apply <id> <file.html> [--kind <kind>] [--out <file>]
 *
 * Тема применяется к готовому самодостаточному HTML: добавляет data-theme,
 * CSS, а для детской темы — цветной SVG-баннер и безопасный игровой интерактив.
 * Текст материала не изменяется. Повторный вызов заменяет прошлую тему.
 */
import { readFile, writeFile } from "node:fs/promises";
import { basename, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { THEME_IDS, THEMES, normalizeTheme, applyTheme } from "./themes.mjs";
import { kindFromPath } from "./finalize.mjs";

export function themeUsage() {
  return [
    "Book Studio — жанровые темы оформления",
    "",
    "  node scripts/theme.mjs list",
    "  node scripts/theme.mjs apply <тема> <файл.html> [--kind <вид>] [--out <файл>]",
    "",
    "Темы: " + THEME_IDS.join(", "),
    "Виды: mindmap, comic, onepager, flashcards, weekplan, quiz, overview.",
    "Если вид не указан, он определяется по имени файла (index.html → overview).",
  ].join("\n");
}

function parseArgs(argv) {
  const out = { command: argv[0] || "", theme: "", file: "", kind: "", out: "", help: false };
  if (!out.command || out.command === "--help" || out.command === "-h") { out.help = true; return out; }
  for (let i = 1; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--help" || a === "-h") out.help = true;
    else if (a === "--kind") out.kind = argv[++i] || "";
    else if (a.startsWith("--kind=")) out.kind = a.slice(7);
    else if (a === "--out") out.out = argv[++i] || "";
    else if (a.startsWith("--out=")) out.out = a.slice(6);
    else if (!out.theme) out.theme = a;
    else if (!out.file) out.file = a;
    else throw new Error("Лишний аргумент: " + a);
  }
  return out;
}

export async function main(argv = process.argv.slice(2)) {
  let a;
  try { a = parseArgs(argv); } catch (error) { console.error(error.message + "\n\n" + themeUsage()); process.exitCode = 2; return; }
  if (a.help) { console.log(themeUsage()); return; }
  if (a.command === "list") {
    for (const id of THEME_IDS) console.log(id.padEnd(10) + " — " + THEMES[id].label + ": " + THEMES[id].short);
    return;
  }
  if (a.command !== "apply" || !a.theme || !a.file) { console.error(themeUsage()); process.exitCode = 2; return; }
  const theme = normalizeTheme(a.theme);
  if (!theme) { console.error("Неизвестная тема: " + a.theme + ". Допустимо: " + THEME_IDS.join(", ")); process.exitCode = 2; return; }
  const src = resolve(process.cwd(), a.file);
  let kind = a.kind || kindFromPath(src);
  if (!kind) {
    try {
      const raw = await readFile(src, "utf8");
      if (/class="[^"]*\boverview\b/.test(raw)) kind = "overview";
    } catch {}
  }
  if (!kind) { console.error("Не удалось определить вид HTML по имени файла. Укажите --kind <mindmap|comic|onepager|flashcards|weekplan|quiz|overview>."); process.exitCode = 2; return; }
  try {
    const html = await readFile(src, "utf8");
    const themed = applyTheme(html, theme, kind);
    const dst = a.out ? resolve(process.cwd(), a.out) : src;
    await writeFile(dst, themed, "utf8");
    console.log("Тема «" + THEMES[theme].label + "» (" + theme + ") применена: " + dst + " [" + kind + "]");
  } catch (error) {
    console.error("theme: " + (error && error.message || error));
    process.exitCode = 1;
  }
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) main();
