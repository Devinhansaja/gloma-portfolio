/**
 * Site content.
 *
 * Editorial rules baked into this file:
 *  - No invented metrics, testimonials, client quotes or news.
 *  - `results` / `testimonial` stay empty until verified; empty sections are not rendered.
 *  - Product `status` stays null until confirmed; a null status renders no badge.
 *  - Case study narratives describe scope of work only and should be approved by
 *    each client before publishing (set `published: false` to hide a project).
 *  - `media` entries can point at real images/videos in /public. Until real assets are
 *    supplied, each project renders its own generative art direction (ProjectArt).
 */

export type ArtStyle = "orbit" | "grid" | "stripes" | "type" | "bloom" | "stack";

export type Art = {
  style: ArtStyle;
  bg: string;
  fg: string;
  ink?: string;
  mark: string;
};

export type Media =
  | { type: "art"; art: Art; caption?: string }
  | { type: "image"; src: string; alt: string; width: number; height: number; caption?: string }
  | { type: "video"; src: string; poster?: string; caption?: string }
  /**
   * A Facebook reel or post shown with Facebook's own embed player. Nothing loads
   * from Facebook until the visitor presses play. `views` is the count shown on
   * Facebook when it was added (see `viewsAsOf`).
   */
  | { type: "facebook"; url: string; kind: "reel" | "post"; views?: string; caption?: string };

/** Date the Facebook view counts below were read from the pages. */
export const viewsAsOf = "Dec 2026";

const reel = (id: string, views?: string): Media => ({ type: "facebook", kind: "reel", url: `https://www.facebook.com/reel/${id}`, views });
const fbPhoto = (fbid: string, caption?: string): Media => ({ type: "facebook", kind: "post", url: `https://www.facebook.com/photo.php?fbid=${fbid}`, caption });

/**
 * An ad campaign Gloma ran for a client. Only enter numbers taken from the ad
 * platform's own reports (Meta Ads Manager, Google Ads, TikTok Ads…) and keep
 * a screenshot of each report on file. A campaign with no metrics shows the
 * creative only, with no numbers.
 */
export type Campaign = {
  title: string;
  platform: string;            // e.g. "Meta (Facebook & Instagram)", "Google Ads"
  period?: string;             // e.g. "Mar – May 2026"
  objective?: string;          // e.g. "Online sales", "Lead generation"
  creative?: Media;            // the ad itself: image or video
  metrics: { label: string; value: string }[]; // e.g. { label: "ROAS", value: "4.2×" }
  source?: string;             // e.g. "Meta Ads Manager report, 31 May 2026"
};

export type Project = {
  slug: string;
  published: boolean;
  title: string;
  categories: string[];
  summary: string;
  year?: string;
  industry: string;
  liveUrl?: string;
  art: Art;
  previewVideo?: string;
  /**
   * Work shown when this client is picked in the homepage brand strip.
   * Put files in /public/media/work/<slug>/ and list them here, e.g.
   *   { type: "image", src: "/media/work/onlinex/home.jpg", alt: "OnlineX storefront", width: 1600, height: 1000 }
   *   { type: "video", src: "/media/work/onlinex/promo.mp4", poster: "/media/work/onlinex/promo.jpg" }
   * Left empty, the case study's own media is used.
   */
  gallery?: Media[];
  /** Real screenshot used in place of the generated artwork on cards and the case-study hero. */
  cover?: string;
  /** Real images (site screenshots, reel thumbnails) shown full size when a card is clicked. */
  shots?: Media[];
  /** Ad campaigns for this client, shown in the homepage brand showcase and on the case study. */
  campaigns?: Campaign[];
  intro: string;
  sections: { id: string; title: string; body: string; media?: Media[] }[];
  results: { value: string; label: string }[];
  testimonial?: { quote: string; name: string; role: string };
};

const P = (
  slug: string,
  title: string,
  categories: string[],
  summary: string,
  industry: string,
  art: Art,
  intro: string,
  focus: { challenge: string; strategy: string; creative: string; build: string; outcome: string },
  liveUrl?: string,
): Project => ({
  slug,
  published: true,
  title,
  categories,
  summary,
  industry,
  art,
  liveUrl,
  intro,
  results: [],
  sections: [
    { id: "challenge", title: "Challenge", body: focus.challenge, media: [{ type: "art", art: { ...art, style: "grid" } }] },
    { id: "strategy", title: "Strategy", body: focus.strategy },
    {
      id: "creative",
      title: "Creative direction",
      body: focus.creative,
      media: [
        { type: "art", art: { ...art, style: "type" } },
        { type: "art", art: { ...art, style: "bloom", bg: art.fg, fg: art.bg } },
      ],
    },
    { id: "development", title: "Development", body: focus.build, media: [{ type: "art", art: { ...art, style: "stack" } }] },
    { id: "outcome", title: "Outcome", body: focus.outcome },
  ],
});

export const projects: Project[] = [
  P(
    "onlinex",
    "OnlineX Co.",
    ["E-commerce Platform", "SaaS", "Product Development"],
    "A commerce platform built as a product, not a project.",
    "E-commerce technology",
    { style: "orbit", bg: "#101012", fg: "#C8FF4D", mark: "OnlineX" },
    "OnlineX Co. is a Gloma venture: an e-commerce platform designed so that businesses can launch and run online stores without stitching together a dozen tools.",
    {
      challenge:
        "Small and mid-sized businesses wanted to sell online but were caught between rigid templates and expensive custom builds. The platform had to be simple on the surface and robust underneath.",
      strategy:
        "We treated OnlineX as a product with a roadmap rather than a one-off build: a shared core for catalogue, orders and payments, with a modular storefront layer on top.",
      creative:
        "A confident, high-contrast identity built around a single acid accent, with an interface language that stays out of the way of each merchant's own brand.",
      build:
        "Product design, front-end and back-end engineering delivered in iterative releases, with the merchant dashboard and storefront developed in parallel.",
      outcome:
        "A platform foundation Gloma continues to develop, and a reusable commerce core that also powers client work.",
    },
    "https://onlinexco.com/",
  ),
  P(
    "bizonline",
    "Bizonline.lk",
    ["E-commerce", "Website Development"],
    "Bringing local businesses online with a clear, fast storefront.",
    "Retail & marketplaces",
    { style: "grid", bg: "#1A3CFF", fg: "#F5F4EF", mark: "bizonline" },
    "Bizonline.lk is an online commerce destination focused on making it easy for Sri Lankan businesses to reach customers on the web.",
    {
      challenge:
        "Shoppers needed a trustworthy, fast experience on mobile connections, and businesses needed a straightforward way to present products.",
      strategy:
        "Mobile-first information architecture, short purchase paths and a catalogue structure that can grow category by category.",
      creative:
        "A clean blue-and-paper palette that signals trust, with generous product photography areas and a typographic system tuned for small screens.",
      build:
        "Website development covering storefront, product listing and checkout flows, optimised for performance on mid-range devices.",
      outcome: "A scalable storefront ready for new categories and sellers.",
    },
    "https://www.bizonline.lk/",
  ),
  P(
    "smarttime",
    "Smarttime.lk",
    ["Digital Commerce", "Platform Development"],
    "A commerce platform where product detail does the selling.",
    "Consumer products",
    { style: "stripes", bg: "#F2EDE4", fg: "#121212", ink: "#B98A42", mark: "smarttime" },
    "Smarttime.lk is a digital commerce platform for considered purchases, where clear product information and trust signals matter as much as price.",
    {
      challenge:
        "Products with many variants and specifications had to be easy to compare without overwhelming customers.",
      strategy:
        "Structured product data, filterable collections and a product page template designed around the questions buyers actually ask.",
      creative:
        "A warm, editorial look: paper tones, strong black type and a single accent used for actions only.",
      build:
        "Platform development spanning catalogue management, product templates and the purchase journey.",
      outcome: "A platform that lets the team add and merchandise products quickly.",
    },
  ),
  P(
    "russels-dimbula",
    "Russel's Dimbula",
    ["Branding", "Digital Marketing", "Creative Direction"],
    "A heritage tea story told with contemporary restraint.",
    "Food & beverage",
    { style: "bloom", bg: "#1F3B2C", fg: "#E9D9B6", mark: "Russel's Dimbula" },
    "Russel's Dimbula draws on the character of Dimbula tea country. The work focused on expressing that heritage in a way that feels current.",
    {
      challenge: "Standing out in a category full of familiar tea imagery while staying true to origin.",
      strategy: "Position the brand around place and craft, and carry one consistent story from packaging to social channels.",
      creative: "Deep estate greens, a warm parchment tone and a refined serif-meets-grotesk type pairing.",
      build: "Brand assets, campaign creative and a digital marketing toolkit for ongoing content.",
      outcome: "A coherent brand system the team can apply across every channel.",
    },
  ),
  P(
    "russels-catering",
    "Russel's Tea Services & Catering",
    ["Social Media", "Video Content"],
    "Short-form video that puts a tea and catering service in front of thousands.",
    "Food & hospitality",
    { style: "bloom", bg: "#2B0F0F", fg: "#F4E6D0", ink: "#C8102E", mark: "Russel's" },
    "Russel's Tea Services and Catering provides tea services, catering and food delivery. Gloma produces short-form video content for the brand's Facebook page.",
    {
      challenge: "Reaching new corporate and event customers through social media, in a busy local food and catering market.",
      strategy: "A steady rhythm of short reels built around the service, the team and the questions customers ask.",
      creative: "People-first video: staff, service moments and conversations, cut for vertical mobile viewing.",
      build: "Planning, filming, editing and publishing reels for Facebook.",
      outcome: "An active reel library on the brand's Facebook page. View counts for featured reels are shown as reported by Facebook.",
    },
  ),
  P(
    "russel-francis-perera",
    "Russel Francis Perera",
    ["Personal Branding", "Video Content"],
    "A personal brand built on faith, family and leadership.",
    "Personal brand",
    { style: "type", bg: "#1B2433", fg: "#F1E9DA", ink: "#B98A42", mark: "Russel F. Perera" },
    "Russel Francis Perera is an entrepreneur and digital creator. Gloma supports his personal brand with short-form video content.",
    {
      challenge: "Turning a leader's story and values into content people want to follow.",
      strategy: "Regular reels that share his journey, beliefs and lessons in his own voice.",
      creative: "Warm, direct-to-camera storytelling, cut for vertical mobile viewing.",
      build: "Content planning, editing and publishing reels for Facebook.",
      outcome: "A growing personal brand presence. View counts for featured reels are shown as reported by Facebook.",
    },
  ),
  P(
    "premasiri-gamage",
    "Premasiri Gamage Consultant",
    ["Personal Branding", "Social Media", "Video Content"],
    "A trusted advisor's knowledge, shared with a growing audience.",
    "Personal brand",
    { style: "stack", bg: "#14202B", fg: "#EEF1F4", ink: "#B98A42", mark: "P. Gamage" },
    "Premasiri Gamage is an advisor, consultant, lecturer, chairman, founder, writer, TV presenter and Lions Club member. Gloma manages his Facebook presence as a digital creator.",
    {
      challenge: "Bringing many roles together into one clear, credible voice on social media.",
      strategy: "Consistent posts and reels that share his advice and experience in a way people can act on.",
      creative: "Professional, approachable visuals and short videos built for mobile feeds.",
      build: "Social media management: content planning, design, video and publishing on Facebook.",
      outcome: "An active Facebook page that keeps his audience engaged with regular content.",
    },
  ),
  P(
    "ceylon-trust",
    "Ceylon Trust Cooperation",
    ["Social Media", "Video Content", "Design"],
    "Clear, trustworthy content for a visa consultation and financial guidance service.",
    "Financial services",
    { style: "orbit", bg: "#0E2A3B", fg: "#E9F2F0", ink: "#3FB28A", mark: "Ceylon Trust" },
    "Ceylon Trust Cooperation offers visa consultation services and financial guidance for visa purposes. Gloma creates social media videos and designs for the brand.",
    {
      challenge: "Explaining visa funding and financial requirements simply, and building trust in a field where people fear hidden costs.",
      strategy: "Plain-language posts in Sinhala and English that answer common questions and set clear expectations.",
      creative: "Calm, confident visuals and short explainer reels.",
      build: "Design and video production for Facebook posts and reels.",
      outcome: "An ongoing stream of explainer content on the brand's Facebook page.",
    },
  ),
];

export const publishedProjects = projects.filter((p) => p.published);

/**
 * Client logos shown on the clientele strip, keyed by project slug.
 * Put the client's own logo file (SVG or transparent PNG) in public/media/logos/
 * and add a line here, e.g.  onlinex: "/media/logos/onlinex.svg".
 * Only use logos the client has supplied or approved.
 */
export const clientLogos: Record<string, { src: string; round?: boolean }> = {
  onlinex: { src: "/media/logos/onlinex.png" }, // from onlinexco.com
  "russels-catering": { src: "/media/logos/russels.png" }, // from russelsgroup.lk
  "russels-dimbula": { src: "/media/logos/russels-dimbula.jpg", round: true }, // from glomaint.com/works
  "russel-francis-perera": { src: "/media/logos/russel-perera.jpg", round: true }, // portrait, from glomaint.com/works
  "premasiri-gamage": { src: "/media/logos/premasiri-gamage.jpg", round: true }, // portrait, from glomaint.com/works
};

/**
 * Work published on Facebook, shown with Facebook's embed player: reels and posts Gloma made,
 * keyed by project slug, e.g. "russels-catering": [reel("<reel id>"), fbPhoto("<photo fbid>", "caption")].
 *
 * Empty for now: the reels picked earlier were simply each page's most-viewed, and they were not all
 * made by Gloma. Add only links the team confirms it produced. While this is empty, /social, the
 * home "Facebook pages we manage" section and their links stay hidden. The old picks, for reference:
 *   "russels-catering": [reel("557835020205470", "643K"), reel("1646024876637999", "327K"), reel("933325445917459", "204K"), reel("1285544063672712", "58K"), reel("1318500832703082", "45K")],
 *   "russels-dimbula": [reel("1289459620024024", "55K"), reel("2889528861415197", "34K"), reel("1364782492238884", "31K"), reel("1696311861611605", "24K"), reel("1112926081688302", "15K")],
 *   "russel-francis-perera": [reel("2424195121415701", "151K"), reel("1648969332874740", "88K"), reel("1455956056335174", "75K"), reel("1465986561405060", "55K"), reel("1557526812609953", "54K")],
 *   Premasiri Gamage: his top reels (84K, 28K, 115, 100, 92 views) have embedding turned off on Facebook,
 *   so they show "Video unavailable". Once embedding is allowed, uncomment:
 *   "premasiri-gamage": [reel("3190944944435247", "84K"), reel("1546449896969564", "28K"), reel("1159591203217466", "115"), reel("942972694766427", "100"), reel("1032813399430087", "92")],
 *   "ceylon-trust": [reel("2047109979327028"), fbPhoto("1069623255643231", "Visa funds"), fbPhoto("1020539813884909", "Make your global dreams a reality"), reel("1915963176462533"), reel("1417923045941555")],
 */
const facebookWork: Record<string, Media[]> = {};
/** Screenshots of live platforms Gloma built (taken from the public sites, Dec 2026). */
const shot = (src: string, alt: string, height = 679, width = 1520): Media => ({ type: "image", src, alt, width, height });
const webWork: Record<string, Media[]> = {
  onlinex: [
    shot("/media/sites/onlinex.jpg", "OnlineX home page: E-commerce for everyone", 735),
    shot("/media/work/onlinex-2.jpg", "OnlineX store templates for fashion, electronics and beauty shops"),
    shot("/media/work/onlinex-3.jpg", "OnlineX how-it-works guides and key benefits"),
    shot("/media/work/onlinex-4.jpg", "More OnlineX store templates: food, home and kids"),
    shot("/media/work/onlinex-5.jpg", "OnlineX shop application form"),
  ],
  bizonline: [
    shot("/media/sites/bizonline.jpg", "Bizonline.lk home page", 735),
    shot("/media/work/bizonline-2.jpg", "Bizonline.lk most popular products"),
    shot("/media/work/bizonline-3.jpg", "Bizonline.lk new products from different shops"),
  ],
  smarttime: [
    shot("/media/work/smarttime-1.jpg", "Smarttime.lk home page with categories", 631),
    shot("/media/work/smarttime-2.jpg", "Smarttime.lk product listing"),
    shot("/media/work/smarttime-3.jpg", "Smarttime.lk products with prices and stock", 549),
    shot("/media/work/smarttime-4.jpg", "More Smarttime.lk products across categories"),
  ],
};
/**
 * Thumbnails of each client's top reels (the poster frames Facebook shows for them,
 * Dec 2026). Premasiri Gamage's
 * reels can't be embedded, so his card uses his profile photo. First image = cover.
 */
const reel9 = (src: string, alt: string, width = 516, height = 919, caption?: string): Media => ({ ...shot(src, alt, height, width), ...(caption ? { caption } : {}) } as Media);
const reelShots: Record<string, Media[]> = {
  "russels-dimbula": [
    reel9("/media/work/russels-dimbula-2.jpg", "Russel's Dimbula Tea ad: a couple bringing home Dimbula tea", 516, 919, "Reel · 34K views"),
    reel9("/media/work/russels-dimbula-1.jpg", "Russel's Dimbula reel: tea leaves from the Dimbula region", 516, 919, "Reel · 55K views"),
    reel9("/media/work/russels-dimbula-3.jpg", "Russel's Dimbula reel: the founder on camera", 516, 919, "Reel · 31K views"),
    reel9("/media/work/russels-dimbula-5.jpg", "Russel's Dimbula reel with the Dimbula Premium Tea pack", 516, 919, "Reel · 15K views"),
    reel9("/media/work/russels-dimbula-4.jpg", "Russel's Dimbula reel: a handover moment", 516, 919, "Reel · 24K views"),
  ],
  "russels-catering": [
    reel9("/media/work/russels-catering-4.jpg", "Russel's catering ad: a party box with the chefs", 516, 919, "Reel · 58K views"),
    reel9("/media/work/russels-catering-2.jpg", "Russel's reel: hospitality career training", 516, 919, "Reel · 327K views"),
    reel9("/media/work/russels-catering-3.jpg", "Russel's reel: hospitality training in the classroom", 516, 919, "Reel · 204K views"),
    reel9("/media/work/russels-catering-1.jpg", "Russel's reel: interview", 689, 689, "Reel · 643K views"),
    reel9("/media/work/russels-catering-5.jpg", "Russel's reel: comedy sketch about ordering kiribath", 516, 919, "Reel · 45K views"),
  ],
  "russel-francis-perera": [
    reel9("/media/work/russel-francis-perera-2.jpg", "Russel Francis Perera reel: tea tasting", 516, 919, "Reel · 88K views"),
    reel9("/media/work/russel-francis-perera-3.jpg", "Russel Francis Perera reel: Experience the real taste of Sri Lanka", 516, 919, "Reel · 75K views"),
    reel9("/media/work/russel-francis-perera-5.jpg", "Russel Francis Perera reel: how to spot a struggling business", 516, 919, "Reel · 54K views"),
    reel9("/media/work/russel-francis-perera-4.jpg", "Russel Francis Perera reel: tea from the Dimbula region", 516, 919, "Reel · 55K views"),
    reel9("/media/work/russel-francis-perera-1.jpg", "Russel Francis Perera reel: at the tea tasting room", 413, 551, "Reel · 151K views"),
  ],
  "ceylon-trust": [
    reel9("/media/work/ceylon-trust-2.jpg", "Ceylon Trust: Show Money financial sponsorship for visas", 518, 643, "Reel"),
    reel9("/media/work/ceylon-trust-1.jpg", "Ceylon Trust reel: passport animation", 516, 919, "Reel"),
  ],
  "premasiri-gamage": [reel9("/media/work/premasiri-gamage-1.jpg", "Premasiri Gamage", 800, 1000)],
};
for (const p of projects) if (!p.gallery) p.gallery = facebookWork[p.slug] ?? webWork[p.slug];
// real images replace the generated artwork on cards and in the case study
for (const p of projects) {
  const shots = webWork[p.slug] ?? reelShots[p.slug];
  if (!shots) continue;
  p.shots = shots;
  if (shots[0].type === "image") p.cover = shots[0].src;
  let n = 1;
  for (const sec of p.sections) {
    if (!sec.media) continue;
    sec.media = sec.media.map((m) => (m.type === "art" && shots[n] ? shots[n++] : m));
  }
}

/**
 * Facebook pages Gloma manages, in the order shown on /social, each with the reels and posts
 * embedded from that page. Premasiri Gamage's reels can't be embedded, so his page shows his photo.
 */
export const managedPages = ["russels-catering", "russel-francis-perera", "russels-dimbula", "ceylon-trust", "premasiri-gamage"]
  .map((slug) => projects.find((p) => p.slug === slug && p.published))
  .filter((p): p is Project => !!p)
  .map((p) => ({ project: p, posts: facebookWork[p.slug] ?? [] }));

/** True once at least one confirmed Facebook reel or post is listed; gates /social and its links. */
export const hasSocial = managedPages.some((m) => m.posts.length > 0);

/** The media to show for a project: its gallery if supplied, otherwise its case-study media. */
export function projectGallery(p: Project): Media[] {
  if (p.gallery && p.gallery.length) return p.gallery;
  const fromSections = p.sections.flatMap((s) => s.media ?? []);
  const lead: Media = p.previewVideo ? { type: "video", src: p.previewVideo } : { type: "art", art: p.art };
  return [lead, ...fromSections];
}

export type Service = {
  slug: string;
  no: string;
  title: string;
  /** One bold line under the service name. */
  tagline: string;
  short: string;
  intro: string;
  items: string[];
  art: Art;
  approach: { title: string; body: string }[];
};

export const services: Service[] = [
  {
    slug: "digital-strategy",
    no: "01",
    title: "Digital Strategy",
    tagline: "We turn ambition into a plan you can act on.",
    short: "Clarity before code. We align business goals, customers and technology into a plan you can act on.",
    intro:
      "Every engagement starts with understanding where your business is going. We map the opportunity, prioritise the moves that matter and turn them into a roadmap.",
    items: ["Business strategy", "Digital transformation", "Growth consulting", "Technology consulting"],
    art: { style: "grid", bg: "#111111", fg: "#F5F4EF", ink: "#B98A42", mark: "Strategy" },
    approach: [
      { title: "Discover", body: "Stakeholder interviews, customer insight and a review of your current tools and data." },
      { title: "Define", body: "A clear position, priorities and measurable goals agreed by the people who own them." },
      { title: "Roadmap", body: "A sequenced plan covering brand, marketing, technology and operations." },
    ],
  },
  {
    slug: "branding-creative",
    no: "02",
    title: "Branding & Creative",
    tagline: "We make your brand impossible to ignore.",
    short: "Identities and creative systems that make businesses recognisable and remembered.",
    intro: "We build brands as systems: a strategy, a voice and a visual language that scale from a logo to a full campaign.",
    items: ["Brand identity", "Logo design", "Creative direction", "Personal brand development", "Graphic design", "Video production"],
    art: { style: "bloom", bg: "#B98A42", fg: "#111111", mark: "Brand" },
    approach: [
      { title: "Position", body: "What you stand for and who you are for, written down and agreed." },
      { title: "Express", body: "Name, logo, typography, colour, imagery and motion principles." },
      { title: "Equip", body: "Guidelines and templates so every team can apply the brand consistently." },
    ],
  },
  {
    slug: "website-development",
    no: "03",
    title: "Website Development",
    tagline: "We build websites that work as hard as you do.",
    short: "Fast, accessible, beautifully crafted websites — from landing pages to advanced interactive experiences.",
    intro: "Your website is your hardest-working salesperson. We design and engineer sites that perform, convert and are easy to manage.",
    items: ["Corporate websites", "Advanced interactive websites", "E-commerce websites", "Website redesign", "Landing pages", "CMS development"],
    art: { style: "stack", bg: "#F2EDE4", fg: "#111111", ink: "#1A3CFF", mark: "Web" },
    approach: [
      { title: "Plan", body: "Content strategy, sitemap and conversion goals." },
      { title: "Design", body: "Editorial layouts, motion and responsive systems." },
      { title: "Engineer", body: "Modern frameworks, CMS integration, performance and SEO built in." },
    ],
  },
  {
    slug: "software-product-development",
    no: "04",
    title: "Software & Product Development",
    tagline: "We engineer systems around how you really work.",
    short: "Custom platforms and business systems engineered around how your organisation actually works.",
    intro: "From internal management systems to SaaS products, we design, build and maintain software that removes friction from your operations.",
    items: ["Custom business management systems", "SaaS platforms", "CRM systems", "ERP solutions", "Mobile applications", "Cloud-based systems"],
    art: { style: "orbit", bg: "#1A3CFF", fg: "#F5F4EF", mark: "Product" },
    approach: [
      { title: "Model", body: "Map processes, data and users before writing code." },
      { title: "Build", body: "Iterative releases with working software every sprint." },
      { title: "Scale", body: "Cloud infrastructure, monitoring and long-term support." },
    ],
  },
  {
    slug: "ai-automation",
    no: "05",
    title: "AI & Automation",
    tagline: "We give your team time back.",
    short: "Practical AI that answers customers, automates routine work and keeps your team focused on what matters.",
    intro: "We design AI assistants and automated workflows around real business processes, with clear human hand-offs and measurable goals.",
    items: ["AI assistants", "Business automation", "WhatsApp automation", "AI customer service", "Intelligent workflow systems"],
    art: { style: "orbit", bg: "#C8FF4D", fg: "#111111", mark: "AI" },
    approach: [
      { title: "Identify", body: "Find repetitive, high-volume work where automation genuinely helps." },
      { title: "Design", body: "Conversation design, guardrails and escalation to people." },
      { title: "Integrate", body: "Connect to WhatsApp, CRM, inventory and the tools you already use." },
    ],
  },
  {
    slug: "digital-marketing",
    no: "06",
    title: "Digital Marketing",
    tagline: "We turn attention into enquiries.",
    short: "Content, social and performance marketing that builds audiences and turns attention into enquiries.",
    intro: "We plan and run marketing that compounds: consistent content, targeted paid media and search visibility measured against business goals.",
    items: ["Social media management", "Paid advertising", "Content strategy", "Search engine optimisation", "Lead generation"],
    art: { style: "stripes", bg: "#E8E6FF", fg: "#2A1D8F", mark: "Growth" },
    approach: [
      { title: "Plan", body: "Audience, channels, content pillars and a realistic calendar." },
      { title: "Create", body: "Design, copy and video produced in-house." },
      { title: "Optimise", body: "Reporting tied to leads and sales, not vanity numbers." },
    ],
  },
];

export type Product = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  /** Verified status only. null = not shown. */
  status: null | "Live" | "Beta" | "In development" | "Coming soon";
  url?: string;
  /** What kind of product it is, shown as a label. */
  kind?: string;
  /** Screenshot of the live product (public/media/sites). */
  image?: string;
  art: Art;
  features: string[];
  projectSlug?: string;
  /** Filled in below: the image shown on cards (screenshot or case-study cover). */
  cover?: string;
  /** Filled in below: every real image for this product, opened in the Lightbox. */
  shots?: { src: string; alt: string }[];
};

export const products: Product[] = [
  {
    slug: "onlinex",
    name: "OnlineX · Gloma Commerce",
    kind: "E-commerce platform",
    tagline: "E-commerce for everyone.",
    description: "Gloma's online-store platform for Sri Lankan businesses of every size: a reliable, low-cost store with cash on delivery or card payments and courier delivery, run from one simple screen.",
    status: "Live",
    url: "https://onlinexco.com/",
    image: "/media/sites/onlinex.jpg",
    art: projects.find((x) => x.slug === "onlinex")!.art,
    features: [
      "Ready-made templates you can make your own",
      "Cash on delivery and card payments",
      "Parcels sent with Koombiyo and other couriers",
      "A free shop address: yourshop.onlinexco.com",
      "Pay monthly by how many products you sell",
      "Local support in Sinhala or English",
    ],
    projectSlug: "onlinex",
  },
  {
    slug: "bizonline",
    name: "Bizonline.lk",
    kind: "Online marketplace",
    tagline: "Sri Lanka's shops, in one marketplace.",
    description: "A multi-vendor marketplace where businesses open their own shop and sell everything from phones to fashion and home goods to customers across Sri Lanka.",
    status: "Live",
    url: "https://www.bizonline.lk/",
    image: "/media/sites/bizonline.jpg",
    art: projects.find((x) => x.slug === "bizonline")!.art,
    features: ["Sellers open their own shop", "Search across every shop", "Categories from electronics to fashion", "Cart, sign-in and WhatsApp chat"],
    projectSlug: "bizonline",
  },
  {
    slug: "gloma-loan",
    name: "Gloma Loan",
    kind: "Fintech platform",
    tagline: "Daily business financing for shop owners.",
    description: "Simple, transparent daily business loans for established shop owners across Sri Lanka, with an online application and an admin panel for daily collection and repayments.",
    status: "Live",
    url: "https://glomaloan.lk/",
    image: "/media/sites/gloma-loan.jpg",
    art: { style: "grid", bg: "#0B1A3A", fg: "#F5F4EF", ink: "#B98A42", mark: "Gloma Loan" },
    features: ["Guided online application", "Eligibility check before applying", "Daily collection and instalment tracking", "Admin panel for agents and administrators"],
  },
  {
    slug: "smarttime",
    name: "Smarttime.lk",
    kind: "Commerce platform",
    tagline: "Considered purchases, clearly presented.",
    description: "A digital commerce platform built around structured product information.",
    status: null,
    art: projects.find((x) => x.slug === "smarttime")!.art,
    features: ["Structured product data", "Filterable collections", "Comparison-friendly product pages"],
    projectSlug: "smarttime",
  },
  {
    slug: "glomamind",
    name: "GlomaMind",
    kind: "AI customer support",
    tagline: "An AI assistant on your WhatsApp, answering in seconds.",
    description: "A customer-support platform: businesses connect their WhatsApp Business number or Telegram bot, add their own information, and an AI assistant answers common questions about products, prices, delivery, opening hours and policies at any time of day.",
    status: null,
    url: "https://www.glomaint.com/glomamind",
    art: services[4].art,
    features: [
      "WhatsApp Business and Telegram",
      "Answers only from the business's own information",
      "Shows the sources behind every answer",
      "Hands hard questions to your team in a shared inbox",
      "Import documents, FAQs or your website",
      "Built for online stores, hotels, clinics and institutes",
    ],
  },
  {
    slug: "management-systems",
    name: "Custom Digital Management Systems",
    kind: "Business software",
    tagline: "Your operations, in one system.",
    description: "Business management systems shaped around each organisation's processes — inventory, sales, HR, reporting.",
    status: null,
    art: services[3].art,
    features: ["Role-based access", "Reporting dashboards", "Cloud hosted", "Integrations"],
  },
];

// products reuse their screenshot plus the real images from their case study
for (const p of products) {
  const proj = p.projectSlug ? projects.find((x) => x.slug === p.projectSlug) : undefined;
  const list: { src: string; alt: string }[] = p.image ? [{ src: p.image, alt: `${p.name} home page` }] : [];
  for (const m of proj?.shots ?? []) if (m.type === "image" && !list.some((x) => x.src === m.src)) list.push({ src: m.src, alt: m.alt });
  p.shots = list;
  p.cover = p.image ?? proj?.cover;
}

export const journalCategories = [
  "Artificial Intelligence",
  "Digital Transformation",
  "Business Growth",
  "E-commerce",
  "Branding",
  "Technology",
  "Digital Marketing",
] as const;

export type Article = {
  slug: string;
  title: string;
  category: (typeof journalCategories)[number];
  excerpt: string;
  date: string;
  readTime: string;
  art: Art;
  body: { h?: string; p: string }[];
};

/** Opinion / guidance pieces only — no company news or claims. */
export const articles: Article[] = [
  {
    slug: "ai-automation-start-small",
    title: "Start small: a practical way into AI automation",
    category: "Artificial Intelligence",
    excerpt: "The most valuable AI projects rarely start with a moonshot. They start with one repetitive task that everyone quietly dislikes.",
    date: "2026-11-18",
    readTime: "5 min",
    art: { style: "orbit", bg: "#C8FF4D", fg: "#111111", mark: "AI" },
    body: [
      { p: "Most businesses we speak to feel they should be doing something with AI, but are unsure where to begin. The answer is usually less dramatic than the headlines suggest." },
      { h: "Look for volume, not novelty", p: "Good first candidates are tasks that happen many times a day and follow a recognisable pattern: answering the same customer questions, qualifying enquiries, updating records, sending reminders." },
      { h: "Design the hand-off first", p: "An assistant that knows when to pass a conversation to a person is far more useful than one that tries to answer everything. Decide early what the escalation path looks like and who owns it." },
      { h: "Measure against the old way", p: "Agree before launch how you will judge success — response time, hours saved, enquiries handled — and compare honestly against how the work was done before." },
      { p: "Once one workflow is running well, the second and third come much faster, because the integrations, guardrails and team habits are already in place." },
    ],
  },
  {
    slug: "website-as-a-product",
    title: "Treat your website like a product, not a project",
    category: "Digital Transformation",
    excerpt: "A launch date is the beginning of a website's life, not the end. Here is how to plan for that.",
    date: "2026-10-30",
    readTime: "4 min",
    art: { style: "stack", bg: "#F2EDE4", fg: "#111111", ink: "#1A3CFF", mark: "Web" },
    body: [
      { p: "Many websites are commissioned like buildings: designed, built, handed over, then left alone for years. Customer expectations move faster than that." },
      { h: "Ship, then learn", p: "Launch with the content and journeys that matter most, then use real behaviour to decide what to improve next." },
      { h: "Own your content", p: "A well-structured CMS means your team can publish and update without waiting on developers." },
      { h: "Budget for evolution", p: "Plan a small, regular investment in improvements instead of a large rebuild every few years." },
    ],
  },
  {
    slug: "brand-consistency-small-teams",
    title: "Brand consistency for small teams",
    category: "Branding",
    excerpt: "You don't need a 100-page guideline to look consistent. You need a few clear rules and good templates.",
    date: "2026-10-08",
    readTime: "4 min",
    art: { style: "bloom", bg: "#B98A42", fg: "#111111", mark: "Brand" },
    body: [
      { p: "Consistency is what turns a logo into a brand. For small teams, it comes from making the right choice the easy choice." },
      { h: "Limit the palette", p: "Two typefaces, a handful of colours and a clear rule for when the accent is used." },
      { h: "Template the repeatable", p: "Social posts, proposals and presentations should start from templates, not blank pages." },
      { h: "Appoint a guardian", p: "Someone should own the brand day to day — and have permission to say no." },
    ],
  },
];

export const capabilitiesMarquee = [
  "Strategy",
  "Brand identity",
  "Websites",
  "E-commerce",
  "SaaS platforms",
  "AI assistants",
  "WhatsApp automation",
  "Mobile apps",
  "Digital marketing",
  "Creative direction",
];

/**
 * Meta (Facebook & Instagram) ad results across the campaigns Gloma runs.
 * Figures as supplied from Meta Ads Manager (lifetime results, read 8 Dec 2026).
 * Update the numbers and `asOf` together when refreshing from Ads Manager.
 */
/** Real ad creatives (exported from Meta Ads Manager), keyed by campaign name. */
export const adCreatives: Record<string, string> = {
  "Russel P 10": "/media/ads/russel-p10.jpg",
  "Russel P 2": "/media/ads/russel-p2.jpg",
  "Russel TC 1": "/media/ads/russel-tc1.jpg",
  "Russel P 5": "/media/ads/russel-p5.jpg",
  "Russel P 6": "/media/ads/russel-p6.jpg",
  "Russel Driver 2": "/media/ads/russel-driver-2.jpg",
  "GC New 1": "/media/ads/gc-new-1.jpg",
  "Russel Driver": "/media/ads/russel-driver.jpg",
};

export const adResults = {
  platform: "Meta Ads Manager",
  scope: "Lifetime results",
  asOf: "8 Dec 2026",
  currency: "LKR",
  totals: [
    { label: "People reached", value: 2017467, short: "2.02M", note: "unique people", accent: true },
    { label: "Impressions", value: 4735387, short: "4.74M", note: "times on screen" },
    { label: "Post engagements", value: 626030, short: "626K", note: "reactions, comments & more" },
    { label: "Clicks", value: 172753, short: "172.8K", note: "clicks on our ads" },
    { label: "Link clicks", value: 48788, short: "48.8K", note: "visits to pages & chats" },
    { label: "Ad budget managed", value: 1108186, short: "LKR 1.11M", note: "total spend", accent: true, money: true },
  ],
  byReach: [
    { name: "Russel P 10", objective: "Awareness", reach: 149383, impressions: 199627 },
    { name: "Russel P 2", objective: "Awareness", reach: 73343, impressions: 79282 },
    { name: "Russel TC 1", objective: "Engagement", reach: 55717, impressions: 144728 },
    { name: "Russel P 5", objective: "Awareness", reach: 51132, impressions: 54420 },
    { name: "Russel P 6", objective: "Awareness", reach: 45748, impressions: 50380 },
    { name: "Russel Driver 2", objective: "Engagement", reach: 43128, impressions: 115628 },
  ],
  byConversations: [
    { name: "Russel TC 1", objective: "Engagement", conversations: 2057, costPer: 17.54 },
    { name: "Russel Driver 2", objective: "Engagement", conversations: 1827, costPer: 11.08 },
    { name: "GC New 1", objective: "Engagement", conversations: 482, costPer: 28.74 },
    { name: "Russel Driver", objective: "Engagement", conversations: 424, costPer: 4.56 },
    { name: "P Gamage New 3", objective: "Engagement", conversations: 408, costPer: 50.73 },
  ],
  highlights: [
    { tag: "Biggest reach", name: "Russel P 10", objective: "Awareness", value: "149,383", unit: "people reached",
      rows: [["Impressions", "199,627"], ["Cost per 1,000 reached", "LKR 41.21"], ["Engagements", "970"]] },
    { tag: "Most results", name: "Russel TC 1", objective: "Engagement", value: "2,057", unit: "conversations started",
      rows: [["Click-through rate", "8.31%"], ["Cost per conversation", "LKR 17.54"], ["People reached", "55,717"]] },
    { tag: "Best value", name: "Russel Driver", objective: "Engagement", value: "LKR 4.56", unit: "per conversation",
      rows: [["Click-through rate", "16.56%"], ["Conversations", "424"], ["Clicks", "1,675"]] },
  ],
};

/**
 * Websites Gloma has built. `embeddable` is false when the site itself forbids
 * being shown inside another page (X-Frame-Options / CSP frame-ancestors);
 * those show the screenshot and a link only. Screenshots: /public/media/sites/.
 */
export type Website = {
  slug: string;
  name: string;
  url: string;
  category: string;
  /** What the site is. */
  description: string;
  /** What it was built to do for the client. */
  builtFor: string;
  image: string;
  embeddable: boolean;
};

export const websites: Website[] = [
  { slug: "pettah-mall", name: "Pettah Mall", url: "https://pettahmall.com/", category: "Online marketplace", image: "/media/sites/pettah-mall.jpg", embeddable: true,
    description: "Pettah's historic wholesale bazaar, online: shop wholesale and retail from verified traders, delivered island-wide.",
    builtFor: "Give Pettah's traders an online storefront, so buyers can shop the bazaar without travelling to it." },
  { slug: "aquazone", name: "Aquazone", url: "https://aquazoneornermentalfishfarm.lk/", category: "Export business", image: "/media/sites/aquazone.jpg", embeddable: true,
    description: "Website for a Sri Lankan exporter of live ornamental freshwater fish, supplying wholesalers and aquariums worldwide.",
    builtFor: "Reach overseas buyers and turn visits into quotation requests." },
  { slug: "rockford-academy", name: "Rockford Academy", url: "https://rockfordedu.com/", category: "Education", image: "/media/sites/rockford-academy.jpg", embeddable: false,
    description: "An English academy preparing young people through spoken English, communication, confidence building and personal development.",
    builtFor: "Present the academy's programmes clearly and bring in student enquiries." },
  { slug: "gloma-loan", name: "Gloma Loan", url: "https://glomaloan.lk/", category: "Fintech platform", image: "/media/sites/gloma-loan.jpg", embeddable: false,
    description: "Business financing for shop owners, with daily collection, recovery and instalment management for agents and administrators.",
    builtFor: "Let shop owners apply easily, and run collections and repayments in one system." },
  { slug: "novalys-capital", name: "Novalys Capital", url: "https://novalyscapital.ca/", category: "Finance · Canada", image: "/media/sites/novalys-capital.jpg", embeddable: true,
    description: "A French-language site that connects people planning a financing project with an independent broker.",
    builtFor: "Bring the broker qualified enquiries from people with a financing project." },
  { slug: "renua-medspa", name: "Renüa Medspa", url: "https://renuamedspa.com/", category: "Health & beauty · Canada", image: "/media/sites/renua-medspa.jpg", embeddable: true,
    description: "Site for a medspa in Mascouche, Québec, presenting non-invasive body, pelvic-comfort and wellness treatments with online booking.",
    builtFor: "Explain each treatment clearly and get clients booking online." },
  { slug: "gonano", name: "GoNano · Nano Restoration", url: "https://magic-mirror-art.lovable.app/", category: "Home services", image: "/media/sites/gonano.jpg", embeddable: true,
    description: "Nano coatings and sealants for roofs, concrete and brick, with a free-estimate journey front and centre.",
    builtFor: "Show what the coatings do and turn visitors into free-estimate requests." },
  { slug: "russels-group", name: "Russel's", url: "https://russelsgroup.lk/", category: "Food & wellness", image: "/media/sites/russels-group.jpg", embeddable: true,
    description: "Group website for Russel's catering services, tea services and Ceylon wellness teas.",
    builtFor: "Bring the group's catering, tea services and tea products together under one brand." },
  { slug: "onlinex", name: "OnlineX · Gloma Commerce", url: "https://onlinexco.com/", category: "E-commerce platform", image: "/media/sites/onlinex.jpg", embeddable: false,
    description: "Gloma's own online-store platform for Sri Lankan businesses: pick a template, add products, take cash on delivery or card payments and send parcels by courier.",
    builtFor: "Give businesses of every size a low-cost online store that opens the day they are approved, with local support in Sinhala or English." },
  { slug: "bizonline", name: "Bizonline.lk", url: "https://www.bizonline.lk/", category: "E-commerce marketplace", image: "/media/sites/bizonline.jpg", embeddable: true,
    description: "Online marketplace where Sri Lankan businesses open their own shop and sell to customers across the island.",
    builtFor: "Let local businesses start selling online without building a store of their own." },
  { slug: "bay-and-bloor", name: "Bay and Bloor Designers", url: "https://bayandbloordesigners.com/", category: "Fashion e-commerce", image: "/media/sites/bay-and-bloor.jpg", embeddable: true,
    description: "Online clothing store with women's wear, yoga wear, shirts, vests and ties, with a shopping cart.",
    builtFor: "Sell the collection online through a premium storefront that is easy to shop." },
];
