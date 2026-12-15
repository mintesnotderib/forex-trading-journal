
import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import {
  Menu,
  Search,
  X,
  UserRound,
  LogOut,
  LoaderCircle,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";

const pageTitles = {
  "/dashboard": "Dashboard",
  "/trades": "My Trades",
  "/trades/new": "Add New Trade",
  "/journal": "Trading Journal",
  "/strategies": "My Strategies",
  "/analytics": "Trading Analytics",
  "/calendar": "Trading Calendar",
  "/settings": "Settings",
};

// Get arrays from different possible API response formats
const extractItems = (response, key) => {
  const data = response?.data;

  if (Array.isArray(data)) {
    return data;
  }

  if (Array.isArray(data?.[key])) {
    return data[key];
  }

  if (Array.isArray(data?.data?.[key])) {
    return data.data[key];
  }

  if (Array.isArray(data?.data)) {
    return data.data;
  }

  return [];
};

function Navbar({ onMenuClick }) {
  const location = useLocation();
  const navigate = useNavigate();

  const { user, logout } = useAuth();

  const searchContainerRef = useRef(null);

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const [trades, setTrades] = useState([]);
  const [strategies, setStrategies] = useState([]);

  const [searchLoading, setSearchLoading] = useState(false);
  const [searchLoaded, setSearchLoaded] = useState(false);
  const [searchError, setSearchError] = useState("");

  const pageTitle =
    pageTitles[location.pathname] || "TradeJournal";

  // Handle profile picture (string or object)
  const profileImage =
    typeof user?.profilePicture === "string"
      ? user.profilePicture
      : user?.profilePicture?.url;

  // Logout
  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  // Open or close search
  const handleSearchToggle = () => {
    if (searchOpen) {
      setSearchOpen(false);
      setSearchQuery("");
    } else {
      setSearchOpen(true);
    }
  };

  // Close search and clear input
  const closeSearch = () => {
    setSearchOpen(false);
    setSearchQuery("");
  };

  // Load trades and strategies when search opens
  useEffect(() => {
    if (!searchOpen || searchLoaded) {
      return;
    }

    let isActive = true;

    const loadSearchData = async () => {
      setSearchLoading(true);
      setSearchError("");

      const [tradesResult, strategiesResult] =
        await Promise.allSettled([
          api.get("/trades"),
          api.get("/strategies"),
        ]);

      if (!isActive) {
        return;
      }

      if (tradesResult.status === "fulfilled") {
        setTrades(
          extractItems(tradesResult.value, "trades")
        );
      }

      if (strategiesResult.status === "fulfilled") {
        setStrategies(
          extractItems(strategiesResult.value, "strategies")
        );
      }

      if (
        tradesResult.status === "rejected" &&
        strategiesResult.status === "rejected"
      ) {
        setSearchError(
          "Unable to load search results. Please try again."
        );
      }

      setSearchLoaded(true);
      setSearchLoading(false);
    };

    loadSearchData();

    return () => {
      isActive = false;
    };
  }, [searchOpen, searchLoaded]);

  // Close search when clicking outside
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target)
      ) {
        setSearchOpen(false);
        setSearchQuery("");
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener(
        "mousedown",
        handleOutsideClick
      );
    };
  }, []);

  // Search keyboard shortcut
  const handleSearchKeyDown = (event) => {
    if (event.key === "Escape") {
      closeSearch();
    }
  };

  // Filter trades and strategies
  const { filteredTrades, filteredStrategies } = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    if (!query) {
      return {
        filteredTrades: [],
        filteredStrategies: [],
      };
    }

    const matchingTrades = trades
      .filter((trade) =>
        JSON.stringify(trade)
          .toLowerCase()
          .includes(query)
      )
      .slice(0, 5);

    const matchingStrategies = strategies
      .filter((strategy) =>
        JSON.stringify(strategy)
          .toLowerCase()
          .includes(query)
      )
      .slice(0, 5);

    return {
      filteredTrades: matchingTrades,
      filteredStrategies: matchingStrategies,
    };
  }, [searchQuery, trades, strategies]);

  // Navigate to a selected search result
  const openSearchResult = (path) => {
    navigate(path);
    closeSearch();
  };

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-800 bg-slate-950/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">

      {/* Left side: menu and page title */}
      <div className="flex items-center gap-4">

        <button
          type="button"
          onClick={onMenuClick}
          className="text-slate-400 transition hover:text-white lg:hidden"
          aria-label="Open sidebar"
        >
          <Menu size={23} />
        </button>

        <div>
          <h2 className="text-lg font-semibold text-white sm:text-xl">
            {pageTitle}
          </h2>

          <p className="hidden text-xs text-slate-500 sm:block">
            Manage your trading activities
          </p>
        </div>

      </div>

      {/* Right side */}
      <div className="flex items-center gap-3">

        {/* Search */}
        <div
          ref={searchContainerRef}
          className="relative"
        >
          <button
            type="button"
            onClick={handleSearchToggle}
            className={`rounded-xl p-2.5 transition ${
              searchOpen
                ? "bg-emerald-500/10 text-emerald-400"
                : "text-slate-400 hover:bg-slate-800 hover:text-white"
            }`}
            aria-label="Search trades and strategies"
            aria-expanded={searchOpen}
          >
            {searchOpen ? (
              <X size={19} />
            ) : (
              <Search size={19} />
            )}
          </button>

          {/* Search dropdown */}
          {searchOpen && (
            <div className="absolute right-0 top-full z-50 mt-3 w-[min(90vw,420px)] overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl">

              {/* Search input */}
              <div className="border-b border-slate-800 p-4">
                <div className="relative">
                  <Search
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
                  />

                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(event) =>
                      setSearchQuery(event.target.value)
                    }
                    onKeyDown={handleSearchKeyDown}
                    placeholder="Search trades or strategies..."
                    autoFocus
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 py-3 pl-10 pr-4 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-emerald-500"
                  />
                </div>

                <p className="mt-2 text-xs text-slate-500">
                  Search by currency pair, direction, strategy,
                  notes, or other trade information.
                </p>
              </div>

              {/* Search results */}
              <div className="max-h-[420px] overflow-y-auto p-3">

                {searchLoading && (
                  <div className="flex items-center justify-center gap-2 py-8 text-sm text-slate-400">
                    <LoaderCircle
                      size={18}
                      className="animate-spin"
                    />
                    Loading your data...
                  </div>
                )}

                {!searchLoading && searchError && (
                  <div className="py-6 text-center">
                    <p className="text-sm text-red-400">
                      {searchError}
                    </p>

                    <button
                      type="button"
                      onClick={() => {
                        setSearchLoaded(false);
                        setSearchError("");
                      }}
                      className="mt-3 text-sm font-medium text-emerald-400 hover:text-emerald-300"
                    >
                      Try again
                    </button>
                  </div>
                )}

                {!searchLoading &&
                  !searchError &&
                  !searchQuery.trim() && (
                    <p className="py-8 text-center text-sm text-slate-500">
                      Start typing to search your trading journal.
                    </p>
                  )}

                {!searchLoading &&
                  !searchError &&
                  searchQuery.trim() && (
                    <>
                      {/* Trade results */}
                      {filteredTrades.length > 0 && (
                        <div className="mb-4">
                          <h3 className="mb-2 px-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                            Trades
                          </h3>

                          <div className="space-y-1">
                            {filteredTrades.map((trade, index) => {
                              const tradeTitle =
                                trade.pair ||
                                trade.symbol ||
                                "Trading Record";

                              const tradeSubtitle = [
                                trade.direction,
                                trade.tradeStatus,
                                trade.result,
                              ]
                                .filter(Boolean)
                                .join(" · ");

                              return (
                                <button
                                  key={trade._id || trade.id || index}
                                  type="button"
                                  onClick={() =>
                                    openSearchResult("/trades")
                                  }
                                  className="w-full rounded-xl p-3 text-left transition hover:bg-slate-800"
                                >
                                  <p className="text-sm font-semibold text-white">
                                    {tradeTitle}
                                  </p>

                                  <p className="mt-1 text-xs text-slate-400">
                                    {tradeSubtitle ||
                                      "Open trade records"}
                                  </p>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* Strategy results */}
                      {filteredStrategies.length > 0 && (
                        <div>
                          <h3 className="mb-2 px-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                            Strategies
                          </h3>

                          <div className="space-y-1">
                            {filteredStrategies.map(
                              (strategy, index) => {
                                const strategyTitle =
                                  strategy.name ||
                                  strategy.strategyName ||
                                  strategy.title ||
                                  "Trading Strategy";

                                return (
                                  <button
                                    key={
                                      strategy._id ||
                                      strategy.id ||
                                      index
                                    }
                                    type="button"
                                    onClick={() =>
                                      openSearchResult("/strategies")
                                    }
                                    className="w-full rounded-xl p-3 text-left transition hover:bg-slate-800"
                                  >
                                    <p className="text-sm font-semibold text-white">
                                      {strategyTitle}
                                    </p>

                                    <p className="mt-1 line-clamp-2 text-xs text-slate-400">
                                      {strategy.description ||
                                        "Open your trading strategies"}
                                    </p>
                                  </button>
                                );
                              }
                            )}
                          </div>
                        </div>
                      )}

                      {/* No results */}
                      {filteredTrades.length === 0 &&
                        filteredStrategies.length === 0 && (
                          <div className="py-8 text-center">
                            <Search
                              size={25}
                              className="mx-auto mb-3 text-slate-600"
                            />

                            <p className="text-sm font-medium text-slate-300">
                              No results found
                            </p>

                            <p className="mt-1 text-xs text-slate-500">
                              Try another search term.
                            </p>
                          </div>
                        )}
                    </>
                  )}

              </div>
            </div>
          )}
        </div>

        {/* User profile */}
        <div className="ml-2 flex items-center gap-3 border-l border-slate-800 pl-4">

          <div className="hidden text-right sm:block">
            <p className="text-sm font-medium text-white">
              {user?.name || "Trader"}
            </p>

            <p className="text-xs text-slate-500">
              {user?.email || "Personal Account"}
            </p>
          </div>

          {profileImage ? (
            <img
              src={profileImage}
              alt="Profile"
              className="h-10 w-10 rounded-xl border border-slate-700 object-cover"
            />
          ) : (
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-800 text-emerald-400">
              <UserRound size={20} />
            </div>
          )}

        </div>

        {/* Logout */}
        <button
          type="button"
          onClick={handleLogout}
          className="flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm font-medium text-slate-300 transition hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-400"
          title="Logout"
        >
          <LogOut size={17} />
          <span className="hidden sm:inline">
            Logout
          </span>
        </button>

      </div>
    </header>
  );
}

export default Navbar;
