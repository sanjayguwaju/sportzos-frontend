import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { bookingsApi, paymentsApi } from "@/api/services";
import { useAuth } from "@/contexts";

export default function BookingsPage() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<any[]>([]);
  const [statusFilter, setStatusFilter] = useState("all");

  const loadBookings = () => {
    bookingsApi.list().then((res) => setBookings(res.data.data || []));
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const updateStatus = async (id: string, status: string) => {
    try {
      const reason = status === "cancelled" ? "Cancelled via SportzOS portal" : undefined;
      await bookingsApi.updateStatus(id, status, reason);
      toast.success(`Booking ${status}`);
      loadBookings();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Update failed");
    }
  };

  const payBooking = async (booking: any, provider: "esewa" | "khalti") => {
    try {
      const init = await paymentsApi.initiate({
        referenceType: "booking",
        referenceId: booking._id,
        provider,
        amount: booking.totalAmount,
        idempotencyKey: `booking-${booking._id}-${provider}`,
      });
      await paymentsApi.verify(init.data.data._id);
      toast.success(`Paid via ${provider.toUpperCase()}!`);
      loadBookings();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Payment failed");
    }
  };

  const filtered =
    statusFilter === "all" ? bookings : bookings.filter((b) => b.status === statusFilter);

  const canManageStatus = ["admin", "venue_owner"].includes(user?.role || "");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Bookings</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Manage held slots, confirm or complete reservations, and pay via eSewa or Khalti.
          </p>
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
        >
          <option value="all">All Statuses ({bookings.length})</option>
          <option value="held">Held</option>
          <option value="confirmed">Confirmed</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
          <option value="expired">Expired</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/3">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase text-gray-500 dark:border-gray-800 dark:bg-gray-900/50 dark:text-gray-400">
            <tr>
              <th className="px-4 py-3 font-medium">Ref</th>
              <th className="px-4 py-3 font-medium">Venue</th>
              <th className="px-4 py-3 font-medium">Date &amp; Time</th>
              <th className="px-4 py-3 font-medium">Amount</th>
              <th className="px-4 py-3 font-medium">Payment</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
            {filtered.map((b) => (
              <tr key={b._id}>
                <td className="px-4 py-3 font-mono text-xs text-gray-700 dark:text-gray-300">
                  {b.bookingNumber || "BK"}
                </td>
                <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">
                  {b.venue?.name || "Venue"}
                  <span className="block text-xs font-normal text-gray-500">
                    {b.resourceName} · {b.sportType}
                    {b.user?.name ? ` · ${b.user.name}` : ""}
                  </span>
                </td>
                <td className="px-4 py-3 text-gray-600 dark:text-gray-400">
                  {b.date} · {b.startTime}-{b.endTime}
                </td>
                <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">
                  NPR {b.totalAmount}
                  {b.platformFee != null && (
                    <span className="block text-[11px] font-normal text-gray-500">
                      Fee: NPR {b.platformFee}
                    </span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs capitalize text-gray-700 dark:bg-gray-800 dark:text-gray-300">
                    {b.paymentStatus}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-medium capitalize text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
                    {b.status}
                  </span>
                </td>
                <td className="space-x-1.5 whitespace-nowrap px-4 py-3 text-right">
                  {b.paymentStatus === "unpaid" && !["cancelled", "expired"].includes(b.status) && (
                    <>
                      <button
                        onClick={() => payBooking(b, "esewa")}
                        className="rounded-md bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-700"
                      >
                        eSewa
                      </button>
                      <button
                        onClick={() => payBooking(b, "khalti")}
                        className="rounded-md bg-purple-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-purple-700"
                      >
                        Khalti
                      </button>
                    </>
                  )}
                  {canManageStatus && ["held", "pending"].includes(b.status) && (
                    <button
                      onClick={() => updateStatus(b._id, "confirmed")}
                      className="rounded-md bg-brand-500 px-2.5 py-1 text-xs font-semibold text-white"
                    >
                      Confirm
                    </button>
                  )}
                  {canManageStatus && b.status === "confirmed" && (
                    <button
                      onClick={() => updateStatus(b._id, "completed")}
                      className="rounded-md bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white"
                    >
                      Complete
                    </button>
                  )}
                  {!["cancelled", "expired", "completed"].includes(b.status) && (
                    <button
                      onClick={() => updateStatus(b._id, "cancelled")}
                      className="rounded-md border border-gray-300 px-2.5 py-1 text-xs font-medium text-gray-600 hover:bg-gray-100 dark:border-gray-700 dark:text-gray-300"
                    >
                      Cancel
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {!filtered.length && (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-gray-500">
                  No bookings found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
