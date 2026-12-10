import { expect, test } from "@playwright/test";

test("la navigation mobile, les filtres et les pages projet fonctionnent", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/", { waitUntil: "networkidle" });

  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(
    page.getByRole("navigation", { name: "Navigation principale" }).last(),
  ).toBeVisible();
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    "https://portfolio.lemondeaime.com/",
  );

  await page.getByRole("button", { name: "Identité" }).click();
  await expect(page.locator('a[href="/projets/lumen"]')).toBeVisible();
  await expect(page.locator('a[href="/projets/atelier-nord"]')).toHaveCount(0);
  await page.locator('a[href="/projets/lumen"]').first().click();

  await expect(page).toHaveURL(/\/projets\/lumen$/);
  await expect(page.getByRole("heading", { name: "Lumen" })).toBeVisible();
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
    "content",
    /Lumen/,
  );
  await expect(page.getByRole("main")).toBeVisible();
});

test("l’espace mariage personnalise et conserve une timeline du jour J", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/", { waitUntil: "networkidle" });
  await page.getByRole("link", { name: "Mariage" }).click();

  await expect(page).toHaveURL(/\/mariage$/);
  await expect(page.getByRole("heading", { name: /Le jour J/ })).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    "noindex, nofollow",
  );

  await page.getByLabel("Les prénoms").fill("Camille & Alex");
  await page.getByLabel("Date du mariage").fill("2027-06-12");
  await page.getByLabel("Lieu / ville").fill("Lille");
  await page.getByLabel("Heure de début de la cérémonie").fill("16:00");
  await page
    .getByRole("button", {
      name: /Ajouter au programme : Découverte des mariés/,
    })
    .click();

  await expect(page.locator('[data-moment-id="ceremony"]')).toContainText(
    "16:00",
  );
  await expect(page.locator('[data-moment-id="first-look"]')).toBeVisible();
  await expect
    .poll(() =>
      page.evaluate(() => {
        const saved = localStorage.getItem("mm-wedding-plan:v1");
        return saved ? JSON.parse(saved).ceremonyTime : null;
      }),
    )
    .toBe("16:00");
});

test("l’espace mariage compose et exporte un mini-site RSVP avec sa bibliothèque média", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/mariage", { waitUntil: "domcontentloaded" });
  await expect
    .poll(() =>
      page.evaluate(() => localStorage.getItem("mm-wedding-microsite:v1")),
    )
    .toBeTruthy();

  await expect(
    page.getByRole("heading", {
      name: "Un mini-site, vos images, un RSVP.",
    }),
  ).toBeVisible();
  await page.getByLabel("Les prénoms").fill("Camille & Alex");
  await page.getByLabel("Date du mariage").fill("2027-06-12");
  await page.getByLabel("Lieu / ville").fill("Lille");

  const libraryTab = page.getByRole("button", { name: /Bibliothèque/ });
  await libraryTab.click();
  await expect(libraryTab).toHaveAttribute("aria-pressed", "true");
  const heroImage = page
    .locator('article[aria-label="Aperçu du mini-site RSVP"] img')
    .first();
  await heroImage.scrollIntoViewIfNeeded();
  await expect
    .poll(() =>
      heroImage.evaluate((image) => (image as HTMLImageElement).naturalWidth),
    )
    .toBeGreaterThan(0);

  await page.getByRole("button", { name: "Vidéos" }).click();
  await page
    .getByRole("button", {
      name: "Ajouter « Portrait de mariage » à la galerie",
    })
    .click();
  await expect(
    page.locator('video[aria-label="Portrait de mariage"]'),
  ).toBeAttached();

  await page.getByRole("button", { name: "RSVP" }).click();
  await page
    .getByLabel("E-mail des mariés pour recevoir les réponses")
    .fill("camille@example.fr");
  await page.getByLabel("Votre nom").fill("Léa Martin");
  await page.getByLabel("Oui, avec joie").check();
  await page
    .getByRole("button", { name: "Préparer ma réponse par e-mail" })
    .click();
  await expect(
    page.getByRole("link", { name: "Ouvrir votre messagerie" }),
  ).toHaveAttribute("href", /^mailto:camille@example\.fr\?/);

  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Télécharger le mini-site" }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("camille-alex.html");
});

test("le lien de saut au contenu est accessible au clavier", async ({
  page,
}) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "Aller au contenu principal" }),
  ).toBeFocused();
});
