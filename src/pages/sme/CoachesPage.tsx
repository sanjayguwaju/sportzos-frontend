import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { coachesApi, paymentsApi, reviewsApi } from "@/api/services";
import { useAuth } from "@/contexts";

export default function CoachesPage() {
  const { user, ability } = useAuth();
  const [coaches, setCoaches] = useState<any[]>([]);
  const [sessions, setSessions] = useState<any[]>([]);
  const [selectedCoach, setSelectedCoach] = useState<any | null>(null);
  const [showProfileForm, setShowProfileForm] = useState(false);

  const [profileForm, setProfileForm] = useState({
    bio: "",
    sports: "Futsal, Football",
    experienceYears: "5",
    hourlyRate: "1200",
    city: user?.city || "Kathmandu",
    certifications: "AFC C License",
  });

  const [form, setForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    startTime: "07:00",
    endTime: "08:00",
    sport: "Futsal",
  });

  // Reviews
  const [reviewCoach, setReviewCoach] = useState<any | null>(null);
  const [reviews, setReviews] = useState<any[]>([]);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");

  const loadData = () => {
    coachesApi.list().then((res) => {
      const list = res.data.data || [];
      setCoaches(list);
      const mine = list.find((c: any) => c.user?._id === user?.id);
      if (mine) {
        setProfileForm({
          bio: mine.bio || "",
          sports: (mine.sports || []).join(", "),
          experienceYears: String(mine.experienceYears || 0),
          hourlyRate: String(mine.hourlyRate || 1000),
          city: mine.city || "Kathmandu",
          certifications: (mine.certifications || []).join(", "),
        });
      }
    });
    coachesApi.sessions().then((res) => setSessions(res.data.data || []));
  };

  useEffect(() => {
    loadData();
  }, []);

  const saveCoachProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await coachesApi.createOrUpdate({
        bio: profileForm.bio,
        sports: profileForm.sports.split(",").map((s) => s.trim()).filter(Boolean),
        experienceYears: Number(profileForm.experienceYears),
        hourlyRate: Number(profileForm.hourlyRate),
        city: profileForm.city,
        certifications: profileForm.certifications.split(",").map((s) => s.trim()).filter(Boolean),
      });
      toast.success("Coach profile saved!");
      setShowProfileForm(false);
      loadData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to save coach profile");
    }
  };

  const bookSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCoach) return;
    try {
      await coachesApi.bookSession({ coach: selectedCoach._id, ...form });
      toast.success("Coaching session booked!");
      setSelectedCoach(null);
      loadData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Booking failed");
    }
  };

  const updateSessionStatus = async (id: string, status: string) => {
    try {
      await coachesApi.updateSessionStatus(id, status);
      toast.success(`Session ${status}`);
      loadData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Update failed");
    }
  };

  const paySession = async (session: any, provider: "esewa" | "khalti") => {
    try {
      const init = await paymentsApi.initiate({
        referenceType: "coach_session",
        referenceId: session._id,
        provider,
        amount: session.fee,
        idempotencyKey: `session-${session._id}-${provider}`,
      });
      await paymentsApi.verify(init.data.data._id);
      toast.success(`Session paid via ${provider.toUpperCase()}!`);
      loadData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Payment failed");
    }
  };

  const openReviews = (coach: any) => {
    setReviewCoach(coach);
    reviewsApi.list("coach", coach._id).then((res) => setReviews(res.data.data || []));
  };

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewCoach) return;
    try {
      await reviewsApi.create({
        targetType: "coach",
        targetId: reviewCoach._id,
        rating: reviewRating,
        comment: reviewComment,
      });
      toast.success("Review submitted");
      setReviewComment("");
      openReviews(reviewCoach);
      loadData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to submit review");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Coaches &amp; Training</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Book certified coaches, pay for sessions, manage schedules, and leave reviews.
          </p>
        </div>
        {ability.can("create", "Coach") && (
          <button
            onClick={() => setShowProfileForm(!showProfileForm)}
            className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600"
          >
            {showProfileForm ? "Close Profile Form" : "Edit / Create Coach Profile"}
          </button>
        )}
      </div>

      {showProfileForm && (
        <form
          onSubmit={saveCoachProfile}
          className="grid gap-4 rounded-2xl border border-gray-200 bg-white p-6 sm:grid-cols-2 dark:border-gray-800 dark:bg-white/3"
        >
          <input
            required
            placeholder="Sports (comma separated)"
            value={profileForm.sports}
            onChange={(e) => setProfileForm({ ...profileForm, sports: e.target.value })}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
          />
          <input
            type="number"
            required
            placeholder="Hourly Rate (NPR)"
            value={profileForm.hourlyRate}
            onChange={(e) => setProfileForm({ ...profileForm, hourlyRate: e.target.value })}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
          />
          <input
            type="number"
            placeholder="Experience (years)"
            value={profileForm.experienceYears}
            onChange={(e) => setProfileForm({ ...profileForm, experienceYears: e.target.value })}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
          />
          <input
            placeholder="City"
            value={profileForm.city}
            onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
          />
          <input
            placeholder="Certifications (comma separated)"
            value={profileForm.certifications}
            onChange={(e) => setProfileForm({ ...profileForm, certifications: e.target.value })}
            className="sm:col-span-2 rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
          />
          <textarea
            required
            rows={2}
            placeholder="Coaching bio & specialties..."
            value={profileForm.bio}
            onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
            className="sm:col-span-2 rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
          />
          <div className="sm:col-span-2 flex justify-end gap-2">
            <button type="button" onClick={() => setShowProfileForm(false)} className="rounded-lg border px-4 py-2 text-sm">
              Cancel
            </button>
            <button type="submit" className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-semibold text-white">
              Save Coach Profile
            </button>
          </div>
        </form>
      )}

      {selectedCoach && (
        <form
          onSubmit={bookSession}
          className="rounded-2xl border border-brand-200 bg-white p-5 dark:border-brand-500/30 dark:bg-white/3"
        >
          <h3 className="mb-3 font-semibold text-gray-900 dark:text-white">
            Book Session with {selectedCoach.user?.name}
          </h3>
          <div className="grid gap-3 sm:grid-cols-4">
            <input
              type="date"
              required
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
            />
            <input
              type="time"
              required
              value={form.startTime}
              onChange={(e) => setForm({ ...form, startTime: e.target.value })}
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
            />
            <input
              type="time"
              required
              value={form.endTime}
              onChange={(e) => setForm({ ...form, endTime: e.target.value })}
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
            />
            <input
              required
              value={form.sport}
              onChange={(e) => setForm({ ...form, sport: e.target.value })}
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
            />
          </div>
          <div className="mt-3 flex justify-end gap-2">
            <button type="button" onClick={() => setSelectedCoach(null)} className="rounded-lg border px-4 py-1.5 text-sm">
              Cancel
            </button>
            <button type="submit" className="rounded-lg bg-brand-500 px-4 py-1.5 text-sm font-semibold text-white">
              Book (NPR {selectedCoach.hourlyRate})
            </button>
          </div>
        </form>
      )}

      {reviewCoach && (
        <div className="rounded-2xl border border-gray-200 bg-white p-6 space-y-4 dark:border-gray-800 dark:bg-white/3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Reviews — {reviewCoach.user?.name} (★ {reviewCoach.rating})
            </h2>
            <button onClick={() => setReviewCoach(null)} className="text-xs text-gray-500">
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
                <option key={n} value={n}>{n} ★</option>
              ))}
            </select>
            <input
              required
              placeholder="Write your review for this coach..."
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

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {coaches.map((c) => (
          <div
            key={c._id}
            className="flex flex-col justify-between rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/3"
          >
            <div>
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white">{c.user?.name}</h3>
                  <p className="text-xs text-gray-500">
                    {c.city} · {c.experienceYears} yrs exp
                  </p>
                </div>
                <span className="text-xs font-semibold text-amber-500">★ {c.rating}</span>
              </div>
              <p className="mt-3 text-sm text-gray-600 dark:text-gray-300">{c.bio}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {(c.sports || []).map((s: string) => (
                  <span
                    key={s}
                    className="rounded-md bg-purple-50 px-2 py-0.5 text-xs font-medium text-purple-700 dark:bg-purple-500/15 dark:text-purple-400"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3 dark:border-gray-800">
              <span className="text-sm font-bold text-gray-900 dark:text-white">NPR {c.hourlyRate}/hr</span>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => openReviews(c)}
                  className="rounded-lg border border-gray-300 px-2.5 py-1.5 text-xs font-medium text-gray-700 dark:border-gray-700 dark:text-gray-300"
                >
                  Reviews
                </button>
                <button
                  onClick={() => {
                    setSelectedCoach(c);
                    setForm((f) => ({ ...f, sport: c.sports?.[0] || "Futsal" }));
                  }}
                  className="rounded-lg bg-brand-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-600"
                >
                  Book Session
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/3">
        <h2 className="mb-4 text-base font-semibold text-gray-900 dark:text-white">Coaching Sessions</h2>
        {!sessions.length ? (
          <p className="text-sm text-gray-500">No coaching sessions scheduled.</p>
        ) : (
          <div className="divide-y divide-gray-100 text-sm dark:divide-gray-800">
            {sessions.map((s) => {
              const isCoachOrAdmin = user?.role === "admin" || s.coach?.user?._id === user?.id;
              return (
                <div key={s._id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {s.coach?.user?.name || "Coach"} · {s.sport}
                      {s.player?.name ? ` (Player: ${s.player.name})` : ""}
                    </p>
                    <p className="text-xs text-gray-500">
                      {s.date} · {s.startTime} - {s.endTime} · Payment: {s.paymentStatus || "unpaid"}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-gray-900 dark:text-white">NPR {s.fee}</span>
                    <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs capitalize text-gray-700 dark:bg-gray-800 dark:text-gray-300">
                      {s.status}
                    </span>
                    {s.paymentStatus !== "paid" && s.status !== "cancelled" && (
                      <>
                        <button
                          onClick={() => paySession(s, "esewa")}
                          className="rounded-md bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white"
                        >
                          eSewa
                        </button>
                        <button
                          onClick={() => paySession(s, "khalti")}
                          className="rounded-md bg-purple-600 px-2.5 py-1 text-xs font-semibold text-white"
                        >
                          Khalti
                        </button>
                      </>
                    )}
                    {isCoachOrAdmin && s.status === "pending" && (
                      <button
                        onClick={() => updateSessionStatus(s._id, "confirmed")}
                        className="rounded-md bg-brand-500 px-2.5 py-1 text-xs font-semibold text-white"
                      >
                        Confirm
                      </button>
                    )}
                    {isCoachOrAdmin && s.status === "confirmed" && (
                      <button
                        onClick={() => updateSessionStatus(s._id, "completed")}
                        className="rounded-md bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white"
                      >
                        Complete
                      </button>
                    )}
                    {!["cancelled", "completed"].includes(s.status) && (
                      <button
                        onClick={() => updateSessionStatus(s._id, "cancelled")}
                        className="rounded-md border border-gray-300 px-2.5 py-1 text-xs text-gray-600 dark:border-gray-700 dark:text-gray-300"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
