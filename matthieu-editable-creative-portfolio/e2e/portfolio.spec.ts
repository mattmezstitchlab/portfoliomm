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

test("le lien de saut au contenu est accessible au clavier", async ({
  page,
}) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "Aller au contenu principal" }),
  ).toBeFocused();
});
