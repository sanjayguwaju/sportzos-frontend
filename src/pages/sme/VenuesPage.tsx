import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import toast from "react-hot-toast";
import { bookingsApi, reviewsApi, uploadsApi, venuesApi } from "@/api/services";
import { useAuth } from "@/contexts";

export default function VenuesPage() {
  const { ability, socket, user } = useAuth();
  const [searchParams] = useSearchParams();
  const initialSearch = searchParams.get("search") || "";
  const initialVenueId = searchParams.get("venueId") || "";
  const [venues, setVenues] = useState<any[]>([]);
  const [search, setSearch] = useState(initialSearch);
  const [showForm, setShowForm] = useState(false);
  const [selectedVenue, setSelectedVenue] = useState<any | null>(null);
  const [slotDate, setSlotDate] = useState(new Date().toISOString().slice(0, 10));
  const [selectedResource, setSelectedResource] = useState("");
  const [slots, setSlots] = useState<any[]>([]);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({
    name: "",
    address: "",
    city: "Kathmandu",
    sportTypes: "Futsal",
    hourlyRate: "1500",
    description: "",
    imageUrl: "",
  });

  // Reviews state
  const [reviewVenue, setReviewVenue] = useState<any | null>(null);
  const [reviews, setReviews] = useState<any[]>([]);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");

  // Schedule & Resources management state
  const [manageVenue, setManageVenue] = useState<any | null>(null);
  const [blockedDatesInput, setBlockedDatesInput] = useState("");
  const [peakRule, setPeakRule] = useState({ label: "Peak Evening", startTime: "17:00", endTime: "21:00", multiplier: "1.25" });
  const [newCourt, setNewCourt] = useState({ name: "", sportType: "Futsal", hourlyRate: "1800" });

  const loadVenues = (q?: string) => {
    const query = q !== undefined ? q : search;
    venuesApi.list(query ? { search: query } : undefined).then((res) => {
      const list = res.data.data || [];
      setVenues(list);
      if (initialVenueId && !selectedVenue) {
        const match = list.find((v: any) => v._id === initialVenueId);
        if (match) loadSlots(match, slotDate);
      }
    });
  };

  useEffect(() => {
    const q = searchParams.get("search") || "";
    setSearch(q);
    loadVenues(q);
  }, [searchParams]);

  const loadSlots = (venue: any, date: string, resourceName?: string) => {
    const resName = resourceName || venue.resources?.[0]?.name || "Main Court";
    setSelectedVenue(venue);
    setSelectedResource(resName);
    venuesApi
      .slots(venue._id, { date, resourceName: resName })
      .then((res) => setSlots(res.data.data || []))
      .catch(() => toast.error("Failed to load slots"));
  };

  // Real-time Socket.IO slot updates
  useEffect(() => {
    if (!socket || !selectedVenue) return;
    socket.emit("venue:join", selectedVenue._id);
    const handler = (payload: { venueId: string; date: string }) => {
      if (payload.venueId === selectedVenue._id && payload.date === slotDate) {
        loadSlots(selectedVenue, slotDate, selectedResource);
      }
    };
    socket.on("slot:updated", handler);
    return () => {
      socket.emit("venue:leave", selectedVenue._id);
      socket.off("slot:updated", handler);
    };
  }, [socket, selectedVenue?._id, slotDate, selectedResource]);

  const handleHoldSlot = async (slot: any) => {
    if (!selectedVenue) return;
    try {
      await bookingsApi.create({
        venue: selectedVenue._id,
        resourceName: slot.resourceName,
        sportType: selectedVenue.sportTypes?.[0] || "Futsal",
        date: slot.date,
        startTime: slot.startTime,
        endTime: slot.endTime,
      });
      toast.success(`Held ${slot.startTime}-${slot.endTime} for 10 mins!`);
      loadSlots(selectedVenue, slotDate, selectedResource);
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Could not hold slot");
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await uploadsApi.upload(file);
      setForm((prev) => ({ ...prev, imageUrl: res.data.data.url }));
      toast.success("Image uploaded");
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await venuesApi.create({
        name: form.name,
        address: form.address,
        city: form.city,
        description: form.description,
        hourlyRate: Number(form.hourlyRate),
        images: form.imageUrl ? [form.imageUrl] : [],
        sportTypes: form.sportTypes
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      });
      toast.success("Venue created");
      setShowForm(false);
      loadVenues();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to create venue");
    }
  };

  const openReviews = (venue: any) => {
    setReviewVenue(venue);
    reviewsApi.list("venue", venue._id).then((res) => setReviews(res.data.data || []));
  };

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewVenue) return;
    try {
      await reviewsApi.create({
        targetType: "venue",
        targetId: reviewVenue._id,
        rating: reviewRating,
        comment: reviewComment,
      });
      toast.success("Review submitted");
      setReviewComment("");
      openReviews(reviewVenue);
      loadVenues();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to submit review");
    }
  };

  const openManage = (venue: any) => {
    setManageVenue(venue);
    setBlockedDatesInput((venue.blockedDates || []).join(", "));
  };

  const addCourt = async () => {
    if (!manageVenue || !newCourt.name.trim()) return;
    const updated = [
      ...(manageVenue.resources || []),
      { name: newCourt.name, sportType: newCourt.sportType, hourlyRate: Number(newCourt.hourlyRate), status: "active" },
    ];
    await venuesApi.updateResources(manageVenue._id, updated);
    toast.success("Court added");
    setNewCourt({ name: "", sportType: "Futsal", hourlyRate: "1800" });
    setManageVenue({ ...manageVenue, resources: updated });
    loadVenues();
  };

  const removeCourt = async (idx: number) => {
    if (!manageVenue) return;
    const updated = (manageVenue.resources || []).filter((_: any, i: number) => i !== idx);
    await venuesApi.updateResources(manageVenue._id, updated);
    toast.success("Court removed");
    setManageVenue({ ...manageVenue, resources: updated });
    loadVenues();
  };

  const saveSchedule = async (addNewRule = false) => {
    if (!manageVenue) return;
    const blockedDates = blockedDatesInput
      .split(",")
      .map((d) => d.trim())
      .filter(Boolean);
    const pricingRules = addNewRule
      ? [
          ...(manageVenue.pricingRules || []),
          {
            label: peakRule.label,
            startTime: peakRule.startTime,
            endTime: peakRule.endTime,
            multiplier: Number(peakRule.multiplier),
            daysOfWeek: [],
          },
        ]
      : manageVenue.pricingRules || [];
    await venuesApi.updateSchedule(manageVenue._id, { blockedDates, pricingRules });
    toast.success("Schedule & pricing updated");
    setManageVenue({ ...manageVenue, blockedDates, pricingRules });
    loadVenues();
  };

  const removePricingRule = async (idx: number) => {
    if (!manageVenue) return;
    const pricingRules = (manageVenue.pricingRules || []).filter((_: any, i: number) => i !== idx);
    const blockedDates = blockedDatesInput
      .split(",")
      .map((d) => d.trim())
      .filter(Boolean);
    await venuesApi.updateSchedule(manageVenue._id, { blockedDates, pricingRules });
    toast.success("Pricing rule removed");
    setManageVenue({ ...manageVenue, pricingRules });
    loadVenues();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Venues &amp; Live Slots</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Browse venues, check real-time Socket.IO slot availability, manage pricing rules, and leave reviews.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <input
            type="text"
            placeholder="Search venues..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && loadVenues()}
            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
          />
          {ability.can("create", "Venue") && (
            <button
              onClick={() => setShowForm(!showForm)}
              className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600"
            >
              Add Venue
            </button>
          )}
        </div>
      </div>

      {showForm && (
        <form
          onSubmit={handleCreate}
          className="grid gap-4 rounded-2xl border border-gray-200 bg-white p-6 sm:grid-cols-2 dark:border-gray-800 dark:bg-white/3"
        >
          <input
            required
            placeholder="Venue Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
          />
          <input
            required
            placeholder="Address"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
          />
          <input
            placeholder="City"
            value={form.city}
            onChange={(e) => setForm({ ...form, city: e.target.value })}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
          />
          <input
            placeholder="Sports (comma separated)"
            value={form.sportTypes}
            onChange={(e) => setForm({ ...form, sportTypes: e.target.value })}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
          />
          <input
            type="number"
            required
            placeholder="Hourly Rate (NPR)"
            value={form.hourlyRate}
            onChange={(e) => setForm({ ...form, hourlyRate: e.target.value })}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
          />
          <input
            placeholder="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
          />
          <div className="sm:col-span-2 flex flex-wrap items-center gap-3">
            <label className="text-xs font-medium text-gray-600 dark:text-gray-300">
              Venue Photo:
              <input type="file" accept="image/*" onChange={handleImageUpload} className="ml-2 text-xs" />
            </label>
            {uploading && <span className="text-xs text-brand-500">Uploading...</span>}
            {form.imageUrl && <span className="text-xs text-emerald-600">Uploaded ✓</span>}
          </div>
          <div className="flex justify-end gap-2 sm:col-span-2">
            <button type="button" onClick={() => setShowForm(false)} className="rounded-lg border px-4 py-2 text-sm">
              Cancel
            </button>
            <button type="submit" className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white">
              Save Venue
            </button>
          </div>
        </form>
      )}

      {selectedVenue && (
        <div className="rounded-2xl border border-brand-200 bg-white p-6 dark:border-brand-500/30 dark:bg-white/3">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                {selectedVenue.name} — Live Slot Availability
              </h2>
              <p className="text-xs text-gray-500">
                Redis-cached &amp; Socket.IO synced · Click an available slot to place a 10-minute hold.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {selectedVenue.resources?.length > 0 && (
                <select
                  value={selectedResource}
                  onChange={(e) => loadSlots(selectedVenue, slotDate, e.target.value)}
                  className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                >
                  {selectedVenue.resources.map((r: any) => (
                    <option key={r.name} value={r.name}>
                      {r.name}
                    </option>
                  ))}
                </select>
              )}
              <input
                type="date"
                value={slotDate}
                onChange={(e) => {
                  setSlotDate(e.target.value);
                  loadSlots(selectedVenue, e.target.value, selectedResource);
                }}
                className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
              />
              <button
                onClick={() => setSelectedVenue(null)}
                className="rounded-lg border border-gray-300 px-3 py-1.5 text-xs dark:border-gray-700"
              >
                Close
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8">
            {slots.map((s) => (
              <button
                key={s.startTime}
                disabled={s.status !== "available"}
                onClick={() => handleHoldSlot(s)}
                className={`rounded-xl border p-2.5 text-center text-xs font-medium transition ${
                  s.status === "available"
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-400"
                    : s.status === "held"
                      ? "cursor-not-allowed border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10"
                      : "cursor-not-allowed border-gray-200 bg-gray-100 text-gray-400 dark:border-gray-800 dark:bg-gray-800"
                }`}
              >
                <div>{s.startTime}</div>
                <div className="text-[10px]">NPR {s.hourlyRate}</div>
                {s.pricingLabel && s.pricingLabel !== "Standard" && (
                  <div className="text-[9px] font-semibold text-amber-600 dark:text-amber-400">
                    {s.pricingLabel}
                  </div>
                )}
                <div className="mt-0.5 text-[10px] capitalize">{s.status}</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {manageVenue && (
        <div className="rounded-2xl border border-gray-200 bg-white p-6 space-y-4 dark:border-gray-800 dark:bg-white/3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Manage Courts &amp; Pricing — {manageVenue.name}
            </h2>
            <button onClick={() => setManageVenue(null)} className="text-xs text-gray-500">
              Close
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {(manageVenue.resources || []).map((r: any, idx: number) => (
              <span
                key={`${r.name}-${idx}`}
                className="inline-flex items-center gap-2 rounded-lg bg-gray-100 px-3 py-1 text-xs font-medium text-gray-800 dark:bg-gray-800 dark:text-gray-200"
              >
                {r.name} ({r.sportType}) · NPR {r.hourlyRate}/hr
                <button
                  type="button"
                  onClick={() => removeCourt(idx)}
                  className="text-red-500 hover:underline"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
          <div className="grid gap-3 sm:grid-cols-4">
            <input
              placeholder="Court Name"
              value={newCourt.name}
              onChange={(e) => setNewCourt({ ...newCourt, name: e.target.value })}
              className="rounded-lg border px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
            />
            <input
              placeholder="Sport"
              value={newCourt.sportType}
              onChange={(e) => setNewCourt({ ...newCourt, sportType: e.target.value })}
              className="rounded-lg border px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
            />
            <input
              type="number"
              placeholder="Rate"
              value={newCourt.hourlyRate}
              onChange={(e) => setNewCourt({ ...newCourt, hourlyRate: e.target.value })}
              className="rounded-lg border px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
            />
            <button onClick={addCourt} className="rounded-lg bg-brand-500 px-3 py-2 text-xs font-semibold text-white">
              + Add Court
            </button>
          </div>
          {manageVenue.pricingRules?.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {manageVenue.pricingRules.map((pr: any, idx: number) => (
                <span
                  key={`${pr.label}-${idx}`}
                  className="inline-flex items-center gap-2 rounded-lg bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800 dark:bg-amber-500/15 dark:text-amber-300"
                >
                  {pr.label}: {pr.startTime}-{pr.endTime} ({pr.multiplier}x)
                  <button
                    type="button"
                    onClick={() => removePricingRule(idx)}
                    className="text-red-500 hover:underline"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          )}
          <div className="grid gap-3 sm:grid-cols-5">
            <input
              placeholder="Rule Label"
              value={peakRule.label}
              onChange={(e) => setPeakRule({ ...peakRule, label: e.target.value })}
              className="rounded-lg border px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
            />
            <input
              type="time"
              value={peakRule.startTime}
              onChange={(e) => setPeakRule({ ...peakRule, startTime: e.target.value })}
              className="rounded-lg border px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
            />
            <input
              type="time"
              value={peakRule.endTime}
              onChange={(e) => setPeakRule({ ...peakRule, endTime: e.target.value })}
              className="rounded-lg border px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
            />
            <input
              type="number"
              step="0.05"
              placeholder="Multiplier"
              value={peakRule.multiplier}
              onChange={(e) => setPeakRule({ ...peakRule, multiplier: e.target.value })}
              className="rounded-lg border px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
            />
            <button
              onClick={() => saveSchedule(true)}
              className="rounded-lg bg-amber-600 px-3 py-2 text-xs font-semibold text-white"
            >
              + Add Peak Rule
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <input
              placeholder="Blocked Dates (YYYY-MM-DD, comma separated)"
              value={blockedDatesInput}
              onChange={(e) => setBlockedDatesInput(e.target.value)}
              className="flex-1 rounded-lg border px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
            />
            <button onClick={() => saveSchedule(false)} className="rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white">
              Save Blocked Dates
            </button>
          </div>
        </div>
      )}

      {reviewVenue && (
        <div className="rounded-2xl border border-gray-200 bg-white p-6 space-y-4 dark:border-gray-800 dark:bg-white/3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Reviews — {reviewVenue.name} (★ {reviewVenue.rating})
            </h2>
            <button onClick={() => setReviewVenue(null)} className="text-xs text-gray-500">
              Close
            </button>
          </div>
          <form onSubmit={submitReview} className="flex flex-wrap gap-3">
            <select
              value={reviewRating}
              onChange={(e) => setReviewRating(Number(e.target.value))}
              className="rounded-lg border px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
            >
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>
                  {n} ★
                </option>
              ))}
            </select>
            <input
              required
              placeholder="Write your review..."
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              className="flex-1 rounded-lg border px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
            />
            <button type="submit" className="rounded-lg bg-brand-500 px-4 py-2 text-xs font-semibold text-white">
              Submit Review
            </button>
          </form>
          <div className="divide-y divide-gray-100 text-sm dark:divide-gray-800">
            {reviews.map((r) => (
              <div key={r._id} className="py-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-gray-900 dark:text-white">{r.user?.name || "Player"}</span>
                  <span className="text-xs font-semibold text-amber-500">{"★".repeat(r.rating)}</span>
                </div>
                <p className="mt-1 text-xs text-gray-600 dark:text-gray-400">{r.comment}</p>
              </div>
            ))}
            {!reviews.length && <p className="text-xs text-gray-500">No reviews yet.</p>}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {venues.map((v) => (
          <div
            key={v._id}
            className="flex flex-col justify-between rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/3"
          >
            <div>
              {v.images?.[0] && (
                <img src={v.images[0]} alt={v.name} className="mb-3 h-36 w-full rounded-xl object-cover" />
              )}
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-semibold text-gray-900 dark:text-white">{v.name}</h3>
                <span className="text-xs font-semibold text-amber-500">★ {v.rating}</span>
              </div>
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                {v.address}, {v.city} · <span className="capitalize">{v.status}</span>
              </p>
              <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">{v.description}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {(v.sportTypes || []).map((s: string) => (
                  <span
                    key={s}
                    className="rounded-md bg-brand-50 px-2 py-0.5 text-xs font-medium text-brand-600 dark:bg-brand-500/15 dark:text-brand-400"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 pt-3 dark:border-gray-800">
              <span className="text-sm font-bold text-gray-900 dark:text-white">NPR {v.hourlyRate}/hr</span>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => openReviews(v)}
                  className="rounded-lg border border-gray-300 px-2.5 py-1.5 text-xs font-medium text-gray-700 dark:border-gray-700 dark:text-gray-300"
                >
                  Reviews
                </button>
                {(user?.role === "admin" ||
                  (user?.role === "venue_owner" &&
                    (v.owner?._id === user?.id || v.owner === user?.id))) && (
                  <button
                    onClick={() => openManage(v)}
                    className="rounded-lg border border-gray-300 px-2.5 py-1.5 text-xs font-medium text-gray-700 dark:border-gray-700 dark:text-gray-300"
                  >
                    Manage
                  </button>
                )}
                <button
                  onClick={() => loadSlots(v, slotDate)}
                  className="rounded-lg bg-brand-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-600"
                >
                  Check Slots
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
