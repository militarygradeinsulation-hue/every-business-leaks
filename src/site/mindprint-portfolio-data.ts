/**
 * Four owner-approved ORIGINAL Mindprint Intel Reports, not editorial /examples pages.
 * Source of truth: militarygradeinsulation-hue/mindsteal,
 * src/lib/mindprint/homepage-showcase.ts (HOMEPAGE_SHOWCASE).
 *
 * The original links were provided by the owner for unlimited public viewing.
 * Mindprint confirms their saved Intel Report IDs and subject identities in
 * its owner vault. The shared report route exposes only the owner-approved
 * report via Quick, Full, and Intel tabs, not private workspace records.
 * Do not replace these paths with /examples/ summaries or a newly generated scan.
 */
export type MindprintPortfolioExample = {
  name: string;
  slug: string;
  designation: string;
  category: string;
  src: string;
  fallbackSrc: string;
  portraitCredit: string;
  /** The exact original owner-approved shared-intel link, retained for visitors. */
  href: string;
  /** A same-site page displaying the actual saved Mindprint report, not a sample. */
  portfolioHref: string;
  /** Mindprint's published origin; used for the live embedded report. */
  liveHref: string;
};

// Four permanent, owner-approved share tokens (explicitly exempted from
// ordinary expiry checks in Mindprint's report-share-policy). These URLs open
// the EXISTING saved Intel Report. No new research / Firecrawl costs are incurred.
const REPORT_BASE = "https://businessforensics.tech/shared-intel/";
const LIVE_REPORT_BASE = "https://mindsteal.lovable.app/shared-intel/";
const ORIGINAL_REPORTS = {
  alex: "b3duZXI.XOkkyYu5Cuw3_sdeX6zAMiN3vD7uWP3X8q6Dh6pA1-M",
  codie: "b3duZXI._SWaQWj6_udrvjQG5Z-fpobIX-Ef-jB6kCtQHjscD8g",
  gary: "b3duZXI.49YOAHG-6GHVsh7KBf6DkQn7XIr9OXyupzN34WjkAbI",
  justin: "b3duZXI.PAT1Ereym5t2C_35SnyhGT-yQU49QJnF4L8AL5q55OI",
} as const;

export const MINDPRINT_PORTFOLIO_EXAMPLES: MindprintPortfolioExample[] = [
  {
    name: "Alex Hormozi",
    slug: "alex-hormozi",
    designation: "Entrepreneur, investor, author · Acquisition.com",
    category: "Growth & offers",
    src: "https://www.acquisition.com/hs-fs/hubfs/alexphoto-1.jpg?height=1200&name=alexphoto-1.jpg&width=1200",
    fallbackSrc: "https://da32ev14kd4yl.cloudfront.net/versioned/master/images/alex-hormozi.jpg",
    portraitCredit: "Photo: Acquisition.com",
    href: REPORT_BASE + ORIGINAL_REPORTS.alex,
    portfolioHref: "/mindprint/alex-hormozi",
    liveHref: LIVE_REPORT_BASE + ORIGINAL_REPORTS.alex,
  },
  {
    name: "Codie Sanchez",
    slug: "codie-sanchez",
    designation: "Entrepreneur, investor, author · Contrarian Thinking",
    category: "Ownership & investing",
    src: "https://mastersofscale.com/wp-content/uploads/2024/10/RR_CodieSanchez_colorcutout-800x627.webp",
    fallbackSrc: "https://s.hdnux.com/photos/01/54/77/47/28572124/3/1920x0.jpg",
    portraitCredit: "Photo: Masters of Scale",
    href: REPORT_BASE + ORIGINAL_REPORTS.codie,
    portfolioHref: "/mindprint/codie-sanchez",
    liveHref: LIVE_REPORT_BASE + ORIGINAL_REPORTS.codie,
  },
  {
    name: "Gary Vaynerchuk",
    slug: "gary-vaynerchuk",
    designation: "Chairman of VaynerX · CEO of VaynerMedia and VeeFriends",
    category: "Media & attention",
    src: "https://assets.entrepreneur.com/content/3x2/2000/20170518183800-gary-vaynerchuk-hero1.jpeg",
    fallbackSrc: "https://imageio.forbes.com/specials-images/imageserve/5a3407f64bbe6f192f088338/0x0.jpg?crop=1364%2C1364%2Cx205%2Cy130%2Csafe&fit=bounds&format=jpg&height=416&width=416",
    portraitCredit: "Photo: Entrepreneur",
    href: REPORT_BASE + ORIGINAL_REPORTS.gary,
    portfolioHref: "/mindprint/gary-vaynerchuk",
    liveHref: LIVE_REPORT_BASE + ORIGINAL_REPORTS.gary,
  },
  {
    name: "Justin Welsh",
    slug: "justin-welsh",
    designation: "Solopreneur, educator, creator",
    category: "Systems & solo business",
    src: "https://personaliposummit.com/assets/speaker-justin-welsh-DYp4Rfnc.jpg",
    fallbackSrc: "https://images.indiehackers.com/post-images/cdde66ca92/vOqaQ3DJwYRP8MNEjUOSMger71w1/1c86538f-6823-7d17-1e51-0c137dadf31c.png?ts=1663187804034&w=1200",
    portraitCredit: "Photo: Personal IPO Summit",
    href: REPORT_BASE + ORIGINAL_REPORTS.justin,
    portfolioHref: "/mindprint/justin-welsh",
    liveHref: LIVE_REPORT_BASE + ORIGINAL_REPORTS.justin,
  },
];
