import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { eventsApi } from "@/api/services";
import { useAuth } from "@/contexts";

export default function EventsPage() {
  const { user } = useAuth();
  const [events, setEvents] = useState<any[]>([]);
  const [registrations, setRegistrations] = useState<any[]>([]);
  const [ticketCode, setTicketCode] = useState("");

  const loadData = () => {
    eventsApi.list().then((res) => setEvents(res.data.data || []));
    eventsApi.myRegistrations().then((res) => setRegistrations(res.data.data || []));
  };

  useEffect(() => {
    loadData();
  }, []);

  const registerEvent = async (id: string) => {
    try {
      await eventsApi.register(id);
      toast.success("Registered for event!");
      loadData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Registration failed");
    }
  };

  const handleCheckIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketCode.trim()) return;
    try {
      await eventsApi.checkIn(ticketCode.trim());
      toast.success(`Ticket ${ticketCode} checked in!`);
      setTicketCode("");
      loadData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Check-in failed");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Events &amp; Ticketing</h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Register for tournaments, view tickets, and check in participants.
        </p>
      </div>

      {["admin", "organizer"].includes(user?.role || "") && (
        <form
          onSubmit={handleCheckIn}
          className="flex flex-wrap items-center gap-3 rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/3"
        >
          <span className="text-sm font-medium text-gray-900 dark:text-white">Ticket Check-In:</span>
          <input
            placeholder="Enter Ticket Code (e.g. TKT-XXXXXX)"
            value={ticketCode}
            onChange={(e) => setTicketCode(e.target.value)}
            className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
          />
          <button type="submit" className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-semibold text-white">
            Check In
          </button>
        </form>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        {events.map((ev) => (
          <div
            key={ev._id}
            className="flex flex-col justify-between rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/3"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-semibold text-gray-900 dark:text-white">{ev.title}</h3>
                <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700 dark:bg-amber-500/15 dark:text-amber-400">
                  {ev.sportType}
                </span>
              </div>
              <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">{ev.description}</p>
              <p className="mt-3 text-xs text-gray-500">
                {ev.venueName}, {ev.city} · {new Date(ev.startDate).toLocaleDateString()} · {ev.registeredCount}/
                {ev.maxParticipants} spots
              </p>
              {ev.prizePool && (
                <p className="mt-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  Prize Pool: {ev.prizePool}
                </p>
              )}
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3 dark:border-gray-800">
              <span className="text-sm font-bold text-gray-900 dark:text-white">NPR {ev.ticketPrice}</span>
              <button
                onClick={() => registerEvent(ev._id)}
                className="rounded-lg bg-brand-500 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-brand-600"
              >
                Register Now
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/3">
        <h2 className="mb-4 text-base font-semibold text-gray-900 dark:text-white">My Event Tickets</h2>
        {!registrations.length ? (
          <p className="text-sm text-gray-500">No event tickets yet.</p>
        ) : (
          <div className="divide-y divide-gray-100 text-sm dark:divide-gray-800">
            {registrations.map((r) => (
              <div key={r._id} className="flex items-center justify-between py-3">
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">{r.event?.title}</p>
                  <p className="font-mono text-xs text-gray-500">Ticket: {r.ticketCode}</p>
                </div>
                <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-medium capitalize text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
                  {r.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
