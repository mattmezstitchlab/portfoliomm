/** Visuels fournis pour servir de base d’inspiration, à remplacer ou vérifier avant diffusion. */
export const INSPIRATION_MEDIA = [
  ["dog-sitter", "Accompagnement des animaux", "Prestataires"],
  ["sanitaires", "Sanitaires mobiles", "Logistique"],
  ["regie", "Régie et technique", "Prestataires"],
  ["tente", "Tente de réception", "Lieux"],
  ["papeterie", "Papeterie et signalétique", "Détails"],
  ["ceremonie-chapelle", "Cérémonie à la chapelle", "Cérémonie"],
  ["drone", "Images par drone", "Prestataires"],
  ["accessibilite", "Accompagnement à l’accessibilité", "Prestataires"],
  ["interprete", "Interprétation de cérémonie", "Prestataires"],
  ["temoin", "Portrait de témoin", "Invités"],
  ["photographe", "Photographe de mariage", "Prestataires"],
  ["wedding-video", "Vidéaste de mariage", "Prestataires"],
  ["wedding-music", "Musique et soirée", "Prestataires"],
  ["wedding-ceremony", "Cérémonie en plein air", "Cérémonie"],
  ["wedding-attire", "Tenues de mariage", "Détails"],
  ["agency-hero", "Table de réception", "Réception"],
  ["agency-ceremony", "Décor de cérémonie", "Cérémonie"],
  ["wedding-flowers", "Composition florale", "Fleurs"],
] as const;
export const inspirationImages = INSPIRATION_MEDIA.map(
  ([id, title, category]) => ({
    id: `inspiration-${id}`,
    title,
    category,
    url: `/media-inspiration/${id}.jpg`,
    alt: title,
  }),
);
