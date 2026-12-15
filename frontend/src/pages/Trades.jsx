
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  Plus,
  ArrowLeftRight,
  TrendingUp,
  TrendingDown,
  Wallet,
  RefreshCw,
  X,
  CheckCircle2,
  Lock,
  Pencil,
  Trash2,
  AlertTriangle,
  Filter,
  Clock3,
} from "lucide-react";

import api from "../services/api";

// --------------------------------------------------
// Helpers
// --------------------------------------------------

const inputClass =
  "w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10";

function formatPair(pair = "") {
  const cleanPair = String(pair).replace("/", "").toUpperCase();

  if (cleanPair.length === 6) {
    return `${cleanPair.slice(0, 3)}/${cleanPair.slice(3)}`;
  }

  return cleanPair;
}

function formatDate(date) {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "—";

  return parsedDate.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "2-digit",
  });
}

function formatMoney(value) {
  const amount = Number(value || 0);

  return `${amount < 0 ? "-" : ""}$${Math.abs(amount).toFixed(2)}`;
}

function formatPrice(value) {
  if (value === null || value === undefined || value === "") {
    return "—";
  }

  return Number(value).toString();
}

function formatDateForInput(date) {
  if (!date) return "";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "";

  const year = parsedDate.getFullYear();
  const month = String(parsedDate.getMonth() + 1).padStart(2, "0");
  const day = String(parsedDate.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getTodayDate() {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function toISODate(date) {
  if (!date) return null;

  return new Date(`${date}T12:00:00`).toISOString();
}

function getResultColor(result) {
  if (result === "Win") {
    return "border-emerald-500/20 bg-emerald-500/10 text-emerald-400";
  }

  if (result === "Loss") {
    return "border-rose-500/20 bg-rose-500/10 text-rose-400";
  }

  if (result === "Break-even") {
    return "border-amber-500/20 bg-amber-500/10 text-amber-400";
  }

  return "border-slate-700 bg-slate-800 text-slate-400";
}

function getStatusColor(status) {
  return status === "Open"
    ? "border-blue-500/20 bg-blue-500/10 text-blue-400"
    : "border-slate-700 bg-slate-800 text-slate-300";
}

// --------------------------------------------------
// Reusable components
// --------------------------------------------------

function SummaryCard({
  title,
  value,
  description,
  icon: Icon,
  color,
}) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 transition hover:border-slate-700">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">{title}</p>

        <div className={`rounded-xl p-2.5 ${color}`}>
          <Icon size={19} />
        </div>
      </div>

      <h3 className="mt-4 text-2xl font-bold text-white">
        {value}
      </h3>

      <p className="mt-1 text-xs text-slate-500">
        {description}
      </p>
    </div>
  );
}

function Field({ label, children, hint }) {
  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-slate-300">
        {label}
      </label>

      {children}

      {hint && (
        <p className="text-xs text-slate-500">{hint}</p>
      )}
    </div>
  );
}

function Modal({
  title,
  description,
  onClose,
  children,
  maxWidth = "max-w-2xl",
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm">
      <div
        className={`my-auto w-full ${maxWidth} overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl`}
      >
        <div className="flex items-start justify-between border-b border-slate-800 p-5">
          <div>
            <h2 className="text-lg font-bold text-white">
              {title}
            </h2>

            {description && (
              <p className="mt-1 text-sm text-slate-400">
                {description}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white"
            aria-label="Close modal"
          >
            <X size={20} />
          </button>
        </div>

        {children}
      </div>
    </div>
  );
}

// --------------------------------------------------
// Main Trades page
// --------------------------------------------------

function Trades() {
  const [trades, setTrades] = useState([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [pageError, setPageError] = useState("");

  // Search and filters
  const [searchTerm, setSearchTerm] = useState("");
  const [directionFilter, setDirectionFilter] = useState("All");
  const [resultFilter, setResultFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  // Edit modal
  const [editingTrade, setEditingTrade] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [editError, setEditError] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  // Close modal
  const [closingTrade, setClosingTrade] = useState(null);

  const [closeForm, setCloseForm] = useState({
    exitPrice: "",
    realizedPL: "",
    closeDate: getTodayDate(),
  });

  const [closeError, setCloseError] = useState("");
  const [closeWarning, setCloseWarning] = useState(false);
  const [savingClose, setSavingClose] = useState(false);

  // Delete modal
  const [deletingTrade, setDeletingTrade] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  // --------------------------------------------------
  // Fetch trades
  // --------------------------------------------------

  const fetchTrades = useCallback(async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setPageError("");

      const response = await api.get("/trades");

      const receivedTrades = Array.isArray(response.data)
        ? response.data
        : response.data.trades || [];

      setTrades(receivedTrades);
    } catch (error) {
      console.error("Failed to fetch trades:", error);

      setPageError(
        error.response?.data?.message ||
          "Unable to load your trades. Please try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchTrades();
  }, [fetchTrades]);

  // --------------------------------------------------
  // Summary calculations
  // --------------------------------------------------

  const totalTrades = trades.length;

  const closedTrades = trades.filter(
    (trade) => trade.tradeStatus === "Closed"
  );

  const openTrades = trades.filter(
    (trade) => trade.tradeStatus === "Open"
  );

  const winningTrades = closedTrades.filter(
    (trade) => trade.result === "Win"
  ).length;

  const losingTrades = closedTrades.filter(
    (trade) => trade.result === "Loss"
  ).length;

  const netProfit = closedTrades.reduce(
    (total, trade) => total + Number(trade.realizedPL || 0),
    0
  );

  const winRate =
    closedTrades.length > 0
      ? (winningTrades / closedTrades.length) * 100
      : 0;

  // --------------------------------------------------
  // Search and filtering
  // --------------------------------------------------

  const filteredTrades = useMemo(() => {
    return trades.filter((trade) => {
      const pair = formatPair(trade.pair).toLowerCase();

      const matchesSearch =
        pair.includes(searchTerm.toLowerCase()) ||
        String(trade.strategy || "")
          .toLowerCase()
          .includes(searchTerm.toLowerCase());

      const matchesDirection =
        directionFilter === "All" ||
        trade.direction === directionFilter;

      const matchesResult =
        resultFilter === "All" ||
        trade.result === resultFilter;

      const matchesStatus =
        statusFilter === "All" ||
        trade.tradeStatus === statusFilter;

      return (
        matchesSearch &&
        matchesDirection &&
        matchesResult &&
        matchesStatus
      );
    });
  }, [
    trades,
    searchTerm,
    directionFilter,
    resultFilter,
    statusFilter,
  ]);

  // --------------------------------------------------
  // Edit trade
  // --------------------------------------------------

  function openEditModal(trade) {
    setEditingTrade(trade);

    setEditForm({
      pair: formatPair(trade.pair),
      direction: trade.direction || "BUY",
      entryPrice: trade.entryPrice ?? "",
      stopLoss: trade.stopLoss ?? "",
      takeProfit: trade.takeProfit ?? "",
      lotSize: trade.lotSize ?? "",
      riskAmount: trade.riskAmount ?? 0,
      tradeDate: formatDateForInput(trade.tradeDate),
      session: trade.session || "Other",
      strategy: trade.strategy || "",
      notes: trade.notes || "",
      emotions: trade.emotions || "",
      mistakes: trade.mistakes || "",
      lessons: trade.lessons || "",
    });

    setEditError("");
  }

  function handleEditChange(event) {
    const { name, value } = event.target;

    setEditForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleEditTrade(event) {
    event.preventDefault();

    if (!editingTrade) return;

    const isClosed = editingTrade.tradeStatus === "Closed";

    let updatedData;

    if (isClosed) {
      updatedData = {
        strategy: editForm.strategy.trim(),
        notes: editForm.notes.trim(),
        emotions: editForm.emotions.trim(),
        mistakes: editForm.mistakes.trim(),
        lessons: editForm.lessons.trim(),
      };
    } else {
      const entryPriceValue = Number(editForm.entryPrice);
      const lotSizeValue = Number(editForm.lotSize);
      const riskAmountValue = Number(editForm.riskAmount || 0);

      if (
        !editForm.pair.trim() ||
        !Number.isFinite(entryPriceValue) ||
        entryPriceValue <= 0 ||
        !Number.isFinite(lotSizeValue) ||
        lotSizeValue < 0.01 ||
        !Number.isFinite(riskAmountValue) ||
        riskAmountValue < 0
      ) {
        setEditError(
          "Please check the pair, entry price, lot size, and risk amount."
        );
        return;
      }

      if (!editForm.tradeDate) {
        setEditError("Please select the trade date.");
        return;
      }

      const selectedTradeDate = new Date(
        `${editForm.tradeDate}T00:00:00`
      );

      const today = new Date(`${getTodayDate()}T23:59:59`);

      if (
        Number.isNaN(selectedTradeDate.getTime()) ||
        selectedTradeDate > today
      ) {
        setEditError("Trade date cannot be in the future.");
        return;
      }

      const stopLossValue =
        editForm.stopLoss === ""
          ? null
          : Number(editForm.stopLoss);

      const takeProfitValue =
        editForm.takeProfit === ""
          ? null
          : Number(editForm.takeProfit);

      if (
        stopLossValue !== null &&
        (!Number.isFinite(stopLossValue) || stopLossValue <= 0)
      ) {
        setEditError("Please enter a valid Stop Loss price.");
        return;
      }

      if (
        takeProfitValue !== null &&
        (!Number.isFinite(takeProfitValue) || takeProfitValue <= 0)
      ) {
        setEditError("Please enter a valid Take Profit price.");
        return;
      }

      updatedData = {
        pair: editForm.pair
          .trim()
          .toUpperCase()
          .replace(/\s/g, "")
          .replace("/", ""),
        direction: editForm.direction,
        entryPrice: entryPriceValue,
        stopLoss: stopLossValue,
        takeProfit: takeProfitValue,
        lotSize: lotSizeValue,
        riskAmount: riskAmountValue,
        tradeDate: toISODate(editForm.tradeDate),
        session: editForm.session,
        strategy: editForm.strategy.trim(),
        notes: editForm.notes.trim(),
        emotions: editForm.emotions.trim(),
        mistakes: editForm.mistakes.trim(),
        lessons: editForm.lessons.trim(),
      };
    }

    try {
      setSavingEdit(true);
      setEditError("");

      await api.put(`/trades/${editingTrade._id}`, updatedData);

      setEditingTrade(null);
      setEditForm({});

      await fetchTrades();
    } catch (error) {
      console.error("Failed to update trade:", error);

      setEditError(
        error.response?.data?.message ||
          "Unable to update this trade. Please try again."
      );
    } finally {
      setSavingEdit(false);
    }
  }

  // --------------------------------------------------
  // Close trade
  // --------------------------------------------------

  function openCloseModal(trade) {
    setClosingTrade(trade);

    setCloseForm({
      exitPrice: "",
      realizedPL: "",
      closeDate: getTodayDate(),
    });

    setCloseError("");
    setCloseWarning(false);
  }

  async function saveClosedTrade() {
    if (!closingTrade || savingClose) return;

    try {
      setSavingClose(true);
      setCloseError("");

      await api.put(`/trades/${closingTrade._id}`, {
        tradeStatus: "Closed",
        exitPrice: Number(closeForm.exitPrice),
        realizedPL: Number(closeForm.realizedPL),
        closeDate: toISODate(closeForm.closeDate),
      });

      setClosingTrade(null);
      setCloseWarning(false);

      await fetchTrades();
    } catch (error) {
      console.error("Failed to close trade:", error);

      setCloseError(
        error.response?.data?.message ||
          "Unable to close this trade. Please try again."
      );
    } finally {
      setSavingClose(false);
    }
  }

  async function handleCloseTrade(event) {
    event.preventDefault();

    if (!closingTrade || savingClose) return;

    const exitPrice = Number(closeForm.exitPrice);
    const realizedPL = Number(closeForm.realizedPL);
    const entryPrice = Number(closingTrade.entryPrice);

    if (!Number.isFinite(exitPrice) || exitPrice <= 0) {
      setCloseError("Please enter a valid exit price.");
      return;
    }

    if (
      closeForm.realizedPL === "" ||
      !Number.isFinite(realizedPL)
    ) {
      setCloseError("Please enter a valid realized profit or loss.");
      return;
    }

    if (!closeForm.closeDate) {
      setCloseError("Please select the close date.");
      return;
    }

    const selectedCloseDate = new Date(
      `${closeForm.closeDate}T00:00:00`
    );

    const tradeDate = new Date(closingTrade.tradeDate);
    const today = new Date(`${getTodayDate()}T23:59:59`);

    if (
      Number.isNaN(selectedCloseDate.getTime()) ||
      selectedCloseDate > today
    ) {
      setCloseError("Close date cannot be in the future.");
      return;
    }

    if (
      !Number.isNaN(tradeDate.getTime()) &&
      selectedCloseDate <
        new Date(
          tradeDate.getFullYear(),
          tradeDate.getMonth(),
          tradeDate.getDate()
        )
    ) {
      setCloseError("Close date cannot be before the trade date.");
      return;
    }

    // Check whether the exit price movement contradicts the P/L.
const direction = String(closingTrade.direction || "")
  .trim()
  .toUpperCase();

const isAgainstTrade =
  (direction === "BUY" && exitPrice < entryPrice) ||
  (direction === "SELL" && exitPrice > entryPrice);

const isInFavorOfTrade =
  (direction === "BUY" && exitPrice > entryPrice) ||
  (direction === "SELL" && exitPrice < entryPrice);

const plContradictsPrice =
  (isAgainstTrade && realizedPL > 0) ||
  (isInFavorOfTrade && realizedPL < 0);

console.log("WARNING DEBUG:", {
  direction,
  entryPrice,
  exitPrice,
  realizedPL,
  isAgainstTrade,
  isInFavorOfTrade,
  plContradictsPrice,
});

if (plContradictsPrice) {
  setCloseWarning(true);
  setCloseError("");
  return;
}

await saveClosedTrade();}

  // --------------------------------------------------
  // Delete trade
  // --------------------------------------------------

  async function handleDeleteTrade() {
    if (!deletingTrade) return;

    try {
      setDeleting(true);
      setDeleteError("");

      await api.delete(`/trades/${deletingTrade._id}`);

      setDeletingTrade(null);

      await fetchTrades();
    } catch (error) {
      console.error("Failed to delete trade:", error);

      setDeleteError(
        error.response?.data?.message ||
          "Unable to delete this trade. Please try again."
      );
    } finally {
      setDeleting(false);
    }
  }

  // --------------------------------------------------
  // Loading state
  // --------------------------------------------------

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex items-center gap-3 text-slate-400">
          <RefreshCw size={20} className="animate-spin" />
          Loading your trades...
        </div>
      </div>
    );
  }

  // --------------------------------------------------
  // Page UI
  // --------------------------------------------------

  return (
    <div className="mx-auto max-w-7xl space-y-7 pb-10">
      {/* Page heading */}
      <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white sm:text-3xl">
            My Trades
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Track, review, and manage your trading history.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => fetchTrades(true)}
            disabled={refreshing}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-sm font-semibold text-slate-300 transition hover:border-slate-600 hover:bg-slate-800 disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={refreshing ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <Link
            to="/trades/new"
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
          >
            <Plus size={19} />
            Add Trade
          </Link>
        </div>
      </section>

      {/* Error message */}
      {pageError && (
        <div className="flex items-start gap-3 rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-300">
          <AlertTriangle size={19} className="mt-0.5 shrink-0" />
          <p>{pageError}</p>
        </div>
      )}

      {/* Summary cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title="Total Trades"
          value={totalTrades}
          description={`${openTrades.length} open · ${closedTrades.length} closed`}
          icon={ArrowLeftRight}
          color="bg-blue-500/10 text-blue-400"
        />

        <SummaryCard
          title="Winning Trades"
          value={winningTrades}
          description={`${winRate.toFixed(1)}% win rate`}
          icon={TrendingUp}
          color="bg-emerald-500/10 text-emerald-400"
        />

        <SummaryCard
          title="Losing Trades"
          value={losingTrades}
          description="Closed losing trades"
          icon={TrendingDown}
          color="bg-rose-500/10 text-rose-400"
        />

        <SummaryCard
          title="Net Profit / Loss"
          value={formatMoney(netProfit)}
          description="Realized result from closed trades"
          icon={Wallet}
          color={
            netProfit >= 0
              ? "bg-emerald-500/10 text-emerald-400"
              : "bg-rose-500/10 text-rose-400"
          }
        />
      </section>

      {/* Filters */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
        <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-300">
          <Filter size={17} />
          Search and filter trades
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <div className="relative">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
            />

            <input
              type="text"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search pair or strategy..."
              className={`${inputClass} pl-10`}
            />
          </div>

          <select
            value={directionFilter}
            onChange={(event) =>
              setDirectionFilter(event.target.value)
            }
            className={inputClass}
          >
            <option value="All">All directions</option>
            <option value="BUY">BUY</option>
            <option value="SELL">SELL</option>
          </select>

          <select
            value={resultFilter}
            onChange={(event) =>
              setResultFilter(event.target.value)
            }
            className={inputClass}
          >
            <option value="All">All results</option>
            <option value="Win">Win</option>
            <option value="Loss">Loss</option>
            <option value="Break-even">Break-even</option>
          </select>

          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value)
            }
            className={inputClass}
          >
            <option value="All">All statuses</option>
            <option value="Open">Open</option>
            <option value="Closed">Closed</option>
          </select>
        </div>
      </section>

      {/* Trades table */}
      <section className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900">
        <div className="flex flex-col gap-2 border-b border-slate-800 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-white">
              Trading History
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              {filteredTrades.length} trade
              {filteredTrades.length !== 1 ? "s" : ""} found
            </p>
          </div>

          <span className="text-xs text-slate-500">
            Your records are private to your account.
          </span>
        </div>

        {filteredTrades.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
            <div className="mb-4 rounded-2xl bg-slate-800 p-4 text-slate-400">
              <ArrowLeftRight size={28} />
            </div>

            <h3 className="font-semibold text-white">
              No trades found
            </h3>

            <p className="mt-2 max-w-sm text-sm text-slate-400">
              {trades.length === 0
                ? "You have not recorded any trades yet. Add your first trade to start building your trading journal."
                : "Try changing your search or filters to find your trades."}
            </p>

            {trades.length === 0 && (
              <Link
                to="/trades/new"
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
              >
                <Plus size={18} />
                Add Your First Trade
              </Link>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1150px] text-left text-sm">
              <thead className="border-b border-slate-800 bg-slate-950/60 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-4">Pair</th>
                  <th className="px-5 py-4">Direction</th>
                  <th className="px-5 py-4">Entry</th>
                  <th className="px-5 py-4">Exit</th>
                  <th className="px-5 py-4">Lot Size</th>
                  <th className="px-5 py-4">P/L</th>
                  <th className="px-5 py-4">Result</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Trade Date</th>
                  <th className="px-5 py-4">Close Date</th>
                  <th className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-800">
                {filteredTrades.map((trade) => (
                  <tr
                    key={trade._id}
                    className="transition hover:bg-slate-800/40"
                  >
                    <td className="px-5 py-4">
                      <div className="font-semibold text-white">
                        {formatPair(trade.pair)}
                      </div>

                      {trade.strategy && (
                        <div className="mt-1 text-xs text-slate-500">
                          {trade.strategy}
                        </div>
                      )}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 font-semibold ${
                          trade.direction === "BUY"
                            ? "text-emerald-400"
                            : "text-rose-400"
                        }`}
                      >
                        {trade.direction === "BUY" ? (
                          <TrendingUp size={15} />
                        ) : (
                          <TrendingDown size={15} />
                        )}
                        {trade.direction}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-slate-300">
                      {formatPrice(trade.entryPrice)}
                    </td>

                    <td className="px-5 py-4 text-slate-300">
                      {trade.tradeStatus === "Closed"
                        ? formatPrice(trade.exitPrice)
                        : "—"}
                    </td>

                    <td className="px-5 py-4 text-slate-300">
                      {Number(trade.lotSize || 0).toFixed(2)}
                    </td>

                    <td
                      className={`px-5 py-4 font-semibold ${
                        Number(trade.realizedPL || 0) > 0
                          ? "text-emerald-400"
                          : Number(trade.realizedPL || 0) < 0
                            ? "text-rose-400"
                            : "text-slate-400"
                      }`}
                    >
                      {trade.tradeStatus === "Closed"
                        ? formatMoney(trade.realizedPL)
                        : "—"}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full border px-2.5 py-1 text-xs font-medium ${getResultColor(
                          trade.result
                        )}`}
                      >
                        {trade.result || "Pending"}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full border px-2.5 py-1 text-xs font-medium ${getStatusColor(
                          trade.tradeStatus
                        )}`}
                      >
                        {trade.tradeStatus}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-slate-400">
                      {formatDate(trade.tradeDate)}
                    </td>

                    <td className="px-5 py-4 text-slate-400">
                      {trade.tradeStatus === "Closed"
                        ? formatDate(trade.closeDate)
                        : "—"}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        {trade.tradeStatus === "Open" && (
                          <button
                            type="button"
                            onClick={() => openCloseModal(trade)}
                            title="Close trade"
                            className="rounded-lg border border-blue-500/20 bg-blue-500/10 p-2 text-blue-400 transition hover:bg-blue-500/20"
                          >
                            <CheckCircle2 size={16} />
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => openEditModal(trade)}
                          title="Edit trade"
                          className="rounded-lg border border-slate-700 bg-slate-800 p-2 text-slate-300 transition hover:border-emerald-500/40 hover:text-emerald-400"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setDeletingTrade(trade);
                            setDeleteError("");
                          }}
                          title="Delete trade"
                          className="rounded-lg border border-rose-500/20 bg-rose-500/10 p-2 text-rose-400 transition hover:bg-rose-500/20"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* EDIT TRADE MODAL */}

      {editingTrade && (
        <Modal
          title="Edit Trade"
          description={
            editingTrade.tradeStatus === "Closed"
              ? "Update your journal without changing the historical execution."
              : "Update your open trade details and journal."
          }
          onClose={() => {
            if (!savingEdit) {
              setEditingTrade(null);
              setEditError("");
            }
          }}
        >
          <form
            onSubmit={handleEditTrade}
            className="max-h-[75vh] space-y-6 overflow-y-auto p-5"
          >
            {editingTrade.tradeStatus === "Closed" ? (
              <div className="space-y-4">
                <div className="flex items-start gap-3 rounded-xl border border-amber-500/20 bg-amber-500/10 p-4">
                  <Lock
                    size={19}
                    className="mt-0.5 shrink-0 text-amber-400"
                  />

                  <div>
                    <p className="text-sm font-semibold text-amber-300">
                      Execution details are locked
                    </p>

                    <p className="mt-1 text-xs leading-5 text-amber-200/70">
                      This trade is already closed. Its original execution
                      details and financial result cannot be changed.
                      You can still edit the journal information below.
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                  <h3 className="mb-4 text-sm font-semibold text-white">
                    Historical Execution
                  </h3>

                  <div className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-3">
                    {[
                      ["Currency Pair", formatPair(editingTrade.pair)],
                      ["Direction", editingTrade.direction],
                      ["Entry Price", formatPrice(editingTrade.entryPrice)],
                      ["Exit Price", formatPrice(editingTrade.exitPrice)],
                      ["Lot Size", editingTrade.lotSize],
                      ["Stop Loss", formatPrice(editingTrade.stopLoss)],
                      ["Take Profit", formatPrice(editingTrade.takeProfit)],
                      ["Risk Amount", formatMoney(editingTrade.riskAmount)],
                      ["Realized P/L", formatMoney(editingTrade.realizedPL)],
                      ["Result", editingTrade.result || "—"],
                      ["Trade Date", formatDate(editingTrade.tradeDate)],
                      ["Close Date", formatDate(editingTrade.closeDate)],
                    ].map(([label, value]) => (
                      <div key={label}>
                        <p className="text-xs text-slate-500">{label}</p>

                        <p className="mt-1 break-words text-sm font-medium text-slate-200">
                          {value ?? "—"}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <section className="space-y-4">
                <div>
                  <h3 className="font-semibold text-white">
                    Basic Information
                  </h3>

                  <p className="mt-1 text-xs text-slate-500">
                    These details can be changed while the trade is open.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Field label="Currency Pair">
                    <input
                      name="pair"
                      value={editForm.pair || ""}
                      onChange={handleEditChange}
                      placeholder="EURUSD"
                      className={inputClass}
                      required
                    />
                  </Field>

                  <Field label="Direction">
                    <select
                      name="direction"
                      value={editForm.direction || "BUY"}
                      onChange={handleEditChange}
                      className={inputClass}
                    >
                      <option value="BUY">BUY</option>
                      <option value="SELL">SELL</option>
                    </select>
                  </Field>

                  <Field label="Entry Price">
                    <input
                      type="number"
                      name="entryPrice"
                      value={editForm.entryPrice}
                      onChange={handleEditChange}
                      step="any"
                      min="0.00000001"
                      required
                      className={inputClass}
                    />
                  </Field>

                  <Field label="Lot Size">
                    <input
                      type="number"
                      name="lotSize"
                      value={editForm.lotSize}
                      onChange={handleEditChange}
                      min="0.01"
                      step="0.01"
                      required
                      className={inputClass}
                    />
                  </Field>

                  <Field label="Stop Loss">
                    <input
                      type="number"
                      name="stopLoss"
                      value={editForm.stopLoss}
                      onChange={handleEditChange}
                      step="any"
                      min="0"
                      placeholder="Optional"
                      className={inputClass}
                    />
                  </Field>

                  <Field label="Take Profit">
                    <input
                      type="number"
                      name="takeProfit"
                      value={editForm.takeProfit}
                      onChange={handleEditChange}
                      step="any"
                      min="0"
                      placeholder="Optional"
                      className={inputClass}
                    />
                  </Field>

                  <Field label="Risk Amount (USD)">
                    <input
                      type="number"
                      name="riskAmount"
                      value={editForm.riskAmount}
                      onChange={handleEditChange}
                      min="0"
                      step="0.01"
                      className={inputClass}
                    />
                  </Field>

                  <Field label="Trade Date">
                    <input
                      type="date"
                      name="tradeDate"
                      value={editForm.tradeDate || ""}
                      onChange={handleEditChange}
                      max={getTodayDate()}
                      required
                      className={inputClass}
                    />
                  </Field>

                  <Field label="Trading Session">
                    <select
                      name="session"
                      value={editForm.session || "Other"}
                      onChange={handleEditChange}
                      className={inputClass}
                    >
                      <option value="Asian">Asian</option>
                      <option value="London">London</option>
                      <option value="New York">New York</option>
                      <option value="London/New York">London/New York</option>
                      <option value="Other">Other</option>
                    </select>
                  </Field>
                </div>
              </section>
            )}

            {/* Journal information */}
            <section className="space-y-4">
              <div className="border-t border-slate-800 pt-5">
                <h3 className="font-semibold text-white">
                  Journal Information
                </h3>

                <p className="mt-1 text-xs text-slate-500">
                  Record your strategy, thoughts, and lessons.
                </p>
              </div>

              <Field label="Trading Strategy">
                <input
                  type="text"
                  name="strategy"
                  value={editForm.strategy || ""}
                  onChange={handleEditChange}
                  placeholder="e.g. Price Action, Breakout"
                  maxLength={100}
                  className={inputClass}
                />
              </Field>

              <Field label="Trade Notes">
                <textarea
                  name="notes"
                  value={editForm.notes || ""}
                  onChange={handleEditChange}
                  rows={3}
                  maxLength={3000}
                  placeholder="Write your notes about this trade..."
                  className={inputClass}
                />
              </Field>

              <Field label="Emotions">
                <textarea
                  name="emotions"
                  value={editForm.emotions || ""}
                  onChange={handleEditChange}
                  rows={2}
                  maxLength={1000}
                  placeholder="How did you feel during this trade?"
                  className={inputClass}
                />
              </Field>

              <Field label="Mistakes">
                <textarea
                  name="mistakes"
                  value={editForm.mistakes || ""}
                  onChange={handleEditChange}
                  rows={2}
                  maxLength={1000}
                  placeholder="What mistakes did you make?"
                  className={inputClass}
                />
              </Field>

              <Field label="Lessons Learned">
                <textarea
                  name="lessons"
                  value={editForm.lessons || ""}
                  onChange={handleEditChange}
                  rows={3}
                  maxLength={1000}
                  placeholder="What did you learn from this trade?"
                  className={inputClass}
                />
              </Field>
            </section>

            {editError && (
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-300">
                {editError}
              </div>
            )}

            <div className="flex flex-col-reverse gap-3 border-t border-slate-800 pt-5 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setEditingTrade(null)}
                disabled={savingEdit}
                className="rounded-xl border border-slate-700 px-5 py-3 text-sm font-semibold text-slate-300 transition hover:bg-slate-800 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={savingEdit}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {savingEdit ? (
                  <RefreshCw size={17} className="animate-spin" />
                ) : (
                  <CheckCircle2 size={17} />
                )}

                {savingEdit ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* CLOSE TRADE MODAL */}

      {closingTrade && (
        <Modal
          title="Close Trade"
          description={`Record the closing details for ${formatPair(
            closingTrade.pair
          )}.`}
          onClose={() => {
            if (!savingClose) {
              setClosingTrade(null);
              setCloseError("");
              setCloseWarning(false);
            }
          }}
          maxWidth="max-w-lg"
        >
          <form
            onSubmit={handleCloseTrade}
            className="space-y-5 p-5"
          >
            <div className="rounded-xl border border-blue-500/20 bg-blue-500/10 p-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-blue-300">
                <Clock3 size={17} />
                Open trade
              </div>

              <p className="mt-2 text-xs text-blue-200/70">
                Enter the actual exit price, realized profit or loss,
                and the date you closed this position.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Entry Price">
                <div className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2.5 text-sm text-slate-400">
                  {formatPrice(closingTrade.entryPrice)}
                </div>
              </Field>

              <Field label="Direction">
                <div className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2.5 text-sm text-slate-400">
                  {closingTrade.direction}
                </div>
              </Field>
            </div>

            <Field label="Exit Price">
              <input
                type="number"
                value={closeForm.exitPrice}
                onChange={(event) => {
                  setCloseForm((previous) => ({
                    ...previous,
                    exitPrice: event.target.value,
                  }));

                  setCloseWarning(false);
                  setCloseError("");
                }}
                placeholder="Enter actual exit price"
                min="0.00000001"
                step="any"
                required
                className={inputClass}
              />
            </Field>

            <Field
              label="Realized Profit / Loss (USD)"
              hint="Positive for profit, negative for loss, and zero for break-even."
            >
              <input
                type="number"
                value={closeForm.realizedPL}
                onChange={(event) => {
                  setCloseForm((previous) => ({
                    ...previous,
                    realizedPL: event.target.value,
                  }));

                  setCloseWarning(false);
                  setCloseError("");
                }}
                placeholder="e.g. 45.50 or -25.00"
                step="0.01"
                required
                className={inputClass}
              />
            </Field>

            <Field label="Close Date">
              <input
                type="date"
                value={closeForm.closeDate}
                onChange={(event) => {
                  setCloseForm((previous) => ({
                    ...previous,
                    closeDate: event.target.value,
                  }));

                  setCloseWarning(false);
                  setCloseError("");
                }}
                min={formatDateForInput(closingTrade.tradeDate)}
                max={getTodayDate()}
                required
                className={inputClass}
              />
            </Field>

            {/* P/L contradiction warning */}
            {closeWarning && (
              <div className="space-y-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4">
                <div className="flex items-start gap-3">
                  <AlertTriangle
                    size={21}
                    className="mt-0.5 shrink-0 text-amber-400"
                  />

                  <div>
                    <h3 className="text-sm font-semibold text-amber-300">
                      Check your trade result
                    </h3>

                    <p className="mt-2 text-sm leading-6 text-amber-200/80">
                      Based on your{" "}
                      <strong>{closingTrade.direction}</strong>{" "}
                      position, your exit price movement normally
                      indicates{" "}
                      <strong>
                        {(
                          (closingTrade.direction === "BUY" &&
                            Number(closeForm.exitPrice) <
                              Number(closingTrade.entryPrice)) ||
                          (closingTrade.direction === "SELL" &&
                            Number(closeForm.exitPrice) >
                              Number(closingTrade.entryPrice))
                        )
                          ? "a loss"
                          : "a profit"}
                      </strong>
                      . However, your entered P/L indicates{" "}
                      <strong>
                        {Number(closeForm.realizedPL) > 0
                          ? "a profit"
                          : "a loss"}
                      </strong>
                      .
                    </p>

                    <p className="mt-2 text-xs leading-5 text-amber-200/70">
                      Please check your broker statement, commissions,
                      swaps, partial closes, and currency conversion.
                      Your actual realized P/L may differ from the
                      price movement. If your entered P/L is correct,
                      you can continue.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {closeError && (
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-300">
                {closeError}
              </div>
            )}

            <div className="flex flex-col-reverse gap-3 border-t border-slate-800 pt-5 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => {
                  if (closeWarning) {
                    setCloseWarning(false);
                    setCloseError("");
                  } else {
                    setClosingTrade(null);
                    setCloseError("");
                  }
                }}
                disabled={savingClose}
                className="rounded-xl border border-slate-700 px-5 py-3 text-sm font-semibold text-slate-300 transition hover:bg-slate-800 disabled:opacity-50"
              >
                {closeWarning ? "Review values" : "Cancel"}
              </button>

              {closeWarning ? (
                <button
                  type="button"
                  onClick={saveClosedTrade}
                  disabled={savingClose}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-amber-400 disabled:opacity-50"
                >
                  {savingClose ? (
                    <RefreshCw size={17} className="animate-spin" />
                  ) : (
                    <CheckCircle2 size={17} />
                  )}

                  {savingClose
                    ? "Closing..."
                    : "I checked — Close Anyway"}
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={savingClose}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-400 disabled:opacity-50"
                >
                  {savingClose ? (
                    <RefreshCw size={17} className="animate-spin" />
                  ) : (
                    <CheckCircle2 size={17} />
                  )}

                  {savingClose ? "Closing..." : "Confirm Close"}
                </button>
              )}
            </div>
          </form>
        </Modal>
      )}

      {/* DELETE TRADE MODAL */}

      {deletingTrade && (
        <Modal
          title="Delete Trade"
          description="This action cannot be undone."
          onClose={() => {
            if (!deleting) {
              setDeletingTrade(null);
              setDeleteError("");
            }
          }}
          maxWidth="max-w-md"
        >
          <div className="space-y-5 p-5">
            <div className="flex items-start gap-3 rounded-xl border border-rose-500/20 bg-rose-500/10 p-4">
              <AlertTriangle
                size={20}
                className="mt-0.5 shrink-0 text-rose-400"
              />

              <div>
                <p className="text-sm font-semibold text-rose-300">
                  Are you sure you want to delete this trade?
                </p>

                <p className="mt-2 text-xs leading-5 text-rose-200/70">
                  {formatPair(deletingTrade.pair)} ·{" "}
                  {deletingTrade.direction} ·{" "}
                  {formatDate(deletingTrade.tradeDate)}
                </p>

                <p className="mt-2 text-xs text-rose-200/70">
                  The trade and its journal information will be permanently
                  removed.
                </p>
              </div>
            </div>

            {deleteError && (
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-300">
                {deleteError}
              </div>
            )}

            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setDeletingTrade(null)}
                disabled={deleting}
                className="rounded-xl border border-slate-700 px-5 py-3 text-sm font-semibold text-slate-300 transition hover:bg-slate-800"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleDeleteTrade}
                disabled={deleting}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-rose-400 disabled:opacity-50"
              >
                {deleting ? (
                  <RefreshCw size={17} className="animate-spin" />
                ) : (
                  <Trash2 size={17} />
                )}

                {deleting ? "Deleting..." : "Delete Trade"}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

export default Trades;
