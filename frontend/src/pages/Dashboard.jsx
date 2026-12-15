
import { useEffect, useState } from "react";
import { RefreshCw, AlertCircle, BarChart3 } from "lucide-react";

import api from "../services/api";

import StatCard from "../components/dashboard/StatCard";
import EquityChart from "../components/dashboard/EquityChart";
import PerformanceCard from "../components/dashboard/PerformanceCard";
import RecentTrades from "../components/dashboard/RecentTrades";

function Dashboard() {
  const [accounts, setAccounts] = useState([]);
  const [selectedAccountId, setSelectedAccountId] = useState("");
  const [dashboardData, setDashboardData] = useState(null);

  const [accountsLoading, setAccountsLoading] = useState(true);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);

  const [error, setError] = useState("");

  // Fetch the user's trading accounts.
  useEffect(() => {
    const fetchAccounts = async () => {
      try {
        setAccountsLoading(true);
        setError("");

        const response = await api.get("/accounts");
        const userAccounts = response.data.accounts || [];

        setAccounts(userAccounts);

        if (userAccounts.length > 0) {
          setSelectedAccountId(userAccounts[0]._id);
        }
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Failed to load trading accounts."
        );
      } finally {
        setAccountsLoading(false);
      }
    };

    fetchAccounts();
  }, []);

  // Fetch analytics whenever the selected account changes.
  useEffect(() => {
    if (!selectedAccountId) {
      setDashboardData(null);
      return;
    }

    const fetchAnalytics = async () => {
      try {
        setAnalyticsLoading(true);
        setError("");

        const response = await api.get(
          `/dashboard?accountId=${selectedAccountId}`
        );

        setDashboardData(response.data);
      } catch (err) {
        setDashboardData(null);

        setError(
          err.response?.data?.message ||
          "Failed to load dashboard analytics."
        );
      } finally {
        setAnalyticsLoading(false);
      }
    };

    fetchAnalytics();
  }, [selectedAccountId]);

  const account = dashboardData?.account;
  const stats = dashboardData?.statistics;

  const currency = account?.currency || "USD";

  const formatMoney = (value) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(Number(value || 0));
  };

  const dashboardStats = [
    {
      title: "Total Trades",
      value: stats?.totalTrades ?? 0,
      icon: "trades",
      change: `${stats?.openTrades ?? 0} open trades`,
      trend: "neutral",
    },
    {
      title: "Win Rate",
      value: `${Number(stats?.winRate ?? 0).toFixed(1)}%`,
      icon: "win",
      change: `${stats?.wins ?? 0} winning trades`,
      trend: "neutral",
    },
    {
      title: "Total Profit / Loss",
      value: formatMoney(stats?.totalPL),
      icon: "profit",
      change: `${stats?.closedTrades ?? 0} closed trades`,
      trend:
        Number(stats?.totalPL ?? 0) > 0
          ? "up"
          : Number(stats?.totalPL ?? 0) < 0
            ? "down"
            : "neutral",
    },
    {
      title: "Average R",
      value: `${Number(stats?.averageR ?? 0).toFixed(2)}R`,
      icon: "ratio",
      change: "Average realized R multiple",
      trend: "neutral",
    },
  ];

  if (accountsLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex items-center gap-3 text-slate-400">
          <RefreshCw size={20} className="animate-spin" />
          Loading your trading accounts...
        </div>
      </div>
    );
  }

  if (accounts.length === 0) {
    return (
      <div className="mx-auto max-w-7xl">
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-10 text-center">
          <BarChart3
            size={42}
            className="mx-auto text-emerald-400"
          />

          <h2 className="mt-5 text-xl font-bold text-white">
            No trading accounts yet
          </h2>

          <p className="mt-2 text-sm text-slate-400">
            Create a trading account before viewing your dashboard analytics.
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

  return (
    <div className="mx-auto max-w-7xl space-y-8">

      {/* Welcome section */}
      <section className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Welcome back, Trader!
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Here's an overview of your trading performance.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          {/* Account selector */}
          <div>
            <label
              htmlFor="dashboard-account"
              className="mb-1.5 block text-xs font-medium text-slate-400"
            >
              Select trading account
            </label>

            <select
              id="dashboard-account"
              value={selectedAccountId}
              onChange={(e) => setSelectedAccountId(e.target.value)}
              className="w-full min-w-52 rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-sm text-white outline-none transition focus:border-emerald-500"
            >
              {accounts.map((item) => (
                <option key={item._id} value={item._id}>
                  {item.accountName} ({item.currency})
                </option>
              ))}
            </select>
          </div>

          {/* Account balance */}
          <div className="rounded-xl border border-slate-800 bg-slate-900 px-4 py-3">
            <p className="text-xs text-slate-500">
              Current balance
            </p>

            <p className="mt-1 text-lg font-bold text-white">
              {formatMoney(account?.currentBalance)}
            </p>
          </div>
        </div>
      </section>

      {/* Error message */}
      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
          <AlertCircle size={19} />
          {error}
        </div>
      )}

      {/* Analytics loading */}
      {analyticsLoading ? (
        <div className="flex min-h-72 items-center justify-center">
          <div className="flex items-center gap-3 text-slate-400">
            <RefreshCw size={20} className="animate-spin" />
            Loading account analytics...
          </div>
        </div>
      ) : dashboardData && (
        <>
          {/* Statistics */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {dashboardStats.map((stat) => (
              <StatCard key={stat.title} stat={stat} />
            ))}
          </section>

          {/* Charts */}
          <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
            <div className="xl:col-span-2">
              <EquityChart
                data={dashboardData.equityCurve}
                currency={currency}
              />
            </div>

            <div>
              <PerformanceCard stats={stats} />
            </div>
          </section>

          {/* Recent trades */}
          <section>
            <RecentTrades
              trades={dashboardData.recentTrades}
              currency={currency}
            />
          </section>

          <p className="pb-4 text-center text-xs text-slate-600">
            Analytics for {account?.accountName}
          </p>
        </>
      )}

    </div>
  );
}

export default Dashboard;
