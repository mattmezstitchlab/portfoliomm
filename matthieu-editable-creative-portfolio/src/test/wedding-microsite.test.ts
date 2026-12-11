import { describe, expect, it } from "vitest";
import {
  buildWeddingMicrositeHtml,
  buildWeddingInvitationHtml,
  buildWeddingRsvpMailto,
  createDefaultWeddingMicrositeDraft,
  createWeddingMicrositeProject,
  normalizeWeddingMediaUrl,
  normalizeWeddingMicrositeDraft,
  parseWeddingMicrositeProject,
  weddingVideoMimeType,
} from "@/lib/wedding-microsite";
import {
  DEFAULT_WEDDING_GALLERY_IDS,
  WEDDING_MEDIA_LIBRARY,
} from "@/lib/wedding-media";
import { createDefaultWeddingPlan } from "@/lib/wedding-timeline";

describe("mini-site de mariage", () => {
  it("garde Minimaliste cohérent et masque les liens vers les sections absentes", () => {
    const plan = createDefaultWeddingPlan();
    const draft = createDefaultWeddingMicrositeDraft();
    draft.collectionStyle = "minimaliste";
    draft.invitationAppearance.fontStyle = "moderne";
    draft.practicalInfo = "";
    const html = buildWeddingMicrositeHtml(plan, draft);
    expect(html).toContain('class="collection-minimaliste"');
    expect(html).not.toContain('href="#practical"');
    expect(html).toContain('href="#schedule-heading"');
    expect(html).toContain('href="#rsvp"');
    expect(buildWeddingInvitationHtml(plan, draft)).toContain("Inter Tight");
    draft.practicalInfo = "Accès par le jardin";
    const withInfo = buildWeddingMicrositeHtml(plan, draft);
    expect(withInfo).toContain('href="#practical"');
    expect(withInfo).toContain('id="practical"');
  });

  it("exporte l’écran de bienvenue sur tablette et un lien RSVP interne", () => {
    const plan = createDefaultWeddingPlan();
    const draft = createDefaultWeddingMicrositeDraft();
    draft.introduction = "Bienvenue à notre mariage";
    draft.story = "Nous avons hâte de vous retrouver.";
    const html = buildWeddingMicrositeHtml(plan, draft);
    expect(html).toContain("invitation-tabletop.jpg");
    expect(html).toContain("Bienvenue à notre mariage");
    expect(html).toContain("Nous avons hâte de vous retrouver.");
    expect(html).toContain('href="#rsvp"');
    expect(html).toContain('id="rsvp"');
  });

  it("préserve les notes privées dans le projet sans les exporter aux invités", () => {
    const plan = createDefaultWeddingPlan();
    const moment = plan.moments.find((item) => item.id === "ceremony")!;
    moment.privateNotes = "Secret du photographe";
    const hidden = plan.moments.find((item) => item.id === "cocktail")!;
    hidden.visibleToGuests = false;
    hidden.title = "Cocktail strictement privé";
    const draft = createDefaultWeddingMicrositeDraft();
    draft.privateMenuNotes = "Secret du traiteur";
    draft.privateVenueNotes = "Code privé du portail";
    draft.menu = "Un dîner partagé";
    draft.practicalInfo = "Stationnement sur place";
    const project = createWeddingMicrositeProject(plan, draft);
    const restored = parseWeddingMicrositeProject(JSON.stringify(project));
    expect(
      restored.plan.moments.find((item) => item.id === "ceremony")
        ?.privateNotes,
    ).toBe("Secret du photographe");
    expect(restored.draft.privateMenuNotes).toBe("Secret du traiteur");
    const html = buildWeddingMicrositeHtml(restored.plan, restored.draft);
    expect(html).toContain("Un dîner partagé");
    expect(html).toContain("Stationnement sur place");
    for (const secret of [
      "Secret du photographe",
      "Secret du traiteur",
      "Code privé du portail",
      "Cocktail strictement privé",
    ])
      expect(html).not.toContain(secret);
    const invitation = buildWeddingInvitationHtml(
      restored.plan,
      restored.draft,
    );
    expect(invitation).not.toContain("Secret du traiteur");
    expect(invitation).not.toContain("Secret du photographe");
  });

  it("permet de rendre public un moment de préparatifs et échappe le faire-part", () => {
    const plan = createDefaultWeddingPlan();
    const preparation = plan.moments.find(
      (item) => item.section === "préparatifs",
    )!;
    preparation.visibleToGuests = true;
    const draft = createDefaultWeddingMicrositeDraft();
    draft.invitationText = '<script>alert("x")</script>';
    expect(buildWeddingMicrositeHtml(plan, draft)).toContain(
      preparation.title.replace("&", "&amp;"),
    );
    const html = buildWeddingInvitationHtml(plan, draft);
    expect(html).not.toContain('<script>alert("x")</script>');
    expect(html).toContain("&lt;script&gt;");
  });

  it("propose les images d’inspiration et les médias locaux avec provenance", () => {
    const repositories = new Set(
      WEDDING_MEDIA_LIBRARY.map((asset) => asset.sourceRepo),
    );

    expect(
      WEDDING_MEDIA_LIBRARY.filter((asset) => asset.kind === "image"),
    ).toHaveLength(52);
    expect(
      WEDDING_MEDIA_LIBRARY.filter((asset) => asset.kind === "video"),
    ).toHaveLength(3);
    expect(repositories.size).toBe(5);
    expect(
      WEDDING_MEDIA_LIBRARY.every(
        (asset) =>
          (asset.sourceRepo === "Visuels fournis · inspiration"
            ? asset.url.startsWith("/media-inspiration/") &&
              asset.sourceUrl === asset.url
            : asset.url.startsWith("/wedding-media/") &&
              asset.sourceUrl.startsWith("https://github.com/")) &&
          asset.sourcePath.length > 0,
      ),
    ).toBe(true);
    expect(
      WEDDING_MEDIA_LIBRARY.find((asset) => asset.id === "vow-booth")?.url,
    ).toBe("/wedding-media/vow-booth.png");
    expect(
      WEDDING_MEDIA_LIBRARY.find((asset) => asset.id === "byaime-video-vows")
        ?.url,
    ).toBe("/wedding-media/byaime-video-vows.mp4");
  });

  it("propose un brouillon par défaut avec une couverture et une galerie", () => {
    const draft = createDefaultWeddingMicrositeDraft();

    expect(draft.heroMediaId).toBe("minisite-hero-wedding");
    expect(draft.galleryMediaIds).toEqual([...DEFAULT_WEDDING_GALLERY_IDS]);
    expect(draft.rsvpEmail).toBe("");
    expect(draft.customMedia).toEqual([]);
  });

  it("conserve les styles et les applique au faire-part imprimable", () => {
    const draft = createDefaultWeddingMicrositeDraft();
    draft.invitationAppearance = {
      envelopeStyle: "diamant",
      sealStyle: "botanique",
      fontStyle: "moderne",
      paperStyle: "kraft",
      designStyle: "editorial",
    };
    const restored = parseWeddingMicrositeProject(
      JSON.stringify(
        createWeddingMicrositeProject(createDefaultWeddingPlan(), draft),
      ),
    );
    expect(restored.draft.invitationAppearance).toEqual(
      draft.invitationAppearance,
    );
    const html = buildWeddingInvitationHtml(restored.plan, restored.draft);
    expect(html).toContain("background:#e0d0b6");
    expect(html).toContain("font-family:Arial, sans-serif");
    expect(html).toContain("text-align:left");
    expect(
      normalizeWeddingMicrositeDraft({
        invitationAppearance: { fontStyle: "unsafe; background:red" },
      }).invitationAppearance.fontStyle,
    ).toBe("classique");
  });

  it("conserve la couleur d’enveloppe dans le projet et rejette les valeurs non sûres", () => {
    const draft = createDefaultWeddingMicrositeDraft();
    draft.envelopeColor = "#aabbcc";
    const project = createWeddingMicrositeProject(
      createDefaultWeddingPlan(),
      draft,
    );
    expect(
      parseWeddingMicrositeProject(JSON.stringify(project)).draft.envelopeColor,
    ).toBe("#aabbcc");
    expect(
      normalizeWeddingMicrositeDraft({
        envelopeColor: "red; background:url(unsafe)",
      }).envelopeColor,
    ).toBe("#d5cbbb");
  });

  it("n’accepte que des URL HTTPS directes et reconnaît les formats vidéo", () => {
    expect(normalizeWeddingMediaUrl("https://media.example/photo.jpg")).toBe(
      "https://media.example/photo.jpg",
    );
    expect(normalizeWeddingMediaUrl("http://media.example/photo.jpg")).toBe(
      null,
    );
    expect(normalizeWeddingMediaUrl("javascript:alert(1)")).toBe(null);
    expect(normalizeWeddingMediaUrl("data:image/png;base64,AAAA")).toBe(null);
    expect(
      normalizeWeddingMediaUrl("https://user:secret@media.example/photo.jpg"),
    ).toBe(null);
    expect(
      weddingVideoMimeType("https://media.example/clip.webm?format=1"),
    ).toBe("video/webm");
    expect(weddingVideoMimeType("https://media.example/film.MOV")).toBe(
      "video/quicktime",
    );
    expect(weddingVideoMimeType("/wedding-media/film.mp4")).toBe("video/mp4");
  });

  it("nettoie les champs importés, les médias et les sélections de galerie", () => {
    const draft = normalizeWeddingMicrositeDraft({
      introduction: "  Notre journée  ",
      theme: "surprise",
      rsvpDeadline: "2027-02-31",
      heroMediaId: "byaime-video-vows",
      galleryMediaIds: [
        "minisite-couple-paris",
        "minisite-couple-paris",
        "bad id",
        "unknown-image",
      ],
      customMedia: [
        {
          id: "user-photo-1",
          kind: "image",
          title: "Photo personnelle",
          url: "https://media.example/photo.jpg",
        },
        {
          id: "user-bad-1",
          kind: "video",
          title: "Lien non sécurisé",
          url: "http://media.example/video.mp4",
        },
        {
          id: "minisite-couple-paris",
          kind: "image",
          title: "ID de la bibliothèque",
          url: "https://media.example/photo.jpg",
        },
      ],
    });

    expect(draft.introduction).toBe("Notre journée");
    expect(draft.theme).toBe("papier");
    expect(draft.rsvpDeadline).toBe("");
    expect(draft.heroMediaId).toBe("minisite-hero-wedding");
    expect(draft.galleryMediaIds).toEqual(["minisite-couple-paris"]);
    expect(draft.customMedia).toHaveLength(1);
  });

  it("exporte et réimporte un projet du jour J et du mini-site", () => {
    const plan = createDefaultWeddingPlan();
    plan.coupleNames = "Camille & Alex";
    plan.date = "2027-06-12";
    const draft = createDefaultWeddingMicrositeDraft();
    draft.theme = "sauge";
    draft.rsvpEmail = "camille+reponses@example.fr";
    const project = createWeddingMicrositeProject(plan, draft);
    const restored = parseWeddingMicrositeProject(JSON.stringify(project));

    expect(restored.plan.coupleNames).toBe("Camille & Alex");
    expect(restored.draft.theme).toBe("sauge");
    expect(restored.draft.rsvpEmail).toBe("camille+reponses@example.fr");
    expect(() => parseWeddingMicrositeProject("{}")).toThrow(
      "Ce fichier n’est pas un projet de mini-site reconnu.",
    );
  });

  it("fabrique un lien mailto encodé sans enregistrer les réponses", () => {
    const href = buildWeddingRsvpMailto(
      "camille+reponses@example.fr",
      "Camille & Alex",
      {
        name: "Léa Martin",
        attendance: "oui",
        guests: 2,
        note: "Sans gluten & merci !",
      },
    );

    expect(href).toMatch(/^mailto:camille%2Breponses@example\.fr\?/);
    expect(decodeURIComponent(href ?? "")).toContain("Camille & Alex");
    expect(decodeURIComponent(href ?? "")).toContain("Léa Martin");
    expect(
      buildWeddingRsvpMailto("pas-une-adresse", "Couple", {
        name: "Invité",
        attendance: "non",
        guests: 1,
        note: "",
      }),
    ).toBe(null);
  });

  it("génère une page HTML qui échappe le contenu et référence les médias", () => {
    const plan = createDefaultWeddingPlan();
    plan.coupleNames = '<script>alert("non")</script>';
    plan.date = "2027-06-12";
    plan.venue = "Le <jardin>";
    const draft = createDefaultWeddingMicrositeDraft();
    draft.story = "Bienvenue <script>alert(1)</script>";
    draft.rsvpEmail = "mariage@example.fr";

    const html = buildWeddingMicrositeHtml(plan, draft);

    expect(html).toContain("<!doctype html>");
    expect(html).toContain(
      "&lt;script&gt;alert(&quot;non&quot;)&lt;/script&gt;",
    );
    expect(html).toContain("Bienvenue &lt;script&gt;alert(1)&lt;/script&gt;");
    expect(html).not.toContain('<script>alert("non")</script>');
    expect(html).toContain('id="rsvp-form"');
    expect(html).toContain('data-email="mariage@example.fr"');
    expect(html).toContain("Ce mini-site ne stocke ni ne centralise les RSVP.");
    expect(html).toContain(
      "https://portfolio.lemondeaime.com/wedding-media/byaime-video-vows.mp4",
    );
    expect(html).toContain(
      '<source src="https://portfolio.lemondeaime.com/wedding-media/byaime-video-vows.mp4" type="video/mp4">',
    );
    expect(html).toContain("--accent:#5f4a3a");
  });
});
