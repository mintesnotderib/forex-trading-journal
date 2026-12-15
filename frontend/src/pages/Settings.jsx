
import { useEffect, useState } from "react";

import {
  UserRound,
  Mail,
  Save,
  ShieldCheck,
  LoaderCircle,
  Settings as SettingsIcon,
  Sun,
  Moon,
  Check,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import api from "../services/api";

function Settings() {
  const { user, updateUser } = useAuth();
  const { theme, setTheme } = useTheme();

  const [formData, setFormData] = useState({
    name: user?.name || "",
    email: user?.email || "",
  });

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Keep form synchronized with the logged-in user
  useEffect(() => {
    setFormData({
      name: user?.name || "",
      email: user?.email || "",
    });
  }, [user]);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setMessage("");
    setError("");
  };

  // Update profile
  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");
    setSaving(true);

    try {
      const response = await api.patch("/auth/me", {
        name: formData.name,
        email: formData.email,
      });

      if (response.data.success && response.data.user) {
        updateUser(response.data.user);

        setMessage(
          "Your profile was updated successfully."
        );
      } else {
        setError(
          "The server did not confirm the profile update."
        );
      }
    } catch (err) {
      console.error("Profile update error:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to update your profile."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8">

      {/* Page heading */}
      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-emerald-500/10 p-3">
          <SettingsIcon
            size={24}
            className="text-emerald-400"
          />
        </div>

        <div>
          <h1 className="text-2xl font-bold text-white">
            Settings
          </h1>

          <p className="mt-1 text-sm text-slate-400">
            Manage your account information and preferences.
          </p>
        </div>
      </div>

      {/* Appearance settings */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">

        <div className="mb-6 flex items-center gap-3">
          {theme === "dark" ? (
            <Moon
              size={22}
              className="text-emerald-400"
            />
          ) : (
            <Sun
              size={22}
              className="text-amber-500"
            />
          )}

          <div>
            <h2 className="font-semibold text-white">
              Appearance
            </h2>

            <p className="text-sm text-slate-500">
              Choose your preferred application theme.
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">

          {/* Dark mode */}
          <button
            type="button"
            onClick={() => setTheme("dark")}
            aria-pressed={theme === "dark"}
            className={`rounded-xl border p-4 text-left transition ${
              theme === "dark"
                ? "border-emerald-500 bg-emerald-500/10"
                : "border-slate-700 hover:border-slate-500"
            }`}
          >
            <div className="mb-4 flex items-center justify-between">
              <Moon
                size={22}
                className="text-emerald-400"
              />

              {theme === "dark" && (
                <span className="flex items-center gap-1 text-xs font-semibold text-emerald-400">
                  <Check size={14} />
                  Selected
                </span>
              )}
            </div>

            <div className="mb-4 rounded-lg border border-slate-700 bg-slate-950 p-4">
              <div className="mb-3 flex gap-2">
                <div className="h-3 w-3 rounded-full bg-emerald-500" />
                <div className="h-3 w-3 rounded-full bg-slate-600" />
                <div className="h-3 w-3 rounded-full bg-slate-600" />
              </div>

              <div className="mb-2 h-2 w-1/2 rounded bg-slate-600" />
              <div className="mb-3 h-2 w-3/4 rounded bg-slate-700" />

              <div className="h-12 rounded-lg bg-slate-800" />
            </div>

            <h3 className="font-semibold text-white">
              Dark Mode
            </h3>

            <p className="mt-1 text-xs text-slate-400">
              A dark appearance for comfortable viewing.
            </p>
          </button>

          {/* Light mode */}
          <button
            type="button"
            onClick={() => setTheme("light")}
            aria-pressed={theme === "light"}
            className={`rounded-xl border p-4 text-left transition ${
              theme === "light"
                ? "border-emerald-500 bg-emerald-500/10"
                : "border-slate-700 hover:border-slate-500"
            }`}
          >
            <div className="mb-4 flex items-center justify-between">
              <Sun
                size={22}
                className="text-amber-500"
              />

              {theme === "light" && (
                <span className="flex items-center gap-1 text-xs font-semibold text-emerald-500">
                  <Check size={14} />
                  Selected
                </span>
              )}
            </div>

            <div className="mb-4 rounded-lg border border-slate-200 bg-white p-4">
              <div className="mb-3 flex gap-2">
                <div className="h-3 w-3 rounded-full bg-emerald-500" />
                <div className="h-3 w-3 rounded-full bg-slate-300" />
                <div className="h-3 w-3 rounded-full bg-slate-300" />
              </div>

              <div className="mb-2 h-2 w-1/2 rounded bg-slate-300" />
              <div className="mb-3 h-2 w-3/4 rounded bg-slate-200" />

              <div className="h-12 rounded-lg bg-slate-100" />
            </div>

            <h3 className="font-semibold text-white">
              Light Mode
            </h3>

            <p className="mt-1 text-xs text-slate-400">
              A bright and clean appearance.
            </p>
          </button>

        </div>

        <p className="mt-4 text-xs text-slate-500">
          Your theme preference is saved automatically.
        </p>
      </section>

      {/* Personal information */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">

        <div className="mb-6 flex items-center gap-3">
          <UserRound
            size={21}
            className="text-emerald-400"
          />

          <div>
            <h2 className="font-semibold text-white">
              Personal Information
            </h2>

            <p className="text-sm text-slate-500">
              Update your name and email address.
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-5"
        >

          {/* Full name */}
          <div>
            <label
              htmlFor="name"
              className="mb-2 block text-sm font-medium text-slate-300"
            >
              Full Name
            </label>

            <div className="relative">
              <UserRound
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
              />

              <input
                id="name"
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                minLength={2}
                maxLength={60}
                required
                className="w-full rounded-xl border border-slate-700 bg-slate-950 py-3 pl-10 pr-4 text-white outline-none transition focus:border-emerald-500"
                placeholder="Enter your full name"
              />
            </div>
          </div>

          {/* Email */}
          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-medium text-slate-300"
            >
              Email Address
            </label>

            <div className="relative">
              <Mail
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
              />

              <input
                id="email"
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                className="w-full rounded-xl border border-slate-700 bg-slate-950 py-3 pl-10 pr-4 text-white outline-none transition focus:border-emerald-500"
                placeholder="Enter your email"
              />
            </div>
          </div>

          {/* Success message */}
          {message && (
            <div
              role="status"
              className="rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-3 text-sm text-emerald-400"
            >
              {message}
            </div>
          )}

          {/* Error message */}
          {error && (
            <div
              role="alert"
              className="rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400"
            >
              {error}
            </div>
          )}

          {/* Save button */}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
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
                  Save Changes
                </>
              )}
            </button>
          </div>

        </form>
      </section>

      {/* Account security */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">

        <div className="flex items-start gap-4">
          <div className="rounded-xl bg-blue-500/10 p-3">
            <ShieldCheck
              size={23}
              className="text-blue-400"
            />
          </div>

          <div>
            <h2 className="font-semibold text-white">
              Account Security
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-400">
              Your account is protected using password hashing
              and JWT authentication. Password changing and
              additional security options are not available here yet.
            </p>
          </div>
        </div>

      </section>

    </div>
  );
}

export default Settings;
