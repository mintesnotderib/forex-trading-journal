
import { useEffect, useState } from "react";
import {
  Activity,
  BarChart3,
  TrendingUp,
  TrendingDown,
  Target,
  Wallet,
  RefreshCw,
} from "lucide-react";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
} from "recharts";

import api from "../services/api";

const COLORS = ["#22c55e", "#ef4444", "#f59e0b"];

function Analytics() {
  const [accounts, setAccounts] = useState([]);
  const [selectedAccount, setSelectedAccount] = useState("");

  const [analytics, setAnalytics] = useState(null);

  const [period, setPeriod] = useState("daily");

  const [loadingAccounts, setLoadingAccounts] = useState(true);
  const [loadingAnalytics, setLoadingAnalytics] = useState(false);
  const [error, setError] = useState("");

  // --------------------------------
  // FORMAT CURRENCY
  // --------------------------------
  const formatCurrency = (value) => {
    const currency = analytics?.account?.currency || "USD";

    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(value || 0);
  };

  // --------------------------------
  // FORMAT PERCENTAGE
  // --------------------------------
  const formatPercentage = (value) => {
    return `${Number(value || 0).toFixed(1)}%`;
  };

  // --------------------------------
  // FETCH TRADING ACCOUNTS
  // --------------------------------
  useEffect(() => {
    const fetchAccounts = async () => {
      try {
        setLoadingAccounts(true);
        setError("");

        const response = await api.get("/accounts");

        const fetchedAccounts = response.data.accounts || [];

        setAccounts(fetchedAccounts);

        if (fetchedAccounts.length > 0) {
          setSelectedAccount(fetchedAccounts[0]._id);
        }
      } catch (err) {
        console.error("Failed to fetch accounts:", err);

        setError(
          err.response?.data?.message ||
            "Failed to load your trading accounts."
        );
      } finally {
        setLoadingAccounts(false);
      }
    };

    fetchAccounts();
  }, []);

  // --------------------------------
  // FETCH ANALYTICS
  // --------------------------------
  useEffect(() => {
    if (!selectedAccount) {
      setAnalytics(null);
      return;
    }

    let isActive = true;

    const fetchAnalytics = async () => {
      try {
        setLoadingAnalytics(true);
        setError("");

        const response = await api.get("/analytics", {
          params: {
            accountId: selectedAccount,
          },
        });

        if (isActive) {
          setAnalytics(response.data);
        }
      } catch (err) {
        console.error("Failed to fetch analytics:", err);

        if (isActive) {
          setAnalytics(null);

          setError(
            err.response?.data?.message ||
              "Failed to load trading analytics."
          );
        }
      } finally {
        if (isActive) {
          setLoadingAnalytics(false);
        }
      }
    };

    fetchAnalytics();

    return () => {
      isActive = false;
    };
  }, [selectedAccount]);

  // --------------------------------
  // PREPARE PROFIT/LOSS CHART DATA
  // --------------------------------
  const chartSource =
    period === "daily"
      ? analytics?.dailyPL || []
      : analytics?.monthlyPL || [];

  const profitChartData = chartSource.map((item) => ({
    label:
      period === "daily"
        ? new Date(`${item._id}T00:00:00`).toLocaleDateString(
            "en-US",
            {
              month: "short",
              day: "numeric",
            }
          )
        : new Date(`${item._id}-01T00:00:00`).toLocaleDateString(
            "en-US",
            {
              month: "short",
              year: "numeric",
            }
          ),

    profit: item.profit,
    trades: item.trades,
  }));

  // --------------------------------
  // PREPARE RESULT DISTRIBUTION
  // --------------------------------
  const resultData = [
    {
      name: "Wins",
      value:
        analytics?.summary?.wins || 0,
    },
    {
      name: "Losses",
      value:
        analytics?.summary?.losses || 0,
    },
    {
      name: "Breakeven",
      value:
        analytics?.summary?.breakeven || 0,
    },
  ].filter((item) => item.value > 0);

  // --------------------------------
  // EMPTY ACCOUNT CHECK
  // --------------------------------
  if (loadingAccounts) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <RefreshCw className="animate-spin text-blue-500" size={30} />
      </div>
    );
  }

  if (accounts.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-8">
        <div className="flex flex-col items-center py-12 text-center">
          <Wallet size={45} className="mb-4 text-slate-500" />

          <h2 className="text-xl font-semibold text-white">
            No Trading Accounts
          </h2>

          <p className="mt-2 max-w-md text-sm text-slate-400">
            Create a trading account first. Your analytics
            will appear here once you have an account.
          </p>

          {error && (
            <p className="mt-4 text-sm text-red-400">
              {error}
            </p>
          )}
        </div>
      </div>
    );
  }

  const summary = analytics?.summary || {};

  // --------------------------------
  // REUSABLE STAT CARD
  // --------------------------------
  const StatCard = ({
    title,
    value,
    icon: Icon,
    color,
    description,
  }) => (
    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">{title}</p>

        <div className={`rounded-xl bg-slate-800 p-2 ${color}`}>
          <Icon size={20} />
        </div>
      </div>

      <h2 className="mt-4 text-2xl font-bold text-white">
        {value}
      </h2>

      <p className="mt-2 text-xs text-slate-500">
        {description}
      </p>
    </div>
  );

  return (
    <div className="space-y-6 pb-8">

      {/* PAGE HEADER */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Trading Analytics
          </h1>

          <p className="mt-1 text-sm text-slate-400">
            Understand your trading performance and improve
            your strategy.
          </p>
        </div>

        {/* ACCOUNT SELECTOR */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <label
            htmlFor="analytics-account"
            className="text-sm text-slate-400"
          >
            Trading Account
          </label>

          <select
            id="analytics-account"
            value={selectedAccount}
            onChange={(e) => setSelectedAccount(e.target.value)}
            className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-sm text-white outline-none focus:border-blue-500"
          >
            {accounts.map((account) => (
              <option key={account._id} value={account._id}>
                {account.accountName}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* ERROR MESSAGE */}
      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
          {error}
        </div>
      )}

      {/* LOADING */}
      {loadingAnalytics && (
        <div className="flex items-center gap-2 text-sm text-slate-400">
          <RefreshCw size={16} className="animate-spin" />
          Updating analytics...
        </div>
      )}

      {analytics && (
        <>
          {/* SUMMARY CARDS */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

            <StatCard
              title="Total Profit / Loss"
              value={formatCurrency(summary.totalPL)}
              icon={Wallet}
              color={
                summary.totalPL >= 0
                  ? "text-green-400"
                  : "text-red-400"
              }
              description="Total realized P/L"
            />

            <StatCard
              title="Win Rate"
              value={formatPercentage(summary.winRate)}
              icon={Target}
              color="text-blue-400"
              description={`${summary.wins || 0} winning trades`}
            />

            <StatCard
              title="Average R"
              value={`${Number(summary.averageR || 0).toFixed(2)}R`}
              icon={Activity}
              color="text-purple-400"
              description="Average realized P/L divided by risk"
            />

            <StatCard
              title="Total Trades"
              value={summary.totalTrades || 0}
              icon={BarChart3}
              color="text-yellow-400"
              description={`${summary.closedTrades || 0} closed · ${summary.openTrades || 0} open`}
            />
          </div>

          {/* PROFIT AND LOSS CHART */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">

            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-lg font-semibold text-white">
                  Profit and Loss
                </h2>

                <p className="mt-1 text-sm text-slate-400">
                  Track your realized trading performance over time.
                </p>
              </div>

              <div className="flex rounded-xl border border-slate-700 p-1">
                <button
                  onClick={() => setPeriod("daily")}
                  className={`rounded-lg px-4 py-2 text-sm transition ${
                    period === "daily"
                      ? "bg-blue-600 text-white"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  Daily
                </button>

                <button
                  onClick={() => setPeriod("monthly")}
                  className={`rounded-lg px-4 py-2 text-sm transition ${
                    period === "monthly"
                      ? "bg-blue-600 text-white"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  Monthly
                </button>
              </div>
            </div>

            {profitChartData.length > 0 ? (
              <div className="h-[320px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={profitChartData}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#334155"
                    />

                    <XAxis
                      dataKey="label"
                      stroke="#94a3b8"
                      tick={{ fontSize: 12 }}
                    />

                    <YAxis
                      stroke="#94a3b8"
                      tick={{ fontSize: 12 }}
                      tickFormatter={(value) =>
                        Number(value).toLocaleString()
                      }
                    />

                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#0f172a",
                        border: "1px solid #334155",
                        borderRadius: "12px",
                        color: "#fff",
                      }}
                      formatter={(value) => [
                        formatCurrency(value),
                        "Profit / Loss",
                      ]}
                    />

                    <Legend />

                    <Line
                      type="monotone"
                      dataKey="profit"
                      name="Profit / Loss"
                      stroke="#3b82f6"
                      strokeWidth={3}
                      dot={{ r: 4, fill: "#3b82f6" }}
                      activeDot={{ r: 7 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="flex h-[300px] items-center justify-center text-sm text-slate-500">
                No closed trades available for this period.
              </div>
            )}
          </div>

          {/* DISTRIBUTION AND PAIR PERFORMANCE */}
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">

            {/* WIN / LOSS DISTRIBUTION */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
              <h2 className="text-lg font-semibold text-white">
                Trade Distribution
              </h2>

              <p className="mt-1 text-sm text-slate-400">
                Wins, losses, and breakeven trades.
              </p>

              {resultData.length > 0 ? (
                <>
                  <div className="mt-4 h-[250px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={resultData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={65}
                          outerRadius={95}
                          paddingAngle={4}
                        >
                          {resultData.map((entry, index) => (
                            <Cell
                              key={entry.name}
                              fill={COLORS[index]}
                            />
                          ))}
                        </Pie>

                        <Tooltip
                          contentStyle={{
                            backgroundColor: "#0f172a",
                            border: "1px solid #334155",
                            borderRadius: "12px",
                            color: "#fff",
                          }}
                        />

                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center">
                    {resultData.map((item, index) => (
                      <div key={item.name}>
                        <p
                          className="text-xl font-bold"
                          style={{ color: COLORS[index] }}
                        >
                          {item.value}
                        </p>

                        <p className="text-xs text-slate-400">
                          {item.name}
                        </p>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="flex h-[300px] items-center justify-center text-sm text-slate-500">
                  No closed trade results available yet.
                </div>
              )}
            </div>

            {/* PAIR PERFORMANCE */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
              <h2 className="text-lg font-semibold text-white">
                Currency Pair Performance
              </h2>

              <p className="mt-1 text-sm text-slate-400">
                Profit and loss by currency pair.
              </p>

              {analytics.pairPerformance?.length > 0 ? (
                <div className="mt-6 h-[280px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={analytics.pairPerformance}
                      layout="vertical"
                      margin={{ left: 15, right: 15 }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="#334155"
                      />

                      <XAxis
                        type="number"
                        stroke="#94a3b8"
                        tick={{ fontSize: 11 }}
                      />

                      <YAxis
                        type="category"
                        dataKey="_id"
                        stroke="#94a3b8"
                        tick={{ fontSize: 12 }}
                        width={75}
                      />

                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#0f172a",
                          border: "1px solid #334155",
                          borderRadius: "12px",
                          color: "#fff",
                        }}
                        formatter={(value) => [
                          formatCurrency(value),
                          "Total P/L",
                        ]}
                      />

                      <Bar
                        dataKey="totalPL"
                        name="Total P/L"
                        fill="#3b82f6"
                        radius={[0, 5, 5, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="flex h-[300px] items-center justify-center text-sm text-slate-500">
                  No currency pair data available yet.
                </div>
              )}
            </div>
          </div>

          {/* STRATEGY PERFORMANCE */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <h2 className="text-lg font-semibold text-white">
              Strategy Performance
            </h2>

            <p className="mt-1 text-sm text-slate-400">
              Compare the performance of your saved strategies.
            </p>

            {analytics.strategyPerformance?.length > 0 ? (
              <div className="mt-5 overflow-x-auto">
                <table className="w-full min-w-[650px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400">
                      <th className="px-4 py-3 font-medium">
                        Strategy
                      </th>

                      <th className="px-4 py-3 font-medium">
                        Trades
                      </th>

                      <th className="px-4 py-3 font-medium">
                        Wins
                      </th>

                      <th className="px-4 py-3 font-medium">
                        Win Rate
                      </th>

                      <th className="px-4 py-3 font-medium">
                        Total P/L
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {analytics.strategyPerformance.map((strategy) => (
                      <tr
                        key={strategy.strategyId}
                        className="border-b border-slate-800/70 text-slate-300"
                      >
                        <td className="px-4 py-4 font-medium text-white">
                          {strategy.strategyName}
                        </td>

                        <td className="px-4 py-4">
                          {strategy.totalTrades}
                        </td>

                        <td className="px-4 py-4 text-green-400">
                          {strategy.wins}
                        </td>

                        <td className="px-4 py-4">
                          {formatPercentage(strategy.winRate)}
                        </td>

                        <td
                          className={`px-4 py-4 font-semibold ${
                            strategy.totalPL >= 0
                              ? "text-green-400"
                              : "text-red-400"
                          }`}
                        >
                          {formatCurrency(strategy.totalPL)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="py-12 text-center text-sm text-slate-500">
                No strategy performance data available yet.
              </div>
            )}
          </div>

          {/* ACCOUNT INFORMATION */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-slate-800 p-3 text-blue-400">
                <Wallet size={22} />
              </div>

              <div>
                <h3 className="font-semibold text-white">
                  {analytics.account.accountName}
                </h3>

                <p className="text-sm text-slate-400">
                  Starting balance:{" "}
                  {formatCurrency(
                    analytics.account.startingBalance
                  )}
                </p>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default Analytics;
