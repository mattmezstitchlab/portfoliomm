import { expect, test } from "@playwright/test";

test("l’accueil présente les collections et les projets sur mesure sur mobile", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("link", { name: "AIME WEDDING" })).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Découvrir la collection Jardin" }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Découvrir la collection Minimaliste" }),
  ).toBeVisible();
  await expect(page.getByText("Autres travaux")).toHaveCount(0);
});

test("l’espace mariage personnalise et conserve une timeline du jour J", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Menu", exact: true }).click();
  await page
    .getByRole("link", { name: "Atelier mariage ↗", exact: true })
    .click();

  await expect(page).toHaveURL(/\/mariage$/);
  await page.getByRole("button", { name: "Voir la collection Jardin" }).click();
  await page.getByRole("button", { name: "Choisir cette collection" }).click();
  await page.getByRole("button", { name: "Ouvrir l’enveloppe" }).click();
  await page.getByRole("button", { name: /Découvrir notre mini-site/ }).click();
  await expect(
    page.getByRole("heading", { name: /Votre atelier mariage/ }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Réglages & faire-part" }).click();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    "noindex, nofollow",
  );

  await page.getByLabel("Les prénoms").fill("Camille & Alex");
  await page.getByLabel("Date du mariage").fill("2027-06-12");
  await page.getByLabel("Lieu / ville").fill("Lille");
  await page.getByLabel("Heure de début de la cérémonie").fill("16:00");
  await page.getByRole("button", { name: "Timeline privée" }).click();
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
  await page.goto("/mariage?collection=jardin", {
    waitUntil: "domcontentloaded",
  });
  await page.getByRole("button", { name: "Choisir cette collection" }).click();
  await page.getByRole("button", { name: "Ouvrir l’enveloppe" }).click();
  await page.getByRole("button", { name: /Découvrir notre mini-site/ }).click();
  await expect
    .poll(() =>
      page.evaluate(() => localStorage.getItem("mm-wedding-microsite:v1")),
    )
    .toBeTruthy();

  await expect(
    page.getByRole("heading", {
      name: /Votre atelier mariage/,
    }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Réglages & faire-part" }).click();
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

test("les collections s’ouvrent dans une page avec la navigation commune", async ({
  page,
}) => {
  await page.goto("/", { waitUntil: "networkidle" });
  await page
    .getByRole("link", { name: "Découvrir la collection Jardin" })
    .click();
  await expect(page).toHaveURL(/\/collections\/jardin/);
  await page.waitForLoadState("networkidle");
  await expect(
    page.getByRole("heading", { name: "Jardin", exact: true }),
  ).toBeVisible();
  await expect(page.locator(".site-navigation__inner")).toBeVisible();
  await expect(page.locator(".collection-page__hero")).toHaveCSS(
    "display",
    "grid",
  );
  const preview = page.frameLocator(
    'iframe[title="Aperçu du mini-site Jardin"]',
  );
  await expect(
    preview.getByRole("heading", { name: "Un jardin, une fête, et vous." }),
  ).toBeVisible();
  await expect(
    preview.getByRole("heading", { name: "Le fil de la journée" }),
  ).toBeAttached();
  await expect(
    page.getByRole("link", { name: "Explorer l’atelier" }),
  ).toHaveAttribute("href", "/mariage?collection=jardin");
  await page.getByRole("link", { name: "Explorer l’atelier" }).click();
  await expect(page.locator("#selected-collection")).toBeVisible();
  await page.getByRole("button", { name: "Choisir cette collection" }).click();
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          JSON.parse(localStorage.getItem("mm-wedding-microsite:v1") || "{}")
            .theme,
      ),
    )
    .toBe("sauge");
});

test("les cartes de collections restent alignées sur mobile et sur ordinateur", async ({
  page,
}) => {
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/", { waitUntil: "domcontentloaded" });
    const cards = page.locator("#collections-mariage .wedding-project-card");
    await expect(cards).toHaveCount(4);
    const first = await cards.nth(0).boundingBox();
    const second = await cards.nth(1).boundingBox();
    const image = await cards
      .nth(0)
      .locator(".wedding-project-card__image")
      .boundingBox();
    expect(first).not.toBeNull();
    expect(second).not.toBeNull();
    expect(image).not.toBeNull();
    expect(Math.abs(first!.y - second!.y)).toBeLessThan(2);
    expect(Math.abs(image!.height / image!.width - 1.25)).toBeLessThan(0.03);
    expect(first!.x + first!.width).toBeLessThanOrEqual(second!.x + 1);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
  }
});

test("Minimaliste : parcours mobile et export invité", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/mariage?collection=minimaliste", {
    waitUntil: "domcontentloaded",
  });
  await page.getByRole("button", { name: "Choisir cette collection" }).click();
  await expect(
    page.locator(".wedding-opening.collection-minimaliste"),
  ).toBeVisible();
  await page.getByRole("button", { name: "Ouvrir l’enveloppe" }).click();
  await page.getByRole("button", { name: /Découvrir notre mini-site/ }).click();
  await expect(
    page.locator(".collection-minimaliste .wedding-preview-schedule"),
  ).toBeVisible();
  await expect(
    page.locator(".collection-minimaliste .wedding-preview-rsvp"),
  ).toBeVisible();
  await page.getByText("Vérifier ce qui sera partagé").click();
  await expect(
    page.getByText(/Le fichier projet JSON contient les notes privées/),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Télécharger le mini-site" }).click();
  const download = await downloadPromise;
  const stream = await download.createReadStream();
  let html = "";
  for await (const chunk of stream) html += chunk.toString();
  expect(html).toContain('class="collection-minimaliste"');
  expect(html).toContain('id="rsvp"');
  expect(html).not.toContain("notes privées");
});

for (const id of ["mediterranee", "jardin", "contemporain"] as const) {
  test(`${id} : enveloppe, mini-site et export sur mobile`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`/mariage?collection=${id}`, { waitUntil: "networkidle" });
    await page
      .getByRole("button", { name: "Choisir cette collection" })
      .click();
    await expect(
      page.locator(`.wedding-opening.collection-${id}`),
    ).toBeVisible();
    await page.getByRole("button", { name: "Ouvrir l’enveloppe" }).click();
    await page
      .getByRole("button", { name: /Découvrir notre mini-site/ })
      .click();
    const preview = page.locator(`article.collection-${id}`);
    await expect(preview.locator(".wedding-preview-schedule")).toBeVisible();
    await expect(preview.locator(".wedding-preview-rsvp")).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    const downloadPromise = page.waitForEvent("download");
    await page
      .getByRole("button", { name: "Télécharger le mini-site" })
      .click();
    const download = await downloadPromise;
    let html = "";
    for await (const chunk of await download.createReadStream())
      html += chunk.toString();
    expect(html).toContain(`class="collection-${id}"`);
    await page.setContent(html, { waitUntil: "domcontentloaded" });
    await expect(page.locator(".schedule")).toBeVisible();
    await expect(page.locator("#rsvp-form")).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  });
}

test("atelier traiteur : personnalisation, notes privées et export mobile", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/prestataires?metier=traiteur", {
    waitUntil: "networkidle",
  });
  await expect(
    page.getByRole("heading", { name: "Maison Sélène" }),
  ).toBeVisible();
  await expect(page.getByLabel("Nom professionnel")).toHaveCount(0);
  await expect(
    page.getByRole("toolbar", { name: "Outils du profil" }),
  ).toHaveCount(0);
  await page.getByRole("button", { name: "Modifier", exact: true }).click();
  await expect(page.getByLabel("Aide à la modification")).toBeVisible();
  await expect(
    page.getByRole("toolbar", { name: "Outils du profil" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Masquer l’aide" }).click();
  await page.getByLabel("Nom professionnel").fill("Maison Test");
  await page.getByLabel("Prestations proposées").fill("Cocktail de saison");
  await page.getByText("+ Organisation privée · Menus").click();
  await page
    .getByLabel("Notes privées — Menus")
    .fill("Note traiteur strictement privée");
  await expect
    .poll(() =>
      page.evaluate(() => localStorage.getItem("aime-caterer-profile:v1")),
    )
    .toContain("Note traiteur strictement privée");
  await page.getByRole("button", { name: "Aperçu", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Maison Test" }),
  ).toBeVisible();
  await expect(
    page.locator("#prestations").getByText("Cocktail de saison"),
  ).toBeVisible();
  await expect(
    page.getByRole("toolbar", { name: "Outils du profil" }),
  ).toBeVisible();
  await expect(page.getByText("Note traiteur strictement privée")).toHaveCount(
    0,
  );
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  const downloaded = page.waitForEvent("download");
  await page
    .getByRole("button", { name: "Page publique", exact: true })
    .click();
  let html = "";
  for await (const part of await (await downloaded).createReadStream())
    html += part.toString();
  expect(html).toContain("Maison Test");
  expect(html).not.toContain("Note traiteur strictement privée");
  await page.getByRole("button", { name: "Éditer", exact: true }).click();
  await expect(page.getByLabel("Nom professionnel")).toHaveValue("Maison Test");
  await page.getByRole("button", { name: "Terminer", exact: true }).click();
  await expect(
    page.getByRole("toolbar", { name: "Outils du profil" }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Modifier", exact: true }),
  ).toBeVisible();
  await page.setContent(html, { waitUntil: "domcontentloaded" });
  await expect(
    page.getByRole("heading", { name: "Maison Test" }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

test("cartes métiers et remplacement d’image directement sur le profil", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/", { waitUntil: "networkidle" });
  const cards = page.locator("#prestataires .wedding-project-card");
  await expect(cards).toHaveCount(14);
  await page
    .getByRole("link", { name: "Découvrir le profil Photographe" })
    .click();
  await expect(
    page.getByRole("heading", { name: "Camille Lumière" }),
  ).toBeVisible();
  await expect(
    page.getByText("Vos images · liens HTTPS ou chemins locaux"),
  ).toHaveCount(0);
  await page.getByRole("button", { name: "Modifier", exact: true }).click();
  await page.getByLabel("Nom professionnel").fill("Mon studio");
  await page
    .getByLabel("Changer l’image principale")
    .setInputFiles("public/prestataires/traiteur-table.jpg");
  await expect
    .poll(() =>
      page.evaluate(() => {
        const saved = localStorage.getItem("aime-provider-photographe:v1");
        return (
          saved &&
          JSON.parse(saved).featureImage.startsWith("data:image/jpeg;base64,")
        );
      }),
    )
    .toBe(true);
  await page.reload({ waitUntil: "networkidle" });
  await expect(page.getByRole("heading", { name: "Mon studio" })).toBeVisible();
  await expect(page.locator(".caterer-feature")).toHaveAttribute(
    "src",
    /^data:image\/jpeg;base64,/,
  );
  await page.getByRole("button", { name: "Modifier", exact: true }).click();
  const pending = page.waitForEvent("download");
  await page
    .getByRole("button", { name: "Page publique", exact: true })
    .click();
  let html = "";
  for await (const part of await (await pending).createReadStream())
    html += part.toString();
  expect(html).toContain("data:image/jpeg;base64,");
  await page.goto("/prestataires?metier=traiteur", {
    waitUntil: "networkidle",
  });
  await expect(
    page.getByRole("heading", { name: "Maison Sélène" }),
  ).toBeVisible();
});

test("navigation commune visible sur l’enveloppe et les profils, même au défilement", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/mariage?collection=minimaliste", {
    waitUntil: "networkidle",
  });
  await page.getByRole("button", { name: "Choisir cette collection" }).click();
  const nav = page.getByRole("navigation", { name: "Navigation principale" });
  await page.getByRole("button", { name: "Menu", exact: true }).click();
  await expect(nav.getByRole("link", { name: "Collections" })).toBeVisible();
  await expect(nav.getByRole("link", { name: "Prestataires" })).toBeVisible();
  await expect(nav.getByRole("link", { name: "Sur mesure" })).toBeVisible();
  await page.getByRole("button", { name: "Personnaliser l’enveloppe" }).click();
  await page.getByLabel("Prénoms des mariés").fill("Lou & Sam");
  await expect
    .poll(() => page.evaluate(() => localStorage.getItem("mm-wedding-plan:v1")))
    .toContain("Lou & Sam");
  await page.getByRole("button", { name: "Menu", exact: true }).click();
  await nav.getByRole("link", { name: "Prestataires" }).click();
  await expect(page).toHaveURL(/\/#prestataires/);
  await expect(
    page.getByRole("heading", { name: /Votre métier/ }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Découvrir le profil Lieu" }).click();
  const header = page.locator(".site-navigation");
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await expect(header).toBeVisible();
  expect(
    await header.evaluate((node) => Math.abs(node.getBoundingClientRect().top)),
  ).toBeLessThan(2);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

test("navigation en capsule lisible et menu mobile accessible", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/", { waitUntil: "networkidle" });
  const capsule = page.locator(".site-navigation__inner");
  await expect(capsule).toHaveCSS("display", "flex");
  await expect(capsule).toHaveCSS("background-color", "rgb(17, 17, 17)");
  await expect(capsule).toHaveCSS("border-radius", "999px");
  await expect(
    page.getByRole("link", { name: "Aller au contenu principal" }),
  ).toHaveCSS("width", "1px");
  await page.setViewportSize({ width: 390, height: 844 });
  const menu = page.getByRole("button", { name: "Menu", exact: true });
  await expect(menu).toHaveAttribute("aria-expanded", "false");
  await menu.click();
  await expect(
    page.getByRole("button", { name: "Fermer", exact: true }),
  ).toHaveAttribute("aria-expanded", "true");
  await expect(
    page
      .getByRole("navigation", { name: "Navigation principale" })
      .getByRole("link", { name: "Prestataires" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Fermer", exact: true }).click();
  await expect(menu).toHaveAttribute("aria-expanded", "false");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

test("les outils présentent un accompagnement et ouvrent une demande adaptée", async ({
  page,
}) => {
  await page.goto("/", { waitUntil: "networkidle" });
  await expect(page.getByRole("button", { name: /^Modifier$/ })).toHaveCount(0);
  await expect(
    page.getByRole("heading", { name: "Orchestration du jour J" }),
  ).toBeVisible();
  await expect(page.locator(".wedding-services__grid")).toHaveCSS(
    "display",
    "grid",
  );
  const card = page
    .locator(".wedding-services__card")
    .filter({ hasText: "Orchestration du jour J" });
  await card.getByRole("link", { name: /Parler de ce projet/ }).click();
  await expect(
    page.getByRole("heading", { name: "Racontez-moi votre projet" }),
  ).toBeVisible();
  await expect(page.getByLabel("Parlez-moi de votre projet *")).toContainText(
    "Orchestration du jour J",
  );
  await expect(
    page.getByText(
      /fonctionnalités et leur mise en place sont définies ensemble/,
    ),
  ).toBeVisible();
});

test("bibliothèque partagée et nouveaux métiers", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" });
  await expect(
    page.getByRole("heading", { name: /Quand il faut/ }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("link", { name: "Découvrir le profil Wedding pet sitter" }),
  ).toBeVisible();
  await page
    .getByRole("link", { name: "Découvrir le profil Wedding pet sitter" })
    .click();
  await expect(
    page.getByRole("heading", { name: "Compagnons de fête" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Modifier", exact: true }).click();
  await page
    .getByRole("button", { name: "Choisir dans la bibliothèque" })
    .nth(1)
    .click();
  const dialog = page.getByRole("dialog", {
    name: "Bibliothèque d’inspiration",
  });
  await dialog.getByLabel("Rechercher une image").fill("photographe");
  await dialog.getByRole("button", { name: "Photographe de mariage" }).click();
  await expect(page.locator(".caterer-feature")).toHaveAttribute(
    "src",
    "/media-inspiration/photographe.jpg",
  );
  await page.reload({ waitUntil: "networkidle" });
  await expect(page.locator(".caterer-feature")).toHaveAttribute(
    "src",
    "/media-inspiration/photographe.jpg",
  );
});

test("la capsule reste structurée sans feuille de style externe et ne déborde pas", async ({
  page,
}) => {
  for (const width of [1440, 768, 320]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/", { waitUntil: "networkidle" });
    await page.evaluate(() =>
      document
        .querySelectorAll('link[rel="stylesheet"]')
        .forEach((link) => link.remove()),
    );
    const bar = page.locator(".site-navigation__inner");
    const menu = page.getByRole("button", { name: "Menu", exact: true });
    const nav = page.locator("#site-navigation-menu");
    await expect(bar).toHaveCSS("display", "flex");
    await expect(nav).toBeHidden();
    await menu.click();
    await expect(nav).toBeVisible();
    await expect(nav).toHaveCSS("position", "absolute");
    const rect = await nav.boundingBox();
    expect(rect).not.toBeNull();
    expect(rect!.x).toBeGreaterThanOrEqual(0);
    expect(rect!.x + rect!.width).toBeLessThanOrEqual(width);
    await page.keyboard.press("Escape");
    await expect(nav).toBeHidden();
  }
});

test("chaque vitrine propose un module modifiable et conserve les notes privées", async ({
  page,
}) => {
  await page.goto("/prestataires?metier=photographe", {
    waitUntil: "networkidle",
  });
  await expect(
    page.getByRole("heading", { name: "Reportages photographiques" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Modifier", exact: true }).click();
  await page.getByLabel("Titre 1", { exact: true }).fill("Mon reportage");
  await page
    .getByText("+ Organisation privée · Prises de vue · module")
    .click();
  await page
    .getByLabel("Notes privées — Prises de vue · module")
    .fill("NOTE MODULE PRIVÉE");
  await page.reload({ waitUntil: "networkidle" });
  await expect(
    page.getByRole("heading", { name: "Mon reportage" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Modifier", exact: true }).click();
  const pending = page.waitForEvent("download");
  await page
    .getByRole("button", { name: "Page publique", exact: true })
    .click();
  let html = "";
  for await (const part of await (await pending).createReadStream())
    html += part.toString();
  expect(html).toContain("Mon reportage");
  expect(html).not.toContain("NOTE MODULE PRIVÉE");
  await page.goto("/prestataires?metier=musicien", {
    waitUntil: "networkidle",
  });
  await expect(page.getByRole("heading", { name: "À écouter" })).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Mon reportage" }),
  ).toHaveCount(0);
});

test("pages de modules indépendants et déroulé causal local", async ({
  page,
}) => {
  await page.goto("/modules/galerie", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Modifier l’exemple" }).click();
  await page
    .getByLabel("Titre 1", { exact: true })
    .fill("Galerie test indépendante");
  await page.reload({ waitUntil: "networkidle" });
  await expect(page.getByText("Galerie test indépendante")).toBeVisible();
  await page.goto("/modules/orchestration", { waitUntil: "networkidle" });
  await expect(page.getByText("14:30", { exact: false }).first()).toBeVisible();
  await page.getByLabel("Durée en minutes").first().fill("60");
  await expect(page.getByText("15:00", { exact: false }).first()).toBeVisible();
  await page.reload({ waitUntil: "networkidle" });
  await expect(page.getByLabel("Durée en minutes").first()).toHaveValue("60");
});

test("catalogue de modules et sur-mesure restent aérés sans feuille externe", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/", { waitUntil: "networkidle" });
  await page.evaluate(() =>
    document
      .querySelectorAll('link[rel="stylesheet"]')
      .forEach((link) => link.remove()),
  );
  const catalogue = page.locator(".module-catalogue");
  const cards = catalogue.locator(".module-catalogue__links a");
  await expect(catalogue).toHaveCSS("display", "grid");
  await expect(cards).toHaveCount(5);
  const first = await cards.nth(0).boundingBox();
  const second = await cards.nth(1).boundingBox();
  expect(first!.x + first!.width).toBeLessThanOrEqual(second!.x);
  await page.setViewportSize({ width: 390, height: 844 });
  const image = await page.locator(".wedding-custom-hero__image").boundingBox();
  const label = await page
    .locator(".wedding-custom-hero__content > p")
    .first()
    .boundingBox();
  expect(label!.y - (image!.y + image!.height)).toBeGreaterThanOrEqual(48);
  await page.reload({ waitUntil: "networkidle" });
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(390);
  await page.getByRole("link", { name: "Explorer Galerie d’images" }).click();
  await expect(page).toHaveURL(/\/modules\/galerie/);
});

test("le visuel sur mesure reste entier et aligné à gauche", async ({
  page,
}) => {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/", { waitUntil: "networkidle" });
    const image = page.locator(".wedding-custom-hero__image");
    await expect(image).toBeVisible();
    const dimensions = await image.evaluate((node: HTMLImageElement) => {
      const rect = node.getBoundingClientRect();
      return {
        left: rect.left,
        ratio: rect.width / rect.height,
        intrinsic: node.naturalWidth / node.naturalHeight,
      };
    });
    expect(dimensions.left).toBeCloseTo(0, 0);
    expect(dimensions.ratio).toBeCloseTo(dimensions.intrinsic, 2);
  }
});

test("commandes de visuels harmonisées et fonctionnelles sur mobile et ordinateur", async ({
  page,
}) => {
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/prestataires?metier=accessibilite", {
      waitUntil: "networkidle",
    });
    await page.getByRole("button", { name: "Modifier", exact: true }).click();
    const group = page.locator(
      ".provider-background-control .provider-image-choices",
    );
    const upload = group.locator("label.provider-image-button");
    const library = group.getByRole("button", {
      name: "Choisir dans la bibliothèque",
    });
    await expect(upload).toHaveCSS("border-radius", "999px");
    await expect(library).toHaveCSS("border-radius", "999px");
    const a = await upload.boundingBox();
    const b = await library.boundingBox();
    expect(Math.abs(a!.width - b!.width)).toBeLessThan(1);
    expect(Math.abs(a!.height - b!.height)).toBeLessThan(1);
    await library.click();
    const dialog = page.getByRole("dialog", {
      name: "Bibliothèque d’inspiration",
    });
    await expect(dialog).toBeVisible();
    await dialog
      .getByRole("button", { name: "Fermer la bibliothèque" })
      .click();
    await expect(dialog).toBeHidden();
    await page
      .getByLabel("Changer l’image de fond")
      .setInputFiles("public/prestataires/traiteur-table.jpg");
    await expect
      .poll(() =>
        page.evaluate(
          () =>
            JSON.parse(
              localStorage.getItem("aime-provider-accessibilite:v1") || "{}",
            ).backgroundImage || "",
        ),
      )
      .toMatch(/^data:image\/jpeg;base64,/);
  }
});

test("édition complète de galerie, export et dépendances simultanées", async ({
  page,
}) => {
  await page.goto("/prestataires?metier=photographe", {
    waitUntil: "networkidle",
  });
  await page.getByRole("button", { name: "Modifier", exact: true }).click();
  await page.getByLabel("Titre de la section").fill("Mes reportages");
  await page.getByLabel("Texte alternatif 1").fill("Jardin en fleurs");
  await page
    .getByLabel("Importer une image 1")
    .setInputFiles("public/prestataires/traiteur-table.jpg");
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          JSON.parse(
            localStorage.getItem("aime-provider-photographe:v1") || "{}",
          ).moduleItems || "",
      ),
    )
    .toContain("data:image/jpeg;base64,");
  await page.getByRole("button", { name: "Descendre l’élément 1" }).click();
  await page.getByRole("button", { name: "Aperçu", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Mes reportages" }),
  ).toBeVisible();
  await expect(
    page.getByRole("img", { name: "Jardin en fleurs" }),
  ).toBeVisible();
  const pending = page.waitForEvent("download");
  await page
    .getByRole("button", { name: "Page publique", exact: true })
    .click();
  let html = "";
  for await (const part of await (await pending).createReadStream())
    html += part.toString();
  expect(html).toContain("data:image/jpeg;base64,");
  expect(html).toContain("Jardin en fleurs");
  await page.goto("/modules/orchestration", { waitUntil: "networkidle" });
  await page
    .getByLabel("Dépend de")
    .nth(1)
    .selectOption({ label: "Accueil des invités" });
  await page.getByLabel("À partir du").nth(1).selectOption("start");
  await expect(page.locator(".orchestration-demo__time").nth(1)).toContainText(
    "14:00",
  );
  await page.getByLabel("Marge en minutes").nth(1).fill("10");
  await expect(page.locator(".orchestration-demo__time").nth(1)).toContainText(
    "14:10",
  );
  await page.reload({ waitUntil: "networkidle" });
  await expect(page.getByLabel("Marge en minutes").nth(1)).toHaveValue("10");
});

test("copie explicite de module vers une vitrine sans effacer son profil", async ({
  page,
}) => {
  await page.goto("/prestataires?metier=photographe", {
    waitUntil: "networkidle",
  });
  await page.getByRole("button", { name: "Modifier", exact: true }).click();
  await page.getByLabel("Nom professionnel").fill("Studio conservé");
  await page.goto("/modules/galerie", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Modifier l’exemple" }).click();
  await page.getByLabel("Titre 1", { exact: true }).fill("Série copiée");
  await page
    .getByLabel("Copier dans une vitrine compatible")
    .selectOption({ label: "Photographe" });
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Copier vers la vitrine" }).click();
  await expect(page.getByRole("status")).toContainText("Module copié");
  await page.goto("/prestataires?metier=photographe", {
    waitUntil: "networkidle",
  });
  await expect(
    page.getByRole("heading", { name: "Studio conservé" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Série copiée" }),
  ).toBeVisible();
});

test("la bibliothèque se ferme au clavier et rend le focus au déclencheur", async ({
  page,
}) => {
  await page.goto("/prestataires?metier=photographe", {
    waitUntil: "networkidle",
  });
  await page.getByRole("button", { name: "Modifier", exact: true }).click();
  const trigger = page
    .locator(".provider-background-control")
    .getByRole("button", { name: "Choisir dans la bibliothèque" });
  await trigger.click();
  const dialog = page.getByRole("dialog", {
    name: "Bibliothèque d’inspiration",
  });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByLabel("Rechercher une image")).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(
    dialog.getByRole("button", { name: "Fermer la bibliothèque" }),
  ).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(dialog.getByRole("button").last()).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("détails métier, sous-titres et transcription restent personnalisables", async ({
  page,
}) => {
  await page.goto("/prestataires?metier=videaste", {
    waitUntil: "networkidle",
  });
  await page.getByRole("button", { name: "Modifier", exact: true }).click();
  await page.getByLabel("Format du film 1").fill("Film documentaire");
  await page.getByLabel("Durée indicative 1").fill("8 minutes");
  await page.getByLabel("Média 1").fill("https://example.org/film.mp4");
  await page.getByLabel("Sous-titres 1").fill("https://example.org/film.vtt");
  await page.getByLabel("Transcription 1").fill("Une célébration au jardin.");
  await page.getByRole("button", { name: "Aperçu", exact: true }).click();
  await expect(page.getByText("Film documentaire")).toBeVisible();
  await page.getByText("Lire la transcription").click();
  await expect(page.getByText("Une célébration au jardin.")).toBeVisible();
  await expect(page.locator("video track")).toHaveAttribute(
    "src",
    "https://example.org/film.vtt",
  );
  await page.reload({ waitUntil: "networkidle" });
  await expect(page.getByText("Film documentaire")).toBeVisible();
});
