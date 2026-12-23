import { useEffect, useState } from "react";
import { Link } from "react-router";
import { API_DOCS_URL } from "@/api/axios";
import { coachesApi, eventsApi, venuesApi } from "@/api/services";
import { useAuth } from "@/contexts";

export default function LandingPage() {
  const { user } = useAuth();
  const [venues, setVenues] = useState<any[]>([]);
  const [events, setEvents] = useState<any[]>([]);
  const [coaches, setCoaches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.allSettled([venuesApi.list(), eventsApi.list(), coachesApi.list()])
      .then(([vRes, eRes, cRes]) => {
        if (vRes.status === "fulfilled") setVenues(vRes.value.data.data || []);
        if (eRes.status === "fulfilled") setEvents(eRes.value.data.data || []);
        if (cRes.status === "fulfilled") setCoaches(cRes.value.data.data || []);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-white text-gray-900 dark:bg-gray-950 dark:text-white">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-gray-200 bg-white/90 backdrop-blur dark:border-gray-800 dark:bg-gray-950/90">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex size-9 items-center justify-center rounded-xl bg-brand-500 text-sm font-bold text-white">
              S
            </div>
            <span className="text-xl font-bold tracking-tight">SportzOS</span>
          </Link>

          <nav className="hidden items-center gap-6 text-sm font-medium text-gray-600 md:flex dark:text-gray-300">
            <a href="#venues" className="hover:text-brand-500">Venues</a>
            <a href="#coaches" className="hover:text-brand-500">Coaches</a>
            <a href="#events" className="hover:text-brand-500">Events</a>
            <a href="#features" className="hover:text-brand-500">Features</a>
          </nav>

          <div className="flex items-center gap-3">
            {user ? (
              <Link
                to="/dashboard"
                className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-600"
              >
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link
                  to="/signin"
                  className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-900"
                >
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-600"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-gray-100 bg-gradient-to-b from-brand-50/60 to-white py-20 dark:border-gray-900 dark:from-brand-950/30 dark:to-gray-950">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-3.5 py-1 text-xs font-semibold text-brand-600 dark:border-brand-500/30 dark:bg-brand-500/10 dark:text-brand-400">
            All-in-One Sports Management Ecosystem
          </span>
          <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-extrabold tracking-tight text-gray-900 sm:text-5xl lg:text-6xl dark:text-white">
            Book Courts, Hire Coaches &amp; Play Tournaments
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base text-gray-600 sm:text-lg dark:text-gray-400">
            SportzOS connects players, venue owners, coaches, event organizers, and sports gear vendors with
            real-time slot holds, eSewa &amp; Khalti payments, and live scheduling.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              to={user ? "/venues" : "/signin"}
              className="rounded-xl bg-brand-500 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-brand-600"
            >
              {user ? "Book a Venue Now" : "Sign In & Book a Slot"}
            </Link>
            <Link
              to="/signup"
              className="rounded-xl border border-gray-300 bg-white px-6 py-3 text-sm font-semibold text-gray-800 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200"
            >
              Register as Venue / Coach
            </Link>
          </div>

          <div className="mx-auto mt-14 grid max-w-3xl grid-cols-3 gap-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-xs dark:border-gray-800 dark:bg-gray-900">
            <div>
              <p className="text-2xl font-bold text-brand-500">{loading ? "…" : venues.length}</p>
              <p className="text-xs font-medium text-gray-500 dark:text-gray-400">Active Venues</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-brand-500">{loading ? "…" : coaches.length}</p>
              <p className="text-xs font-medium text-gray-500 dark:text-gray-400">Certified Coaches</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-brand-500">{loading ? "…" : events.length}</p>
              <p className="text-xs font-medium text-gray-500 dark:text-gray-400">Live Tournaments</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Venues */}
      <section id="venues" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Popular Sports Venues</h2>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Live hourly availability with instant 10-minute slot holds.
            </p>
          </div>
          <Link to={user ? "/venues" : "/signin"} className="text-sm font-semibold text-brand-500 hover:underline">
            Explore all venues →
          </Link>
        </div>

        {!venues.length && !loading ? (
          <p className="text-sm text-gray-500">No venues listed yet.</p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {venues.slice(0, 3).map((v) => (
              <div
                key={v._id}
                className="flex flex-col justify-between rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900"
              >
                <div>
                  {v.images?.[0] && (
                    <img
                      src={v.images[0]}
                      alt={v.name}
                      className="mb-4 h-40 w-full rounded-xl object-cover"
                    />
                  )}
                  <div className="flex items-start justify-between">
                    <h3 className="font-semibold text-gray-900 dark:text-white">{v.name}</h3>
                    <span className="text-xs font-semibold text-amber-500">★ {v.rating}</span>
                  </div>
                  <p className="mt-1 text-xs text-gray-500">{v.address}, {v.city}</p>
                  <p className="mt-3 text-sm text-gray-600 dark:text-gray-300">{v.description}</p>
                </div>
                <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-4 dark:border-gray-800">
                  <span className="text-sm font-bold">NPR {v.hourlyRate}/hr</span>
                  <Link
                    to={user ? `/venues?venueId=${v._id}` : "/signin"}
                    className="rounded-lg bg-brand-500 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-brand-600"
                  >
                    Check Slots
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Upcoming Events */}
      <section id="events" className="border-y border-gray-100 bg-gray-50/70 py-16 dark:border-gray-900 dark:bg-gray-900/40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Upcoming Tournaments &amp; Events</h2>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Register your team and get instant QR/ticket codes.
              </p>
            </div>
            <Link to={user ? "/events" : "/signin"} className="text-sm font-semibold text-brand-500 hover:underline">
              View all events →
            </Link>
          </div>
          {!events.length && !loading ? (
            <p className="text-sm text-gray-500">No upcoming events yet.</p>
          ) : (
            <div className="grid gap-6 md:grid-cols-2">
              {events.slice(0, 2).map((ev) => (
                <div
                  key={ev._id}
                  className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-semibold text-gray-900 dark:text-white">{ev.title}</h3>
                    <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700 dark:bg-amber-500/15 dark:text-amber-400">
                      {ev.sportType}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">{ev.description}</p>
                  <div className="mt-4 flex items-center justify-between text-xs text-gray-500">
                    <span>{ev.venueName}, {ev.city}</span>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400">
                      {ev.prizePool ? `Prize: ${ev.prizePool}` : `Entry: NPR ${ev.ticketPrice}`}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Coaches */}
      <section id="coaches" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-end justify-between">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Featured Coaches</h2>
          <Link to={user ? "/coaches" : "/signin"} className="text-sm font-semibold text-brand-500 hover:underline">
            Explore coaches →
          </Link>
        </div>
        {!coaches.length && !loading ? (
          <p className="text-sm text-gray-500">No coaches listed yet.</p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {coaches.slice(0, 3).map((c) => (
              <div
                key={c._id}
                className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold">{c.user?.name || "Coach"}</h3>
                  <span className="text-xs font-semibold text-amber-500">★ {c.rating}</span>
                </div>
                <p className="mt-1 text-xs text-gray-500">{c.city} · {c.experienceYears} yrs experience</p>
                <p className="mt-3 text-sm text-gray-600 dark:text-gray-300">{c.bio}</p>
                <p className="mt-4 text-sm font-bold text-brand-500">NPR {c.hourlyRate}/hr</p>
              </div>
            ))}
          </div>
        )}
      </section>

      <section id="features" className="border-t border-gray-100 bg-gray-50/50 py-16 dark:border-gray-900 dark:bg-gray-900/30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="mb-8 text-center text-2xl font-bold">Built for Every Role in Sports</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { title: "Real-Time Slot Holds", desc: "Redis-backed distributed locking prevents double bookings with 10-minute payment holds." },
              { title: "eSewa & Khalti Payments", desc: "Nepal-optimized payment initiation, HMAC verification, refunds, and automated settlements." },
              { title: "Phone OTP & Live Alerts", desc: "Sign in via email or Phone OTP and receive real-time Socket.IO notifications." },
            ].map((f) => (
              <div key={f.title} className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
                <h3 className="font-semibold text-gray-900 dark:text-white">{f.title}</h3>
                <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-gray-200 py-8 text-center text-xs text-gray-500 dark:border-gray-800">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <span>© {new Date().getFullYear()} SportzOS — Sports Management Ecosystem</span>
          <div className="flex gap-5">
            <Link to="/signin" className="hover:text-brand-500">Sign In</Link>
            <Link to="/signup" className="hover:text-brand-500">Register</Link>
            <a href={API_DOCS_URL} target="_blank" rel="noreferrer" className="hover:text-brand-500">
              API Docs
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
