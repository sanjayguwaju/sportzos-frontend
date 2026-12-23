import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router";
import toast from "react-hot-toast";
import { adminApi, notificationsApi } from "@/api/services";
import { useAuth } from "@/contexts";

export default function DashboardPage() {
  const { socket } = useAuth();
  const [data, setData] = useState<any>(null);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    Promise.all([adminApi.dashboard(), notificationsApi.list()])
      .then(([dashRes, notifRes]) => {
        setData(dashRes.data.data);
        setNotifications(notifRes.data.data || []);
      })
      .catch(() => toast.error("Failed to load dashboard"))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!socket) return;
    const onNew = () => load();
    socket.on("notification:new", onNew);
    return () => {
      socket.off("notification:new", onNew);
    };
  }, [socket, load]);

  const markRead = async (id: string) => {
    await notificationsApi.markRead(id);
    load();
  };

  const markAllRead = async () => {
    await notificationsApi.markAllRead();
    load();
  };

  if (loading) {
    return <div className="p-6 text-sm text-gray-500 dark:text-gray-400">Loading dashboard...</div>;
  }

  const stats = data?.stats || {};
  const cards = [
    { label: "Active Venues", value: stats.totalVenues ?? 0, to: "/venues" },
    { label: "Total Bookings", value: stats.totalBookings ?? 0, to: "/bookings" },
    { label: "Coaches", value: stats.totalCoaches ?? 0, to: "/coaches" },
    { label: "Events", value: stats.totalEvents ?? 0, to: "/events" },
    { label: "Products", value: stats.totalProducts ?? 0, to: "/marketplace" },
    { label: "Revenue (NPR)", value: `NPR ${(stats.totalRevenue ?? 0).toLocaleString()}`, to: "/payments" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">SportzOS Overview</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Sports Management Ecosystem — Venues, Bookings, Coaches, Events, Marketplace &amp; Payments.
          </p>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
            stats.redisStatus === "connected"
              ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400"
              : "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400"
          }`}
        >
          <span
            className={`size-2 rounded-full ${
              stats.redisStatus === "connected" ? "bg-emerald-500" : "bg-amber-500"
            }`}
          />
          Redis: {stats.redisStatus || "checking"}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((c) => (
          <Link
            key={c.label}
            to={c.to}
            className="rounded-2xl border border-gray-200 bg-white p-5 transition hover:border-brand-500 dark:border-gray-800 dark:bg-white/3"
          >
            <p className="text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
              {c.label}
            </p>
            <p className="mt-2 text-2xl font-bold text-gray-900 dark:text-white">{c.value}</p>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2 rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/3">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-gray-900 dark:text-white">Recent Bookings</h2>
            <Link to="/bookings" className="text-xs font-medium text-brand-500 hover:underline">
              View all
            </Link>
          </div>
          {!data?.recentBookings?.length ? (
            <p className="text-sm text-gray-500 dark:text-gray-400">No bookings yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-gray-200 text-xs uppercase text-gray-500 dark:border-gray-800 dark:text-gray-400">
                  <tr>
                    <th className="pb-3 font-medium">Ref</th>
                    <th className="pb-3 font-medium">Venue</th>
                    <th className="pb-3 font-medium">Date &amp; Time</th>
                    <th className="pb-3 font-medium">Amount</th>
                    <th className="pb-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {data.recentBookings.map((b: any) => (
                    <tr key={b._id}>
                      <td className="py-3 font-mono text-xs text-gray-700 dark:text-gray-300">
                        {b.bookingNumber || "BK"}
                      </td>
                      <td className="py-3 font-medium text-gray-900 dark:text-white">
                        {b.venue?.name || "Venue"}
                      </td>
                      <td className="py-3 text-gray-600 dark:text-gray-400">
                        {b.date} · {b.startTime}-{b.endTime}
                      </td>
                      <td className="py-3 font-medium text-gray-900 dark:text-white">NPR {b.totalAmount}</td>
                      <td className="py-3">
                        <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-medium capitalize text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
                          {b.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/3">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-gray-900 dark:text-white">Notifications</h2>
            {notifications.some((n) => !n.isRead) && (
              <button onClick={markAllRead} className="text-xs font-medium text-brand-500 hover:underline">
                Mark all read
              </button>
            )}
          </div>
          {!notifications.length ? (
            <p className="text-sm text-gray-500 dark:text-gray-400">No notifications yet.</p>
          ) : (
            <div className="space-y-3">
              {notifications.slice(0, 6).map((n) => (
                <button
                  key={n._id}
                  type="button"
                  onClick={() => !n.isRead && markRead(n._id)}
                  className={`w-full rounded-xl border p-3 text-left text-xs transition ${
                    n.isRead
                      ? "border-gray-100 bg-gray-50/50 dark:border-gray-800 dark:bg-transparent"
                      : "border-brand-200 bg-brand-50/40 hover:bg-brand-50 dark:border-brand-500/30 dark:bg-brand-500/10"
                  }`}
                >
                  <p className="font-semibold text-gray-900 dark:text-white">{n.title}</p>
                  <p className="mt-0.5 text-gray-600 dark:text-gray-400">{n.body}</p>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
