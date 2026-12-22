import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { coachesApi } from "@/api/services";

export default function CoachesPage() {
  const [coaches, setCoaches] = useState<any[]>([]);
  const [sessions, setSessions] = useState<any[]>([]);
  const [selectedCoach, setSelectedCoach] = useState<any | null>(null);
  const [form, setForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    startTime: "07:00",
    endTime: "08:00",
    sport: "Futsal",
  });

  const loadData = () => {
    coachesApi.list().then((res) => setCoaches(res.data.data || []));
    coachesApi.sessions().then((res) => setSessions(res.data.data || []));
  };

  useEffect(() => {
    loadData();
  }, []);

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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Coaches &amp; Training</h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Book certified coaches and manage upcoming training sessions.
        </p>
      </div>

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
        ))}
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/3">
        <h2 className="mb-4 text-base font-semibold text-gray-900 dark:text-white">Coaching Sessions</h2>
        {!sessions.length ? (
          <p className="text-sm text-gray-500">No coaching sessions scheduled.</p>
        ) : (
          <div className="divide-y divide-gray-100 text-sm dark:divide-gray-800">
            {sessions.map((s) => (
              <div key={s._id} className="flex items-center justify-between py-3">
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {s.coach?.user?.name || "Coach"} · {s.sport}
                  </p>
                  <p className="text-xs text-gray-500">
                    {s.date} · {s.startTime} - {s.endTime}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-semibold text-gray-900 dark:text-white">NPR {s.fee}</span>
                  <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs capitalize text-gray-700 dark:bg-gray-800 dark:text-gray-300">
                    {s.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
