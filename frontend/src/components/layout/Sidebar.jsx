
import { NavLink } from "react-router-dom";

import {
  LayoutDashboard,
  ArrowLeftRight,
  BookOpen,
  Target,
  ChartNoAxesCombined,
  CalendarDays,
  Settings,
  TrendingUp,
  Wallet,
  X,
  UserRound,
} from "lucide-react";

// Navigation menu items
const menuItems = [
  {
    name: "Dashboard",
    icon: LayoutDashboard,
    path: "/dashboard",
  },
  {
    name: "Trades",
    icon: ArrowLeftRight,
    path: "/trades",
  },
  {
    name: "Accounts",
    icon: Wallet,
    path: "/accounts",
  },
  {
    name: "Journal",
    icon: BookOpen,
    path: "/journal",
  },
  {
    name: "Strategies",
    icon: Target,
    path: "/strategies",
  },
  {
    name: "Analytics",
    icon: ChartNoAxesCombined,
    path: "/analytics",
  },
  {
    name: "Calendar",
    icon: CalendarDays,
    path: "/calendar",
  },
  {
  name: "About Us",
  icon: UserRound,
  path: "/about",
},
];

function Sidebar({ onClose }) {
  return (
    <aside className="flex h-screen w-64 flex-col border-r border-slate-800 bg-slate-900">

      {/* Logo and application name */}
      <div className="flex h-20 items-center justify-between border-b border-slate-800 px-6">

        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-emerald-500 p-2">
            <TrendingUp
              size={22}
              className="text-slate-950"
            />
          </div>

          <div>
            <h1 className="text-lg font-bold tracking-tight text-white">
              TradeJournal
            </h1>

            <p className="text-xs text-slate-500">
              Trading performance
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close navigation"
          className="text-slate-400 hover:text-white lg:hidden"
        >
          <X size={20} />
        </button>
      </div>

      {/* Navigation menu */}
      <nav className="flex-1 overflow-y-auto px-4 py-7">

        <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
          Workspace
        </p>

        <div className="space-y-1.5">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.name}
                to={item.path}
                end={item.path === "/dashboard"}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex w-full items-center gap-3 rounded-lg border px-3 py-3 text-sm font-medium transition-all ${
                    isActive
                      ? "border-emerald-500/10 bg-emerald-500/10 text-emerald-400"
                      : "border-transparent text-slate-400 hover:bg-slate-800 hover:text-white"
                  }`
                }
              >
                <Icon size={19} strokeWidth={1.8} />
                {item.name}
              </NavLink>
            );
          })}
        </div>
      </nav>

      {/* Bottom section */}
      <div className="border-t border-slate-800 p-4">

        <NavLink
          to="/settings"
          onClick={onClose}
          className={({ isActive }) =>
            `flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm transition ${
              isActive
                ? "bg-emerald-500/10 text-emerald-400"
                : "text-slate-400 hover:bg-slate-800 hover:text-white"
            }`
          }
        >
          <Settings size={19} />
          Settings
        </NavLink>

        <div className="mt-5 rounded-xl border border-slate-700/60 bg-slate-800/70 p-4">
          <p className="text-sm font-semibold text-white">
            Trade with discipline.
          </p>

          <p className="mt-1 text-xs leading-5 text-slate-500">
            Analyze every decision. Improve every day.
          </p>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
