
import { useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  Search,
  RefreshCw,
  Pencil,
  X,
  CalendarDays,
  TrendingUp,
  FileText,
  AlertCircle,
  Lightbulb,
  Brain,
  ImagePlus,
  Trash2,
  UploadCloud,
  Image as ImageIcon,
} from "lucide-react";

import api from "../services/api";

function Journal() {
  const [trades, setTrades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [resultFilter, setResultFilter] = useState("All");

  const [selectedTrade, setSelectedTrade] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Screenshot states
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [screenshotError, setScreenshotError] = useState("");
  const [screenshotSuccess, setScreenshotSuccess] = useState("");
  const [deletingScreenshot, setDeletingScreenshot] = useState("");

  const [journalForm, setJournalForm] = useState({
    strategy: "",
    notes: "",
    emotions: "",
    mistakes: "",
    lessons: "",
  });

  // Load trades from the backend.
  async function fetchTrades() {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/trades");

      setTrades(
        Array.isArray(response.data)
          ? response.data
          : response.data.trades || []
      );
    } catch (err) {
      console.error("Failed to load journal trades:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load your trading journal."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchTrades();
  }, []);

  // Search and filter trades.
  const filteredTrades = useMemo(() => {
    return trades
      .filter((trade) => {
        const matchesSearch = String(trade.pair || "")
          .toLowerCase()
          .includes(search.toLowerCase());

        const matchesResult =
          resultFilter === "All" ||
          String(trade.result || "").toLowerCase() ===
            resultFilter.toLowerCase();

        return matchesSearch && matchesResult;
      })
      .sort(
        (a, b) =>
          new Date(b.tradeDate || 0) -
          new Date(a.tradeDate || 0)
      );
  }, [trades, search, resultFilter]);

  // Open the journal editor.
  function openJournal(trade) {
    setSelectedTrade(trade);

    setJournalForm({
      strategy: trade.strategy || "",
      notes: trade.notes || "",
      emotions: trade.emotions || "",
      mistakes: trade.mistakes || "",
      lessons: trade.lessons || "",
    });

    setSaveError("");
    setSuccessMessage("");

    setSelectedFiles([]);
    setScreenshotError("");
    setScreenshotSuccess("");
    setDeletingScreenshot("");
  }

  // Close the journal editor.
  function closeJournal() {
    setSelectedTrade(null);
    setSaveError("");
    setSuccessMessage("");

    setSelectedFiles([]);
    setScreenshotError("");
    setScreenshotSuccess("");
    setDeletingScreenshot("");
  }

  function updateJournalField(field, value) {
    setJournalForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  // Update a trade in both the trade list and selected editor.
  function updateTradeInState(updatedTrade) {
    setTrades((previous) =>
      previous.map((trade) =>
        trade._id === updatedTrade._id ? updatedTrade : trade
      )
    );

    setSelectedTrade(updatedTrade);
  }

  // Save journal information.
  async function saveJournal(event) {
    event.preventDefault();

    if (!selectedTrade || saving) return;

    try {
      setSaving(true);
      setSaveError("");
      setSuccessMessage("");

      const response = await api.put(
        `/trades/${selectedTrade._id}`,
        {
          strategy: journalForm.strategy,
          notes: journalForm.notes,
          emotions: journalForm.emotions,
          mistakes: journalForm.mistakes,
          lessons: journalForm.lessons,
        }
      );

      const updatedTrade = response.data.trade;

      updateTradeInState(updatedTrade);

      setSuccessMessage("Journal entry saved successfully.");
    } catch (err) {
      console.error("Failed to save journal:", err);

      setSaveError(
        err.response?.data?.message ||
          "Unable to save your journal entry."
      );
    } finally {
      setSaving(false);
    }
  }

  // Select and validate screenshot files.
  function handleFileSelection(event) {
    const files = Array.from(event.target.files || []);

    setScreenshotError("");
    setScreenshotSuccess("");

    if (!files.length) {
      setSelectedFiles([]);
      return;
    }

    if (files.length > 5) {
      setScreenshotError(
        "You can upload a maximum of 5 screenshots at once."
      );
      setSelectedFiles([]);
      event.target.value = "";
      return;
    }

    const currentCount = selectedTrade?.screenshots?.length || 0;

    if (currentCount + files.length > 10) {
      setScreenshotError(
        `You can attach a maximum of 10 screenshots to one trade. You currently have ${currentCount}.`
      );
      setSelectedFiles([]);
      event.target.value = "";
      return;
    }

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    for (const file of files) {
      if (!allowedTypes.includes(file.type)) {
        setScreenshotError(
          "Only JPG, PNG, and WEBP images are allowed."
        );
        setSelectedFiles([]);
        event.target.value = "";
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        setScreenshotError(
          `${file.name} exceeds the 5 MB file size limit.`
        );
        setSelectedFiles([]);
        event.target.value = "";
        return;
      }
    }

    setSelectedFiles(files);
  }

  // Upload screenshots to the backend.
  async function uploadScreenshots() {
    if (
      !selectedTrade ||
      selectedFiles.length === 0 ||
      uploading
    ) {
      return;
    }

    try {
      setUploading(true);
      setScreenshotError("");
      setScreenshotSuccess("");

      const formData = new FormData();

      selectedFiles.forEach((file) => {
        formData.append("screenshots", file);
      });

      const response = await api.post(
        `/trades/${selectedTrade._id}/screenshots`,
        formData
      );

      updateTradeInState(response.data.trade);

      setSelectedFiles([]);
      setScreenshotSuccess(
        "Screenshots uploaded successfully."
      );

    } catch (err) {
      console.error("Screenshot upload failed:", err);

      setScreenshotError(
        err.response?.data?.message ||
          "Unable to upload screenshots. Please try again."
      );
    } finally {
      setUploading(false);
    }
  }

  // Delete one screenshot.
  async function deleteScreenshot(screenshotId) {
    if (!selectedTrade || deletingScreenshot) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete this screenshot?"
    );

    if (!confirmed) return;

    try {
      setDeletingScreenshot(screenshotId);
      setScreenshotError("");
      setScreenshotSuccess("");

      const response = await api.delete(
        `/trades/${selectedTrade._id}/screenshots/${screenshotId}`
      );

      updateTradeInState(response.data.trade);

      setScreenshotSuccess(
        response.data.cleanupPending
          ? "Screenshot removed from your journal. Cloudinary cleanup is pending."
          : "Screenshot deleted successfully."
      );
    } catch (err) {
      console.error("Screenshot deletion failed:", err);

      setScreenshotError(
        err.response?.data?.message ||
          "Unable to delete screenshot."
      );
    } finally {
      setDeletingScreenshot("");
    }
  }

  function formatDate(date) {
    if (!date) return "Date unavailable";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date unavailable";
    }

    return parsedDate.toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  }

  function getResultStyle(result) {
    const normalized = String(result || "").toLowerCase();

    if (normalized === "win") {
      return "bg-emerald-500/10 text-emerald-400";
    }

    if (normalized === "loss") {
      return "bg-red-500/10 text-red-400";
    }

    return "bg-amber-500/10 text-amber-400";
  }

  function hasJournalContent(trade) {
    return [
      trade.strategy,
      trade.notes,
      trade.emotions,
      trade.mistakes,
      trade.lessons,
    ].some((value) => String(value || "").trim());
  }

  const screenshotCount = selectedTrade?.screenshots?.length || 0;

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div>
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-indigo-500/10 p-3">
            <BookOpen className="h-6 w-6 text-indigo-400" />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-white">
              Trading Journal
            </h1>

            <p className="mt-1 text-sm text-slate-400">
              Review your trading decisions, emotions, and lessons.
            </p>
          </div>
        </div>
      </div>

      {/* Summary */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-400">Total trades</p>
            <BookOpen className="h-5 w-5 text-indigo-400" />
          </div>

          <p className="mt-3 text-3xl font-bold text-white">
            {trades.length}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-400">Journal entries</p>
            <FileText className="h-5 w-5 text-emerald-400" />
          </div>

          <p className="mt-3 text-3xl font-bold text-white">
            {trades.filter(hasJournalContent).length}
          </p>
        </div>
      </div>

      {/* Search and filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-800 bg-slate-900 p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />

          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search currency pair..."
            className="w-full rounded-xl border border-slate-700 bg-slate-950 py-3 pl-10 pr-4 text-sm text-white outline-none focus:border-indigo-500"
          />
        </div>

        <select
          value={resultFilter}
          onChange={(event) => setResultFilter(event.target.value)}
          className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white outline-none focus:border-indigo-500"
        >
          <option value="All">All results</option>
          <option value="Win">Wins</option>
          <option value="Loss">Losses</option>
          <option value="Break-even">Break-even</option>
        </select>

        <button
          type="button"
          onClick={fetchTrades}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-xl border border-slate-700 px-4 py-3 text-sm text-slate-300 transition hover:bg-slate-800 disabled:opacity-50"
        >
          <RefreshCw
            className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
          />
          Refresh
        </button>
      </div>

      {/* Trade list */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">
            Your trading history
          </h2>

          <span className="text-sm text-slate-500">
            {filteredTrades.length} trades
          </span>
        </div>

        {loading ? (
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-10 text-center text-slate-400">
            Loading your journal...
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-6 text-center">
            <p className="text-sm text-red-400">{error}</p>

            <button
              onClick={fetchTrades}
              className="mt-3 text-sm font-medium text-indigo-400 hover:text-indigo-300"
            >
              Try again
            </button>
          </div>
        ) : filteredTrades.length === 0 ? (
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-10 text-center">
            <BookOpen className="mx-auto h-10 w-10 text-slate-600" />

            <h3 className="mt-4 font-semibold text-white">
              No trades found
            </h3>

            <p className="mt-2 text-sm text-slate-400">
              Your trades will appear here when you add them.
            </p>
          </div>
        ) : (
          <div className="grid gap-4">
            {filteredTrades.map((trade) => (
              <div
                key={trade._id}
                className="rounded-2xl border border-slate-800 bg-slate-900 p-5 transition hover:border-slate-700"
              >
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-lg font-bold text-white">
                        {trade.pair}
                      </h3>

                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                          trade.direction === "BUY"
                            ? "bg-emerald-500/10 text-emerald-400"
                            : "bg-red-500/10 text-red-400"
                        }`}
                      >
                        {trade.direction}
                      </span>

                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${getResultStyle(
                          trade.result
                        )}`}
                      >
                        {trade.result || trade.tradeStatus}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-sm text-slate-400">
                      <span className="flex items-center gap-1.5">
                        <CalendarDays className="h-4 w-4" />
                        {formatDate(trade.tradeDate)}
                      </span>

                      {trade.strategy && (
                        <span>Strategy: {trade.strategy}</span>
                      )}
                    </div>

                    <p className="text-sm text-slate-400">
                      {hasJournalContent(trade)
                        ? "Journal information available"
                        : "No journal information added yet"}
                    </p>

                    {trade.screenshots?.length > 0 && (
                      <p className="flex items-center gap-1.5 text-xs text-indigo-400">
                        <ImageIcon className="h-3.5 w-3.5" />
                        {trade.screenshots.length} screenshot(s)
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => openJournal(trade)}
                    className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500"
                  >
                    <Pencil className="h-4 w-4" />
                    {hasJournalContent(trade)
                      ? "Review / Edit"
                      : "Add Journal"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Journal editor */}
      {selectedTrade && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4">
          <div className="my-auto w-full max-w-3xl rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl">
            {/* Modal header */}
            <div className="flex items-center justify-between border-b border-slate-800 p-5">
              <div>
                <h2 className="text-lg font-bold text-white">
                  Journal: {selectedTrade.pair}
                </h2>

                <p className="mt-1 text-sm text-slate-400">
                  {selectedTrade.direction} ·{" "}
                  {formatDate(selectedTrade.tradeDate)}
                </p>
              </div>

              <button
                type="button"
                onClick={closeJournal}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={saveJournal} className="space-y-5 p-5">
              {/* Trading strategy */}
              <div>
                <label className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-300">
                  <TrendingUp className="h-4 w-4 text-indigo-400" />
                  Trading strategy
                </label>

                <input
                  type="text"
                  value={journalForm.strategy}
                  onChange={(event) =>
                    updateJournalField("strategy", event.target.value)
                  }
                  placeholder="Example: Breakout, Support and Resistance..."
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white outline-none focus:border-indigo-500"
                />
              </div>

              {/* Trade notes */}
              <div>
                <label className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-300">
                  <FileText className="h-4 w-4 text-indigo-400" />
                  Trade notes
                </label>

                <textarea
                  rows={3}
                  value={journalForm.notes}
                  onChange={(event) =>
                    updateJournalField("notes", event.target.value)
                  }
                  placeholder="Why did you enter this trade? What was your analysis?"
                  className="w-full resize-y rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white outline-none focus:border-indigo-500"
                />
              </div>

              {/* Emotions */}
              <div>
                <label className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-300">
                  <Brain className="h-4 w-4 text-indigo-400" />
                  Emotions
                </label>

                <textarea
                  rows={2}
                  value={journalForm.emotions}
                  onChange={(event) =>
                    updateJournalField("emotions", event.target.value)
                  }
                  placeholder="How did you feel before and during this trade?"
                  className="w-full resize-y rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white outline-none focus:border-indigo-500"
                />
              </div>

              {/* Mistakes */}
              <div>
                <label className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-300">
                  <AlertCircle className="h-4 w-4 text-amber-400" />
                  Mistakes
                </label>

                <textarea
                  rows={2}
                  value={journalForm.mistakes}
                  onChange={(event) =>
                    updateJournalField("mistakes", event.target.value)
                  }
                  placeholder="What mistakes did you make?"
                  className="w-full resize-y rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white outline-none focus:border-indigo-500"
                />
              </div>

              {/* Lessons */}
              <div>
                <label className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-300">
                  <Lightbulb className="h-4 w-4 text-emerald-400" />
                  Lessons learned
                </label>

                <textarea
                  rows={2}
                  value={journalForm.lessons}
                  onChange={(event) =>
                    updateJournalField("lessons", event.target.value)
                  }
                  placeholder="What did you learn from this trade?"
                  className="w-full resize-y rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white outline-none focus:border-indigo-500"
                />
              </div>

              {/* Screenshot section */}
              <div className="space-y-4 border-t border-slate-800 pt-5">
                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                  <div>
                    <h3 className="flex items-center gap-2 font-semibold text-white">
                      <ImagePlus className="h-5 w-5 text-indigo-400" />
                      Trade screenshots
                    </h3>

                    <p className="mt-1 text-xs text-slate-400">
                      Attach chart screenshots showing your entry,
                      exit, and technical analysis.
                    </p>
                  </div>

                  <span className="text-sm text-slate-400">
                    {screenshotCount}/10 images
                  </span>
                </div>

                {/* Existing screenshots */}
                {screenshotCount > 0 ? (
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {selectedTrade.screenshots.map((screenshot) => (
                      <div
                        key={screenshot._id}
                        className="group relative overflow-hidden rounded-xl border border-slate-700 bg-slate-950"
                      >
                        <a
                          href={screenshot.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Open screenshot in a new tab"
                        >
                          <img
                            src={screenshot.url}
                            alt="Trade screenshot"
                            className="h-36 w-full object-cover transition duration-200 group-hover:scale-105"
                          />
                        </a>

                        <button
                          type="button"
                          onClick={() =>
                            deleteScreenshot(screenshot._id)
                          }
                          disabled={
                            deletingScreenshot === screenshot._id
                          }
                          title="Delete screenshot"
                          className="absolute right-2 top-2 rounded-lg bg-red-500/90 p-2 text-white opacity-100 transition hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50 sm:opacity-0 sm:group-hover:opacity-100"
                        >
                          {deletingScreenshot === screenshot._id ? (
                            <RefreshCw className="h-4 w-4 animate-spin" />
                          ) : (
                            <Trash2 className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed border-slate-700 bg-slate-950/50 p-6 text-center">
                    <ImageIcon className="mx-auto h-8 w-8 text-slate-600" />

                    <p className="mt-2 text-sm text-slate-400">
                      No screenshots attached to this trade.
                    </p>
                  </div>
                )}

                {/* File selection */}
                {screenshotCount < 10 && (
                  <div className="rounded-xl border border-slate-700 bg-slate-950 p-4">
                    <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-slate-700 p-5 text-center transition hover:border-indigo-500 hover:bg-indigo-500/5">
                      <UploadCloud className="h-8 w-8 text-indigo-400" />

                      <span className="text-sm font-semibold text-white">
                        Choose screenshots
                      </span>

                      <span className="text-xs text-slate-500">
                        JPG, PNG, or WEBP · Maximum 5 MB each
                      </span>

                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        multiple
                        onChange={handleFileSelection}
                        disabled={uploading}
                        className="hidden"
                      />
                    </label>

                    {/* Selected files */}
                    {selectedFiles.length > 0 && (
                      <div className="mt-4 space-y-3">
                        <p className="text-sm font-medium text-slate-300">
                          Selected files ({selectedFiles.length})
                        </p>

                        <div className="space-y-2">
                          {selectedFiles.map((file, index) => (
                            <div
                              key={`${file.name}-${index}`}
                              className="flex items-center justify-between gap-3 rounded-lg bg-slate-900 px-3 py-2"
                            >
                              <span className="truncate text-xs text-slate-300">
                                {file.name}
                              </span>

                              <span className="shrink-0 text-xs text-slate-500">
                                {(file.size / (1024 * 1024)).toFixed(2)} MB
                              </span>
                            </div>
                          ))}
                        </div>

                        <button
                          type="button"
                          onClick={uploadScreenshots}
                          disabled={uploading}
                          className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {uploading ? (
                            <>
                              <RefreshCw className="h-4 w-4 animate-spin" />
                              Uploading screenshots...
                            </>
                          ) : (
                            <>
                              <UploadCloud className="h-4 w-4" />
                              Upload {selectedFiles.length} screenshot(s)
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {screenshotCount >= 10 && (
                  <p className="text-xs text-amber-400">
                    You have reached the maximum of 10 screenshots
                    for this trade.
                  </p>
                )}

                {/* Screenshot messages */}
                {screenshotError && (
                  <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
                    {screenshotError}
                  </div>
                )}

                {screenshotSuccess && (
                  <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3 text-sm text-emerald-400">
                    {screenshotSuccess}
                  </div>
                )}
              </div>

              {/* Journal save messages */}
              {saveError && (
                <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
                  {saveError}
                </div>
              )}

              {successMessage && (
                <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3 text-sm text-emerald-400">
                  {successMessage}
                </div>
              )}

              {/* Footer buttons */}
              <div className="flex flex-col-reverse gap-3 border-t border-slate-800 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeJournal}
                  className="rounded-xl border border-slate-700 px-5 py-3 text-sm font-semibold text-slate-300 transition hover:bg-slate-800"
                >
                  Close
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save Journal"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Journal;
