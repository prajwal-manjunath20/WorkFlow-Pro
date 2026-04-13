import React from "react";
import ReactDOM from "react-dom/client";
import { Provider } from "react-redux";
import { BrowserRouter } from "react-router-dom";
import { registerSW } from "virtual:pwa-register";
import App from "./App";
import { store } from "./app/store";
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import "./index.css";

// Register PWA service worker with offline toast
const updateSW = registerSW({
  onOfflineReady() {
    // Show offline banner when SW is installed and app is cached
    const toast = document.createElement("div");
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");
    toast.style.cssText =
      "position:fixed;bottom:24px;left:50%;transform:translateX(-50%);background:#1e293b;color:#f1f5f9;padding:12px 20px;border-radius:16px;font-size:13px;font-weight:600;z-index:9999;box-shadow:0 4px 24px rgba(0,0,0,0.3);";
    toast.textContent = "✓ WorkFlow Pro is ready to work offline";
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 4000);
  }
});

// Offline/online detection toast
const showOfflineNotice = () => {
  const existing = document.getElementById("wfp-offline-toast");
  if (existing) return;
  const toast = document.createElement("div");
  toast.id = "wfp-offline-toast";
  toast.setAttribute("role", "status");
  toast.setAttribute("aria-live", "polite");
  toast.style.cssText =
    "position:fixed;bottom:24px;left:50%;transform:translateX(-50%);background:#d97706;color:#fff;padding:12px 20px;border-radius:16px;font-size:13px;font-weight:600;z-index:9999;box-shadow:0 4px 24px rgba(0,0,0,0.3);";
  toast.textContent = "⚠ You are offline — showing cached data";
  document.body.appendChild(toast);
};

const hideOfflineNotice = () => {
  document.getElementById("wfp-offline-toast")?.remove();
};

window.addEventListener("offline", showOfflineNotice);
window.addEventListener("online", hideOfflineNotice);
if (!navigator.onLine) showOfflineNotice();

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Provider store={store}>
      <ThemeProvider>
        <AuthProvider>
          <BrowserRouter>
            <App />
          </BrowserRouter>
        </AuthProvider>
      </ThemeProvider>
    </Provider>
  </React.StrictMode>
);
