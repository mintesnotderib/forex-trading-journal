
import { useEffect, useMemo, useState } from "react";

import {
  Plus,
  Wallet,
  Search,
  Pencil,
  Archive,
  ArchiveRestore,
  X,
  LoaderCircle,
  Save,
  Building2,
  CircleDollarSign,
  Activity,
  AlertCircle,
} from "lucide-react";

import api from "../services/api";

const initialForm = {
  accountName: "",
  broker: "",
  accountType: "Demo",
  currency: "USD",
  startingBalance: "",
  description: "",
};

const currencies = [
  "USD",
  "EUR",
  "GBP",
  "JPY",
  "AUD",
  "CAD",
  "CHF",
  "NZD",
];

function formatBalance(amount, currency) {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(Number(amount || 0));
  } catch {
    return `${currency} ${Number(amount || 0).toFixed(2)}`;
  }
}

function Accounts() {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const [showForm, setShowForm] = useState(false);
  const [editingAccount, setEditingAccount] = useState(null);

  const [formData, setFormData] = useState(initialForm);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Load the logged-in user's accounts
  const fetchAccounts = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/accounts");

      if (response.data.success) {
        setAccounts(response.data.accounts || []);
      } else {
        setError("Unable to load your trading accounts.");
      }
    } catch (err) {
      console.error("Load accounts error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load trading accounts. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAccounts();
  }, []);

  // Account counts
  const activeCount = accounts.filter(
    (account) => account.status === "Active"
  ).length;

  const archivedCount = accounts.filter(
    (account) => account.status === "Archived"
  ).length;

  // Search and filter accounts
  const filteredAccounts = useMemo(() => {
    return accounts.filter((account) => {
      const matchesFilter =
        filter === "All" || account.status === filter;

      const searchText = search.trim().toLowerCase();

      const matchesSearch =
        !searchText ||
        account.accountName?.toLowerCase().includes(searchText) ||
        account.broker?.toLowerCase().includes(searchText) ||
        account.accountType?.toLowerCase().includes(searchText);

      return matchesFilter && matchesSearch;
    });
  }, [accounts, filter, search]);

  // Open the create form
  const openCreateForm = () => {
    setEditingAccount(null);
    setFormData(initialForm);
    setError("");
    setMessage("");
    setShowForm(true);
  };

  // Open the edit form
  const openEditForm = (account) => {
    setEditingAccount(account);

    setFormData({
      accountName: account.accountName || "",
      broker: account.broker || "",
      accountType: account.accountType || "Demo",
      currency: account.currency || "USD",
      startingBalance: String(account.startingBalance ?? ""),
      description: account.description || "",
    });

    setError("");
    setMessage("");
    setShowForm(true);
  };

  // Close the form
  const closeForm = () => {
    if (saving) return;

    setShowForm(false);
    setEditingAccount(null);
    setFormData(initialForm);
    setError("");
  };

  // Handle form changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
    setMessage("");
  };

  // Create or update an account
  const handleSubmit = async (e) => {
    e.preventDefault();

    setSaving(true);
    setError("");
    setMessage("");

    const accountData = {
      ...formData,
      accountName: formData.accountName.trim(),
      broker: formData.broker.trim(),
      startingBalance: Number(formData.startingBalance),
      description: formData.description.trim(),
    };

    try {
      let response;

      if (editingAccount) {
        response = await api.put(
          `/accounts/${editingAccount._id}`,
          accountData
        );

        setAccounts((previous) =>
          previous.map((account) =>
            account._id === editingAccount._id
              ? response.data.account
              : account
          )
        );

        setMessage("Trading account updated successfully.");
      } else {
        response = await api.post("/accounts", accountData);

        setAccounts((previous) => [
          response.data.account,
          ...previous,
        ]);

        setMessage("Trading account created successfully.");
      }

      setShowForm(false);
      setEditingAccount(null);
      setFormData(initialForm);
    } catch (err) {
      console.error("Save account error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to save the trading account."
      );
    } finally {
      setSaving(false);
    }
  };

  // Archive or restore an account
  const handleStatusChange = async (account) => {
    const nextStatus =
      account.status === "Active" ? "Archived" : "Active";

    const confirmed = window.confirm(
      nextStatus === "Archived"
        ? `Archive "${account.accountName}"?`
        : `Restore "${account.accountName}"?`
    );

    if (!confirmed) return;

    setError("");
    setMessage("");

    try {
      const response = await api.put(
        `/accounts/${account._id}`,
        { status: nextStatus }
      );

      setAccounts((previous) =>
        previous.map((item) =>
          item._id === account._id
            ? response.data.account
            : item
        )
      );

      setMessage(
        nextStatus === "Archived"
          ? "Account archived successfully."
          : "Account restored successfully."
      );
    } catch (err) {
      console.error("Account status error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to update account status."
      );
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-7">

      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-emerald-500/10 p-3">
              <Wallet
                size={25}
                className="text-emerald-400"
              />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-white">
                Trading Accounts
              </h1>

              <p className="mt-1 text-sm text-slate-400">
                Manage your Demo, Live, and Prop Firm accounts.
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={openCreateForm}
          className="flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
        >
          <Plus size={19} />
          Add Account
        </button>
      </div>

      {/* Success message */}
      {message && (
        <div
          role="status"
          className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm text-emerald-400"
        >
          {message}
        </div>
      )}

      {/* Error message */}
      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400"
        >
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      {/* Account summary */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-400">
                Active Accounts
              </p>

              <p className="mt-2 text-3xl font-bold text-white">
                {activeCount}
              </p>
            </div>

            <div className="rounded-xl bg-emerald-500/10 p-3">
              <Activity
                size={23}
                className="text-emerald-400"
              />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-400">
                Archived Accounts
              </p>

              <p className="mt-2 text-3xl font-bold text-white">
                {archivedCount}
              </p>
            </div>

            <div className="rounded-xl bg-amber-500/10 p-3">
              <Archive
                size={23}
                className="text-amber-400"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Search and filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
          />

          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search accounts or brokers..."
            className="w-full rounded-xl border border-slate-700 bg-slate-950 py-3 pl-10 pr-4 text-sm text-white outline-none transition focus:border-emerald-500"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {["All", "Active", "Archived"].map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setFilter(item)}
              className={`rounded-lg px-4 py-2.5 text-sm font-medium transition ${
                filter === item
                  ? "bg-emerald-500 text-slate-950"
                  : "border border-slate-700 text-slate-400 hover:bg-slate-800 hover:text-white"
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {/* Accounts list */}
      {loading ? (
        <div className="flex min-h-64 items-center justify-center">
          <div className="text-center">
            <LoaderCircle
              size={34}
              className="mx-auto animate-spin text-emerald-400"
            />

            <p className="mt-3 text-sm text-slate-400">
              Loading your accounts...
            </p>
          </div>
        </div>
      ) : filteredAccounts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/50 px-6 py-14 text-center">
          <Wallet
            size={40}
            className="mx-auto text-slate-500"
          />

          <h2 className="mt-4 text-lg font-semibold text-white">
            {accounts.length === 0
              ? "No trading accounts yet"
              : "No accounts found"}
          </h2>

          <p className="mt-2 text-sm text-slate-400">
            {accounts.length === 0
              ? "Create your first trading account to get started."
              : "Try another search or change the account filter."}
          </p>

          {accounts.length === 0 && (
            <button
              type="button"
              onClick={openCreateForm}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
            >
              <Plus size={18} />
              Create Account
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredAccounts.map((account) => (
            <article
              key={account._id}
              className="rounded-2xl border border-slate-800 bg-slate-900 p-5 transition hover:border-slate-700"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="rounded-xl bg-emerald-500/10 p-3">
                    <Wallet
                      size={22}
                      className="text-emerald-400"
                    />
                  </div>

                  <div className="min-w-0">
                    <h2 className="truncate font-semibold text-white">
                      {account.accountName}
                    </h2>

                    <p className="mt-1 truncate text-xs text-slate-500">
                      {account.broker || "No broker specified"}
                    </p>
                  </div>
                </div>

                <span
                  className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${
                    account.status === "Active"
                      ? "bg-emerald-500/10 text-emerald-400"
                      : "bg-amber-500/10 text-amber-400"
                  }`}
                >
                  {account.status}
                </span>
              </div>

              <div className="mt-6 rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                <p className="text-xs text-slate-500">
                  Starting Balance
                </p>

                <div className="mt-2 flex items-center gap-2">
                  <CircleDollarSign
                    size={19}
                    className="text-emerald-400"
                  />

                  <p className="text-2xl font-bold text-white">
                    {formatBalance(
                      account.startingBalance,
                      account.currency
                    )}
                  </p>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div>
                  <p className="text-xs text-slate-500">
                    Account Type
                  </p>

                  <p className="mt-1 text-sm font-medium text-slate-300">
                    {account.accountType}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">
                    Currency
                  </p>

                  <p className="mt-1 text-sm font-medium text-slate-300">
                    {account.currency}
                  </p>
                </div>
              </div>

              {account.description && (
                <p className="mt-4 border-t border-slate-800 pt-4 text-sm leading-6 text-slate-400">
                  {account.description}
                </p>
              )}

              <div className="mt-5 flex items-center gap-2 border-t border-slate-800 pt-4">
                <button
                  type="button"
                  onClick={() => openEditForm(account)}
                  className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-slate-700 px-3 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-slate-800 hover:text-white"
                >
                  <Pencil size={16} />
                  Edit
                </button>

                <button
                  type="button"
                  onClick={() => handleStatusChange(account)}
                  className={`flex flex-1 items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-medium transition ${
                    account.status === "Active"
                      ? "border-amber-500/20 text-amber-400 hover:bg-amber-500/10"
                      : "border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/10"
                  }`}
                >
                  {account.status === "Active" ? (
                    <>
                      <Archive size={16} />
                      Archive
                    </>
                  ) : (
                    <>
                      <ArchiveRestore size={16} />
                      Restore
                    </>
                  )}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Create and edit account modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-xl rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl">

            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-white">
                  {editingAccount
                    ? "Edit Trading Account"
                    : "Create Trading Account"}
                </h2>

                <p className="mt-1 text-sm text-slate-400">
                  Enter your trading account information.
                </p>
              </div>

              <button
                type="button"
                onClick={closeForm}
                disabled={saving}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white"
                aria-label="Close form"
              >
                <X size={21} />
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="space-y-4"
            >
              {/* Account name */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Account Name *
                </label>

                <input
                  type="text"
                  name="accountName"
                  value={formData.accountName}
                  onChange={handleChange}
                  minLength={2}
                  maxLength={50}
                  required
                  placeholder="Example: My FTMO Account"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white outline-none focus:border-emerald-500"
                />
              </div>

              {/* Broker */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Broker or Prop Firm
                </label>

                <div className="relative">
                  <Building2
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
                  />

                  <input
                    type="text"
                    name="broker"
                    value={formData.broker}
                    onChange={handleChange}
                    maxLength={60}
                    placeholder="Example: FTMO, IC Markets"
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 py-3 pl-10 pr-4 text-sm text-white outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              {/* Account type and currency */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-300">
                    Account Type *
                  </label>

                  <select
                    name="accountType"
                    value={formData.accountType}
                    onChange={handleChange}
                    required
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white outline-none focus:border-emerald-500"
                  >
                    <option value="Demo">Demo</option>
                    <option value="Live">Live</option>
                    <option value="Prop Firm">Prop Firm</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-300">
                    Currency *
                  </label>

                  <select
                    name="currency"
                    value={formData.currency}
                    onChange={handleChange}
                    required
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white outline-none focus:border-emerald-500"
                  >
                    {currencies.map((currency) => (
                      <option key={currency} value={currency}>
                        {currency}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Starting balance */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Starting Balance *
                </label>

                <input
                  type="number"
                  name="startingBalance"
                  value={formData.startingBalance}
                  onChange={handleChange}
                  min="0"
                  step="any"
                  required
                  placeholder="Example: 10000"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white outline-none focus:border-emerald-500"
                />
              </div>

              {/* Description */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Description
                </label>

                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  maxLength={500}
                  rows={3}
                  placeholder="Optional notes about this account..."
                  className="w-full resize-none rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white outline-none focus:border-emerald-500"
                />
              </div>

              {/* Form error */}
              {error && (
                <div
                  role="alert"
                  className="rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400"
                >
                  {error}
                </div>
              )}

              {/* Buttons */}
              <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeForm}
                  disabled={saving}
                  className="rounded-xl border border-slate-700 px-5 py-3 text-sm font-medium text-slate-300 transition hover:bg-slate-800"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? (
                    <>
                      <LoaderCircle
                        size={18}
                        className="animate-spin"
                      />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save size={18} />
                      {editingAccount
                        ? "Save Changes"
                        : "Create Account"}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Accounts;
