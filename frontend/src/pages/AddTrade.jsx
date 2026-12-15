
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  DollarSign,
  Info,
  Save,
  TrendingUp,
} from "lucide-react";

import api from "../services/api";

const today = new Date();

const todayYear = today.getFullYear();
const todayMonth = today.getMonth() + 1;
const todayDay = today.getDate();

const pairOptions = [
  "EUR/USD", "GBP/USD", "USD/JPY", "USD/CHF",
  "AUD/USD", "USD/CAD", "NZD/USD",
  "EUR/GBP", "EUR/JPY", "EUR/CHF", "EUR/AUD",
  "EUR/CAD", "EUR/NZD",
  "GBP/JPY", "GBP/CHF", "GBP/AUD", "GBP/CAD",
  "AUD/JPY", "AUD/NZD", "AUD/CAD",
  "CAD/JPY", "CHF/JPY", "NZD/JPY",
  "XAU/USD", "XAG/USD",
];

const monthOptions = [
  { value: 1, label: "January" },
  { value: 2, label: "February" },
  { value: 3, label: "March" },
  { value: 4, label: "April" },
  { value: 5, label: "May" },
  { value: 6, label: "June" },
  { value: 7, label: "July" },
  { value: 8, label: "August" },
  { value: 9, label: "September" },
  { value: 10, label: "October" },
  { value: 11, label: "November" },
  { value: 12, label: "December" },
];

function getDaysInMonth(year, month) {
  return new Date(year, month, 0).getDate();
}

function getAllowedDays(year, month) {
  let lastDay = getDaysInMonth(year, month);

  if (year === todayYear && month === todayMonth) {
    lastDay = Math.min(lastDay, todayDay);
  }

  if (
    year > todayYear ||
    (year === todayYear && month > todayMonth)
  ) {
    return [];
  }

  return Array.from({ length: lastDay }, (_, index) => index + 1);
}

function FormSection({ title, description, icon: Icon, children }) {
  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 sm:p-6">
      <div className="mb-6 flex items-start gap-3">
        <div className="rounded-xl bg-emerald-500/10 p-3 text-emerald-400">
          <Icon size={21} />
        </div>

        <div>
          <h2 className="text-lg font-semibold text-white">{title}</h2>
          <p className="mt-1 text-sm text-slate-400">{description}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        {children}
      </div>
    </section>
  );
}

function Field({ label, children, hint }) {
  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-slate-300">
        {label}
      </label>

      {children}

      {hint && <p className="text-xs text-slate-500">{hint}</p>}
    </div>
  );
}

const inputClass =
  "w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/10";

function AddTrade() {
  const navigate = useNavigate();

  const [selectedPair, setSelectedPair] = useState("");
  const [customPair, setCustomPair] = useState("");

  // Saved strategies
  const [strategies, setStrategies] = useState([]);
  const [strategiesLoading, setStrategiesLoading] = useState(true);

  // Selected saved strategy or custom strategy
  const [selectedStrategyId, setSelectedStrategyId] = useState("");
  const [customStrategy, setCustomStrategy] = useState("");

  const [dateParts, setDateParts] = useState({
    year: todayYear,
    month: todayMonth,
    day: todayDay,
  });

  const [form, setForm] = useState({
    direction: "BUY",
    tradeStatus: "Closed",
    session: "London",
    entryPrice: "",
    exitPrice: "",
    stopLoss: "",
    takeProfit: "",
    lotSize: "0.01",
    profitLoss: "",
    entryReason: "",
    tradeNotes: "",
    lessons: "",
  });

  const [message, setMessage] = useState("");

  // Trading accounts
  const [accounts, setAccounts] = useState([]);
  const [selectedAccount, setSelectedAccount] = useState("");
  const [accountsLoading, setAccountsLoading] = useState(true);

  // Saving state
  const [saving, setSaving] = useState(false);

  // Load the logged-in user's trading accounts
  useEffect(() => {
    const fetchAccounts = async () => {
      try {
        const response = await api.get("/accounts");

        const userAccounts =
          response.data.accounts ??
          response.data.tradingAccounts ??
          [];

        setAccounts(userAccounts);

        if (userAccounts.length > 0) {
          setSelectedAccount(userAccounts[0]._id);
        }
      } catch (error) {
        console.error("Failed to load accounts:", error);

        setMessage(
          error.response?.data?.message ||
            "Failed to load your trading accounts."
        );
      } finally {
        setAccountsLoading(false);
      }
    };

    fetchAccounts();
  }, []);

  // Load the logged-in user's saved strategies
  useEffect(() => {
    const fetchStrategies = async () => {
      try {
        const response = await api.get("/strategies");

        const userStrategies =
          response.data.strategies ?? [];

        // Only active strategies can be assigned to new trades
        const activeStrategies = userStrategies.filter(
          (strategy) => strategy.status === "Active"
        );

        setStrategies(activeStrategies);
      } catch (error) {
        console.error("Failed to load strategies:", error);

        setMessage(
          error.response?.data?.message ||
            "Failed to load your saved strategies."
        );
      } finally {
        setStrategiesLoading(false);
      }
    };

    fetchStrategies();
  }, []);

  const pair = customPair.trim()
    ? customPair.trim().toUpperCase()
    : selectedPair;

  const selectedSavedStrategy = strategies.find(
    (item) => item._id === selectedStrategyId
  );

  const strategy = customStrategy.trim()
    ? customStrategy.trim()
    : selectedSavedStrategy?.name || "";

  const tradeDate = [
    dateParts.year,
    String(dateParts.month).padStart(2, "0"),
    String(dateParts.day).padStart(2, "0"),
  ].join("-");

  const allowedDays = getAllowedDays(
    dateParts.year,
    dateParts.month
  );

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function handleYearChange(value) {
    const year = Number(value);
    let month = dateParts.month;

    if (year === todayYear && month > todayMonth) {
      month = todayMonth;
    }

    const days = getAllowedDays(year, month);

    setDateParts({
      year,
      month,
      day: Math.min(dateParts.day, days.length || 1),
    });
  }

  function handleMonthChange(value) {
    const month = Number(value);
    const days = getAllowedDays(dateParts.year, month);

    setDateParts((previous) => ({
      ...previous,
      month,
      day: Math.min(previous.day, days.length || 1),
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");

    if (!selectedAccount) {
      setMessage("Please select a trading account.");
      return;
    }

    if (!pair) {
      setMessage("Please select a currency pair or enter your own.");
      return;
    }

    if (!/^[A-Z0-9]{3,8}\/[A-Z0-9]{3,8}$/.test(pair)) {
      setMessage("Enter the pair in a format like EUR/USD or XAU/USD.");
      return;
    }

    if (
      allowedDays.length === 0 ||
      !allowedDays.includes(dateParts.day)
    ) {
      setMessage(
        "Please select a valid trade date. Future dates are not allowed."
      );
      return;
    }

    const isClosed = form.tradeStatus === "Closed";
    const entry = Number(form.entryPrice);
    const exit =
      form.exitPrice === "" ? null : Number(form.exitPrice);

    const stopLoss =
      form.stopLoss === "" ? null : Number(form.stopLoss);

    const takeProfit =
      form.takeProfit === "" ? null : Number(form.takeProfit);

    const lotSize = Number(form.lotSize);
    const profitLoss =
      form.profitLoss === "" ? null : Number(form.profitLoss);

    if (
      !Number.isFinite(entry) ||
      entry <= 0 ||
      !Number.isFinite(lotSize) ||
      lotSize < 0.01
    ) {
      setMessage("Please enter a valid entry price and lot size.");
      return;
    }

    if (
      isClosed &&
      (
        exit === null ||
        !Number.isFinite(exit) ||
        exit <= 0 ||
        profitLoss === null ||
        !Number.isFinite(profitLoss)
      )
    ) {
      setMessage(
        "For a closed trade, enter a valid exit price and profit/loss."
      );
      return;
    }

    if (
      stopLoss !== null &&
      (!Number.isFinite(stopLoss) || stopLoss <= 0)
    ) {
      setMessage("Please enter a valid Stop Loss price.");
      return;
    }

    if (
      takeProfit !== null &&
      (!Number.isFinite(takeProfit) || takeProfit <= 0)
    ) {
      setMessage("Please enter a valid Take Profit price.");
      return;
    }

    if (form.direction === "BUY") {
      if (stopLoss !== null && stopLoss >= entry) {
        setMessage(
          "For a BUY trade, Stop Loss must be below Entry Price."
        );
        return;
      }

      if (takeProfit !== null && takeProfit <= entry) {
        setMessage(
          "For a BUY trade, Take Profit must be above Entry Price."
        );
        return;
      }
    }

    if (form.direction === "SELL") {
      if (stopLoss !== null && stopLoss <= entry) {
        setMessage(
          "For a SELL trade, Stop Loss must be above Entry Price."
        );
        return;
      }

      if (takeProfit !== null && takeProfit >= entry) {
        setMessage(
          "For a SELL trade, Take Profit must be below Entry Price."
        );
        return;
      }
    }

    // Combine entry reason and trade notes
    const journalNotes = [
      form.entryReason
        ? `Entry reason: ${form.entryReason}`
        : "",
      form.tradeNotes
        ? `Trade notes: ${form.tradeNotes}`
        : "",
    ]
      .filter(Boolean)
      .join("\n\n");

    // Prepare data in the format expected by our backend
    const tradeData = {
      tradingAccount: selectedAccount,
      pair: pair.replace("/", ""),
      direction: form.direction,
      entryPrice: entry,
      exitPrice: isClosed ? exit : null,
      stopLoss,
      takeProfit,
      lotSize,
      realizedPL: isClosed ? profitLoss : 0,
      tradeStatus: form.tradeStatus,
      tradeDate,
      session: form.session,

      // Link to a saved strategy when one is selected.
      // Custom strategies are saved as text only.
      strategyId: customStrategy.trim()
        ? null
        : selectedStrategyId || null,
      strategy,

      notes: journalNotes,
      lessons: form.lessons,
    };

    try {
      setSaving(true);

      const response = await api.post("/trades", tradeData);

      setMessage(
        response.data.message || "Trade saved successfully!"
      );

      // Clear the form after successful creation
      setForm({
        direction: "BUY",
        tradeStatus: "Closed",
        session: "London",
        entryPrice: "",
        exitPrice: "",
        stopLoss: "",
        takeProfit: "",
        lotSize: "0.01",
        profitLoss: "",
        entryReason: "",
        tradeNotes: "",
        lessons: "",
      });

      setSelectedPair("");
      setCustomPair("");
      setSelectedStrategyId("");
      setCustomStrategy("");

      // Return to the trades page after a successful save
      setTimeout(() => {
        navigate("/trades");
      }, 1200);
    } catch (error) {
      console.error("Failed to save trade:", error);

      setMessage(
        error.response?.data?.message ||
          "Failed to save trade. Please try again."
      );
    } finally {
      setSaving(false);
    }
  }

  const isSuccessMessage = message
    .toLowerCase()
    .includes("successfully");

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-10">
      <div>
        <Link
          to="/trades"
          className="group inline-flex items-center gap-3 rounded-xl border border-slate-700 bg-slate-900 px-5 py-3 text-sm font-semibold text-slate-300 shadow-sm transition hover:border-emerald-500/40 hover:bg-slate-800 hover:text-white"
        >
          <ArrowLeft
            size={19}
            className="transition group-hover:-translate-x-1"
          />

          Back to Trading History
        </Link>

        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Add New Trade
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Record your trade details, results, and lessons learned.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <FormSection
          title="Trade Information"
          description="Choose your currency pair, direction, date, and trading session."
          icon={ClipboardList}
        >
          <Field
            label="Currency Pair"
            hint="Choose a common pair or enter another one below."
          >
            <select
              value={selectedPair}
              onChange={(event) => {
                setSelectedPair(event.target.value);
                setCustomPair("");
              }}
              className={inputClass}
            >
              <option value="">Select a currency pair</option>

              {pairOptions.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            <input
              type="text"
              value={customPair}
              onChange={(event) => {
                setCustomPair(event.target.value);
                setSelectedPair("");
              }}
              placeholder="Or enter your own, e.g. XAU/USD"
              className={inputClass}
            />
          </Field>

          <Field label="Trade Direction">
            <select
              name="direction"
              value={form.direction}
              onChange={handleChange}
              className={inputClass}
            >
              <option value="BUY">BUY / Long</option>
              <option value="SELL">SELL / Short</option>
            </select>
          </Field>

          <Field
            label="Trade Status"
            hint="Choose Open if the position is still active, or Closed if it has finished."
          >
            <select
              name="tradeStatus"
              value={form.tradeStatus}
              onChange={handleChange}
              className={inputClass}
            >
              <option value="Open">Open Trade</option>
              <option value="Closed">Closed Trade</option>
            </select>
          </Field>

          <Field
            label="Trading Account"
            hint="Choose the account where you placed this trade."
          >
            <select
              value={selectedAccount}
              onChange={(event) =>
                setSelectedAccount(event.target.value)
              }
              className={inputClass}
              required
              disabled={accountsLoading}
            >
              <option value="">
                {accountsLoading
                  ? "Loading accounts..."
                  : "Select a trading account"}
              </option>

              {accounts.map((account) => (
                <option key={account._id} value={account._id}>
                  {account.accountName} ({account.accountType})
                </option>
              ))}
            </select>

            {!accountsLoading && accounts.length === 0 && (
              <p className="text-xs text-amber-400">
                You have no trading accounts. Create one before adding a
                trade.
              </p>
            )}
          </Field>

          <Field
            label="Trade Date"
            hint="Select the year, month, and day. Future dates are disabled."
          >
            <div className="grid grid-cols-3 gap-2">
              <select
                value={dateParts.year}
                onChange={(event) =>
                  handleYearChange(event.target.value)
                }
                className={inputClass}
                aria-label="Trade year"
              >
                {Array.from(
                  { length: todayYear - 1999 },
                  (_, index) => todayYear - index
                ).map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>

              <select
                value={dateParts.month}
                onChange={(event) =>
                  handleMonthChange(event.target.value)
                }
                className={inputClass}
                aria-label="Trade month"
              >
                {monthOptions.map((month) => (
                  <option
                    key={month.value}
                    value={month.value}
                    disabled={
                      dateParts.year === todayYear &&
                      month.value > todayMonth
                    }
                  >
                    {month.label}
                  </option>
                ))}
              </select>

              <select
                value={dateParts.day}
                onChange={(event) =>
                  setDateParts((previous) => ({
                    ...previous,
                    day: Number(event.target.value),
                  }))
                }
                className={inputClass}
                aria-label="Trade day"
              >
                {allowedDays.map((day) => (
                  <option key={day} value={day}>
                    {day}
                  </option>
                ))}
              </select>
            </div>
          </Field>

          <Field label="Trading Session">
            <select
              name="session"
              value={form.session}
              onChange={handleChange}
              className={inputClass}
            >
              <option value="Asian">Asian Session</option>
              <option value="London">London Session</option>
              <option value="New York">New York Session</option>
              <option value="London/New York">
                London / New York Overlap
              </option>
              <option value="Other">Other</option>
            </select>
          </Field>
        </FormSection>

        <FormSection
          title="Price Information"
          description={
            form.tradeStatus === "Open"
              ? "Record your entry and planned price levels. You can add the exit price when you close the trade."
              : "Record the prices at which you entered and exited the market."
          }
          icon={TrendingUp}
        >
          <Field label="Entry Price">
            <input
              type="number"
              name="entryPrice"
              value={form.entryPrice}
              onChange={handleChange}
              placeholder="e.g. 1.08500"
              min="0.00000001"
              step="any"
              required
              className={inputClass}
            />
          </Field>

          {form.tradeStatus === "Closed" && (
            <Field label="Exit Price">
              <input
                type="number"
                name="exitPrice"
                value={form.exitPrice}
                onChange={handleChange}
                placeholder="e.g. 1.08900"
                min="0.00000001"
                step="any"
                required
                className={inputClass}
              />
            </Field>
          )}

          <Field label="Stop Loss (Optional)">
            <input
              type="number"
              name="stopLoss"
              value={form.stopLoss}
              onChange={handleChange}
              placeholder="Enter stop loss price"
              min="0.00000001"
              step="any"
              className={inputClass}
            />
          </Field>

          <Field label="Take Profit (Optional)">
            <input
              type="number"
              name="takeProfit"
              value={form.takeProfit}
              onChange={handleChange}
              placeholder="Enter take profit price"
              min="0.00000001"
              step="any"
              className={inputClass}
            />
          </Field>
        </FormSection>

        <FormSection
          title="Position and Trade Result"
          description="Add your position size and the actual financial result."
          icon={DollarSign}
        >
          <Field
            label="Lot Size"
            hint="Minimum lot size: 0.01"
          >
            <input
              type="number"
              name="lotSize"
              value={form.lotSize}
              onChange={handleChange}
              min="0.01"
              step="0.01"
              required
              className={inputClass}
            />
          </Field>

          {form.tradeStatus === "Closed" ? (
            <Field
              label="Profit / Loss (USD)"
              hint="Enter a positive number for profit and a negative number for loss."
            >
              <input
                type="number"
                name="profitLoss"
                value={form.profitLoss}
                onChange={handleChange}
                placeholder="e.g. 125.50 or -45.00"
                step="0.01"
                required
                className={inputClass}
              />
            </Field>
          ) : (
            <div className="flex items-center rounded-xl border border-blue-500/20 bg-blue-500/5 p-4 text-sm text-blue-300 sm:col-span-1">
              This position is still open. Exit price and realized profit/loss
              will be recorded when you close it.
            </div>
          )}

          <Field
            label="Trading Strategy"
            hint="Choose one of your saved strategies or enter a custom strategy."
          >
            <select
              value={selectedStrategyId}
              onChange={(event) => {
                setSelectedStrategyId(event.target.value);
                setCustomStrategy("");
              }}
              className={inputClass}
              disabled={strategiesLoading}
            >
              <option value="">
                {strategiesLoading
                  ? "Loading your strategies..."
                  : "Select a saved strategy (optional)"}
              </option>

              {strategies.map((item) => (
                <option key={item._id} value={item._id}>
                  {item.name}
                </option>
              ))}
            </select>

            {!strategiesLoading && strategies.length === 0 && (
              <p className="text-xs text-amber-400">
                You have no active saved strategies. You can create one
                from the Strategies page or enter a custom strategy below.
              </p>
            )}

            <input
              type="text"
              value={customStrategy}
              onChange={(event) => {
                setCustomStrategy(event.target.value);
                setSelectedStrategyId("");
              }}
              placeholder="Or enter your own strategy"
              className={inputClass}
            />
          </Field>
        </FormSection>

        <FormSection
          title="Trading Journal"
          description="Write down your thinking and what you learned from this trade."
          icon={CalendarDays}
        >
          <div className="sm:col-span-2">
            <Field label="Why Did You Enter This Trade?">
              <textarea
                name="entryReason"
                value={form.entryReason}
                onChange={handleChange}
                rows={3}
                placeholder="Describe the market setup and why you entered..."
                className={inputClass}
              />
            </Field>
          </div>

          <div className="sm:col-span-2">
            <Field label="Trade Notes">
              <textarea
                name="tradeNotes"
                value={form.tradeNotes}
                onChange={handleChange}
                rows={3}
                placeholder="How did the trade develop? Did you follow your plan?"
                className={inputClass}
              />
            </Field>
          </div>

          <div className="sm:col-span-2">
            <Field label="Lessons Learned">
              <textarea
                name="lessons"
                value={form.lessons}
                onChange={handleChange}
                rows={3}
                placeholder="What did you learn? What would you improve next time?"
                className={inputClass}
              />
            </Field>
          </div>
        </FormSection>

        {message && (
          <div
            className={`flex items-start gap-3 rounded-xl border p-4 text-sm ${
              isSuccessMessage
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                : "border-red-500/30 bg-red-500/10 text-red-300"
            }`}
          >
            {isSuccessMessage ? (
              <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
            ) : (
              <Info size={19} className="mt-0.5 shrink-0" />
            )}

            {message}
          </div>
        )}

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Link
            to="/trades"
            className="rounded-xl border border-slate-700 px-6 py-3 text-center text-sm font-semibold text-slate-300 transition hover:bg-slate-800"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={
              saving ||
              accountsLoading ||
              accounts.length === 0
            }
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Save size={18} />
            {saving
              ? "Saving Trade..."
              : form.tradeStatus === "Open"
                ? "Save Open Trade"
                : "Save Closed Trade"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default AddTrade;
