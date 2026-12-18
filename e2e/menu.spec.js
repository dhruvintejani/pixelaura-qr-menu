import { readFile } from "node:fs/promises";
import { test, expect } from "@playwright/test";

const viewports = [
  { label: "mobile", width: 390, height: 844 },
  { label: "tablet", width: 768, height: 1024 },
  { label: "desktop", width: 1440, height: 960 },
];

for (const viewport of viewports) {
  test(`Café Aroma is responsive at ${viewport.label} width`, async ({ page }) => {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await page.goto("/cafe-aroma");

    await expect(page.getByRole("heading", { name: "Café Aroma", exact: true })).toBeVisible();
    const logo = page.locator(".menu-hero__identity .brand-mark__image");
    await expect(logo).toHaveAttribute("alt", "Café Aroma logo");
    await expect(logo).toHaveAttribute("src", "/brand/cafe-aroma.svg");
    await expect.poll(() => logo.evaluate((image) => image.complete && image.naturalWidth > 0)).toBe(true);
    const responsiveImage = page.locator(".menu-item__photo img").first();
    await expect(responsiveImage).toHaveAttribute("srcset", /320w/);
    await expect(responsiveImage).toHaveAttribute("sizes", /112px/);
    await expect(page.getByRole("heading", { name: /મેનૂ જુઓ/ })).toBeVisible();

    const hasHorizontalOverflow = await page.evaluate(() => (
      document.documentElement.scrollWidth > window.innerWidth ||
      document.body.scrollWidth > window.innerWidth
    ));
    expect(hasHorizontalOverflow).toBe(false);

    await page.getByRole("button", { name: "English" }).click();
    await expect(page.getByRole("heading", { name: /Explore the menu/ })).toBeVisible();

    const sandwiches = page.getByRole("button", { name: /Sandwiches/ });
    await sandwiches.click();
    await expect(sandwiches).toHaveAttribute("aria-current", "true");
    await expect(page.locator("#menu-sandwiches")).toBeVisible();

    await page.getByRole("button", { name: "हिन्दी" }).click();
    await expect(page.getByRole("heading", { name: "पेस्टो पनीर मेल्ट" })).toBeVisible();
  });
}

test("Royal Dine loads its own branding and Marathi menu content", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/royal-dine");

  await expect(page.getByRole("heading", { name: "Royal Dine", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: /मेन्यू पाहा/ })).toBeVisible();

  await page.getByRole("button", { name: "English" }).click();
  await expect(page.getByRole("heading", { name: /Explore the menu/ })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Paneer lababdar" })).toBeVisible();

  const hasHorizontalOverflow = await page.evaluate(() => (
    document.documentElement.scrollWidth > window.innerWidth ||
    document.body.scrollWidth > window.innerWidth
  ));
  expect(hasHorizontalOverflow).toBe(false);
});

test("Malar Tiffin House loads its own branding and Tamil menu content", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/malar-tiffin-house");
  await expect(page.getByRole("heading", { name: "Malar Tiffin House", exact: true })).toBeVisible();
  await expect(page.locator("main.menu-app")).toHaveClass(/theme-tiffin/);
  const logo = page.locator(".menu-hero__identity .brand-mark__image");
  await expect(logo).toHaveAttribute("alt", "Malar Tiffin House logo");
  await expect(logo).toHaveAttribute("src", "/brand/malar-tiffin-house.svg");
  await expect(page.getByRole("heading", { name: "இட்லி & வடை" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "நெய் பொடி மினி இட்லி" })).toBeVisible();
  await page.getByRole("button", { name: "English" }).click();
  await expect(page.getByRole("heading", { name: /Explore the menu/ })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Classic masala dosa" })).toBeVisible();
  const hasHorizontalOverflow = await page.evaluate(() => (
    document.documentElement.scrollWidth > window.innerWidth ||
    document.body.scrollWidth > window.innerWidth
  ));
  expect(hasHorizontalOverflow).toBe(false);
});

test("restaurant QR opens, renders and downloads as a PNG", async ({ page }) => {
  await page.goto("/cafe-aroma");
  await page.locator(".qr-trigger").click();

  const dialog = page.getByRole("dialog", { name: "તમારું મેનૂ QR" });
  await expect(dialog).toBeVisible();
  await expect(dialog.locator("img")).toHaveAttribute("src", /^data:image\/png/);

  const downloadPromise = page.waitForEvent("download");
  await dialog.getByRole("button", { name: /QR PNG ડાઉનલોડ કરો/ }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("cafe-aroma-menu-qr.png");
});

test("QR modal translates with the menu language and traps keyboard focus", async ({ page }) => {
  await page.goto("/cafe-aroma");
  await page.getByRole("button", { name: "हिन्दी" }).click();
  const trigger = page.locator(".qr-trigger");
  await trigger.click();

  const dialog = page.getByRole("dialog", { name: "आपका मेन्यू QR" });
  await expect(dialog).toBeVisible();
  const closeButton = dialog.getByRole("button", { name: /Close/ });
  const copyButton = dialog.getByRole("button", { name: "स्थायी मेन्यू लिंक कॉपी करें" });
  await expect(dialog.getByRole("button", { name: "QR PNG डाउनलोड करें" })).toBeEnabled();
  await expect(closeButton).toBeFocused();

  await page.keyboard.press("Shift+Tab");
  await expect(copyButton).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(closeButton).toBeFocused();

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("table-card QR is generated as a separate downloadable PNG", async ({ page }) => {
  await page.goto("/royal-dine");
  await page.locator(".qr-trigger").click();

  const dialog = page.getByRole("dialog", { name: "तुमचा मेन्यू QR" });
  await expect(dialog).toBeVisible();
  const downloadPromise = page.waitForEvent("download");
  await dialog.getByRole("button", { name: "टेबल कार्ड PNG" }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("royal-dine-qr-table-card.png");

  const png = await readFile(await download.path());
  expect(png.toString("hex", 1, 4)).toBe("504e47");
  expect(png.readUInt32BE(16)).toBe(1080);
  expect(png.readUInt32BE(20)).toBe(1620);
});

test("menu search filters matching dishes, reports empty results and clears cleanly", async ({ page }) => {
  await page.goto("/cafe-aroma");
  await page.getByRole("button", { name: "English" }).click();

  const search = page.getByRole("searchbox", { name: "Search menu" });
  await search.fill("pesto");
  await expect(page.getByRole("heading", { name: "Pesto paneer melt" })).toBeVisible();
  await expect(page.locator(".menu-category")).toHaveCount(1);
  await expect(page.locator(".menu-item")).toHaveCount(1);
  await expect(page.locator(".menu-search__status")).toHaveText("1 dishes found");

  await search.fill("nothing-matches-this");
  await expect(page.getByText("No dishes found. Try another name or ingredient.")).toBeVisible();
  await expect(page.locator(".menu-category")).toHaveCount(0);

  await page.getByRole("button", { name: "Clear search" }).click();
  await expect(page.locator(".menu-item")).toHaveCount(20);
  await expect(page.locator(".menu-category")).toHaveCount(5);
});

test("Tamil menu search uses translated labels and matches Tamil dish names", async ({ page }) => {
  await page.goto("/malar-tiffin-house");
  const search = page.getByRole("searchbox", { name: "மெனுவில் தேடுங்கள்" });
  await search.fill("மினி இட்லி");
  await expect(page.getByRole("heading", { name: "நெய் பொடி மினி இட்லி" })).toBeVisible();
  await expect(page.locator(".menu-item")).toHaveCount(1);
  await expect(page.locator(".menu-search__status")).toContainText("1");
});
test("dietary filters combine with search on a mixed menu", async ({ page }) => {
  await page.goto("/royal-dine");
  await page.getByRole("button", { name: "English" }).click();

  const filter = page.getByRole("group", { name: "Dietary filter" });
  const all = filter.getByRole("button", { name: "All dishes", exact: true });
  const veg = filter.getByRole("button", { name: "Vegetarian", exact: true });
  const nonVeg = filter.getByRole("button", { name: "Non-vegetarian", exact: true });
  await expect(all).toHaveAttribute("aria-pressed", "true");

  await veg.click();
  await expect(veg).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".menu-item")).toHaveCount(17);
  await expect(page.getByRole("heading", { name: "Paneer lababdar" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Old Delhi butter chicken" })).toHaveCount(0);

  const search = page.getByRole("searchbox", { name: "Search menu" });
  await search.fill("chicken");
  await expect(page.getByText("No dishes found. Try another name or ingredient.")).toBeVisible();
  await nonVeg.click();
  await expect(page.getByRole("heading", { name: "Old Delhi butter chicken" })).toBeVisible();
  await expect(page.locator(".menu-item")).toHaveCount(4);
  await page.getByRole("button", { name: "Clear search" }).click();
  await expect(page.locator(".menu-item")).toHaveCount(4);
  await all.click();
  await expect(page.locator(".menu-item")).toHaveCount(21);
});
test("unavailable menu items are clearly marked without removing their prices", async ({ page }) => {
  await page.goto("/cafe-aroma");
  await page.getByRole("button", { name: "English" }).click();

  const item = page.locator("article.menu-item").filter({
    has: page.getByRole("heading", { name: "Almond butter croissant" }),
  });
  await expect(item).toBeVisible();
  await expect(item.getByText("Currently unavailable")).toBeVisible();
  await expect(item.locator(".menu-item__price")).toContainText("₹185");
});

test("sample selector shows complete menu sizes and restaurant identity", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Choose your table." })).toBeVisible();

  const cafeCard = page.locator(".sample-card").filter({ hasText: "Café Aroma" });
  const royalCard = page.locator(".sample-card").filter({ hasText: "Royal Dine" });
  const tiffinCard = page.locator(".sample-card").filter({ hasText: "Malar Tiffin House" });
  await expect(cafeCard).toContainText("20 dishes");
  await expect(royalCard).toContainText("21 dishes");
  await expect(tiffinCard).toContainText("21 dishes");
  await expect(cafeCard.locator(".brand-mark__image")).toHaveAttribute("alt", "Café Aroma logo");
  await expect(royalCard.locator(".brand-mark__image")).toHaveAttribute("alt", "Royal Dine logo");
  await expect(tiffinCard.locator(".brand-mark__image")).toHaveAttribute("alt", "Malar Tiffin House logo");
});

test("sample menu navigation is client-side, starts at the first dish on mobile and supports browser history", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.locator("#sample-menus").scrollIntoViewIfNeeded();
  const initialNavigationCount = await page.evaluate(() => performance.getEntriesByType("navigation").length);

  const cafeCard = page.locator(".sample-card").filter({ hasText: "Café Aroma" });
  await expect(cafeCard).toHaveAttribute("href", "/cafe-aroma");
  await cafeCard.click();
  await expect(page).toHaveURL(/\/cafe-aroma$/);
  await expect(page.getByRole("heading", { name: "Café Aroma", exact: true })).toBeVisible();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  await expect.poll(() => page.locator(".menu-item").first().evaluate((element) => element.getBoundingClientRect().top)).toBeLessThan(844);
  await expect(page.getByRole("button", { name: "English" })).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => page.evaluate(() => performance.getEntriesByType("navigation").length)).toBe(initialNavigationCount);

  await page.locator(".back-to-samples").click();
  await expect(page).toHaveURL("/");
  await expect(page.getByRole("heading", { name: "Choose your table." })).toBeVisible();
  await expect.poll(() => page.evaluate(() => performance.getEntriesByType("navigation").length)).toBe(initialNavigationCount);

  await page.goForward();
  await expect(page).toHaveURL(/\/cafe-aroma$/);
  await expect(page.getByRole("heading", { name: "Café Aroma", exact: true })).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL("/");
});
