import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { paymentsApi } from "@/api/services";

export default function PaymentsPage() {
  const [payments, setPayments] = useState<any[]>([]);
  const [refunds, setRefunds] = useState<any[]>([]);
  const [settlements, setSettlements] = useState<any[]>([]);

  const loadData = () => {
    paymentsApi.list().then((res) => setPayments(res.data.data || []));
    paymentsApi.refunds().then((res) => setRefunds(res.data.data || []));
    paymentsApi.settlements().then((res) => setSettlements(res.data.data || []));
  };

  useEffect(() => {
    loadData();
  }, []);

  const requestRefund = async (paymentId: string) => {
    try {
      await paymentsApi.requestRefund(paymentId, "Requested by user");
      toast.success("Refund processed/requested");
      loadData();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Refund failed");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
          Payments, Refunds &amp; Settlements
        </h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Track transactions, 5% platform fee breakdown, refunds, and payouts.
        </p>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/3">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase text-gray-500 dark:border-gray-800 dark:bg-gray-900/50 dark:text-gray-400">
            <tr>
              <th className="px-4 py-3 font-medium">Transaction ID</th>
              <th className="px-4 py-3 font-medium">Type</th>
              <th className="px-4 py-3 font-medium">Provider</th>
              <th className="px-4 py-3 font-medium">Gross / Net</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 text-right font-medium">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
            {payments.map((p) => (
              <tr key={p._id}>
                <td className="px-4 py-3 font-mono text-xs text-gray-700 dark:text-gray-300">{p.transactionId}</td>
                <td className="px-4 py-3 capitalize text-gray-600 dark:text-gray-400">
                  {p.referenceType?.replace("_", " ")}
                </td>
                <td className="px-4 py-3 uppercase text-gray-600 dark:text-gray-400">{p.provider}</td>
                <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">
                  NPR {p.amount}
                  <span className="block text-xs font-normal text-gray-500">
                    Net: NPR {p.netAmount ?? p.amount}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-medium capitalize text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
                    {p.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  {p.status === "completed" && (
                    <button
                      onClick={() => requestRefund(p._id)}
                      className="rounded-md border border-gray-300 px-2.5 py-1 text-xs font-medium text-gray-600 hover:bg-gray-100 dark:border-gray-700 dark:text-gray-300"
                    >
                      Refund
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/3">
          <h2 className="mb-3 text-base font-semibold text-gray-900 dark:text-white">Refunds</h2>
          {!refunds.length ? (
            <p className="text-sm text-gray-500">No refunds yet.</p>
          ) : (
            <div className="divide-y divide-gray-100 text-sm dark:divide-gray-800">
              {refunds.map((r) => (
                <div key={r._id} className="flex items-center justify-between py-2.5">
                  <div>
                    <p className="font-mono text-xs font-semibold text-gray-900 dark:text-white">{r.refundNumber}</p>
                    <p className="text-xs text-gray-500">{r.reason}</p>
                  </div>
                  <span className="font-semibold text-gray-900 dark:text-white">NPR {r.amount}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-white/3">
          <h2 className="mb-3 text-base font-semibold text-gray-900 dark:text-white">Settlements</h2>
          {!settlements.length ? (
            <p className="text-sm text-gray-500">No settlements generated yet.</p>
          ) : (
            <div className="divide-y divide-gray-100 text-sm dark:divide-gray-800">
              {settlements.map((s) => (
                <div key={s._id} className="flex items-center justify-between py-2.5">
                  <div>
                    <p className="font-mono text-xs font-semibold text-gray-900 dark:text-white">
                      {s.settlementNumber}
                    </p>
                    <p className="text-xs text-gray-500">
                      Net: NPR {s.netAmount} (Fee: NPR {s.platformFee})
                    </p>
                  </div>
                  <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs capitalize text-gray-700 dark:bg-gray-800 dark:text-gray-300">
                    {s.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
