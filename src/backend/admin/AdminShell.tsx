"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowUpRight,
  BookOpen,
  Bot,
  Building2,
  CalendarClock,
  Car,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  FileCheck2,
  FileText,
  Globe2,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareQuote,
  Mountain,
  Palette,
  Search,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { authFetch } from "@/backend/lib/auth/client";

export interface AdminIdentityDTO {
  id?: string;
  name: string;
  email: string;
  role: string;
}

interface NavEntry {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  visible: boolean;
  exact?: boolean;
  highlightTours?: boolean;
}

interface NavGroup {
  heading?: string;
  items: NavEntry[];
}

export default function AdminShell({
  admin,
  permissions,
  title,
  subtitle,
  actions,
  children,
}: {
  admin: AdminIdentityDTO;
  permissions: readonly string[];
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const canReadTrips = permissions.includes("trips:read");
  const canReadBookings =
    permissions.includes("bookings:read") || permissions.includes("crm:read");
  const canWriteSeo = permissions.includes("seo:write");
  const [bookingAlertCount, setBookingAlertCount] = useState(0);
  const [hotelAlertCount, setHotelAlertCount] = useState(0);

  useEffect(() => {
    if (!canReadBookings && !canReadTrips) return;
    let active = true;

    async function loadAlerts() {
      try {
        const res = await authFetch("/api/admin/notifications");
        if (!res.ok) return;
        const data = (await res.json()) as {
          ok?: boolean;
          totalAlerts?: number;
          hotelApprovalAlerts?: number;
        };
        if (active && typeof data.totalAlerts === "number") {
          setBookingAlertCount(data.totalAlerts);
        }
        if (active && typeof data.hotelApprovalAlerts === "number") {
          setHotelAlertCount(data.hotelApprovalAlerts);
        }
      } catch {
        // Ignore transient polling errors
      }
    }

    loadAlerts();
    const timer = window.setInterval(loadAlerts, 30000);
    window.addEventListener("admin:notifications-refresh", loadAlerts);
    return () => {
      active = false;
      window.clearInterval(timer);
      window.removeEventListener("admin:notifications-refresh", loadAlerts);
    };
  }, [canReadBookings, canReadTrips, pathname]);

  const navGroups: NavGroup[] = [
    {
      items: [
        {
          href: "/admin",
          label: "Dashboard",
          icon: LayoutDashboard,
          visible: true,
          exact: true,
        },
      ],
    },
    {
      heading: "Operations",
      items: [
        {
          href: "/admin/bookings",
          label: "Bookings & Inquiries",
          icon: CalendarClock,
          visible: canReadBookings,
        },
        {
          href: "/admin/reviews",
          label: "Reviews",
          icon: MessageSquareQuote,
          visible: canReadTrips,
        },
      ],
    },
    {
      heading: "Destinations & Catalog",
      items: [
        {
          href: "/admin/taxonomy",
          label: "Countries & Regions",
          icon: Globe2,
          visible: canReadTrips,
        },
        {
          href: "/admin/categories",
          label: "Categories",
          icon: Layers,
          visible: canReadTrips,
        },
        {
          href: "/admin/hotels",
          label: "Hotels & Stays",
          icon: Building2,
          visible: canReadTrips,
        },
        {
          href: "/admin/vehicle-rates",
          label: "Vehicle Rates",
          icon: Car,
          visible: canReadTrips,
        },
      ],
    },
    {
      heading: "Content Management",
      items: [
        {
          href: "/admin/bot",
          label: "AI Content Bot",
          icon: Bot,
          visible: canReadTrips,
        },
        {
          href: "/admin/trips",
          label: "Trips & Tours",
          icon: Mountain,
          visible: canReadTrips,
          highlightTours: true,
        },
        {
          href: "/admin/guides",
          label: "Travel Guides",
          icon: BookOpen,
          visible: canReadTrips,
        },
        {
          href: "/admin/blog",
          label: "Blog / Journal",
          icon: FileText,
          visible: canReadTrips,
        },
        {
          href: "/admin/gallery",
          label: "Photo Gallery",
          icon: ImageIcon,
          visible: canReadTrips,
        },
      ],
    },
    {
      heading: "Company Management",
      items: [
        {
          href: "/admin/team",
          label: "Team Members",
          icon: Users,
          visible: canReadTrips,
        },
        {
          href: "/admin/company",
          label: "Company & Social",
          icon: Building2,
          visible: canWriteSeo,
        },
        {
          href: "/admin/legal-documents",
          label: "Legal Documents",
          icon: FileCheck2,
          visible: canReadTrips,
        },
      ],
    },
    {
      heading: "Website Customization",
      items: [
        {
          href: "/admin/appearance",
          label: "Theme & Navbar",
          icon: Palette,
          visible: canWriteSeo,
        },
        {
          href: "/admin/seo",
          label: "SEO & Settings",
          icon: Search,
          visible: canWriteSeo,
        },
      ],
    },
    {
      heading: "System & Security",
      items: [
        {
          href: "/admin/security",
          label: "Security & Audit",
          icon: ShieldCheck,
          visible: true,
        },
      ],
    },
  ]
    .map((group) => ({
      ...group,
      items: group.items.filter((i) => i.visible),
    }))
    .filter((group) => group.items.length > 0);

  async function handleLogout() {
    setSigningOut(true);
    try {
      await authFetch("/api/admin/auth/logout", { method: "POST" });
    } finally {
      router.push("/admin/login");
      router.refresh();
    }
  }

  const avatarInitial = (admin.name || admin.email || "A")
    .trim()
    .charAt(0)
    .toUpperCase();

  function renderSidebarContent(isMobileDrawer = false) {
    const isMini = collapsed && !isMobileDrawer;

    return (
      <div className="flex h-full flex-col justify-between gap-5">
        <div className="space-y-4">
          {/* Brand Block */}
          <Link
            href="/admin"
            onClick={() => setMobileNavOpen(false)}
            className={`flex items-center gap-3 pb-3 ${
              isMini ? "justify-center px-0" : "px-1"
            } hover:opacity-95 transition-opacity`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/Logo.png"
              alt="Go Nepal Expedition"
              className={
                isMini
                  ? "h-8 w-8 object-contain"
                  : "h-10 w-auto max-w-[110px] object-contain shrink-0"
              }
            />
            {!isMini && (
              <div className="min-w-0 leading-tight">
                <div className="font-heading text-[15px] font-bold text-white truncate">
                  Go Nepal
                </div>
                <div className="text-[11px] font-semibold text-white/80 truncate">
                  Expedition
                </div>
                <div className="text-[10px] text-white/55 tracking-wide mt-0.5">
                  Explore &middot; Trek &middot; Discover
                </div>
              </div>
            )}
          </Link>

          {!isMini && (
            <div className="px-1.5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-white/90">
              Admin Command Portal
            </div>
          )}

          {/* Grouped Navigation */}
          <nav className="space-y-4">
            {navGroups.map((group, gIdx) => (
              <div key={group.heading ?? `top-${gIdx}`} className="space-y-1">
                {group.heading && !isMini && (
                  <div className="px-2.5 pb-1 text-[10.5px] font-bold uppercase tracking-[0.12em] text-slate-400">
                    {group.heading}
                  </div>
                )}
                {group.heading && isMini && (
                  <div className="mx-auto my-1.5 h-px w-6 bg-white/15" />
                )}

                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = item.exact
                    ? pathname === item.href
                    : pathname === item.href ||
                      pathname?.startsWith(`${item.href}/`);

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      prefetch={false}
                      title={isMini ? item.label : undefined}
                      onClick={() => setMobileNavOpen(false)}
                      className={`group relative flex items-center ${
                        isMini ? "justify-center px-2 py-2.5" : "justify-between px-3 py-2.5"
                      } rounded-xl text-[13.5px] transition-all duration-150 ${
                        isActive
                          ? "bg-gradient-to-r from-[#0f766e] to-[#115e59] text-white font-semibold shadow-[0_6px_18px_rgba(15,118,110,0.35)]"
                          : "text-slate-200/85 hover:bg-white/[0.07] hover:text-white font-medium"
                      }`}
                    >
                      {/* Bright Left Active Indicator Bar */}
                      {isActive && !isMini && (
                        <span
                          aria-hidden="true"
                          className="absolute -left-3.5 top-2 bottom-2 w-1 rounded-r-full bg-[#2dd4bf]"
                        />
                      )}

                      <span className="flex items-center gap-3 min-w-0">
                        <span className="relative shrink-0">
                          <Icon
                            className={`h-[17px] w-[17px] transition-colors ${
                              isActive
                                ? "text-[#99f6e4]"
                                : "text-slate-400 group-hover:text-[#5eead4]"
                            }`}
                          />
                          {isMini &&
                            item.href === "/admin/bookings" &&
                            bookingAlertCount > 0 && (
                              <span
                                aria-label={`${bookingAlertCount} new booking or inquiry`}
                                className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-rose-500 ring-2 ring-[#0b1726] animate-pulse"
                              />
                            )}
                          {isMini &&
                            item.href === "/admin/hotels" &&
                            hotelAlertCount > 0 && (
                              <span
                                aria-label={`${hotelAlertCount} hotel item(s) awaiting approval`}
                                className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-orange-500 ring-2 ring-[#0b1726] animate-pulse"
                              />
                            )}
                        </span>
                        {!isMini && (
                          <span className="truncate flex items-center gap-2">
                            {item.highlightTours ? (
                              <>
                                Trips &amp;{" "}
                                <span className="text-[#fb923c] font-bold">
                                  Tours
                                </span>
                              </>
                            ) : (
                              item.label
                            )}
                            {item.href === "/admin/bookings" &&
                              bookingAlertCount > 0 && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/20 px-1.5 py-0.5 text-[10px] font-extrabold text-rose-300">
                                  <span className="h-2 w-2 rounded-full bg-rose-500 animate-pulse" />
                                  {bookingAlertCount}
                                </span>
                              )}
                            {item.href === "/admin/hotels" &&
                              hotelAlertCount > 0 && (
                                <span
                                  title={`${hotelAlertCount} photo(s)/property item(s) need approval`}
                                  className="inline-flex items-center gap-1 rounded-full bg-orange-500/25 px-1.5 py-0.5 text-[10px] font-extrabold text-orange-300 border border-orange-400/40"
                                >
                                  <span className="h-2 w-2 rounded-full bg-orange-400 animate-pulse" />
                                  {hotelAlertCount}
                                </span>
                              )}
                          </span>
                        )}
                      </span>

                      {!isMini && (
                        <ChevronRight
                          className={`h-3.5 w-3.5 shrink-0 transition-transform ${
                            isActive
                              ? "text-white/90"
                              : "text-slate-500 group-hover:text-white/80 group-hover:translate-x-0.5"
                          }`}
                        />
                      )}
                    </Link>
                  );
                })}
              </div>
            ))}
          </nav>
        </div>

        {/* Footer Profile Card + Actions */}
        <div className="space-y-2.5 pt-2">
          <div className="rounded-xl border border-white/10 bg-white/[0.04] overflow-hidden">
            <div
              className={`flex items-center gap-2.5 p-2.5 ${
                isMini ? "justify-center" : ""
              }`}
            >
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#0f766e]/25 border border-[#2dd4bf]/30 text-sm font-extrabold text-white">
                {avatarInitial}
              </span>
              {!isMini && (
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="text-[13px] font-bold text-white truncate">
                      {admin.name}
                    </span>
                    <span className="shrink-0 rounded-full border border-[#2dd4bf]/35 bg-[#0f766e]/30 px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-wider text-[#5eead4]">
                      {admin.role}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 truncate mt-0.5">
                    {admin.email}
                  </p>
                </div>
              )}
            </div>

            <Link
              href="/"
              title={isMini ? "View Live Site" : undefined}
              className={`flex items-center border-t border-white/10 px-3 py-2 text-[12.5px] font-medium text-slate-200 hover:bg-white/[0.08] hover:text-white transition-colors ${
                isMini ? "justify-center" : "justify-between"
              }`}
            >
              {!isMini && <span>View Live Site</span>}
              <ArrowUpRight className="h-3.5 w-3.5 text-[#5eead4]" />
            </Link>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            disabled={signingOut}
            title={isMini ? "Sign Out" : undefined}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-400/25 bg-rose-500/15 hover:bg-rose-600 px-3 py-2.5 text-[13px] font-semibold text-rose-200 hover:text-white disabled:opacity-60 cursor-pointer transition-colors"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!isMini && <span>{signingOut ? "Signing Out..." : "Sign Out"}</span>}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f4f7f9] font-sans text-[#0f1c2e] flex flex-col lg:flex-row">
      {/* Desktop Collapsible Sticky Sidebar */}
      <aside
        className={`relative hidden lg:flex lg:shrink-0 lg:flex-col border-r border-white/10 bg-[#0f1c2e] transition-[width] duration-200 ease-out lg:sticky lg:top-0 lg:h-screen ${
          collapsed ? "lg:w-[78px]" : "lg:w-[272px]"
        }`}
      >
        {/* Floating Circular Collapse Button on Right Edge */}
        <button
          type="button"
          onClick={() => setCollapsed((v) => !v)}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="absolute -right-3.5 top-7 z-30 grid h-7 w-7 place-items-center rounded-full border border-white/15 bg-[#16273c] text-slate-200 shadow-md hover:bg-[#0f766e] hover:text-white transition-colors cursor-pointer"
        >
          {collapsed ? (
            <ChevronsRight className="h-3.5 w-3.5" />
          ) : (
            <ChevronsLeft className="h-3.5 w-3.5" />
          )}
        </button>

        <div className="h-full overflow-y-auto overflow-x-hidden p-3.5 no-scrollbar">
          {renderSidebarContent(false)}
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="flex items-center justify-between border-b border-white/10 bg-[#0f1c2e] px-4 py-3 text-white lg:hidden sticky top-0 z-40">
        <div className="flex items-center gap-3 min-w-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/assets/Logo.png"
            alt="Go Nepal Expedition"
            className="h-7 w-auto object-contain shrink-0"
          />
          <span className="font-heading font-bold text-base text-white truncate">
            {title}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setMobileNavOpen((v) => !v)}
          aria-label={mobileNavOpen ? "Close menu" : "Open menu"}
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-white/10 text-white cursor-pointer"
        >
          {mobileNavOpen ? (
            <X className="h-4 w-4 text-[#5eead4]" />
          ) : (
            <Menu className="h-4 w-4" />
          )}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div className="border-b border-white/15 bg-[#0f1c2e] p-4 text-white lg:hidden">
          {renderSidebarContent(true)}
        </div>
      )}

      {/* Main Content Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="border-b border-slate-200 bg-white px-5 sm:px-8 py-6">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0f766e]">
                Operations &amp; Catalog Control
              </p>
              <h1 className="mt-1 font-heading font-bold text-2xl sm:text-3xl text-[#0f1c2e] tracking-tight">
                {title}
              </h1>
              {subtitle && (
                <p className="mt-1 text-sm text-[#475569]">{subtitle}</p>
              )}
            </div>
            {actions && (
              <div className="flex flex-wrap items-center gap-2.5">{actions}</div>
            )}
          </div>
        </header>

        <main className="flex-1 p-5 sm:p-8">
          <div className="max-w-7xl mx-auto space-y-6">{children}</div>
        </main>
      </div>
    </div>
  );
}
