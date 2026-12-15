
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  // Always start with dark mode when the application opens
  const [theme, setTheme] = useState("dark");

  useEffect(() => {
    // Apply the selected theme globally
    document.documentElement.classList.toggle(
      "light",
      theme === "light"
    );

    // Do not save the theme between website sessions
    localStorage.removeItem("theme");
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error(
      "useTheme must be used inside a ThemeProvider"
    );
  }

  return context;
}
