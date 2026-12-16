#!/usr/bin/env node

import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const LOCALES = [
  { folder: "values", code: "en", pluralQuantities: ["one", "other"] },
  { folder: "values-pt-rBR", code: "pt-BR", pluralQuantities: ["one", "other"] },
  { folder: "values-es", code: "es", pluralQuantities: ["one", "other"] },
  { folder: "values-zh-rCN", code: "zh-CN", pluralQuantities: ["other"] },
];

function parseArgs(argv) {
  let resDir = "app/src/main/res";
  for (let index = 0; index < argv.length; index += 1) {
    if (argv[index] === "--res" && index + 1 < argv.length) {
      resDir = argv[index + 1];
      index += 1;
    }
  }
  return resDir;
}

function decodeXml(value) {
  return value
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'");
}

function stripComments(xml) {
  return xml.replace(/<!--[\s\S]*?-->/g, "");
}

function parseResourceFile(file) {
  const xml = stripComments(readFileSync(file, "utf8"));
  const resources = { strings: new Map(), arrays: new Map(), plurals: new Map() };
  for (const match of xml.matchAll(/<string\b([^>]*)>([\s\S]*?)<\/string>/g)) {
    const attributes = match[1];
    if (/translatable\s*=\s*"false"/.test(attributes)) continue;
    const nameMatch = /name\s*=\s*"([^"]+)"/.exec(attributes);
    if (nameMatch) resources.strings.set(nameMatch[1], decodeXml(match[2]));
  }
  for (const match of xml.matchAll(/<string-array\b([^>]*)>([\s\S]*?)<\/string-array>/g)) {
    const nameMatch = /name\s*=\s*"([^"]+)"/.exec(match[1]);
    if (!nameMatch) continue;
    const items = [];
    for (const item of match[2].matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/g)) {
      items.push(decodeXml(item[1]));
    }
    resources.arrays.set(nameMatch[1], items);
  }
  for (const match of xml.matchAll(/<plurals\b([^>]*)>([\s\S]*?)<\/plurals>/g)) {
    const nameMatch = /name\s*=\s*"([^"]+)"/.exec(match[1]);
    if (!nameMatch) continue;
    const items = new Map();
    for (const item of match[2].matchAll(/<item\b([^>]*)>([\s\S]*?)<\/item>/g)) {
      const quantity = /quantity\s*=\s*"([^"]+)"/.exec(item[1]);
      if (quantity) items.set(quantity[1], decodeXml(item[2]));
    }
    resources.plurals.set(nameMatch[1], items);
  }
  return resources;
}

function placeholders(text) {
  return [...new Set([...text.matchAll(/%(?:\d+\$)?[sd]/g)].map((match) => match[0]))].sort();
}

function sameSet(left, right) {
  return left.length === right.length && left.every((value, index) => value === right[index]);
}

function compare(base, current, locale, errors) {
  for (const key of base.strings.keys()) {
    if (!current.strings.has(key)) {
      errors.push(`${locale}: missing string ${key}`);
      continue;
    }
    const translated = current.strings.get(key);
    if (!translated.trim()) errors.push(`${locale}: empty string ${key}`);
    if (!sameSet(placeholders(base.strings.get(key)), placeholders(translated))) {
      errors.push(`${locale}: placeholder mismatch in string ${key}`);
    }
  }
  for (const key of current.strings.keys()) {
    if (!base.strings.has(key)) errors.push(`${locale}: extra string ${key}`);
  }
  for (const [key, baseItems] of base.arrays) {
    const items = current.arrays.get(key);
    if (!items) {
      errors.push(`${locale}: missing array ${key}`);
      continue;
    }
    if (items.length !== baseItems.length) {
      errors.push(`${locale}: array ${key} has ${items.length} items, expected ${baseItems.length}`);
      continue;
    }
    baseItems.forEach((baseItem, index) => {
      const item = items[index];
      if (baseItem.startsWith("@")) {
        if (item !== baseItem) errors.push(`${locale}: array ${key} reference changed at index ${index}`);
      } else if (!sameSet(placeholders(baseItem), placeholders(item))) {
        errors.push(`${locale}: placeholder mismatch in array ${key} item ${index}`);
      }
    });
  }
  for (const key of current.arrays.keys()) {
    if (!base.arrays.has(key)) errors.push(`${locale}: extra array ${key}`);
  }
  for (const [key, basePlurals] of base.plurals) {
    const plurals = current.plurals.get(key);
    if (!plurals) {
      errors.push(`${locale}: missing plurals ${key}`);
      continue;
    }
    const localeInfo = LOCALES.find((entry) => entry.folder === locale);
    for (const quantity of localeInfo.pluralQuantities) {
      if (!plurals.has(quantity)) errors.push(`${locale}: plural ${key} missing ${quantity}`);
    }
    for (const quantity of plurals.keys()) {
      if (!localeInfo.pluralQuantities.includes(quantity)) {
        errors.push(`${locale}: plural ${key} has unexpected quantity ${quantity}`);
      }
    }
    const expectedMarkers = new Set();
    for (const value of basePlurals.values()) {
      placeholders(value).forEach((marker) => expectedMarkers.add(marker));
    }
    const actualMarkers = new Set();
    for (const value of plurals.values()) {
      placeholders(value).forEach((marker) => actualMarkers.add(marker));
    }
    if (!sameSet([...expectedMarkers].sort(), [...actualMarkers].sort())) {
      errors.push(`${locale}: placeholder mismatch in plural ${key}`);
    }
  }
  for (const key of current.plurals.keys()) {
    if (!base.plurals.has(key)) errors.push(`${locale}: extra plurals ${key}`);
  }
}

function main() {
  const resDir = parseArgs(process.argv.slice(2));
  const errors = [];
  const parsed = new Map();
  for (const locale of LOCALES) {
    const file = path.join(resDir, locale.folder, "strings.xml");
    if (!existsSync(file)) {
      errors.push(`${locale.code}: missing ${file}`);
      continue;
    }
    parsed.set(locale.folder, parseResourceFile(file));
  }
  const base = parsed.get("values");
  if (base) {
    for (const locale of LOCALES.slice(1)) {
      const current = parsed.get(locale.folder);
      if (current) compare(base, current, locale.folder, errors);
    }
  }
  if (errors.length > 0) {
    for (const error of errors) console.error(error);
    console.error(`${errors.length} locale problem(s) found in ${resDir}`);
    process.exit(1);
  }
  console.log(`OK: ${LOCALES.length} locales share ${base.strings.size} strings, ${base.arrays.size} arrays, and ${base.plurals.size} plurals (${resDir})`);
}

main();
