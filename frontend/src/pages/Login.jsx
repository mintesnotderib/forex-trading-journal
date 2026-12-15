
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Activity,
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!formData.email.trim() || !formData.password) {
      setError("Please enter your email and password.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      await login({
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
      });

      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to sign in. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#070B14] text-slate-100">
      <div className="grid min-h-screen lg:grid-cols-2">

        {/* LEFT: Brand section */}
        <section className="relative hidden overflow-hidden border-r border-white/[0.06] bg-[#0A1020] p-12 lg:flex lg:flex-col lg:justify-between xl:p-16">

          <div className="absolute -left-40 top-20 h-96 w-96 rounded-full bg-emerald-500/[0.08] blur-[120px]" />
          <div className="absolute -bottom-40 right-0 h-96 w-96 rounded-full bg-blue-500/[0.08] blur-[120px]" />

          <div className="relative z-10 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-400 text-slate-950 shadow-lg shadow-emerald-500/20">
              <Activity size={23} strokeWidth={2.5} />
            </div>

            <div>
              <h1 className="text-lg font-bold tracking-tight text-white">
                Trade<span className="text-emerald-400">Journal</span>
              </h1>
              <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-slate-500">
                Trade with discipline
              </p>
            </div>
          </div>

          <div className="relative z-10 max-w-xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/[0.07] px-3 py-1.5 text-xs font-medium text-emerald-300">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              Welcome back, trader
            </div>

            <h2 className="text-4xl font-bold leading-[1.15] tracking-tight text-white xl:text-5xl">
              Your progress
              <br />
              <span className="text-emerald-400">
                starts with discipline.
              </span>
            </h2>

            <p className="mt-6 max-w-md text-base leading-7 text-slate-400">
              Review your trading decisions, track your
              performance, and keep improving every day.
              Your trading journey continues here.
            </p>

            <div className="mt-12 space-y-6">
              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.04] text-emerald-400">
                  <TrendingUp size={20} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-white">
                    Understand your performance
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    See your trading results and progress clearly.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.04] text-emerald-400">
                  <Activity size={20} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-white">
                    Build consistent habits
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Learn from every trade you record.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.04] text-emerald-400">
                  <ShieldCheck size={20} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-white">
                    Your private trading space
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Access your own trading records securely.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="relative z-10 flex items-center justify-between text-xs text-slate-600">
            <span>© 2026 TradeJournal</span>
            <span>Built for disciplined traders</span>
          </div>
        </section>

        {/* RIGHT: Login form */}
        <section className="flex items-center justify-center px-5 py-10 sm:px-10 lg:px-12 xl:px-20">

          <div className="w-full max-w-md">

            {/* Mobile logo */}
            <div className="mb-12 flex items-center gap-3 lg:hidden">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-400 text-slate-950">
                <Activity size={22} />
              </div>

              <h1 className="text-lg font-bold text-white">
                Trade<span className="text-emerald-400">Journal</span>
              </h1>
            </div>

            <div className="mb-9">
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-emerald-400">
                Welcome back
              </p>

              <h2 className="text-3xl font-bold tracking-tight text-white">
                Sign in to your account
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-400">
                Enter your details to access your trading journal.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">

              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-medium text-slate-300"
                >
                  Email address
                </label>

                <div className="relative">
                  <Mail
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                  />

                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className="w-full rounded-xl border border-slate-800 bg-[#0C1322] py-3.5 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-emerald-400/60 focus:ring-2 focus:ring-emerald-400/10"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label
                    htmlFor="password"
                    className="block text-sm font-medium text-slate-300"
                  >
                    Password
                  </label>

                  <span className="text-xs text-slate-500">
                    Forgot password? Coming soon
                  </span>
                </div>

                <div className="relative">
                  <LockKeyhole
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                  />

                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    className="w-full rounded-xl border border-slate-800 bg-[#0C1322] py-3.5 pl-11 pr-12 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-emerald-400/60 focus:ring-2 focus:ring-emerald-400/10"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 transition hover:text-white"
                  >
                    {showPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>
              </div>

              {/* Error */}
              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-rose-500/20 bg-rose-500/[0.08] px-4 py-3 text-sm text-rose-300"
                >
                  {error}
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="group flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-400 py-3.5 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/10 transition hover:bg-emerald-300 hover:shadow-emerald-500/20 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-950/30 border-t-slate-950" />
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign in
                    <ArrowRight
                      size={18}
                      className="transition group-hover:translate-x-1"
                    />
                  </>
                )}
              </button>
            </form>

            <div className="mt-8 text-center text-sm text-slate-500">
              Don't have an account?{" "}
              <Link
                to="/signup"
                className="font-semibold text-emerald-400 transition hover:text-emerald-300"
              >
                Create account
              </Link>
            </div>

            <p className="mt-10 text-center text-xs leading-5 text-slate-600">
              Keep your password private. Your trading records
              should only be accessible through your account.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Login;
