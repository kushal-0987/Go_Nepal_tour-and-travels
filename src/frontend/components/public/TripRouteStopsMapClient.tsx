"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  CableCar,
  Car,
  Footprints,
  MapPin,
  Mountain,
  Plane,
  Ship,
} from "lucide-react";
import type { TripRouteStopDTO } from "@/backend/lib/provinces";

const ESRI = "https://server.arcgisonline.com/ArcGIS/rest/services";
const esriTileUrl = (service: string) =>
  `${ESRI}/${service}/MapServer/tile/{z}/{y}/{x}`;

const MODE_LABELS: Record<TripRouteStopDTO["segmentMode"], string> = {
  ROAD: "Road / 4WD",
  TREK: "Trekking",
  FLIGHT: "Flight / STOL",
  CABLE_CAR: "Cable Car",
  BOAT: "Boat",
};

function ModeIcon({ mode }: { mode: TripRouteStopDTO["segmentMode"] }) {
  if (mode === "FLIGHT") return <Plane className="h-3.5 w-3.5" />;
  if (mode === "TREK") return <Footprints className="h-3.5 w-3.5" />;
  if (mode === "CABLE_CAR") return <CableCar className="h-3.5 w-3.5" />;
  if (mode === "BOAT") return <Ship className="h-3.5 w-3.5" />;
  return <Car className="h-3.5 w-3.5" />;
}

function resolveStopThumb(name: string): string | null {
  const n = name.toLowerCase();
  if (n.includes("kathmandu")) return "/assets/stupa-boudhanath.jpg";
  if (n.includes("kanyam") || n.includes("fikkal") || n.includes("ilam") || n.includes("antu")) {
    return "/images/provinces/koshi-kanyam-tea.jpg";
  }
  if (n.includes("pathibhara")) return "/images/provinces/koshi-pathibhara-temple.jpg";
  if (n.includes("bhedetar") || n.includes("dharan") || n.includes("itahari") || n.includes("budhasubba")) {
    return "/images/provinces/koshi-bhedetar-dharan.jpg";
  }
  if (n.includes("halesi")) return "/images/provinces/koshi-halesi-mahadev.jpg";
  if (n.includes("koshi tappu") || n.includes("kusaha")) {
    return "/images/provinces/koshi-tappu-wetlands.jpg";
  }
  if (n.includes("taplejung")) return "/images/provinces/koshi-kanyam-tea.jpg";
  if (n.includes("janakpur") || n.includes("dhanushadham") || n.includes("jaleshwar")) {
    return "/images/provinces/madhesh-janaki-mandir.jpg";
  }
  if (n.includes("nagarkot") || n.includes("dhulikhel") || n.includes("namobuddha")) {
    return "/images/trips/foothills.jpg";
  }
  if (n.includes("kalinchowk") || n.includes("kuri") || n.includes("charikot") || n.includes("dolakha")) {
    return "/images/provinces/kalinchowk-temple.jpg";
  }
  if (n.includes("sailung") || n.includes("kalapani") || n.includes("mude")) {
    return "/images/provinces/bagmati-sailung.jpg";
  }
  if (n.includes("aama yangri") || n.includes("tarkeghyang") || n.includes("melamchi")) {
    return "/images/provinces/bagmati-aama-yangri.jpg";
  }
  if (n.includes("swargadwari") || n.includes("supa deurali") || n.includes("sandikharka") || n.includes("tamghas")) {
    return "/images/provinces/lumbini-swargadwari.jpg";
  }
  if (n.includes("badimalika") || n.includes("martadi")) {
    return "/images/provinces/sudurpashchim-badimalika.jpg";
  }
  if (n.includes("dhorpatan") || n.includes("baglung")) {
    return "/images/provinces/gandaki-dhorpatan.jpg";
  }
  if (n.includes("pokhara") || n.includes("sarangkot") || n.includes("phewa")) {
    return "/assets/pokhara-phewa-upright.jpg";
  }
  if (n.includes("muktinath") || n.includes("jomsom") || n.includes("kagbeni") || n.includes("marpha")) {
    return "/images/provinces/muktinath-temple.jpg";
  }
  if (n.includes("manakamana") || n.includes("chhabdi") || n.includes("kurintar") || n.includes("damauli")) {
    return "/images/provinces/gandaki-manakamana.jpg";
  }
  if (n.includes("ghandruk") || n.includes("sikles")) {
    return "/images/provinces/gandaki-ghandruk.jpg";
  }
  if (n.includes("lumbini") || n.includes("kapilvastu") || n.includes("tilaurakot") || n.includes("devadaha") || n.includes("ramagrama")) {
    return "/images/provinces/lumbini-maya-devi.jpg";
  }
  if (n.includes("tansen") || n.includes("rani mahal") || n.includes("butwal") || n.includes("palpa")) {
    return "/images/provinces/lumbini-rani-mahal.jpg";
  }
  if (n.includes("bardiya")) return "/images/provinces/bardiya-national-park.jpg";
  if (n.includes("rara") || n.includes("talcha") || n.includes("murma") || n.includes("jumla")) {
    return "/images/provinces/karnali-rara-lake.jpg";
  }
  if (n.includes("phoksundo") || n.includes("ringmo") || n.includes("dolpa")) {
    return "/images/provinces/shey-phoksundo-lake.jpg";
  }
  if (n.includes("khaptad") || n.includes("silgadhi") || n.includes("jhingrana")) {
    return "/images/provinces/sudurpashchim-khaptad.jpg";
  }
  if (n.includes("ramaroshan") || n.includes("jayagadh")) {
    return "/images/provinces/sudurpashchim-ramaroshan.jpg";
  }
  if (n.includes("shuklaphanta") || n.includes("mahendranagar")) {
    return "/images/provinces/sudurpashchim-shuklaphanta.jpg";
  }
  if (n.includes("chitwan") || n.includes("sauraha")) {
    return "/images/trips/safari.jpg";
  }
  if (n.includes("gosaikunda") || n.includes("gosainkunda") || n.includes("lauribina")) {
    return "/images/trips/gosainkunda.jpg";
  }
  if (n.includes("langtang") || n.includes("syabrubesi") || n.includes("dhunche")) {
    return "/images/trips/langtang.jpg";
  }
  return null;
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatProvinceLine(stop: TripRouteStopDTO): string {
  const prov = stop.provinceSlug
    ? `${stop.provinceSlug.charAt(0).toUpperCase()}${stop.provinceSlug.slice(1)} Province`
    : null;
  if (stop.district && prov) return `${stop.district}, ${prov}`;
  return stop.district || prov || "Nepal";
}

function findHighlightStopOrder(stops: TripRouteStopDTO[]): number | null {
  if (stops.length === 0) return null;
  const byElevation = stops
    .filter(
      (s) =>
        typeof s.elevationM === "number" &&
        s.elevationM > 0 &&
        !s.isStart &&
        !s.isEnd,
    )
    .sort((a, b) => (b.elevationM ?? 0) - (a.elevationM ?? 0))[0];
  if (byElevation) return byElevation.stopOrder;
  const byKeyword = stops.find(
    (s) =>
      !s.isStart &&
      !s.isEnd &&
      /temple|mandir|lake|cave|stupa|park|reserve|peak|pass|danda|mahal/i.test(
        s.name,
      ),
  );
  if (byKeyword) return byKeyword.stopOrder;
  return stops.length >= 3
    ? stops[Math.floor(stops.length / 2)].stopOrder
    : stops[0].stopOrder;
}

type LeafletModule = typeof import("leaflet");
type LeafletMap = import("leaflet").Map;
type LeafletTileLayer = import("leaflet").TileLayer;

export default function TripRouteStopsMapClient({
  stops,
  routeSummary,
}: {
  stops: TripRouteStopDTO[];
  routeSummary?: string | null;
  tripName?: string;
}) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const mapElRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const leafletRef = useRef<LeafletModule | null>(null);
  const layersRef = useRef<{
    terrain: LeafletTileLayer[];
    satellite: LeafletTileLayer[];
  } | null>(null);
  const boundsRef = useRef<import("leaflet").LatLngBounds | null>(null);

  const [inView, setInView] = useState(false);
  const [baseLayer, setBaseLayer] = useState<"terrain" | "satellite">("terrain");
  const [roadFailed, setRoadFailed] = useState(false);

  const defaultHighlightOrder = useMemo(
    () => findHighlightStopOrder(stops),
    [stops],
  );
  const firstStopOrder = stops[0]?.stopOrder ?? null;
  const [activeStopOrder, setActiveStopOrder] = useState<number | null>(
    firstStopOrder,
  );

  const geoStops = useMemo(
    () =>
      stops.filter(
        (s): s is TripRouteStopDTO & { latitude: number; longitude: number } =>
          typeof s.latitude === "number" &&
          typeof s.longitude === "number" &&
          Number.isFinite(s.latitude) &&
          Number.isFinite(s.longitude),
      ),
    [stops],
  );

  // Group stops with identical/near-identical coordinates into one marker (e.g., Kathmandu "1·6")
  const groupedPlaces = useMemo(() => {
    const groups: {
      stop: TripRouteStopDTO & { latitude: number; longitude: number };
      orders: number[];
      isHighlight: boolean;
    }[] = [];

    for (const s of geoStops) {
      const existing = groups.find(
        (g) =>
          Math.abs(g.stop.latitude - s.latitude) < 0.015 &&
          Math.abs(g.stop.longitude - s.longitude) < 0.015,
      );
      const hi = s.stopOrder === defaultHighlightOrder;
      if (existing) {
        existing.orders.push(s.stopOrder);
        if (hi) existing.isHighlight = true;
      } else {
        groups.push({
          stop: s,
          orders: [s.stopOrder],
          isHighlight: hi,
        });
      }
    }
    return groups;
  }, [geoStops, defaultHighlightOrder]);

  // Lazy-mount Leaflet when scrolled near
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      const t = window.setTimeout(() => setInView(true), 0);
      return () => window.clearTimeout(t);
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: "320px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Initialize Leaflet map with exact requested RouteMap design
  useEffect(() => {
    if (!inView || geoStops.length === 0 || !mapElRef.current || mapRef.current) {
      return;
    }

    let cancelled = false;
    let resizeObserver: ResizeObserver | null = null;
    const onWindowResize = () => mapRef.current?.invalidateSize();

    async function initMap() {
      const [L] = await Promise.all([
        import("leaflet"),
        import("leaflet/dist/leaflet.css"),
      ]);
      if (cancelled || !mapElRef.current) return;

      leafletRef.current = L;

      const map = L.map(mapElRef.current, { scrollWheelZoom: false });
      mapRef.current = map;

      const createTileLayer = (service: string) =>
        L.tileLayer(esriTileUrl(service), {
          maxZoom: 18,
          maxNativeZoom: 17,
          attribution: "Tiles &copy; Esri",
        });

      const layers = {
        terrain: [createTileLayer("World_Topo_Map")],
        satellite: [
          createTileLayer("World_Imagery"),
          createTileLayer("Reference/World_Boundaries_and_Places"),
        ],
      };
      layersRef.current = layers;

      // Default to Terrain view
      layers.terrain.forEach((layer) => layer.addTo(map));

      // Store full route bounds, and auto-focus on the 1st destination by default
      const bounds = L.latLngBounds(
        geoStops.map((s) => [s.latitude, s.longitude] as [number, number]),
      );
      boundsRef.current = bounds;
      map.setView([geoStops[0].latitude, geoStops[0].longitude], 12);

      // Render separate circular bubbles side-by-side when multiple stops share a location
      groupedPlaces.forEach((group) => {
        const { stop, orders } = group;
        const bubblesHtml = orders
          .map((orderNum) => {
            const isStopHighlight = orderNum === defaultHighlightOrder;
            return `<span style="
              display:grid;place-items:center;flex:none;
              width:34px;height:34px;
              box-sizing:border-box;border-radius:9999px;
              border:3px solid #ffffff;
              background:${isStopHighlight ? "#d97706" : "#11524a"};
              color:#ffffff;font-size:12px;font-weight:700;line-height:1;
              box-shadow:0 2px 8px rgba(0,0,0,0.4);
              font-family:Inter,system-ui,-apple-system,sans-serif;
            ">${orderNum}</span>`;
          })
          .join("");

        const totalWidth = orders.length * 34 + Math.max(0, orders.length - 1) * 4;
        const icon = L.divIcon({
          className: "",
          html: `<div style="display:flex;align-items:center;gap:4px;">${bubblesHtml}</div>`,
          iconSize: [totalWidth, 34],
          iconAnchor: [totalWidth / 2, 17],
        });

        L.marker([stop.latitude, stop.longitude], { icon, title: stop.name })
          .bindTooltip(escapeHtml(stop.name), {
            direction: "top",
            offset: [0, -16],
          })
          .on("click", () => {
            setActiveStopOrder(orders[0]);
            map.flyTo([stop.latitude, stop.longitude], 12, { duration: 1.2 });
          })
          .addTo(map);
      });

      // Keep map size accurate on container resize
      if (typeof ResizeObserver !== "undefined" && mapElRef.current) {
        resizeObserver = new ResizeObserver(() => map.invalidateSize());
        resizeObserver.observe(mapElRef.current);
      } else {
        window.addEventListener("resize", onWindowResize);
      }

      // Draw route polyline: white outer casing (8px) + deep teal foreground (#0f6b57, 4px)
      const drawRoute = (line: [number, number][], dashed: boolean) => {
        if (cancelled || !mapRef.current) return;
        L.polyline(line, { color: "#fff", weight: 8, opacity: 0.9 }).addTo(map);
        L.polyline(line, {
          color: "#0f6b57",
          weight: 4,
          dashArray: dashed ? "6 8" : undefined,
        }).addTo(map);
      };

      const path = geoStops.map(
        (s) => [s.latitude, s.longitude] as [number, number],
      );

      if (path.length >= 2) {
        const controller = new AbortController();
        const timeoutId = window.setTimeout(() => controller.abort(), 12000);
        try {
          const coords = path.map(([lat, lng]) => `${lng},${lat}`).join(";");
          const res = await fetch(
            `https://router.project-osrm.org/route/v1/driving/${coords}?overview=full&geometries=geojson`,
            { signal: controller.signal },
          );
          if (!res.ok) throw new Error(`OSRM HTTP ${res.status}`);
          const data = (await res.json()) as {
            routes?: { geometry?: { coordinates?: [number, number][] } }[];
          };
          const rawCoords = data.routes?.[0]?.geometry?.coordinates;
          if (!rawCoords || rawCoords.length < 2) {
            throw new Error("Invalid OSRM route response");
          }
          const road = rawCoords.map(
            ([lng, lat]) => [lat, lng] as [number, number],
          );
          drawRoute(road, false);
        } catch {
          if (!cancelled) {
            drawRoute(path, true);
            setRoadFailed(true);
          }
        } finally {
          window.clearTimeout(timeoutId);
        }
      }
    }

    void initMap();

    return () => {
      cancelled = true;
      resizeObserver?.disconnect();
      window.removeEventListener("resize", onWindowResize);
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
      layersRef.current = null;
    };
  }, [inView, geoStops, groupedPlaces, defaultHighlightOrder]);

  // Switch Terrain / Satellite layers cleanly
  useEffect(() => {
    const map = mapRef.current;
    const layers = layersRef.current;
    if (!map || !layers) return;
    [...layers.terrain, ...layers.satellite].forEach((layer) => layer.remove());
    layers[baseLayer].forEach((layer) => layer.addTo(map));
  }, [baseLayer]);

  const handleFitFullRoute = useCallback(() => {
    setActiveStopOrder(null);
    const map = mapRef.current;
    const bounds = boundsRef.current;
    if (map && bounds) {
      map.fitBounds(bounds, { padding: [45, 45] });
    }
  }, []);

  const handleFocusStop = useCallback((stop: TripRouteStopDTO) => {
    setActiveStopOrder(stop.stopOrder);
    const map = mapRef.current;
    if (
      map &&
      typeof stop.latitude === "number" &&
      typeof stop.longitude === "number"
    ) {
      map.flyTo([stop.latitude, stop.longitude], 12, { duration: 1.2 });
    }
  }, []);

  if (stops.length === 0 && !routeSummary) return null;

  return (
    <section
      ref={sectionRef}
      id="route-map"
      className="scroll-mt-40 rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-7 shadow-xs space-y-6"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-1">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#0f766e]">
            Route Sequence &amp; Stop Locations
          </p>
          <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-bold text-[#0f1c2e]">
            Route Map &amp; Ordered Stops
          </h2>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50/80 px-4 py-1.5 text-sm font-bold text-[#0f5c52]">
          <MapPin className="h-4 w-4" />
          {stops.length} {stops.length === 1 ? "Destination" : "Destinations"}
        </span>
      </div>

      {/* Main Layout: Left ordered stops + Right redesigned RouteMap */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* LEFT COLUMN: Vertical Numbered Stop Timeline */}
        <ol className="lg:col-span-5 relative flex flex-col justify-between gap-2.5">
          {stops.map((stop, idx) => {
            const isLast = idx === stops.length - 1;
            const isHighlight = stop.stopOrder === defaultHighlightOrder;
            const isActive = stop.stopOrder === activeStopOrder;
            const thumb = resolveStopThumb(stop.name);
            const modeLabel = MODE_LABELS[stop.segmentMode] ?? "Road / 4WD";

            return (
              <li key={stop.id} className="relative flex-1 flex">
                {!isLast && (
                  <span
                    aria-hidden="true"
                    className={`absolute left-[29px] top-[58px] bottom-[-18px] w-[2px] ${
                      isHighlight || stops[idx + 1]?.stopOrder === defaultHighlightOrder
                        ? "border-l-2 border-dashed border-amber-400"
                        : "bg-[#11524a]/65"
                    }`}
                  />
                )}

                <button
                  type="button"
                  onClick={() => handleFocusStop(stop)}
                  className={`w-full text-left flex items-center gap-3.5 rounded-2xl px-3 py-3 transition-colors border cursor-pointer ${
                    isActive
                      ? "bg-[#e8f3ef] border-[#11524a]/30 shadow-xs"
                      : "bg-slate-50/40 border-slate-100 hover:bg-[#e8f3ef]/60 hover:border-[#11524a]/15"
                  }`}
                >
                  <span
                    className={`relative z-10 h-[40px] w-[40px] shrink-0 rounded-full flex items-center justify-center text-sm font-bold text-white border-[3px] border-white shadow-[0_2px_8px_rgba(0,0,0,0.28)] ${
                      isHighlight ? "bg-[#d97706]" : "bg-[#11524a]"
                    }`}
                  >
                    {stop.stopOrder}
                  </span>

                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[15.5px] font-bold text-[#0f2924] leading-tight">
                        {stop.name}
                      </span>
                      {stop.isStart && (
                        <span className="rounded px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider bg-emerald-600 text-white">
                          Start
                        </span>
                      )}
                      {stop.isEnd && (
                        <span className="rounded px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider bg-[#11524a] text-white">
                          Finish
                        </span>
                      )}
                      {!stop.isStart && !stop.isEnd && isHighlight && (
                        <span className="rounded px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider bg-amber-400 text-amber-950">
                          Highlight
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 text-[12.5px] text-slate-600">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                      <span className="truncate">{formatProvinceLine(stop)}</span>
                    </div>

                    <div className="flex items-center gap-1.5 text-[12.5px] font-semibold text-[#11524a]">
                      {stop.elevationM ? (
                        <>
                          <Mountain className="h-3.5 w-3.5 text-amber-600" />
                          <span>
                            {stop.elevationM.toLocaleString("en-US")} m &bull;{" "}
                            {modeLabel}
                          </span>
                        </>
                      ) : (
                        <>
                          <ModeIcon mode={stop.segmentMode} />
                          <span>{modeLabel}</span>
                        </>
                      )}
                    </div>
                  </div>

                  {thumb && (
                    <div className="hidden sm:block shrink-0 h-[66px] w-[96px] rounded-xl overflow-hidden border border-slate-200/80 bg-slate-100">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={thumb}
                        alt={stop.name}
                        className="h-full w-full object-cover object-center"
                        loading="lazy"
                      />
                    </div>
                  )}
                </button>
              </li>
            );
          })}
        </ol>

        {/* RIGHT COLUMN: Exact redesigned RouteMap */}
        <div className="lg:col-span-7 space-y-3 order-first lg:order-last">
          <div className="relative isolate min-h-[260px] sm:min-h-[340px] lg:min-h-[560px] w-full rounded-[16px] overflow-hidden bg-[#dce6e3] shadow-[0_8px_28px_rgba(15,41,36,0.08)]">
            <div ref={mapElRef} className="absolute inset-0 w-full h-full" />

            {/* Top-right white floating segmented control bar */}
            <div
              className="absolute top-3 right-3 z-[1000] flex gap-1 p-1 bg-white rounded-[10px] shadow-[0_2px_10px_rgba(0,0,0,0.18)]"
              role="group"
              aria-label="Map controls"
            >
              <button
                type="button"
                aria-pressed={baseLayer === "terrain"}
                onClick={() => setBaseLayer("terrain")}
                className={`border-0 rounded-[7px] px-3 py-1.5 text-[13.5px] font-medium cursor-pointer transition-colors ${
                  baseLayer === "terrain"
                    ? "bg-[#11524a] text-white"
                    : "bg-transparent text-[#142622] hover:bg-[#eff5f3]"
                }`}
              >
                Terrain
              </button>
              <button
                type="button"
                aria-pressed={baseLayer === "satellite"}
                onClick={() => setBaseLayer("satellite")}
                className={`border-0 rounded-[7px] px-3 py-1.5 text-[13.5px] font-medium cursor-pointer transition-colors ${
                  baseLayer === "satellite"
                    ? "bg-[#11524a] text-white"
                    : "bg-transparent text-[#142622] hover:bg-[#eff5f3]"
                }`}
              >
                Satellite
              </button>
              <button
                type="button"
                onClick={handleFitFullRoute}
                className="border-0 rounded-[7px] px-3 py-1.5 bg-transparent text-[#142622] hover:bg-[#eff5f3] text-[13.5px] font-medium cursor-pointer transition-colors"
              >
                Full route
              </button>
            </div>

            {/* Bottom-left dashed-route notice (only shown when OSRM fails) */}
            {roadFailed && (
              <p className="absolute left-3 bottom-3 z-[1000] m-0 px-2.5 py-1.5 rounded-[8px] bg-white text-[#1f2d2a] text-[13px] shadow-[0_2px_10px_rgba(0,0,0,0.15)]">
                Road data didn&rsquo;t load. Dashed lines are straight connections.
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
