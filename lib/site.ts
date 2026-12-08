import { hasSocial } from "./content";

/**
 * Global, editable company configuration.
 *
 * Every contact field is optional on purpose: nothing here is invented.
 * Fill in the verified values and the UI picks them up everywhere
 * (header CTA, contact page, footer, structured data). Empty values are
 * simply not rendered, so no dead links ship.
 */
export const site = {
  name: "Gloma International",
  legalName: "Gloma International Private Limited",
  shortName: "GLOMA",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://www.glomaint.com",
  description:
    "Gloma International brings strategy, design, technology and artificial intelligence together to help ambitious businesses grow and transform.",

  /** Official brand accent. Replace with the exact brand colour from the Gloma identity guide. */
  accent: "#B98A42", // sampled from the Gloma logo mark (gradient #9A6821 → #DBB26C)

  contact: {
    email: "info@glomaint.com",
    phone: "077 999 9292",
    /** Office landline. */
    office: "011 711 0174",
    whatsapp: "94779999292", // international format digits only
    address: "No 15/1/8, Mathagoda Junction, Pannipitiya, Kottawa, Sri Lanka",
    mapUrl: "",
  },

  /** Only add profiles that exist. */
  social: [
    { label: "Facebook", href: "https://www.facebook.com/profile.php?id=61552153765925" },
    { label: "YouTube · Gloma University", href: "https://www.youtube.com/@glomauniversity" },
  ] as { label: string; href: string }[],

  /** Founder profile (from glomaint.com/founder). */
  founder: {
    name: "Chathura Laknath Pallewatte",
    roles: "Founder, Chief Executive Officer & Managing Director",
    bio: [
      "Chathura Laknath Pallewatte founded Gloma International Private Limited, a Sri Lanka-based technology and business transformation company, and leads it as CEO and Managing Director.",
      "Under his leadership Gloma built a digital business ecosystem that lets individuals and small and medium enterprises launch, run and scale online businesses with minimal capital and risk, including products such as OnlineX, Bizonline.lk and the GlomaMind AI support platform.",
    ],
    focus: ["Digital strategy", "Entrepreneurship", "Digital business transformation", "Branding", "E-commerce", "AI for business"],
  },

  /**
   * Showreel video. Leave empty until a licensed/owned reel is available.
   * When set, the hero shows a "Play reel" control that expands into a
   * full-screen player. Use an MP4 (H.264) ≤ 8 MB for the muted preview.
   */
  showreel: {
    /** Full reel for the full-screen player (H.264, 1080p30, faststart). */
    src: "/media/gloma-reel.mp4",
    /** Short muted loop shown inside the hero card (720p, ~1 MB). */
    preview: "/media/gloma-reel-preview.mp4",
    poster: "/media/gloma-reel-poster.jpg",
  },
};

export const nav = [
  { label: "Work", href: "/work" },
  { label: "Services", href: "/services" },
  ...(hasSocial ? [{ label: "Social", href: "/social" }] : []),
  { label: "Products", href: "/products" },
  { label: "About", href: "/about" },
  { label: "Insights", href: "/insights" },
];

export const whatsappHref = site.contact.whatsapp
  ? `https://wa.me/${site.contact.whatsapp.replace(/\D/g, "")}`
  : "";
