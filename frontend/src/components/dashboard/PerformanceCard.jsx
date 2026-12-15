
import { Target, TrendingUp, TrendingDown, Minus } from "lucide-react";

function PerformanceCard({ stats }) {
  const wins = stats?.wins ?? 0;
  const losses = stats?.losses ?? 0;
  const breakeven = stats?.breakeven ?? 0;
  const closedTrades = stats?.closedTrades ?? 0;
  const winRate = Number(stats?.winRate ?? 0);

  const lossRate =
    closedTrades > 0 ? (losses / closedTrades) * 100 : 0;

  const breakevenRate =
    closedTrades > 0 ? (breakeven / closedTrades) * 100 : 0;

  const performanceItems = [
    {
      name: "Winning trades",
      value: wins,
      percentage: closedTrades > 0
        ? ((wins / closedTrades) * 100).toFixed(1)
        : "0.0",
      color: "bg-emerald-500",
      textColor: "text-emerald-400",
    },
    {
      name: "Losing trades",
      value: losses,
      percentage: lossRate.toFixed(1),
      color: "bg-red-500",
      textColor: "text-red-400",
    },
    {
      name: "Break-even trades",
      value: breakeven,
      percentage: breakevenRate.toFixed(1),
      color: "bg-yellow-500",
      textColor: "text-yellow-400",
    },
  ];

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-6">
      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-blue-500/10 p-2.5">
          <Target size={20} className="text-blue-400" />
        </div>

        <div>
          <h3 className="font-semibold text-white">
            Trading Performance
          </h3>

          <p className="text-xs text-slate-500">
            Your win and loss distribution
          </p>
        </div>
      </div>

      <div className="mt-8">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-sm text-slate-400">
              Win rate
            </p>

            <h2 className="mt-1 text-3xl font-bold text-white">
              {winRate.toFixed(1)}%
            </h2>
          </div>

          <p className="text-right text-sm text-slate-500">
            {closedTrades} closed trades
          </p>
        </div>

        <div className="mt-5 flex h-3 overflow-hidden rounded-full bg-slate-800">
          {closedTrades > 0 && (
            <>
              <div
                className="bg-emerald-500 transition-all"
                style={{ width: `${(wins / closedTrades) * 100}%` }}
              />

              <div
                className="bg-red-500 transition-all"
                style={{ width: `${lossRate}%` }}
              />

              <div
                className="bg-yellow-500 transition-all"
                style={{ width: `${breakevenRate}%` }}
              />
            </>
          )}
        </div>
      </div>

      <div className="mt-7 space-y-5">
        {performanceItems.map((item) => (
          <div key={item.name}>
            <div className="mb-2 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span
                  className={`h-2.5 w-2.5 rounded-full ${item.color}`}
                />

                <span className="text-sm text-slate-400">
                  {item.name}
                </span>
              </div>

              <div className="text-right">
                <span className={`text-sm font-semibold ${item.textColor}`}>
                  {item.value}
                </span>

                <span className="ml-2 text-xs text-slate-500">
                  ({item.percentage}%)
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {closedTrades === 0 && (
        <p className="mt-5 text-center text-xs text-slate-500">
          Close some trades to see your performance distribution.
        </p>
      )}
    </div>
  );
}

export default PerformanceCard;
