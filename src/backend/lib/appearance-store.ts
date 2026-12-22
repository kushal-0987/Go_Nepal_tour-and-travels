import fs from "node:fs/promises";
import path from "node:path";

export interface SectionThemeConfig {
  id: string;
  label: string;
  description: string;
  bg: string;
  text: string;
  accent: string;
}

export interface NavItemConfig {
  id: string;
  label: string;
  href: string;
  visible: boolean;
  isBuiltin?: boolean;
}

export interface AppearanceHistoryEntry {
  id: string;
  savedAt: string;
  label: string;
  sectionThemes: SectionThemeConfig[];
  navItems: NavItemConfig[];
}

export interface SiteAppearanceConfig {
  updatedAt: string;
  sectionThemes: SectionThemeConfig[];
  navItems: NavItemConfig[];
  history?: AppearanceHistoryEntry[];
}

export const DEFAULT_APPEARANCE_CONFIG: SiteAppearanceConfig = {
  updatedAt: new Date().toISOString(),
  sectionThemes: [
    {
      id: "navbar",
      label: "Top Navigation Bar",
      description: "Main site header background, link text, and active highlight.",
      bg: "#ffffff",
      text: "#0f1c2e",
      accent: "#0f766e",
    },
    {
      id: "hero",
      label: "Hero Showcase",
      description: "Overlay tint, headline color, and primary CTA accent.",
      bg: "#0f1c2e",
      text: "#ffffff",
      accent: "#0f766e",
    },
    {
      id: "popularTours",
      label: "Popular Tours in Nepal",
      description: "Tour cards section background, headings, and pill buttons.",
      bg: "#f4f7f9",
      text: "#0f1c2e",
      accent: "#0f766e",
    },
    {
      id: "bookingSteps",
      label: "Advance Booking Procedure",
      description: "6-step wavy map timeline backdrop, card text, and step numbers.",
      bg: "#0f2430",
      text: "#ffffff",
      accent: "#f97316",
    },
    {
      id: "trekkingShowcase",
      label: "Himalayan Trekking Showcase",
      description: "5-card arch fan carousel background band and active highlight.",
      bg: "#0f3a3c",
      text: "#ffffff",
      accent: "#5eead4",
    },
    {
      id: "culture",
      label: "Cultural & Heritage Tours",
      description: "2×2 split reveal section background and heading accent.",
      bg: "#ffffff",
      text: "#0f1c2e",
      accent: "#0f766e",
    },
    {
      id: "whyUs",
      label: "Why Go Nepal Expedition",
      description: "Trust grid background, card headings, and icon highlight.",
      bg: "#f4f7f9",
      text: "#0f1c2e",
      accent: "#0f766e",
    },
    {
      id: "reviews",
      label: "What Our Clients Say",
      description: "Verified reviews band background, headline, and star accent.",
      bg: "#ffffff",
      text: "#0f1c2e",
      accent: "#f59e0b",
    },
    {
      id: "footer",
      label: "Footer",
      description: "Bottom mountain footer background tint, links, and hover accent.",
      bg: "#0f1c2e",
      text: "#f8fafc",
      accent: "#fb923c",
    },
  ],
  navItems: [
    { id: "destinations", label: "Destinations", href: "/destinations", visible: true, isBuiltin: true },
    { id: "treks", label: "Treks in Nepal", href: "/treks", visible: true, isBuiltin: true },
    { id: "tours", label: "Tours in Nepal", href: "/destinations/category/tours", visible: true, isBuiltin: true },
    { id: "company", label: "Company", href: "/about", visible: true, isBuiltin: true },
    { id: "vehicle-rental", label: "Vehicle Rental", href: "/vehicle-rental", visible: true, isBuiltin: true },
    { id: "compare", label: "Compare", href: "/compare", visible: true, isBuiltin: true },
    { id: "journal", label: "Traveler Blogs", href: "/journal", visible: true, isBuiltin: false },
  ],
};

const STORE_PATH = path.join(process.cwd(), "data", "site-appearance.json");

export async function readAppearanceConfig(): Promise<SiteAppearanceConfig> {
  try {
    const raw = await fs.readFile(STORE_PATH, "utf-8");
    const parsed = JSON.parse(raw) as Partial<SiteAppearanceConfig>;
    return {
      updatedAt: parsed.updatedAt ?? DEFAULT_APPEARANCE_CONFIG.updatedAt,
      sectionThemes:
        Array.isArray(parsed.sectionThemes) && parsed.sectionThemes.length > 0
          ? parsed.sectionThemes
          : DEFAULT_APPEARANCE_CONFIG.sectionThemes,
      navItems:
        Array.isArray(parsed.navItems) && parsed.navItems.length > 0
          ? parsed.navItems
          : DEFAULT_APPEARANCE_CONFIG.navItems,
      history: Array.isArray(parsed.history) ? parsed.history : [],
    };
  } catch {
    return { ...DEFAULT_APPEARANCE_CONFIG, history: [] };
  }
}

export async function writeAppearanceConfig(
  next: SiteAppearanceConfig,
  label = "Updated Theme & Navbar"
): Promise<SiteAppearanceConfig> {
  const previous = await readAppearanceConfig();
  const prevHistory = Array.isArray(previous.history) ? previous.history : [];
  const snapshot: AppearanceHistoryEntry = {
    id: `snap-${Date.now()}`,
    savedAt: previous.updatedAt,
    label,
    sectionThemes: previous.sectionThemes,
    navItems: previous.navItems,
  };
  const payload: SiteAppearanceConfig = {
    updatedAt: new Date().toISOString(),
    sectionThemes: next.sectionThemes,
    navItems: next.navItems,
    history: [snapshot, ...prevHistory].slice(0, 10),
  };
  await fs.mkdir(path.dirname(STORE_PATH), { recursive: true });
  await fs.writeFile(STORE_PATH, JSON.stringify(payload, null, 2), "utf-8");
  return payload;
}

export async function undoLastAppearanceChange(): Promise<SiteAppearanceConfig | null> {
  const current = await readAppearanceConfig();
  const history = Array.isArray(current.history) ? current.history : [];
  if (history.length === 0) return null;
  const [latest, ...rest] = history;
  const restored: SiteAppearanceConfig = {
    updatedAt: new Date().toISOString(),
    sectionThemes: latest.sectionThemes,
    navItems: latest.navItems,
    history: rest,
  };
  await fs.mkdir(path.dirname(STORE_PATH), { recursive: true });
  await fs.writeFile(STORE_PATH, JSON.stringify(restored, null, 2), "utf-8");
  return restored;
}
