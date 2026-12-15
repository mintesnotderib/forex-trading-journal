
import { ArrowUpRight, ArrowDownRight, Minus } from "lucide-react";
import { useNavigate } from "react-router-dom";

function RecentTrades({ trades = [], currency = "USD" }) {
  const navigate = useNavigate();

  const formatMoney = (value) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(Number(value || 0));

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const formatPrice = (price) => {
    if (price === null || price === undefined) return "—";

    return Number(price).toLocaleString("en-US", {
      maximumFractionDigits: 5,
    });
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900">
      <div className="flex flex-col gap-3 border-b border-slate-800 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-lg font-semibold text-white">
            Recent Trades
          </h3>

          <p className="text-sm text-slate-500">
            Your latest trading activity
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate("/trades")}
          className="w-fit text-sm font-medium text-emerald-400 transition hover:text-emerald-300"
        >
          View all trades
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[750px] text-left">
          <thead className="bg-slate-800/40">
            <tr className="text-xs uppercase tracking-wider text-slate-500">
              <th className="px-5 py-4 font-medium">Pair</th>
              <th className="px-5 py-4 font-medium">Direction</th>
              <th className="px-5 py-4 font-medium">Date</th>
              <th className="px-5 py-4 font-medium">Entry</th>
              <th className="px-5 py-4 font-medium">Exit</th>
              <th className="px-5 py-4 font-medium">P/L</th>
              <th className="px-5 py-4 font-medium">Result</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-800">
            {trades.length === 0 ? (
              <tr>
                <td
                  colSpan="7"
                  className="px-5 py-12 text-center text-sm text-slate-500"
                >
                  No trades recorded for this account yet.
                </td>
              </tr>
            ) : (
              trades.map((trade) => {
                const result =
                  trade.result ||
                  (trade.tradeStatus === "Open"
                    ? "Open"
                    : "Break-even");

                return (
                  <tr
                    key={trade._id}
                    className="transition hover:bg-slate-800/30"
                  >
                    <td className="px-5 py-4 text-sm font-semibold text-white">
                      {trade.pair}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                          trade.direction === "BUY"
                            ? "bg-emerald-500/10 text-emerald-400"
                            : "bg-red-500/10 text-red-400"
                        }`}
                      >
                        {trade.direction}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-400">
                      {formatDate(trade.tradeDate)}
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-400">
                      {formatPrice(trade.entryPrice)}
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-400">
                      {formatPrice(trade.exitPrice)}
                    </td>

                    <td
                      className={`px-5 py-4 text-sm font-semibold ${
                        Number(trade.realizedPL) > 0
                          ? "text-emerald-400"
                          : Number(trade.realizedPL) < 0
                            ? "text-red-400"
                            : "text-slate-400"
                      }`}
                    >
                      {formatMoney(trade.realizedPL)}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-1.5">
                        {result === "Win" ? (
                          <ArrowUpRight
                            size={16}
                            className="text-emerald-400"
                          />
                        ) : result === "Loss" ? (
                          <ArrowDownRight
                            size={16}
                            className="text-red-400"
                          />
                        ) : (
                          <Minus
                            size={16}
                            className="text-slate-400"
                          />
                        )}

                        <span
                          className={`text-sm ${
                            result === "Win"
                              ? "text-emerald-400"
                              : result === "Loss"
                                ? "text-red-400"
                                : "text-slate-400"
                          }`}
                        >
                          {result}
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default RecentTrades;
