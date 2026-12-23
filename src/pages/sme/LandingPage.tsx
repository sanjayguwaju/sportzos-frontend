import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link } from "react-router";
import { API_DOCS_URL } from "@/api/axios";
import { coachesApi, eventsApi, marketplaceApi, venuesApi } from "@/api/services";
import { useAuth, useTheme } from "@/contexts";

const SPORT_FALLBACK_IMAGES: Record<string, string> = {
  futsal: "/images/home/venue-futsal.jpg",
  football: "/images/home/hero-stadium.jpg",
  soccer: "/images/home/hero-stadium.jpg",
  badminton: "/images/home/venue-badminton.jpg",
  cricket: "/images/home/venue-cricket.jpg",
  basketball: "/images/home/venue-badminton.jpg",
  tennis: "/images/home/venue-badminton.jpg",
};

function getSportImage(sportTypes?: string[] | string, index = 0): string {
  const list = Array.isArray(sportTypes) ? sportTypes : sportTypes ? [sportTypes] : [];
  for (const raw of list) {
    const key = raw.trim().toLowerCase();
    for (const [match, path] of Object.entries(SPORT_FALLBACK_IMAGES)) {
      if (key.includes(match)) return path;
    }
  }
  const cycle = [
    "/images/home/venue-futsal.jpg",
    "/images/home/venue-badminton.jpg",
    "/images/home/venue-cricket.jpg",
  ];
  return cycle[index % cycle.length];
}

function formatDateRange(start?: string, end?: string): string {
  if (!start) return "Upcoming";
  const fmt = (d: string) =>
    new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric" });
  const s = fmt(start);
  if (!end || start.slice(0, 10) === end.slice(0, 10)) return s;
  return `${s} – ${fmt(end)}`;
}

function getInitials(name?: string): string {
  if (!name) return "SZ";
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("");
}

export default function LandingPage() {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const [venues, setVenues] = useState<any[]>([]);
  const [events, setEvents] = useState<any[]>([]);
  const [coaches, setCoaches] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSport, setSelectedSport] = useState("All");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    Promise.allSettled([
      venuesApi.list(),
      eventsApi.list(),
      coachesApi.list(),
      marketplaceApi.products(),
    ])
      .then(([vRes, eRes, cRes, pRes]) => {
        if (vRes.status === "fulfilled") setVenues(vRes.value.data.data || []);
        if (eRes.status === "fulfilled") setEvents(eRes.value.data.data || []);
        if (cRes.status === "fulfilled") setCoaches(cRes.value.data.data || []);
        if (pRes.status === "fulfilled") setProducts(pRes.value.data.data || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const availableSports = useMemo(() => {
    const set = new Set<string>();
    venues.forEach((v) => {
      (v.sportTypes || []).forEach((s: string) => {
        if (s?.trim()) set.add(s.trim());
      });
    });
    return ["All", ...Array.from(set)];
  }, [venues]);

  const filteredVenues = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return venues.filter((v) => {
      const matchesSport =
        selectedSport === "All" ||
        (v.sportTypes || []).some(
          (s: string) => s.trim().toLowerCase() === selectedSport.toLowerCase(),
        );
      if (!matchesSport) return false;
      if (!q) return true;
      const haystack = [
        v.name,
        v.city,
        v.address,
        v.description,
        ...(v.sportTypes || []),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [venues, searchQuery, selectedSport]);

  const handleHeroSearch = (e: FormEvent) => {
    e.preventDefault();
    const target = document.getElementById("venues");
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const featuredEvent = events[0];

  const roleCards = [
    {
      role: "player",
      eyebrow: "FOR ATHLETES & SQUADS",
      title: "Player",
      desc: "Lock turf and indoor courts in seconds, book certified coaches, join local tournaments, and shop match-grade gear.",
      perks: ["10-min Redis slot holds", "eSewa & Khalti checkout", "QR tickets & live alerts"],
      accent: "from-brand-500 to-indigo-600",
    },
    {
      role: "venue_owner",
      eyebrow: "FOR ARENAS & CLUBS",
      title: "Venue Owner",
      desc: "Manage multi-court schedules, peak-hour pricing rules, maintenance blocks, and automated payout settlements.",
      perks: ["Zero double-bookings", "Dynamic peak pricing", "Real-time occupancy dashboard"],
      accent: "from-emerald-500 to-teal-600",
    },
    {
      role: "coach",
      eyebrow: "FOR TRAINERS & ACADEMIES",
      title: "Certified Coach",
      desc: "Showcase certifications, accept 1-on-1 or group training bookings, and build verified athlete reviews.",
      perks: ["Hourly session calendar", "Verified client ratings", "Direct payouts"],
      accent: "from-amber-500 to-orange-600",
    },
    {
      role: "organizer",
      eyebrow: "FOR LEAGUES & EVENTS",
      title: "Event Organizer",
      desc: "Launch futsal cups, cricket leagues, or badminton opens with team registration, capacity tracking, and QR check-in.",
      perks: ["Automated team rosters", "Instant ticket QR codes", "Live gate check-in"],
      accent: "from-rose-500 to-pink-600",
    },
  ];

  return (
    <div className="min-h-screen scroll-smooth bg-white text-gray-900 antialiased dark:bg-gray-950 dark:text-white">
      {/* Sticky Glassmorphic Navbar */}
      <header className="sticky top-0 z-40 border-b border-gray-200/80 bg-white/85 backdrop-blur-xl transition-colors dark:border-gray-800/80 dark:bg-gray-950/85">
        <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="group flex items-center gap-2.5">
            <div className="flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-emerald-500 text-white shadow-sm transition-transform group-hover:scale-105">
              <svg
                className="size-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="9" />
                <path d="M12 3c2.5 3.2 2.5 14.8 0 18" />
                <path d="M3.6 9h16.8" />
                <path d="M3.6 15h16.8" />
              </svg>
            </div>
            <div className="flex flex-col leading-none">
              <span className="text-lg font-extrabold tracking-tight text-gray-900 dark:text-white">
                Sportz<span className="text-brand-500">OS</span>
              </span>
              <span className="text-[10px] font-semibold tracking-widest text-gray-400 uppercase">
                Sports Ecosystem
              </span>
            </div>
          </Link>

          <nav
            aria-label="Primary"
            className="hidden items-center gap-7 text-sm font-medium text-gray-600 md:flex dark:text-gray-300"
          >
            <a href="#venues" className="transition-colors hover:text-brand-500 dark:hover:text-brand-400">
              Venues
            </a>
            <a href="#events" className="transition-colors hover:text-brand-500 dark:hover:text-brand-400">
              Tournaments
            </a>
            <a href="#coaches" className="transition-colors hover:text-brand-500 dark:hover:text-brand-400">
              Coaches
            </a>
            <a href="#marketplace" className="transition-colors hover:text-brand-500 dark:hover:text-brand-400">
              Gear
            </a>
            <a href="#how-it-works" className="transition-colors hover:text-brand-500 dark:hover:text-brand-400">
              How It Works
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              className="flex size-10 items-center justify-center rounded-xl border border-gray-200 bg-gray-50 text-gray-600 transition-colors hover:bg-gray-100 hover:text-gray-900 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-white"
            >
              {theme === "dark" ? (
                <svg className="size-4.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
                </svg>
              ) : (
                <svg className="size-4.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                </svg>
              )}
            </button>

            {user ? (
              <Link
                to="/dashboard"
                className="rounded-xl bg-brand-500 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-brand-600"
              >
                Go to Dashboard
              </Link>
            ) : (
              <div className="hidden items-center gap-2.5 sm:flex">
                <Link
                  to="/signin"
                  className="rounded-xl border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-900"
                >
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  className="rounded-xl bg-brand-500 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-brand-600"
                >
                  Get Started
                </Link>
              </div>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
              className="flex size-10 items-center justify-center rounded-xl border border-gray-200 text-gray-700 md:hidden dark:border-gray-800 dark:text-gray-200"
            >
              <svg className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                {mobileMenuOpen ? (
                  <path strokeLinecap="round" d="M6 6l12 12M6 18L18 6" />
                ) : (
                  <path strokeLinecap="round" d="M4 7h16M4 12h16M4 17h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Menu Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-gray-200 bg-white px-4 py-4 md:hidden dark:border-gray-800 dark:bg-gray-950">
            <nav className="flex flex-col gap-3 text-sm font-medium text-gray-700 dark:text-gray-200">
              <a href="#venues" onClick={() => setMobileMenuOpen(false)} className="py-1 hover:text-brand-500">
                Venues
              </a>
              <a href="#events" onClick={() => setMobileMenuOpen(false)} className="py-1 hover:text-brand-500">
                Tournaments
              </a>
              <a href="#coaches" onClick={() => setMobileMenuOpen(false)} className="py-1 hover:text-brand-500">
                Coaches
              </a>
              <a href="#marketplace" onClick={() => setMobileMenuOpen(false)} className="py-1 hover:text-brand-500">
                Gear Marketplace
              </a>
              <a href="#how-it-works" onClick={() => setMobileMenuOpen(false)} className="py-1 hover:text-brand-500">
                How It Works
              </a>
              {!user && (
                <div className="mt-2 grid grid-cols-2 gap-2.5 border-t border-gray-100 pt-3 dark:border-gray-800">
                  <Link
                    to="/signin"
                    className="rounded-xl border border-gray-300 py-2.5 text-center text-sm font-semibold text-gray-800 dark:border-gray-700 dark:text-gray-200"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/signup"
                    className="rounded-xl bg-brand-500 py-2.5 text-center text-sm font-semibold text-white"
                  >
                    Get Started
                  </Link>
                </div>
              )}
            </nav>
          </div>
        )}
      </header>

      <main>
        {/* Full-Bleed Cinematic Hero */}
        <section className="relative isolate overflow-hidden bg-gray-950">
          <img
            src="/images/home/hero-stadium.jpg"
            alt="Illuminated outdoor futsal stadium framed by twilight hills"
            fetchPriority="high"
            className="absolute inset-0 -z-20 h-full w-full object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-gradient-to-b from-gray-950/85 via-gray-950/70 to-gray-950/95"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,rgba(70,95,255,0.28),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(16,185,129,0.22),transparent_50%)]"
          />

          <div className="mx-auto max-w-7xl px-4 pt-20 pb-16 sm:px-6 sm:pt-28 sm:pb-24 lg:px-8">
            <div className="mx-auto max-w-4xl text-center">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs font-semibold tracking-wide text-emerald-300 backdrop-blur-md">
                <span className="relative flex size-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
                </span>
                LIVE SLOT AVAILABILITY · NEPAL&apos;S SPORTS OPERATING SYSTEM
              </div>

              <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-white sm:text-6xl lg:text-[64px] lg:leading-[1.08]">
                Book Courts, Train Harder &amp;{" "}
                <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-brand-300 bg-clip-text text-transparent">
                  Compete Live.
                </span>
              </h1>

              <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-gray-200/90 sm:text-lg">
                Discover floodlit futsal turfs, indoor badminton halls, certified coaches, local
                tournaments, and sports gear — backed by real-time 10-minute Redis slot holds and
                instant eSewa &amp; Khalti verification.
              </p>

              {/* Interactive Quick Search Bar */}
              <form
                onSubmit={handleHeroSearch}
                className="mx-auto mt-9 flex max-w-3xl flex-col gap-2.5 rounded-2xl border border-white/15 bg-white/10 p-2.5 shadow-2xl backdrop-blur-xl sm:flex-row sm:items-center"
              >
                <div className="relative flex-1">
                  <svg
                    className="pointer-events-none absolute top-1/2 left-3.5 size-4.5 -translate-y-1/2 text-gray-300"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    aria-hidden="true"
                  >
                    <circle cx="11" cy="11" r="7" />
                    <path d="M21 21l-4.35-4.35" strokeLinecap="round" />
                  </svg>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search venue, city, or sport (e.g. Futsal, Kathmandu)..."
                    aria-label="Search sports venues"
                    className="h-12 w-full rounded-xl border border-white/10 bg-gray-950/60 pr-4 pl-10 text-sm text-white placeholder-gray-400 focus:border-brand-400 focus:ring-2 focus:ring-brand-400/30 focus:outline-none"
                  />
                </div>

                <select
                  value={selectedSport}
                  onChange={(e) => setSelectedSport(e.target.value)}
                  aria-label="Filter by sport"
                  className="h-12 rounded-xl border border-white/10 bg-gray-950/60 px-3.5 text-sm font-medium text-white focus:border-brand-400 focus:ring-2 focus:ring-brand-400/30 focus:outline-none sm:w-44"
                >
                  {availableSports.map((sport) => (
                    <option key={sport} value={sport} className="bg-gray-900 text-white">
                      {sport === "All" ? "All Sports" : sport}
                    </option>
                  ))}
                </select>

                <button
                  type="submit"
                  className="h-12 shrink-0 rounded-xl bg-brand-500 px-6 text-sm font-semibold text-white shadow-lg shadow-brand-500/30 transition hover:bg-brand-600"
                >
                  Find Venues
                </button>
              </form>

              {/* Quick Secondary Actions */}
              <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-sm">
                <Link
                  to={
                    user
                      ? searchQuery.trim()
                        ? `/venues?search=${encodeURIComponent(searchQuery.trim())}`
                        : "/venues"
                      : "/signin"
                  }
                  className="inline-flex items-center gap-1.5 font-semibold text-white transition hover:text-emerald-300"
                >
                  {user ? "Open Live Slot Calendar" : "Sign In to Book Instant Slots"}
                  <span aria-hidden="true">→</span>
                </Link>
                <span className="text-white/30" aria-hidden="true">
                  •
                </span>
                <Link
                  to="/signup?role=venue_owner"
                  className="font-medium text-gray-300 transition hover:text-white"
                >
                  List Your Venue or Academy
                </Link>
              </div>
            </div>

            {/* Live Ecosystem Stats Strip */}
            <div className="mx-auto mt-14 grid max-w-4xl grid-cols-2 gap-3 sm:mt-16 sm:grid-cols-4 sm:gap-4">
              {[
                { label: "Active Venues", value: venues.length, href: "#venues" },
                { label: "Certified Coaches", value: coaches.length, href: "#coaches" },
                { label: "Live Tournaments", value: events.length, href: "#events" },
                { label: "Sports Gear Items", value: products.length, href: "#marketplace" },
              ].map((stat) => (
                <a
                  key={stat.label}
                  href={stat.href}
                  className="group rounded-2xl border border-white/12 bg-white/8 px-5 py-4 text-left backdrop-blur-md transition hover:border-white/25 hover:bg-white/12"
                >
                  <p className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                    {loading ? (
                      <span className="inline-block h-8 w-12 animate-pulse rounded bg-white/20" />
                    ) : (
                      stat.value
                    )}
                  </p>
                  <p className="mt-1 text-xs font-medium text-gray-300 group-hover:text-emerald-300">
                    {stat.label}
                  </p>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* Popular Sports Venues */}
        <section id="venues" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-xs font-bold tracking-widest text-brand-500 uppercase">
                Live Hourly Availability
              </p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl dark:text-white">
                Popular Sports Venues
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-gray-600 dark:text-gray-400">
                Real-time court schedules with dynamic peak pricing and atomic 10-minute holds so your
                slot is never double-booked.
              </p>
            </div>
            <Link
              to={
                user
                  ? searchQuery.trim()
                    ? `/venues?search=${encodeURIComponent(searchQuery.trim())}`
                    : "/venues"
                  : "/signin"
              }
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-500 transition hover:text-brand-600 dark:text-brand-400"
            >
              Explore full directory <span aria-hidden="true">→</span>
            </Link>
          </div>

          {/* Dynamic Sport Filter Pills */}
          <div className="mt-7 flex flex-wrap items-center gap-2">
            {availableSports.map((sport) => {
              const active = selectedSport === sport;
              return (
                <button
                  key={sport}
                  type="button"
                  onClick={() => setSelectedSport(sport)}
                  className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                    active
                      ? "bg-brand-500 text-white shadow-xs"
                      : "border border-gray-200 bg-gray-50 text-gray-700 hover:border-brand-300 hover:text-brand-600 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-300 dark:hover:border-brand-500/40"
                  }`}
                >
                  {sport === "All" ? `All Sports (${venues.length})` : sport}
                </button>
              );
            })}
            {(searchQuery.trim() || selectedSport !== "All") && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedSport("All");
                }}
                className="ml-auto text-xs font-semibold text-gray-500 underline hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
              >
                Clear filters
              </button>
            )}
          </div>

          {loading ? (
            <div className="mt-8 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900"
                >
                  <div className="aspect-[16/10] animate-pulse bg-gray-200 dark:bg-gray-800" />
                  <div className="space-y-3 p-6">
                    <div className="h-5 w-2/3 animate-pulse rounded bg-gray-200 dark:bg-gray-800" />
                    <div className="h-4 w-1/2 animate-pulse rounded bg-gray-100 dark:bg-gray-800/70" />
                    <div className="h-12 w-full animate-pulse rounded bg-gray-100 dark:bg-gray-800/70" />
                  </div>
                </div>
              ))}
            </div>
          ) : !filteredVenues.length ? (
            <div className="mt-8 rounded-2xl border border-dashed border-gray-300 bg-gray-50 p-10 text-center dark:border-gray-800 dark:bg-gray-900/50">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-300">
                No venues matched your current filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedSport("All");
                }}
                className="mt-3 rounded-xl bg-brand-500 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-600"
              >
                Show all venues
              </button>
            </div>
          ) : (
            <div className="mt-8 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {filteredVenues.slice(0, 6).map((v, idx) => {
                const imgSrc = v.images?.[0] || getSportImage(v.sportTypes, idx);
                const courtCount = v.resources?.length || 1;
                const primarySport = v.sportTypes?.[0] || "Multi-Sport";
                return (
                  <article
                    key={v._id}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-gray-200/90 bg-white shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-xl dark:border-gray-800 dark:bg-gray-900"
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-gray-100 dark:bg-gray-800">
                      <img
                        src={imgSrc}
                        alt={v.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-gray-950/60 via-transparent to-transparent" />
                      <span className="absolute top-3 left-3 rounded-full bg-gray-950/75 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
                        {primarySport}
                      </span>
                      {v.rating > 0 && (
                        <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-bold text-gray-900 shadow-xs">
                          <span className="text-amber-500" aria-hidden="true">
                            ★
                          </span>
                          {Number(v.rating).toFixed(1)}
                        </span>
                      )}
                      <span className="absolute bottom-3 left-3 rounded-lg bg-emerald-500/90 px-2.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur-sm">
                        {courtCount} {courtCount === 1 ? "Court" : "Courts"} Ready
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-6">
                      <div>
                        <h3 className="text-lg font-bold text-gray-900 transition-colors group-hover:text-brand-500 dark:text-white">
                          {v.name}
                        </h3>
                        <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-gray-500 dark:text-gray-400">
                          <svg
                            className="size-3.5 shrink-0 text-brand-500"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            aria-hidden="true"
                          >
                            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                            <circle cx="12" cy="10" r="3" />
                          </svg>
                          {v.address}, {v.city}
                        </p>
                        {v.description && (
                          <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-gray-600 dark:text-gray-300">
                            {v.description}
                          </p>
                        )}
                        {v.sportTypes?.length > 1 && (
                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {v.sportTypes.slice(0, 3).map((s: string) => (
                              <span
                                key={s}
                                className="rounded-md bg-gray-100 px-2 py-0.5 text-[11px] font-medium text-gray-600 dark:bg-gray-800 dark:text-gray-300"
                              >
                                {s}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-4 dark:border-gray-800">
                        <div>
                          <span className="text-[11px] font-medium text-gray-400 uppercase">
                            Starting at
                          </span>
                          <p className="text-base font-extrabold text-gray-900 dark:text-white">
                            NPR {Number(v.hourlyRate || 0).toLocaleString()}
                            <span className="text-xs font-medium text-gray-500">/hr</span>
                          </p>
                        </div>
                        <Link
                          to={user ? `/venues?venueId=${v._id}` : "/signin"}
                          className="inline-flex items-center gap-1 rounded-xl bg-brand-500 px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand-600"
                        >
                          Check Slots <span aria-hidden="true">→</span>
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* How It Works — 3-Step Visual Band */}
        <section
          id="how-it-works"
          className="border-y border-gray-100 bg-gray-50/80 py-20 dark:border-gray-900 dark:bg-gray-900/40"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-bold tracking-widest text-emerald-600 uppercase dark:text-emerald-400">
                Built for Speed &amp; Reliability
              </p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl dark:text-white">
                From Discovery to Kickoff in 60 Seconds
              </h2>
            </div>

            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {[
                {
                  step: "01",
                  title: "Atomic 10-Min Slot Holds",
                  desc: "Select any open court and time slot. Redis distributed locks reserve your turf exclusively for 10 minutes while you confirm.",
                  icon: (
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 6v6l4 2m6-2a10 10 0 1 1-20 0 10 10 0 0 1 20 0z"
                    />
                  ),
                },
                {
                  step: "02",
                  title: "Instant eSewa & Khalti Pay",
                  desc: "Complete booking, coaching, event ticket, or gear payments with Nepal-native gateways, HMAC verification, and clean refund flows.",
                  icon: (
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 0 0 3-3V8a3 3 0 0 0-3-3H6a3 3 0 0 0-3 3v8a3 3 0 0 0 3 3z"
                    />
                  ),
                },
                {
                  step: "03",
                  title: "QR Tickets & Real-Time Alerts",
                  desc: "Get instant Socket.IO notifications on confirmations, court changes, coach updates, and scan-ready tournament QR passes.",
                  icon: (
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M15 17h5l-1.4-1.4A2 2 0 0 1 18 14.2V11a6 6 0 1 0-12 0v3.2c0 .5-.2 1-.6 1.4L4 17h5m6 0v1a3 3 0 1 1-6 0v-1m6 0H9"
                    />
                  ),
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className="relative rounded-2xl border border-gray-200/80 bg-white p-7 shadow-xs dark:border-gray-800 dark:bg-gray-900"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex size-12 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15 dark:text-brand-400">
                      <svg className="size-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                        {item.icon}
                      </svg>
                    </div>
                    <span className="text-3xl font-black tracking-tight text-gray-200 dark:text-gray-800">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="mt-5 text-lg font-bold text-gray-900 dark:text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-gray-600 dark:text-gray-400">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Upcoming Tournaments & Championships (Dark Editorial Band) */}
        <section id="events" className="relative overflow-hidden bg-gray-950 py-20 text-white">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="text-xs font-bold tracking-widest text-emerald-400 uppercase">
                  Competitive Play
                </p>
                <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                  Upcoming Tournaments &amp; Events
                </h2>
                <p className="mt-2 max-w-2xl text-sm text-gray-400">
                  Register your squad online, track open spots live, and receive instant QR check-in
                  passes for match day.
                </p>
              </div>
              <Link
                to={user ? "/events" : "/signin"}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-400 transition hover:text-emerald-300"
              >
                View all tournaments <span aria-hidden="true">→</span>
              </Link>
            </div>

            {/* Editorial Tournament Banner */}
            <div className="relative mt-9 overflow-hidden rounded-3xl border border-white/10">
              <div className="grid lg:grid-cols-12">
                <div className="relative min-h-64 lg:col-span-7">
                  <img
                    src="/images/home/tournament-event.jpg"
                    alt="Evening championship football match under stadium floodlights"
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-gray-950/30 via-transparent to-gray-950/90 lg:block hidden" />
                  <div className="absolute inset-0 bg-gradient-to-t from-gray-950/90 via-transparent to-transparent lg:hidden" />
                </div>
                <div className="flex flex-col justify-center bg-gray-900/95 p-7 sm:p-10 lg:col-span-5">
                  <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-300">
                    {featuredEvent ? `${featuredEvent.sportType} Spotlight` : "Championship Series"}
                  </span>
                  <h3 className="mt-4 text-2xl font-extrabold tracking-tight text-white">
                    {featuredEvent
                      ? featuredEvent.title
                      : "Organize & Compete Under Floodlights"}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-gray-300">
                    {featuredEvent
                      ? featuredEvent.description
                      : "Create bracketed tournaments, collect eSewa/Khalti entry fees, and scan team tickets at the gate."}
                  </p>
                  {featuredEvent && (
                    <div className="mt-5 flex flex-wrap gap-3 text-xs text-gray-300">
                      <span className="rounded-lg bg-white/8 px-3 py-1.5 font-medium">
                        {formatDateRange(featuredEvent.startDate, featuredEvent.endDate)}
                      </span>
                      <span className="rounded-lg bg-white/8 px-3 py-1.5 font-medium">
                        {featuredEvent.venueName}, {featuredEvent.city}
                      </span>
                      {featuredEvent.prizePool && (
                        <span className="rounded-lg bg-emerald-500/15 px-3 py-1.5 font-bold text-emerald-300">
                          Prize: {featuredEvent.prizePool}
                        </span>
                      )}
                    </div>
                  )}
                  <div className="mt-7 flex flex-wrap gap-3">
                    <Link
                      to={user ? "/events" : "/signin"}
                      className="rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-gray-950 transition hover:bg-emerald-400"
                    >
                      Register Team →
                    </Link>
                    <Link
                      to="/signup?role=organizer"
                      className="rounded-xl border border-white/15 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
                    >
                      Host an Event
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            {/* Live Event Cards */}
            {!loading && events.length > 0 && (
              <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {events.slice(0, 3).map((ev) => {
                  const max = Number(ev.maxParticipants || 0);
                  const reg = Number(ev.registeredCount || 0);
                  const pct = max > 0 ? Math.min(100, Math.round((reg / max) * 100)) : 0;
                  return (
                    <article
                      key={ev._id}
                      className="flex flex-col justify-between rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm transition hover:border-emerald-400/40 hover:bg-white/8"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <span className="rounded-full bg-brand-500/20 px-3 py-1 text-[11px] font-semibold text-brand-300">
                            {ev.sportType}
                          </span>
                          <span className="text-xs font-medium text-gray-400">
                            {formatDateRange(ev.startDate, ev.endDate)}
                          </span>
                        </div>
                        <h3 className="mt-4 text-lg font-bold text-white">{ev.title}</h3>
                        <p className="mt-1 text-xs text-gray-400">
                          {ev.venueName}, {ev.city}
                        </p>
                        <p className="mt-3 line-clamp-2 text-sm text-gray-300">{ev.description}</p>
                      </div>

                      <div className="mt-5 border-t border-white/10 pt-4">
                        {max > 0 && (
                          <div className="mb-3">
                            <div className="flex items-center justify-between text-[11px] font-medium text-gray-400">
                              <span>Spots Filled</span>
                              <span className="text-white">
                                {reg} / {max}
                              </span>
                            </div>
                            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                              <div
                                className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-brand-400"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        )}
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-bold text-emerald-400">
                            {ev.prizePool
                              ? `Prize: ${ev.prizePool}`
                              : `Entry: NPR ${Number(ev.ticketPrice || 0).toLocaleString()}`}
                          </span>
                          <Link
                            to={user ? "/events" : "/signin"}
                            className="text-xs font-semibold text-white hover:text-emerald-300"
                          >
                            Register →
                          </Link>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* Featured Certified Coaches */}
        <section id="coaches" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="relative lg:col-span-6">
              <div className="overflow-hidden rounded-3xl shadow-xl">
                <img
                  src="/images/home/coach-training.jpg"
                  alt="Certified sports coach leading young athletes through agility ladder drills"
                  loading="lazy"
                  className="aspect-[16/10] w-full object-cover"
                />
              </div>
              <div className="mt-4 flex items-center gap-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-lg sm:absolute sm:right-5 sm:bottom-5 sm:mt-0 dark:border-gray-800 dark:bg-gray-900">
                <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                  <svg className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div>
                  <p className="text-sm font-bold text-gray-900 dark:text-white">
                    Verified Credentials
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    AFC, BWF &amp; national-level trainers
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <p className="text-xs font-bold tracking-widest text-brand-500 uppercase">
                Level Up Your Game
              </p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl dark:text-white">
                Train With Certified Local Coaches
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-gray-600 sm:text-base dark:text-gray-400">
                Book structured 1-on-1 skill sessions, goalkeeper clinics, badminton footwork drills,
                or youth academy conditioning with transparent hourly rates and verified athlete reviews.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  to={user ? "/coaches" : "/signin"}
                  className="rounded-xl bg-brand-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-600"
                >
                  Browse All Coaches →
                </Link>
                <Link
                  to="/signup?role=coach"
                  className="rounded-xl border border-gray-300 px-5 py-2.5 text-sm font-semibold text-gray-800 transition hover:bg-gray-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-900"
                >
                  Apply as a Coach
                </Link>
              </div>
            </div>
          </div>

          {!loading && coaches.length > 0 && (
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {coaches.slice(0, 3).map((c) => (
                <article
                  key={c._id}
                  className="flex flex-col justify-between rounded-2xl border border-gray-200 bg-white p-6 shadow-xs transition hover:-translate-y-0.5 hover:shadow-lg dark:border-gray-800 dark:bg-gray-900"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3.5">
                        {c.user?.avatar ? (
                          <img
                            src={c.user.avatar}
                            alt={c.user?.name || "Coach"}
                            loading="lazy"
                            className="size-12 rounded-full object-cover ring-2 ring-brand-500/20"
                          />
                        ) : (
                          <div className="flex size-12 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-emerald-500 text-sm font-bold text-white">
                            {getInitials(c.user?.name)}
                          </div>
                        )}
                        <div>
                          <h3 className="font-bold text-gray-900 dark:text-white">
                            {c.user?.name || "Certified Coach"}
                          </h3>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {c.city} · {c.experienceYears} yrs exp
                          </p>
                        </div>
                      </div>
                      {c.rating > 0 && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-600 dark:bg-amber-500/15 dark:text-amber-400">
                          ★ {Number(c.rating).toFixed(1)}
                        </span>
                      )}
                    </div>

                    {c.sports?.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {c.sports.slice(0, 3).map((s: string) => (
                          <span
                            key={s}
                            className="rounded-md bg-brand-50 px-2.5 py-0.5 text-[11px] font-semibold text-brand-600 dark:bg-brand-500/15 dark:text-brand-300"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    )}

                    <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-gray-600 dark:text-gray-300">
                      {c.bio}
                    </p>

                    {c.certifications?.length > 0 && (
                      <p className="mt-3 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                        {c.certifications.slice(0, 2).join(" · ")}
                      </p>
                    )}
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-4 dark:border-gray-800">
                    <span className="text-base font-extrabold text-gray-900 dark:text-white">
                      NPR {Number(c.hourlyRate || 0).toLocaleString()}
                      <span className="text-xs font-medium text-gray-500">/hr</span>
                    </span>
                    <Link
                      to={user ? "/coaches" : "/signin"}
                      className="rounded-xl bg-gray-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-brand-500 dark:bg-white dark:text-gray-950 dark:hover:bg-brand-400 dark:hover:text-white"
                    >
                      Book Session
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Sports Gear Marketplace */}
        <section
          id="marketplace"
          className="border-y border-gray-100 bg-gray-50/70 py-20 dark:border-gray-900 dark:bg-gray-900/40"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="text-xs font-bold tracking-widest text-brand-500 uppercase">
                  Match-Day Essentials
                </p>
                <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl dark:text-white">
                  Sports Gear Marketplace
                </h2>
                <p className="mt-2 max-w-2xl text-sm text-gray-600 dark:text-gray-400">
                  Order boots, rackets, match balls, and training kits with direct venue pickup or
                  doorstep delivery.
                </p>
              </div>
              <Link
                to={user ? "/marketplace" : "/signin"}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-500 transition hover:text-brand-600 dark:text-brand-400"
              >
                Shop full catalog <span aria-hidden="true">→</span>
              </Link>
            </div>

            {!loading && products.length === 0 ? (
              <p className="mt-8 text-sm text-gray-500">No marketplace products listed yet.</p>
            ) : (
              <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {products.slice(0, 4).map((p, idx) => {
                  const inStock = Number(p.stock || 0) > 0;
                  const imgSrc = p.imageUrl || getSportImage(p.sportType, idx);
                  return (
                    <article
                      key={p._id}
                      className="group flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xs transition hover:-translate-y-1 hover:shadow-lg dark:border-gray-800 dark:bg-gray-900"
                    >
                      <div className="relative aspect-[4/3] w-full overflow-hidden bg-gray-100 dark:bg-gray-800">
                        <img
                          src={imgSrc}
                          alt={p.name}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <span
                          className={`absolute top-3 right-3 rounded-full px-2.5 py-0.5 text-[11px] font-semibold backdrop-blur-md ${
                            inStock
                              ? "bg-emerald-500/90 text-white"
                              : "bg-gray-900/80 text-gray-200"
                          }`}
                        >
                          {inStock ? `${p.stock} in stock` : "Out of stock"}
                        </span>
                      </div>
                      <div className="flex flex-1 flex-col justify-between p-5">
                        <div>
                          <p className="text-[11px] font-semibold tracking-wide text-brand-500 uppercase">
                            {p.brand || p.category || p.sportType || "Sports Gear"}
                          </p>
                          <h3 className="mt-1 line-clamp-1 text-base font-bold text-gray-900 dark:text-white">
                            {p.name}
                          </h3>
                          {p.description && (
                            <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-gray-500 dark:text-gray-400">
                              {p.description}
                            </p>
                          )}
                        </div>
                        <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3.5 dark:border-gray-800">
                          <span className="text-sm font-extrabold text-gray-900 dark:text-white">
                            NPR {Number(p.price || 0).toLocaleString()}
                          </span>
                          <Link
                            to={user ? "/marketplace" : "/signin"}
                            className="text-xs font-semibold text-brand-500 hover:underline dark:text-brand-400"
                          >
                            View →
                          </Link>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* Built for Every Role in Sports */}
        <section id="roles" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold tracking-widest text-brand-500 uppercase">
              One Connected Platform
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl dark:text-white">
              Built for Every Role in Sports
            </h2>
            <p className="mt-3 text-sm text-gray-600 dark:text-gray-400">
              Choose your role to unlock a tailored workspace with fine-grained permissions and
              dedicated tools.
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {roleCards.map((card) => (
              <article
                key={card.role}
                className="flex flex-col justify-between rounded-2xl border border-gray-200 bg-white p-6 shadow-xs transition hover:-translate-y-1 hover:shadow-lg dark:border-gray-800 dark:bg-gray-900"
              >
                <div>
                  <div className={`h-1.5 w-12 rounded-full bg-gradient-to-r ${card.accent}`} />
                  <p className="mt-4 text-[10px] font-bold tracking-widest text-gray-400 uppercase">
                    {card.eyebrow}
                  </p>
                  <h3 className="mt-1 text-xl font-extrabold text-gray-900 dark:text-white">
                    {card.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-gray-600 dark:text-gray-400">
                    {card.desc}
                  </p>
                  <ul className="mt-4 space-y-2 text-xs font-medium text-gray-600 dark:text-gray-300">
                    {card.perks.map((perk) => (
                      <li key={perk} className="flex items-center gap-2">
                        <span className="size-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
                        {perk}
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  to={`/signup?role=${card.role}`}
                  className="mt-6 inline-flex w-full items-center justify-center rounded-xl border border-gray-300 py-2.5 text-xs font-semibold text-gray-800 transition hover:border-brand-500 hover:bg-brand-500 hover:text-white dark:border-gray-700 dark:text-gray-200 dark:hover:border-brand-500"
                >
                  Join as {card.title} →
                </Link>
              </article>
            ))}
          </div>
        </section>

        {/* Final CTA Banner */}
        <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 via-brand-700 to-gray-950 px-6 py-14 text-center text-white shadow-2xl sm:px-14">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-full bg-emerald-400/20 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 -left-24 size-72 rounded-full bg-brand-400/30 blur-3xl"
            />
            <h2 className="relative text-3xl font-extrabold tracking-tight sm:text-4xl">
              Ready to Step Onto the Pitch?
            </h2>
            <p className="relative mx-auto mt-3 max-w-xl text-sm text-brand-100 sm:text-base">
              Create your free SportzOS account in seconds — sign in via email or Phone OTP and book
              your next match today.
            </p>
            <div className="relative mt-8 flex flex-wrap items-center justify-center gap-3.5">
              <Link
                to={user ? "/dashboard" : "/signup"}
                className="rounded-xl bg-white px-6 py-3 text-sm font-bold text-gray-950 shadow-lg transition hover:bg-emerald-300"
              >
                {user ? "Open Dashboard" : "Create Free Account"}
              </Link>
              {!user && (
                <Link
                  to="/signin"
                  className="rounded-xl border border-white/25 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
                >
                  Sign In
                </Link>
              )}
            </div>
          </div>
        </section>
      </main>

      {/* Multi-Column Footer */}
      <footer className="border-t border-gray-200 bg-gray-50 dark:border-gray-800 dark:bg-gray-950">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <div className="flex items-center gap-2.5">
                <div className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-emerald-500 text-sm font-bold text-white">
                  S
                </div>
                <span className="text-lg font-extrabold tracking-tight text-gray-900 dark:text-white">
                  SportzOS
                </span>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-gray-500 dark:text-gray-400">
                The all-in-one Sports Management Ecosystem powering real-time venue bookings,
                coaching, tournaments, gear commerce, and Nepal payments.
              </p>
            </div>

            <div>
              <h3 className="text-xs font-bold tracking-wider text-gray-900 uppercase dark:text-white">
                Explore
              </h3>
              <ul className="mt-3 space-y-2.5 text-xs text-gray-600 dark:text-gray-400">
                <li><a href="#venues" className="hover:text-brand-500">Popular Venues</a></li>
                <li><a href="#events" className="hover:text-brand-500">Tournaments &amp; Events</a></li>
                <li><a href="#coaches" className="hover:text-brand-500">Certified Coaches</a></li>
                <li><a href="#marketplace" className="hover:text-brand-500">Gear Marketplace</a></li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-bold tracking-wider text-gray-900 uppercase dark:text-white">
                Partner With Us
              </h3>
              <ul className="mt-3 space-y-2.5 text-xs text-gray-600 dark:text-gray-400">
                <li><Link to="/signup?role=venue_owner" className="hover:text-brand-500">List Your Venue</Link></li>
                <li><Link to="/signup?role=coach" className="hover:text-brand-500">Join as a Coach</Link></li>
                <li><Link to="/signup?role=organizer" className="hover:text-brand-500">Host a Tournament</Link></li>
                <li><Link to="/signup?role=player" className="hover:text-brand-500">Create Player Account</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-bold tracking-wider text-gray-900 uppercase dark:text-white">
                Platform &amp; Developers
              </h3>
              <ul className="mt-3 space-y-2.5 text-xs text-gray-600 dark:text-gray-400">
                <li><Link to="/signin" className="hover:text-brand-500">Sign In</Link></li>
                <li><Link to="/signup" className="hover:text-brand-500">Register</Link></li>
                <li>
                  <a
                    href={API_DOCS_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-brand-500"
                  >
                    OpenAPI / Scalar Docs ↗
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-gray-200 pt-6 text-xs text-gray-500 sm:flex-row dark:border-gray-800 dark:text-gray-400">
            <span>© {new Date().getFullYear()} SportzOS — Sports Management Ecosystem.</span>
            <span>Real-Time Slot Locking · eSewa &amp; Khalti Ready</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
