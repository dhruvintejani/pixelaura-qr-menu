import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { REQUIRED_MENU_LANGUAGES, SUPPORTED_REGIONAL_LANGUAGES } from "../src/data/languages.js";
import { UI_TRANSLATIONS } from "../src/data/ui-translations.js";

const slugs = ["cafe-aroma", "royal-dine", "malar-tiffin-house"];
const menus = await Promise.all(slugs.map(async (slug) => {
  const raw = await readFile(new URL(`../src/data/restaurants/${slug}.json`, import.meta.url), "utf8");
  return JSON.parse(raw);
}));

test("the platform defines the requested regional language set", () => {
  assert.deepEqual(REQUIRED_MENU_LANGUAGES, ["en", "hi"]);
  assert.deepEqual(SUPPORTED_REGIONAL_LANGUAGES.map((language) => language.code), [
    "gu", "mr", "ta", "te", "kn", "ml", "bn", "pa",
  ]);
});

test("the complete menu and QR interface has stored translations for all supported languages", () => {
  const expectedLanguages = ["en", "hi", ...SUPPORTED_REGIONAL_LANGUAGES.map((language) => language.code)];
  for (const language of expectedLanguages) {
    const copy = UI_TRANSLATIONS[language];
    assert.ok(copy, `Missing UI translations for ${language}`);
    for (const key of ["language", "chooseLanguage", "tableQr", "back", "categories"]) {
      assert.ok(copy.navigation[key], `Missing navigation label ${language}/${key}`);
    }
    for (const key of [
      "digital", "goodFood", "menuOverline", "explore", "instruction", "categoryOverline", "searchLabel", "searchPlaceholder", "clearSearch", "searchEmpty", "searchCount", "dietaryFilter", "allDishes", "vegetarianOnly", "nonVegetarianOnly",
      "littleSomething", "noteOverline", "note", "thankYou", "vegetarian", "nonVegetarian",
      "viewTableQr", "sampleExperience",
    ]) {
      assert.ok(copy.menu[key], `Missing menu label ${language}/${key}`);
    }
    for (const key of ["favourite", "unavailable", "status"]) {
      assert.ok(copy.items[key], `Missing item label ${language}/${key}`);
    }
    for (const key of [
      "ready", "title", "scan", "creating", "download", "tableCard", "preparing", "print",
      "copied", "copy", "footnote", "createError", "exportError", "popupError", "copyError",
      "cardEyebrow", "cardScan", "camera", "cardFooter",
    ]) {
      assert.ok(copy.qr[key], `Missing QR label ${language}/${key}`);
    }
  }
});

test("all sample restaurants include logo artwork and a complete menu", async () => {
  const expectedCounts = { "cafe-aroma": 20, "royal-dine": 21, "malar-tiffin-house": 21 };
  for (const menu of menus) {
    assert.ok(menu.items.length >= expectedCounts[menu.slug], `${menu.slug} needs its full sample menu`);
    assert.ok(menu.logoImage.startsWith("/brand/") && menu.logoImage.endsWith(".svg"));
    const logoPath = new URL(`../public${menu.logoImage}`, import.meta.url);
    const logoSvg = await readFile(logoPath, "utf8");
    assert.match(logoSvg, /<svg[ >]/);
    assert.ok(logoSvg.includes("</svg>"));
  }
  const unavailable = menus.find((menu) => menu.slug === "cafe-aroma")
    .items.find((item) => item.id === "almond-croissant");
  assert.equal(unavailable?.available, false);
});

test("each sample restaurant has a unique permanent slug and three languages", () => {
  const seen = new Set();
  for (const menu of menus) {
    assert.match(menu.slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    assert.ok(!seen.has(menu.slug), `Duplicate slug: ${menu.slug}`);
    seen.add(menu.slug);
    assert.equal(menu.languages.length, 3);
    for (const language of REQUIRED_MENU_LANGUAGES) {
      assert.ok(menu.languages.includes(language), `${menu.slug} is missing ${language}`);
    }
    assert.ok(SUPPORTED_REGIONAL_LANGUAGES.some((language) => language.code === menu.regionalLanguage));
    assert.ok(menu.languages.includes(menu.regionalLanguage));
    for (const language of menu.languages) {
      assert.ok(menu.languageNames[language], `Missing language label ${language}`);
    }
  }
});

test("every category and menu item has stored translations and valid references", () => {
  for (const menu of menus) {
    const categoryIds = new Set(menu.categories.map((category) => category.id));
    assert.equal(categoryIds.size, menu.categories.length, `${menu.slug} has duplicate categories`);
    for (const category of menu.categories) {
      for (const language of menu.languages) {
        assert.ok(category.name[language], `Missing category name ${category.id}/${language}`);
        assert.ok(category.description[language], `Missing category description ${category.id}/${language}`);
      }
      assert.ok(menu.items.some((item) => item.categoryId === category.id), `Empty category ${category.id}`);
    }

    const itemIds = new Set();
    for (const item of menu.items) {
      assert.ok(!itemIds.has(item.id), `Duplicate item id ${item.id}`);
      itemIds.add(item.id);
      assert.ok(categoryIds.has(item.categoryId), `Unknown category for ${item.id}`);
      assert.ok(Number.isInteger(item.price) && item.price >= 0, `Invalid INR price for ${item.id}`);
      assert.ok(["veg", "nonveg"].includes(item.type), `Invalid dietary type for ${item.id}`);
      for (const language of menu.languages) {
        assert.ok(item.name[language], `Missing item name ${item.id}/${language}`);
        assert.ok(item.description[language], `Missing item description ${item.id}/${language}`);
      }
      if (item.image) assert.match(item.image, /^https:\/\//);
      if (item.available !== undefined) assert.equal(typeof item.available, "boolean");
    }
  }
});