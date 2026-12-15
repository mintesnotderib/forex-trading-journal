
import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  TrendingDown,
  Activity,
  Clock,
} from "lucide-react";

import api from "../services/api";

const pad = (number) => String(number).padStart(2, "0");

const getDateKey = (date) => {
  if (!date) return null;

  return new Date(date).toISOString().slice(0, 10);
};

const formatCurrency = (amount, currency = "USD") => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(amount || 0);
};

function Calendar() {
  const today = new Date();

  const [accounts, setAccounts] = useState([]);
  const [selectedAccount, setSelectedAccount] = useState("");
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth() + 1);
  const [selectedDate, setSelectedDate] = useState(
    `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`
  );

  const [trades, setTrades] = useState([]);
  const [account, setAccount] = useState(null);

  const [loadingAccounts, setLoadingAccounts] = useState(true);
  const [loadingCalendar, setLoadingCalendar] = useState(false);
  const [error, setError] = useState("");

  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  // Load the user's trading accounts.
  useEffect(() => {
    const fetchAccounts = async () => {
      try {
        setLoadingAccounts(true);

        const response = await api.get("/accounts");
        const userAccounts = response.data.accounts || [];

        setAccounts(userAccounts);

        if (userAccounts.length > 0) {
          setSelectedAccount(userAccounts[0]._id);
        }
      } catch (error) {
        console.error("Failed to load accounts:", error);

        setError("Failed to load your trading accounts.");
      } finally {
        setLoadingAccounts(false);
      }
    };

    fetchAccounts();
  }, []);

  // Load calendar data whenever account or month changes.
  useEffect(() => {
    if (!selectedAccount) return;

    let cancelled = false;

    const fetchCalendar = async () => {
      try {
        setLoadingCalendar(true);
        setError("");

        const response = await api.get("/calendar", {
          params: {
            accountId: selectedAccount,
            year,
            month,
          },
        });

        if (!cancelled) {
          setTrades(response.data.trades || []);
          setAccount(response.data.account);
        }
      } catch (error) {
        console.error("Failed to load calendar:", error);

        if (!cancelled) {
          setError(
            error.response?.data?.message ||
              "Failed to load calendar data."
          );
          setTrades([]);
          setAccount(null);
        }
      } finally {
        if (!cancelled) {
          setLoadingCalendar(false);
        }
      }
    };

    fetchCalendar();

    return () => {
      cancelled = true;
    };
  }, [selectedAccount, year, month]);

  // Organize trades by opening and closing dates.
  const dailyData = useMemo(() => {
    const result = {};

    const addTradeToDay = (dateKey, trade) => {
      if (!dateKey) return;

      const date = new Date(`${dateKey}T00:00:00`);

      // Only display dates belonging to the selected month.
      if (
        date.getFullYear() !== year ||
        date.getMonth() + 1 !== month
      ) {
        return;
      }

      if (!result[dateKey]) {
        result[dateKey] = {
          trades: [],
          profit: 0,
        };
      }

      // Avoid counting one trade twice on the same date.
      if (
        !result[dateKey].trades.some(
          (item) => item._id === trade._id
        )
      ) {
        result[dateKey].trades.push(trade);
      }
    };

    trades.forEach((trade) => {
      const openingDate = getDateKey(trade.tradeDate);
      const closingDate = getDateKey(trade.closeDate);

      // Show activity on the opening date.
      addTradeToDay(openingDate, trade);

      // Show activity on the closing date.
      if (closingDate) {
        addTradeToDay(closingDate, trade);

        // Profit/loss is counted only on the closing date.
        if (trade.tradeStatus === "Closed") {
          const date = new Date(`${closingDate}T00:00:00`);

          if (
            date.getFullYear() === year &&
            date.getMonth() + 1 === month
          ) {
            result[closingDate].profit += Number(
              trade.realizedPL || 0
            );
          }
        }
      }
    });

    return result;
  }, [trades, year, month]);

  // Calculate the number of days in the selected month.
  const daysInMonth = new Date(year, month, 0).getDate();

  // Sunday is the first day of the calendar week.
  const firstDay = new Date(year, month - 1, 1).getDay();

  const calendarCells = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ];

  // Calculate monthly summary.
  const monthlySummary = useMemo(() => {
    const days = Object.values(dailyData);

    return {
      totalProfit: days.reduce(
        (total, day) => total + day.profit,
        0
      ),
      tradingDays: days.filter(
        (day) => day.trades.length > 0
      ).length,
      totalTrades: trades.length,
      profitableDays: days.filter(
        (day) => day.profit > 0
      ).length,
      losingDays: days.filter(
        (day) => day.profit < 0
      ).length,
    };
  }, [dailyData, trades]);

  const selectedDay = dailyData[selectedDate] || {
    trades: [],
    profit: 0,
  };

  // Navigate to the previous month.
  const goToPreviousMonth = () => {
    const newDate = new Date(year, month - 2, 1);

    setYear(newDate.getFullYear());
    setMonth(newDate.getMonth() + 1);
    setSelectedDate(
      `${newDate.getFullYear()}-${pad(newDate.getMonth() + 1)}-01`
    );
  };

  // Navigate to the next month.
  const goToNextMonth = () => {
    const newDate = new Date(year, month, 1);

    setYear(newDate.getFullYear());
    setMonth(newDate.getMonth() + 1);
    setSelectedDate(
      `${newDate.getFullYear()}-${pad(newDate.getMonth() + 1)}-01`
    );
  };

  const goToToday = () => {
    const currentDate = new Date();

    setYear(currentDate.getFullYear());
    setMonth(currentDate.getMonth() + 1);
    setSelectedDate(
      `${currentDate.getFullYear()}-${pad(currentDate.getMonth() + 1)}-${pad(currentDate.getDate())}`
    );
  };

  const formatSelectedDate = () => {
    const date = new Date(`${selectedDate}T00:00:00`);

    return date.toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  };

  const currency = account?.currency || "USD";

  if (loadingAccounts) {
    return (
      <div className="flex min-h-64 items-center justify-center text-slate-400">
        Loading your trading accounts...
      </div>
    );
  }

  if (accounts.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-8">
        <CalendarDays size={36} className="mb-4 text-indigo-400" />

        <h1 className="text-2xl font-bold text-white">
          Trading Calendar
        </h1>

        <p className="mt-2 text-slate-400">
          You need to create a trading account before viewing your calendar.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <CalendarDays className="text-indigo-400" size={28} />

            <h1 className="text-2xl font-bold text-white">
              Trading Calendar
            </h1>
          </div>

          <p className="mt-2 text-sm text-slate-400">
            Review your trading performance day by day.
          </p>
        </div>

        <select
          value={selectedAccount}
          onChange={(event) => setSelectedAccount(event.target.value)}
          className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-sm text-white outline-none focus:border-indigo-500"
        >
          {accounts.map((item) => (
            <option key={item._id} value={item._id}>
              {item.accountName}
            </option>
          ))}
        </select>
      </div>

      {/* Error message */}
      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
          {error}
        </div>
      )}

      {/* Monthly statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-400">Monthly P/L</p>
            <Activity className="text-indigo-400" size={20} />
          </div>

          <p
            className={`mt-3 text-2xl font-bold ${
              monthlySummary.totalProfit >= 0
                ? "text-emerald-400"
                : "text-red-400"
            }`}
          >
            {formatCurrency(monthlySummary.totalProfit, currency)}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <p className="text-sm text-slate-400">Total Trades</p>

          <p className="mt-3 text-2xl font-bold text-white">
            {monthlySummary.totalTrades}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <div className="flex items-center gap-2">
            <TrendingUp className="text-emerald-400" size={20} />
            <p className="text-sm text-slate-400">Profitable Days</p>
          </div>

          <p className="mt-3 text-2xl font-bold text-emerald-400">
            {monthlySummary.profitableDays}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <div className="flex items-center gap-2">
            <TrendingDown className="text-red-400" size={20} />
            <p className="text-sm text-slate-400">Losing Days</p>
          </div>

          <p className="mt-3 text-2xl font-bold text-red-400">
            {monthlySummary.losingDays}
          </p>
        </div>
      </div>

      {/* Calendar */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4 sm:p-6">
        {/* Calendar navigation */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-white">
              {monthNames[month - 1]} {year}
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Select a date to review your trades.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={goToToday}
              className="rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 transition hover:bg-slate-800"
            >
              Today
            </button>

            <button
              onClick={goToPreviousMonth}
              className="rounded-lg border border-slate-700 p-2 text-slate-300 transition hover:bg-slate-800"
              aria-label="Previous month"
            >
              <ChevronLeft size={20} />
            </button>

            <button
              onClick={goToNextMonth}
              className="rounded-lg border border-slate-700 p-2 text-slate-300 transition hover:bg-slate-800"
              aria-label="Next month"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>

        {/* Calendar legend */}
        <div className="mb-5 flex flex-wrap gap-4 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-sm bg-emerald-500" />
            Profitable day
          </div>

          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-sm bg-red-500" />
            Losing day
          </div>

          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-sm bg-slate-600" />
            No profit/loss
          </div>
        </div>

        {loadingCalendar ? (
          <div className="flex min-h-64 items-center justify-center text-slate-400">
            Loading calendar...
          </div>
        ) : (
          <>
            {/* Weekday headings */}
            <div className="mb-2 grid grid-cols-7 gap-1 sm:gap-2">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
                (day) => (
                  <div
                    key={day}
                    className="py-2 text-center text-xs font-semibold text-slate-500 sm:text-sm"
                  >
                    {day}
                  </div>
                )
              )}
            </div>

            {/* Calendar dates */}
            <div className="grid grid-cols-7 gap-1 sm:gap-2">
              {calendarCells.map((day, index) => {
                if (!day) {
                  return (
                    <div
                      key={`empty-${index}`}
                      className="min-h-16 sm:min-h-28"
                    />
                  );
                }

                const dateKey = `${year}-${pad(month)}-${pad(day)}`;
                const dayData = dailyData[dateKey];

                const profit = dayData?.profit || 0;
                const tradeCount = dayData?.trades.length || 0;

                const isSelected = selectedDate === dateKey;

                const isToday =
                  today.getFullYear() === year &&
                  today.getMonth() + 1 === month &&
                  today.getDate() === day;

                let dayColor = "border-slate-800 bg-slate-950";

                if (profit > 0) {
                  dayColor =
                    "border-emerald-500/30 bg-emerald-500/10";
                } else if (profit < 0) {
                  dayColor = "border-red-500/30 bg-red-500/10";
                } else if (tradeCount > 0) {
                  dayColor = "border-slate-600 bg-slate-800";
                }

                return (
                  <button
                    key={dateKey}
                    onClick={() => setSelectedDate(dateKey)}
                    className={`flex min-h-16 flex-col items-center justify-start rounded-lg border p-1.5 text-center transition hover:border-indigo-400 sm:min-h-28 sm:p-3 ${
                      isSelected
                        ? "border-indigo-500 ring-2 ring-indigo-500/30"
                        : dayColor
                    }`}
                  >
                    <span
                      className={`text-xs font-semibold sm:text-sm ${
                        isToday
                          ? "flex h-6 w-6 items-center justify-center rounded-full bg-indigo-500 text-white"
                          : "text-slate-300"
                      }`}
                    >
                      {day}
                    </span>

                    {tradeCount > 0 && (
                      <>
                        <span
                          className={`mt-2 hidden text-xs font-bold sm:block ${
                            profit > 0
                              ? "text-emerald-400"
                              : profit < 0
                                ? "text-red-400"
                                : "text-slate-300"
                          }`}
                        >
                          {formatCurrency(profit, currency)}
                        </span>

                        <span className="mt-2 text-[10px] text-slate-400 sm:mt-1 sm:text-xs">
                          {tradeCount} trades
                        </span>

                        <span
                          className={`mt-1 h-1.5 w-1.5 rounded-full sm:hidden ${
                            profit > 0
                              ? "bg-emerald-400"
                              : profit < 0
                                ? "bg-red-400"
                                : "bg-slate-400"
                          }`}
                        />
                      </>
                    )}
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Selected date details */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:p-6">
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-white">
              Daily Trading Details
            </h2>

            <p className="mt-1 text-sm text-slate-400">
              {formatSelectedDate()}
            </p>
          </div>

          <div
            className={`text-lg font-bold ${
              selectedDay.profit >= 0
                ? "text-emerald-400"
                : "text-red-400"
            }`}
          >
            {formatCurrency(selectedDay.profit, currency)}
          </div>
        </div>

        {selectedDay.trades.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-700 p-8 text-center">
            <CalendarDays
              className="mx-auto mb-3 text-slate-600"
              size={32}
            />

            <p className="text-sm text-slate-400">
              No trading activity on this date.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {selectedDay.trades.map((trade) => {
              const openedOnSelectedDate =
                getDateKey(trade.tradeDate) === selectedDate;

              const closedOnSelectedDate =
                getDateKey(trade.closeDate) === selectedDate;

              return (
                <div
                  key={trade._id}
                  className="flex flex-col gap-3 rounded-xl border border-slate-800 bg-slate-950 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-bold text-white">
                        {trade.pair}
                      </h3>

                      <span
                        className={`rounded-md px-2 py-1 text-xs font-semibold ${
                          trade.direction === "BUY"
                            ? "bg-emerald-500/10 text-emerald-400"
                            : "bg-red-500/10 text-red-400"
                        }`}
                      >
                        {trade.direction}
                      </span>

                      <span className="rounded-md bg-slate-800 px-2 py-1 text-xs text-slate-300">
                        {trade.tradeStatus}
                      </span>
                    </div>

                    <div className="mt-2 flex flex-wrap gap-3 text-xs text-slate-400">
                      <span>Lot size: {trade.lotSize}</span>

                      {openedOnSelectedDate && (
                        <span className="flex items-center gap-1">
                          <Clock size={12} />
                          Opened
                        </span>
                      )}

                      {closedOnSelectedDate && (
                        <span className="flex items-center gap-1">
                          <Clock size={12} />
                          Closed
                        </span>
                      )}

                      {trade.strategyId?.name && (
                        <span>
                          Strategy: {trade.strategyId.name}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="text-left sm:text-right">
                    <p
                      className={`font-bold ${
                        trade.tradeStatus === "Closed"
                          ? Number(trade.realizedPL) > 0
                            ? "text-emerald-400"
                            : Number(trade.realizedPL) < 0
                              ? "text-red-400"
                              : "text-slate-300"
                          : "text-slate-400"
                      }`}
                    >
                      {trade.tradeStatus === "Closed"
                        ? formatCurrency(trade.realizedPL, currency)
                        : "Open trade"}
                    </p>

                    {trade.result && (
                      <p className="mt-1 text-xs text-slate-500">
                        {trade.result}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default Calendar;
