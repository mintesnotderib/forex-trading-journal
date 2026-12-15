
import {
  ArrowLeftRight,
  Trophy,
  DollarSign,
  Scale,
  TrendingUp,
  TrendingDown,
  Minus,
} from "lucide-react";

const icons = {
  trades: ArrowLeftRight,
  win: Trophy,
  profit: DollarSign,
  ratio: Scale,
};

function StatCard({ stat }) {
  const Icon = icons[stat.icon];

  const trendColor =
    stat.trend === "up"
      ? "text-emerald-400"
      : stat.trend === "down"
        ? "text-red-400"
        : "text-slate-500";

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 transition hover:border-slate-700">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-400">
          {stat.title}
        </p>

        <div className="rounded-xl bg-emerald-500/10 p-2.5">
          {Icon && (
            <Icon size={20} className="text-emerald-400" />
          )}
        </div>
      </div>

      <h3 className="mt-5 break-words text-2xl font-bold tracking-tight text-white">
        {stat.value}
      </h3>

      <div className="mt-2 flex items-center gap-2">
        {stat.trend === "up" && (
          <TrendingUp size={15} className={trendColor} />
        )}

        {stat.trend === "down" && (
          <TrendingDown size={15} className={trendColor} />
        )}

        {stat.trend === "neutral" && (
          <Minus size={15} className={trendColor} />
        )}

        <p className="text-xs text-slate-500">
          {stat.change}
        </p>
      </div>
    </div>
  );
}

export default StatCard;
