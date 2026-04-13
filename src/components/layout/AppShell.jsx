import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { useDispatch } from "react-redux";
import { AnimatePresence } from "framer-motion";
import { fetchProjects } from "../../features/projects/projectsSlice";
import { fetchTasks } from "../../features/tasks/tasksSlice";
import { fetchUsers } from "../../features/users/usersSlice";
import { fetchNotifications } from "../../features/notifications/notificationsSlice";
import { useAuth } from "../../context/AuthContext";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import CommandPalette from "../CommandPalette";
import PageTransition from "../common/PageTransition";

const AppShell = () => {
  const dispatch = useDispatch();
  const location = useLocation();
  const { currentUser } = useAuth();
  const [cmdPaletteOpen, setCmdPaletteOpen] = useState(false);

  useEffect(() => {
    if (!currentUser) return;
    dispatch(fetchProjects());
    dispatch(fetchTasks());
    dispatch(fetchUsers());
    dispatch(fetchNotifications());
  }, [dispatch, currentUser]);

  useEffect(() => {
    if (!currentUser) return undefined;
    const timer = window.setInterval(() => {
      dispatch(fetchNotifications());
    }, 30000);
    return () => window.clearInterval(timer);
  }, [dispatch, currentUser]);

  // Cmd+K / Ctrl+K shortcut
  useEffect(() => {
    const handler = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setCmdPaletteOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  return (
    <div className="min-h-screen p-4 lg:p-6">
      <div className="mx-auto grid max-w-[1600px] gap-6 lg:grid-cols-[280px_1fr]">
        <Sidebar />
        <div className="grid gap-6">
          <Navbar />
          <main className="page-grid">
            <AnimatePresence mode="wait">
              <PageTransition key={location.pathname}>
                <Outlet />
              </PageTransition>
            </AnimatePresence>
          </main>
        </div>
      </div>

      {/* Global Command Palette */}
      <AnimatePresence>
        {cmdPaletteOpen && (
          <CommandPalette onClose={() => setCmdPaletteOpen(false)} />
        )}
      </AnimatePresence>
    </div>
  );
};

export default AppShell;
