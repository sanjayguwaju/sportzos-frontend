import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { eventsApi, paymentsApi } from "@/api/services";
import { useAuth } from "@/contexts";

export default function EventsPage() {
  const { user, ability } = useAuth();
  const [events, setEvents] = useState<any[]>([]);
  const [registrations, setRegistrations] = useState<any[]>([]);
  const [ticketCode, setTicketCode] = useState("");
  const [teamName, setTeamName] = useState("");
  const [showForm, setShowForm] = useState(false);

  const [eventAttendees, setEventAttendees] = useState<{ event: any; list: any[] } | null>(null);

  const nextWeek = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
  const nextWeekEnd = new Date(Date.now() + 9 * 86400000).toISOString().slice(0, 10);
  const [form, setForm] = useState({
    title: "",
    description: "",
    sportType: "Futsal",
    venueName: "",
    city: user?.city || "Kathmandu",
    startDate: nextWeek,
    endDate: nextWeekEnd,
    ticketPrice: "1500",
    maxParticipants: "32",
    prizePool: "NPR 50,000",
  });

  const loadData = () => {
    eventsApi.list().then((res) => setEvents(res.data.data || []));
    eventsApi.myRegistrations().then((res) => setRegistrations(res.data.data || []));
  };

  useEffect(() => {
    loadData();
  }, []);

  const createEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await eventsApi.create({
        ...form,
        ticketPrice: Number(form.ticketPrice),
        maxParticipants: Number(form.maxParticipants),
        registrationDeadline: form.startDate,
      });
      toast.success("Event created!");
      setShowForm(false);
      setForm({ ...form, title: "", description: "", venueName: "" });
      loadData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to create event");
    }
  };

  const registerEvent = async (id: string) => {
    try {
      const res = await eventsApi.register(id, teamName.trim() || undefined);
      toast.success(`Registered! Ticket: ${res.data.data?.ticketCode}`);
      setTeamName("");
      loadData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Registration failed");
    }
  };

  const payTicket = async (reg: any, provider: "esewa" | "khalti") => {
    try {
      const init = await paymentsApi.initiate({
        referenceType: "event",
        referenceId: reg._id,
        provider,
        amount: reg.amountPaid,
        idempotencyKey: `event-${reg._id}-${provider}`,
      });
      await paymentsApi.verify(init.data.data._id);
      toast.success(`Ticket paid via ${provider.toUpperCase()}!`);
      loadData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Payment failed");
    }
  };

  const handleCheckIn = async (codeToUse?: string) => {
    const code = (codeToUse || ticketCode).trim();
    if (!code) return;
    try {
      await eventsApi.checkIn(code);
      toast.success(`Ticket ${code} checked in!`);
      if (!codeToUse) setTicketCode("");
      loadData();
      if (eventAttendees) {
        viewAttendees(eventAttendees.event);
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Check-in failed");
    }
  };

  const viewAttendees = async (ev: any) => {
    try {
      const res = await eventsApi.registrations(ev._id);
      setEventAttendees({ event: ev, list: res.data.data || [] });
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Could not load attendees");
    }
  };

  const isOrganizerOrAdmin = ["admin", "organizer"].includes(user?.role || "");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Events &amp; Ticketing</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Create tournaments, register teams, pay entry fees, and check in tickets.
          </p>
        </div>
        {ability.can("create", "Event") && (
          <button
            onClick={() => setShowForm(!showForm)}
            className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600"
          >
            {showForm ? "Close Form" : "Create Event"}
          </button>
        )}
      </div>

      {showForm && (
        <form
          onSubmit={createEvent}
          className="grid gap-4 rounded-2xl border border-gray-200 bg-white p-6 sm:grid-cols-2 dark:border-gray-800 dark:bg-white/3"
        >
          <input
            required
            placeholder="Tournament / Event Title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
          />
          <input
            required
            placeholder="Sport Type (e.g. Futsal, Badminton)"
            value={form.sportType}
            onChange={(e) => setForm({ ...form, sportType: e.target.value })}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
          />
          <input
            required
            placeholder="Venue Name"
            value={form.venueName}
            onChange={(e) => setForm({ ...form, venueName: e.target.value })}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
          />
          <input
            placeholder="City"
            value={form.city}
            onChange={(e) => setForm({ ...form, city: e.target.value })}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
          />
          <input
            type="date"
            required
            value={form.startDate}
            onChange={(e) => setForm({ ...form, startDate: e.target.value })}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
          />
          <input
            type="date"
            required
            value={form.endDate}
            onChange={(e) => setForm({ ...form, endDate: e.target.value })}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
          />
          <input
            type="number"
            required
            placeholder="Ticket Price (NPR)"
            value={form.ticketPrice}
            onChange={(e) => setForm({ ...form, ticketPrice: e.target.value })}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
          />
          <input
            type="number"
            required
            placeholder="Max Participants"
            value={form.maxParticipants}
            onChange={(e) => setForm({ ...form, maxParticipants: e.target.value })}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
          />
          <input
            placeholder="Prize Pool (optional)"
            value={form.prizePool}
            onChange={(e) => setForm({ ...form, prizePool: e.target.value })}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
          />
          <input
            required
            placeholder="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
          />
          <div className="sm:col-span-2 flex justify-end gap-2">
            <button type="button" onClick={() => setShowForm(false)} className="rounded-lg border px-4 py-2 text-sm">
              Cancel
            </button>
            <button type="submit" className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-semibold text-white">
              Publish Event
            </button>
          </div>
        </form>
      )}

      {isOrganizerOrAdmin && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleCheckIn();
          }}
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

      {eventAttendees && (
        <div className="rounded-2xl border border-brand-200 bg-white p-6 dark:border-brand-500/30 dark:bg-white/3">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-gray-900 dark:text-white">
              Attendees — {eventAttendees.event.title} ({eventAttendees.list.length})
            </h2>
            <button onClick={() => setEventAttendees(null)} className="text-xs text-gray-500">
              Close
            </button>
          </div>
          {!eventAttendees.list.length ? (
            <p className="text-sm text-gray-500">No registrations yet.</p>
          ) : (
            <div className="divide-y divide-gray-100 text-sm dark:divide-gray-800">
              {eventAttendees.list.map((reg: any) => (
                <div key={reg._id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {reg.user?.name} {reg.teamName ? `(${reg.teamName})` : ""}
                    </p>
                    <p className="font-mono text-xs text-gray-500">
                      {reg.ticketCode} · Payment: {reg.paymentStatus}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs capitalize dark:bg-gray-800">
                      {reg.status}
                    </span>
                    {reg.status === "registered" && (
                      <button
                        onClick={() => handleCheckIn(reg.ticketCode)}
                        className="rounded-md bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white"
                      >
                        Check In
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="flex items-center gap-3">
        <input
          placeholder="Optional Team Name for registration..."
          value={teamName}
          onChange={(e) => setTeamName(e.target.value)}
          className="w-full max-w-sm rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
        />
      </div>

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
              <div className="flex items-center gap-2">
                {isOrganizerOrAdmin && (
                  <button
                    onClick={() => viewAttendees(ev)}
                    className="rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 dark:border-gray-700 dark:text-gray-300"
                  >
                    Attendees
                  </button>
                )}
                <button
                  onClick={() => registerEvent(ev._id)}
                  className="rounded-lg bg-brand-500 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-brand-600"
                >
                  Register Now
                </button>
              </div>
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
              <div key={r._id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {r.event?.title} {r.teamName ? `(${r.teamName})` : ""}
                  </p>
                  <p className="font-mono text-xs text-gray-500">
                    Ticket: {r.ticketCode} · Fee: NPR {r.amountPaid} · Payment: {r.paymentStatus}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {r.paymentStatus === "unpaid" && r.amountPaid > 0 && (
                    <>
                      <button
                        onClick={() => payTicket(r, "esewa")}
                        className="rounded-md bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white"
                      >
                        eSewa
                      </button>
                      <button
                        onClick={() => payTicket(r, "khalti")}
                        className="rounded-md bg-purple-600 px-2.5 py-1 text-xs font-semibold text-white"
                      >
                        Khalti
                      </button>
                    </>
                  )}
                  <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-medium capitalize text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
                    {r.status}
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
