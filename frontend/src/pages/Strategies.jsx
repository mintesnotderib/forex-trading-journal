
import { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Search,
  RefreshCw,
  Pencil,
  Trash2,
  X,
  Target,
  Layers,
  CheckCircle2,
  Clock,
  TrendingUp,
  AlertCircle,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

import api from "../services/api";

const initialForm = {
  name: "",
  description: "",
  pairs: "",
  timeframe: "15M",
  marketConditions: "",
  entryRules: [""],
  exitRules: [""],
  riskManagement: [""],
  status: "Active",
};

const timeframes = [
  "1M", "5M", "15M", "30M",
  "1H", "4H", "1D", "1W",
];

function Strategies() {
  const [strategies, setStrategies] = useState([]);
  const [performances, setPerformances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [performanceError, setPerformanceError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [showModal, setShowModal] = useState(false);
  const [editingStrategy, setEditingStrategy] = useState(null);
  const [form, setForm] = useState(initialForm);

  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Fetch strategies from the backend
  const fetchStrategies = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const [strategiesResult, performanceResult] =
        await Promise.allSettled([
          api.get("/strategies"),
          api.get("/strategies/performance"),
        ]);

      if (strategiesResult.status === "fulfilled") {
        setStrategies(strategiesResult.value.data.strategies || []);
      } else {
        throw strategiesResult.reason;
      }

      if (performanceResult.status === "fulfilled") {
        setPerformances(
          performanceResult.value.data.performances || []
        );
        setPerformanceError("");
      } else {
        setPerformances([]);
        setPerformanceError(
          performanceResult.reason.response?.data?.message ||
          "Strategy performance could not be loaded."
        );
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to load strategies. Please try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchStrategies();
  }, []);

  // Update normal form fields
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Update one item inside a rules array
  const handleRuleChange = (field, index, value) => {
    setForm((prev) => {
      const updatedRules = [...prev[field]];
      updatedRules[index] = value;

      return {
        ...prev,
        [field]: updatedRules,
      };
    });
  };

  // Add another rule
  const addRule = (field) => {
    setForm((prev) => ({
      ...prev,
      [field]: [...prev[field], ""],
    }));
  };

  // Remove a rule
  const removeRule = (field, index) => {
    setForm((prev) => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index),
    }));
  };

  // Open the create modal
  const openCreateModal = () => {
    setEditingStrategy(null);
    setForm(initialForm);
    setError("");
    setSuccess("");
    setShowModal(true);
  };

  // Open the edit modal
  const openEditModal = (strategy) => {
    setEditingStrategy(strategy);

    setForm({
      name: strategy.name || "",
      description: strategy.description || "",
      pairs: (strategy.pairs || []).join(", "),
      timeframe: strategy.timeframe || "15M",
      marketConditions: strategy.marketConditions || "",
      entryRules: strategy.entryRules?.length
        ? [...strategy.entryRules]
        : [""],
      exitRules: strategy.exitRules?.length
        ? [...strategy.exitRules]
        : [""],
      riskManagement: strategy.riskManagement?.length
        ? [...strategy.riskManagement]
        : [""],
      status: strategy.status || "Active",
    });

    setError("");
    setSuccess("");
    setShowModal(true);
  };

  // Save a new or existing strategy
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");

      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        pairs: form.pairs
          .split(",")
          .map((pair) => pair.trim().toUpperCase())
          .filter(Boolean),
        timeframe: form.timeframe,
        marketConditions: form.marketConditions.trim(),
        entryRules: form.entryRules
          .map((rule) => rule.trim())
          .filter(Boolean),
        exitRules: form.exitRules
          .map((rule) => rule.trim())
          .filter(Boolean),
        riskManagement: form.riskManagement
          .map((rule) => rule.trim())
          .filter(Boolean),
        status: form.status,
      };

      let response;

      if (editingStrategy) {
        response = await api.put(
          `/strategies/${editingStrategy._id}`,
          payload
        );

        setStrategies((prev) =>
          prev.map((item) =>
            item._id === editingStrategy._id
              ? response.data.strategy
              : item
          )
        );

        setSuccess("Strategy updated successfully.");
      } else {
        response = await api.post("/strategies", payload);

        setStrategies((prev) => [
          response.data.strategy,
          ...prev,
        ]);

        setSuccess("Strategy created successfully.");
      }

      setShowModal(false);
      setForm(initialForm);
      setEditingStrategy(null);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to save strategy. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete a strategy
  const handleDelete = async (strategy) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${strategy.name}"?`
    );

    if (!confirmed) return;

    try {
      setDeletingId(strategy._id);
      setError("");
      setSuccess("");

      await api.delete(`/strategies/${strategy._id}`);

      setStrategies((prev) =>
        prev.filter((item) => item._id !== strategy._id)
      );

      setSuccess("Strategy deleted successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Failed to delete strategy."
      );
    } finally {
      setDeletingId(null);
    }
  };

  // Search and filter strategies
  const filteredStrategies = useMemo(() => {
    return strategies.filter((strategy) => {
      const matchesSearch = [
        strategy.name,
        strategy.description,
        ...(strategy.pairs || []),
      ]
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "All" ||
        strategy.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [strategies, search, statusFilter]);

  const activeCount = strategies.filter(
    (strategy) => strategy.status === "Active"
  ).length;

  const inactiveCount = strategies.filter(
    (strategy) => strategy.status === "Inactive"
  ).length;

  return (
    <div className="space-y-6 pb-8">

      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-white sm:text-3xl">
            My Strategies
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Build, organize, and manage your trading strategies.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => fetchStrategies(true)}
            disabled={refreshing}
            className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm text-slate-300 transition hover:bg-slate-800 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={refreshing ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            onClick={openCreateModal}
            className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500"
          >
            <Plus size={18} />
            New Strategy
          </button>
        </div>
      </div>

      {/* Success message */}
      {success && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm text-emerald-400">
          <CheckCircle2 size={18} />
          {success}
          <button
            onClick={() => setSuccess("")}
            className="ml-auto"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Error message */}
      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
          <AlertCircle size={18} />
          {error}
          <button
            onClick={() => setError("")}
            className="ml-auto"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

        <SummaryCard
          title="Total Strategies"
          value={strategies.length}
          icon={<Layers size={20} />}
          color="indigo"
        />

        <SummaryCard
          title="Active Strategies"
          value={activeCount}
          icon={<Target size={20} />}
          color="emerald"
        />

        <SummaryCard
          title="Inactive Strategies"
          value={inactiveCount}
          icon={<Clock size={20} />}
          color="amber"
        />

      </div>

      {/* Search and filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-800 bg-slate-900 p-4 sm:flex-row">

        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
          />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search strategies or currency pairs..."
            className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2.5 pl-10 pr-4 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-indigo-500"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-slate-300 outline-none focus:border-indigo-500"
        >
          <option value="All">All strategies</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>

      </div>

      {/* Performance analytics status */}
      {performanceError && !loading && (
        <div className="rounded-xl border border-amber-500/20 bg-amber-500/10 p-3 text-sm text-amber-300">
          {performanceError}
        </div>
      )}

      {/* Strategies list */}
      {loading ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-12 text-center">
          <RefreshCw
            size={28}
            className="mx-auto animate-spin text-indigo-400"
          />
          <p className="mt-4 text-sm text-slate-400">
            Loading your strategies...
          </p>
        </div>
      ) : filteredStrategies.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/50 px-6 py-16 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-400">
            <Target size={28} />
          </div>

          <h3 className="mt-5 text-lg font-semibold text-white">
            {strategies.length === 0
              ? "No strategies yet"
              : "No matching strategies"}
          </h3>

          <p className="mx-auto mt-2 max-w-md text-sm text-slate-400">
            {strategies.length === 0
              ? "Create your first trading strategy and organize your trading rules."
              : "Try another search term or change the status filter."}
          </p>

          {strategies.length === 0 && (
            <button
              onClick={openCreateModal}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500"
            >
              <Plus size={17} />
              Create your first strategy
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          {filteredStrategies.map((strategy) => (
            <StrategyCard
              key={strategy._id}
              strategy={strategy}
              performance={performances.find(
                (item) => item.strategyId === strategy._id
              )}
              onEdit={openEditModal}
              onDelete={handleDelete}
              deleting={deletingId === strategy._id}
            />
          ))}
        </div>
      )}

      {/* Create / Edit modal */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm sm:items-center"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !saving) {
              setShowModal(false);
            }
          }}
        >
          <div className="my-4 w-full max-w-3xl rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl">

            {/* Modal header */}
            <div className="flex items-center justify-between border-b border-slate-800 p-5">
              <div>
                <h2 className="text-xl font-bold text-white">
                  {editingStrategy
                    ? "Edit Strategy"
                    : "Create New Strategy"}
                </h2>

                <p className="mt-1 text-sm text-slate-400">
                  Define your trading approach and rules.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowModal(false)}
                disabled={saving}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal form */}
            <form
              onSubmit={handleSubmit}
              className="max-h-[75vh] space-y-6 overflow-y-auto p-5"
            >

              {/* Basic information */}
              <section className="space-y-4">
                <SectionTitle title="Basic Information" />

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-300">
                    Strategy Name *
                  </label>

                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    required
                    maxLength={100}
                    placeholder="e.g. London Breakout"
                    className="form-input"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-300">
                    Description
                  </label>

                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    rows={3}
                    maxLength={1000}
                    placeholder="Describe how your strategy works..."
                    className="form-input resize-y"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-300">
                      Currency Pairs
                    </label>

                    <input
                      name="pairs"
                      value={form.pairs}
                      onChange={handleChange}
                      placeholder="EURUSD, GBPUSD"
                      className="form-input"
                    />

                    <p className="mt-1 text-xs text-slate-500">
                      Separate pairs using commas.
                    </p>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-300">
                      Timeframe
                    </label>

                    <select
                      name="timeframe"
                      value={form.timeframe}
                      onChange={handleChange}
                      className="form-input"
                    >
                      {timeframes.map((timeframe) => (
                        <option key={timeframe} value={timeframe}>
                          {timeframe}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-300">
                    Market Conditions
                  </label>

                  <textarea
                    name="marketConditions"
                    value={form.marketConditions}
                    onChange={handleChange}
                    rows={2}
                    placeholder="Describe the market conditions required..."
                    className="form-input resize-y"
                  />
                </div>
              </section>

              <div className="border-t border-slate-800" />

              {/* Rules */}
              <section className="space-y-5">
                <SectionTitle title="Trading Rules" />

                <RuleEditor
                  title="Entry Rules"
                  description="What conditions must be met before entering?"
                  field="entryRules"
                  rules={form.entryRules}
                  onChange={handleRuleChange}
                  onAdd={addRule}
                  onRemove={removeRule}
                />

                <RuleEditor
                  title="Exit Rules"
                  description="When should you close the trade?"
                  field="exitRules"
                  rules={form.exitRules}
                  onChange={handleRuleChange}
                  onAdd={addRule}
                  onRemove={removeRule}
                />

                <RuleEditor
                  title="Risk Management"
                  description="How do you control your trading risk?"
                  field="riskManagement"
                  rules={form.riskManagement}
                  onChange={handleRuleChange}
                  onAdd={addRule}
                  onRemove={removeRule}
                />
              </section>

              <div className="border-t border-slate-800" />

              {/* Status */}
              <section>
                <SectionTitle title="Strategy Status" />

                <select
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                  className="form-input mt-3"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </section>

              {/* Modal error */}
              {error && (
                <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
                  {error}
                </div>
              )}

              {/* Actions */}
              <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-800 pt-5 sm:flex-row">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setShowModal(false)}
                  className="rounded-xl border border-slate-700 px-5 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-slate-800"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving && (
                    <RefreshCw size={16} className="animate-spin" />
                  )}

                  {saving
                    ? "Saving..."
                    : editingStrategy
                    ? "Save Changes"
                    : "Create Strategy"}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}

// Summary card component
function SummaryCard({ title, value, icon, color }) {
  const colors = {
    indigo: "bg-indigo-500/10 text-indigo-400",
    emerald: "bg-emerald-500/10 text-emerald-400",
    amber: "bg-amber-500/10 text-amber-400",
  };

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">{title}</p>

        <div className={`rounded-xl p-2.5 ${colors[color]}`}>
          {icon}
        </div>
      </div>

      <p className="mt-4 text-3xl font-bold text-white">
        {value}
      </p>
    </div>
  );
}

// Strategy card component
function StrategyCard({
  strategy,
  performance,
  onEdit,
  onDelete,
  deleting,
}) {
  const [expanded, setExpanded] = useState(false);

  const isActive = strategy.status === "Active";

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 transition hover:border-slate-700">

      <div className="p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-3">
            <div className="rounded-xl bg-indigo-500/10 p-3 text-indigo-400">
              <TrendingUp size={22} />
            </div>

            <div className="min-w-0">
              <h3 className="break-words text-lg font-bold text-white">
                {strategy.name}
              </h3>

              <p className="mt-1 text-xs text-slate-500">
                Created{" "}
                {new Date(strategy.createdAt).toLocaleDateString()}
              </p>
            </div>
          </div>

          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              isActive
                ? "bg-emerald-500/10 text-emerald-400"
                : "bg-amber-500/10 text-amber-400"
            }`}
          >
            {strategy.status}
          </span>
        </div>

        <p className="mt-4 text-sm leading-6 text-slate-400">
          {strategy.description || "No description provided."}
        </p>

        <div className="mt-5 flex flex-wrap gap-2">
          <span className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-300">
            {strategy.timeframe || "No timeframe"}
          </span>

          {(strategy.pairs || []).map((pair) => (
            <span
              key={pair}
              className="rounded-lg border border-indigo-500/20 bg-indigo-500/10 px-3 py-1.5 text-xs text-indigo-300"
            >
              {pair}
            </span>
          ))}
        </div>

        {/* Strategy performance analytics */}
        <div className="mt-5 rounded-xl border border-slate-800 bg-slate-950/70 p-4">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h4 className="text-sm font-semibold text-white">
                Strategy Performance
              </h4>
              <p className="mt-1 text-xs text-slate-500">
                Based on trades linked to this saved strategy.
              </p>
            </div>
            <span className="rounded-lg bg-indigo-500/10 px-2.5 py-1 text-xs font-medium text-indigo-300">
              {performance?.totalTrades ?? 0} trades
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <PerformanceMetric
              label="Win Rate"
              value={`${Number(performance?.winRate ?? 0).toFixed(1)}%`}
            />
            <PerformanceMetric
              label="Wins"
              value={performance?.wins ?? 0}
              valueColor="text-emerald-400"
            />
            <PerformanceMetric
              label="Losses"
              value={performance?.losses ?? 0}
              valueColor="text-red-400"
            />
            <PerformanceMetric
              label="Open Trades"
              value={performance?.openTrades ?? 0}
            />
            <PerformanceMetric
              label="Closed Trades"
              value={performance?.closedTrades ?? 0}
            />
            <PerformanceMetric
              label="Breakeven"
              value={performance?.breakeven ?? 0}
            />
          </div>

          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-lg border border-slate-800 bg-slate-900 p-3">
              <p className="text-xs text-slate-500">Total Realized P/L</p>
              <p className={`mt-1 text-lg font-bold ${
                Number(performance?.totalPL ?? 0) > 0
                  ? "text-emerald-400"
                  : Number(performance?.totalPL ?? 0) < 0
                  ? "text-red-400"
                  : "text-white"
              }`}>
                {formatPerformanceNumber(performance?.totalPL ?? 0)}
              </p>
            </div>

            <div className="rounded-lg border border-slate-800 bg-slate-900 p-3">
              <p className="text-xs text-slate-500">Average P/L per Closed Trade</p>
              <p className={`mt-1 text-lg font-bold ${
                Number(performance?.averagePL ?? 0) > 0
                  ? "text-emerald-400"
                  : Number(performance?.averagePL ?? 0) < 0
                  ? "text-red-400"
                  : "text-white"
              }`}>
                {formatPerformanceNumber(performance?.averagePL ?? 0)}
              </p>
            </div>
          </div>
        </div>

        {/* Expand strategy rules */}
        <button
          onClick={() => setExpanded((prev) => !prev)}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700 py-2.5 text-sm text-slate-300 transition hover:bg-slate-800"
        >
          {expanded ? "Hide Details" : "View Strategy Rules"}

          {expanded ? (
            <ChevronUp size={16} />
          ) : (
            <ChevronDown size={16} />
          )}
        </button>

        {expanded && (
          <div className="mt-5 space-y-5 border-t border-slate-800 pt-5">
            <RuleList
              title="Market Conditions"
              items={
                strategy.marketConditions
                  ? [strategy.marketConditions]
                  : []
              }
            />

            <RuleList
              title="Entry Rules"
              items={strategy.entryRules || []}
            />

            <RuleList
              title="Exit Rules"
              items={strategy.exitRules || []}
            />

            <RuleList
              title="Risk Management"
              items={strategy.riskManagement || []}
            />
          </div>
        )}
      </div>

      {/* Card actions */}
      <div className="flex items-center justify-between border-t border-slate-800 bg-slate-950/40 px-5 py-3">
        <span className="text-xs text-slate-500">
          {(strategy.entryRules || []).length} entry rules
        </span>

        <div className="flex gap-2">
          <button
            onClick={() => onEdit(strategy)}
            className="flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-xs font-medium text-slate-300 transition hover:bg-slate-800"
          >
            <Pencil size={14} />
            Edit
          </button>

          <button
            onClick={() => onDelete(strategy)}
            disabled={deleting}
            className="flex items-center gap-2 rounded-lg border border-red-500/20 px-3 py-2 text-xs font-medium text-red-400 transition hover:bg-red-500/10 disabled:opacity-50"
          >
            {deleting ? (
              <RefreshCw size={14} className="animate-spin" />
            ) : (
              <Trash2 size={14} />
            )}
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

// Format P/L without assuming a specific account currency.
function formatPerformanceNumber(value) {
  const number = Number(value) || 0;

  return `${number > 0 ? "+" : ""}${number.toFixed(2)}`;
}

// Display one performance metric.
function PerformanceMetric({ label, value, valueColor = "text-white" }) {
  return (
    <div className="rounded-lg border border-slate-800 bg-slate-900 p-3">
      <p className="text-xs text-slate-500">{label}</p>
      <p className={`mt-1 text-lg font-semibold ${valueColor}`}>
        {value}
      </p>
    </div>
  );
}

// Display a list of strategy rules
function RuleList({ title, items }) {
  return (
    <div>
      <h4 className="mb-2 text-sm font-semibold text-white">
        {title}
      </h4>

      {items.length === 0 ? (
        <p className="text-xs text-slate-500">Not specified.</p>
      ) : (
        <ul className="space-y-2">
          {items.map((item, index) => (
            <li
              key={index}
              className="flex gap-2 text-sm text-slate-400"
            >
              <span className="text-indigo-400">•</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// Dynamic rule editor
function RuleEditor({
  title,
  description,
  field,
  rules,
  onChange,
  onAdd,
  onRemove,
}) {
  return (
    <div>
      <div className="mb-3">
        <h3 className="text-sm font-semibold text-white">
          {title}
        </h3>

        <p className="mt-1 text-xs text-slate-500">
          {description}
        </p>
      </div>

      <div className="space-y-2">
        {rules.map((rule, index) => (
          <div key={index} className="flex gap-2">
            <input
              value={rule}
              onChange={(e) =>
                onChange(field, index, e.target.value)
              }
              placeholder={`${title} ${index + 1}`}
              className="form-input min-w-0 flex-1"
            />

            <button
              type="button"
              onClick={() => onRemove(field, index)}
              disabled={rules.length === 1}
              className="rounded-xl border border-slate-700 px-3 text-slate-400 transition hover:bg-red-500/10 hover:text-red-400 disabled:cursor-not-allowed disabled:opacity-30"
            >
              <X size={17} />
            </button>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={() => onAdd(field)}
        className="mt-3 flex items-center gap-2 text-xs font-semibold text-indigo-400 transition hover:text-indigo-300"
      >
        <Plus size={15} />
        Add another rule
      </button>
    </div>
  );
}

// Section heading
function SectionTitle({ title }) {
  return (
    <h3 className="text-base font-semibold text-white">
      {title}
    </h3>
  );
}

export default Strategies;