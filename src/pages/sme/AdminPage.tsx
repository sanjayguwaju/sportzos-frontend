import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { adminApi, paymentsApi, usersApi, venuesApi } from "@/api/services";

const ROLES = ["admin", "venue_owner", "coach", "organizer", "player"];

export default function AdminPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [venues, setVenues] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);

  const loadData = () => {
    usersApi.list().then((res) => setUsers(res.data.data || []));
    venuesApi.list().then((res) => setVenues(res.data.data || []));
    adminApi.auditLogs().then((res) => setAuditLogs(res.data.data || []));
    adminApi.dashboard().then((res) => setStats(res.data.data?.stats || null));
  };

  useEffect(() => {
    loadData();
  }, []);

  const approveVenue = async (id: string, status: "approved" | "rejected") => {
    try {
      await venuesApi.approve(id, status);
      toast.success(`Venue ${status}`);
      loadData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Action failed");
    }
  };

  const toggleUser = async (id: string, isActive: boolean) => {
    try {
      await usersApi.updateStatus(id, { isActive: !isActive });
      toast.success("User status updated");
      loadData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Action failed");
    }
  };

  const changeUserRole = async (id: string, role: string) => {
    try {
      await usersApi.updateStatus(id, { role });
      toast.success(`Role updated to ${role.replace("_", " ")}`);
      loadData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Role update failed");
    }
  };

  const generateSettlements = async () => {
    try {
      const res = await paymentsApi.generateSettlements();
      toast.success(res.data.message || "Settlements generated");
      loadData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to generate settlements");
    }
  };

  const clearRedisCache = async () => {
    try {
      const res = await adminApi.clearCache();
      toast.success(res.data.message || "Redis cache cleared");
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to clear cache");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">Admin Console</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Venue approvals, user &amp; role management, Redis cache control, settlements, and audit logs.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={clearRedisCache}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
          >
            Clear Redis Cache
          </button>
          <button
            onClick={generateSettlements}
            className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-600"
          >
            Generate Settlements
          </button>
        </div>
      </div>

      {stats && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/3">
            <p className="text-xs text-gray-500">Total Users</p>
            <p className="mt-1 text-xl font-bold text-gray-900 dark:text-white">{stats.totalUsers}</p>
          </div>
          <div className="rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/3">
            <p className="text-xs text-gray-500">Pending Venues</p>
            <p className="mt-1 text-xl font-bold text-amber-600">{stats.pendingVenues}</p>
          </div>
          <div className="rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/3">
            <p className="text-xs text-gray-500">Pending Refunds</p>
            <p className="mt-1 text-xl font-bold text-red-600">{stats.pendingRefunds}</p>
          </div>
          <div className="rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/3">
            <p className="text-xs text-gray-500">Pending Settlements</p>
            <p className="mt-1 text-xl font-bold text-brand-500">{stats.pendingSettlements}</p>
          </div>
        </div>
      )}

      <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/3">
        <h2 className="mb-4 text-base font-semibold text-gray-900 dark:text-white">Venue Approvals</h2>
        <div className="divide-y divide-gray-100 text-sm dark:divide-gray-800">
          {venues.map((v) => (
            <div key={v._id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div>
                <p className="font-medium text-gray-900 dark:text-white">{v.name}</p>
                <p className="text-xs text-gray-500">
                  {v.address}, {v.city} · Owner: {v.owner?.name}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs capitalize text-gray-700 dark:bg-gray-800 dark:text-gray-300">
                  {v.status}
                </span>
                {v.status !== "approved" && (
                  <button
                    onClick={() => approveVenue(v._id, "approved")}
                    className="rounded-md bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white"
                  >
                    Approve
                  </button>
                )}
                {v.status !== "rejected" && (
                  <button
                    onClick={() => approveVenue(v._id, "rejected")}
                    className="rounded-md border border-gray-300 px-2.5 py-1 text-xs font-medium text-gray-600 dark:border-gray-700 dark:text-gray-300"
                  >
                    Reject
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/3">
        <h2 className="mb-4 text-base font-semibold text-gray-900 dark:text-white">Platform Users</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-gray-200 text-xs uppercase text-gray-500 dark:border-gray-800 dark:text-gray-400">
              <tr>
                <th className="pb-3 font-medium">Name</th>
                <th className="pb-3 font-medium">Email</th>
                <th className="pb-3 font-medium">Role</th>
                <th className="pb-3 font-medium">Status</th>
                <th className="pb-3 text-right font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {users.map((u) => (
                <tr key={u._id}>
                  <td className="py-3 font-medium text-gray-900 dark:text-white">{u.name}</td>
                  <td className="py-3 text-gray-600 dark:text-gray-400">{u.email}</td>
                  <td className="py-3">
                    <select
                      value={u.role}
                      onChange={(e) => changeUserRole(u._id, e.target.value)}
                      className="rounded-md border border-gray-300 px-2 py-1 text-xs capitalize dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                    >
                      {ROLES.map((r) => (
                        <option key={r} value={r}>
                          {r.replace("_", " ")}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-3">
                    <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-medium text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
                      {u.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="py-3 text-right">
                    <button
                      onClick={() => toggleUser(u._id, u.isActive)}
                      className="rounded-md border border-gray-300 px-2.5 py-1 text-xs font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300"
                    >
                      {u.isActive ? "Deactivate" : "Activate"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/3">
        <h2 className="mb-4 text-base font-semibold text-gray-900 dark:text-white">Audit Logs</h2>
        {!auditLogs.length ? (
          <p className="text-sm text-gray-500">No audit logs recorded yet.</p>
        ) : (
          <div className="divide-y divide-gray-100 text-xs dark:divide-gray-800">
            {auditLogs.slice(0, 15).map((log) => (
              <div key={log._id} className="flex items-center justify-between py-2.5">
                <div>
                  <span className="font-mono font-semibold text-gray-900 dark:text-white">{log.action}</span>
                  <span className="ml-2 text-gray-500">
                    {log.entityType} ({log.actor?.name || "System"})
                  </span>
                </div>
                <span className="text-gray-400">{new Date(log.createdAt).toLocaleString()}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
