import { useEffect } from "react";
import { Outlet } from "react-router-dom";
import { useDispatch } from "react-redux";
import { fetchProjects } from "../../features/projects/projectsSlice";
import { fetchTasks } from "../../features/tasks/tasksSlice";
import { fetchUsers } from "../../features/users/usersSlice";
import { fetchNotifications } from "../../features/notifications/notificationsSlice";
import { useAuth } from "../../context/AuthContext";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";

const AppShell = () => {
  const dispatch = useDispatch();
  const { currentUser } = useAuth();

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

  return (
    <div className="min-h-screen p-4 lg:p-6">
      <div className="mx-auto grid max-w-[1600px] gap-6 lg:grid-cols-[280px_1fr]">
        <Sidebar />
        <div className="grid gap-6">
          <Navbar />
          <main className="page-grid">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
};

export default AppShell;
