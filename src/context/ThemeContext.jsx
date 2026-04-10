import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { storage } from "../utils/storage";

const ThemeContext = createContext(null);
const SETTINGS_KEY = "workflow-pro-settings";

export const ThemeProvider = ({ children }) => {
  const [settings, setSettings] = useState(() =>
    storage.get(SETTINGS_KEY, {
      theme: "light",
      notificationsEnabled: true
    })
  );

  useEffect(() => {
    document.body.dataset.theme = settings.theme;
    storage.set(SETTINGS_KEY, settings);
  }, [settings]);

  const toggleTheme = () => {
    setSettings((current) => ({
      ...current,
      theme: current.theme === "light" ? "dark" : "light"
    }));
  };

  const updateSettings = (changes) => {
    setSettings((current) => ({ ...current, ...changes }));
  };

  const value = useMemo(
    () => ({
      settings,
      theme: settings.theme,
      toggleTheme,
      updateSettings
    }),
    [settings]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within ThemeProvider");
  }
  return context;
};
