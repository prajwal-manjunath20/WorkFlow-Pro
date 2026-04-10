import { useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import { markAllNotificationsRead, markNotificationRead } from "../../features/notifications/notificationsSlice";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { formatDateTime, getInitials } from "../../utils/helpers";

const Navbar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [searchValue, setSearchValue] = useState("");
  const [isOpen, setIsOpen] = useState(false);

  const notifications = useSelector((state) => state.notifications.items);
  const scopedNotifications = useMemo(
    () =>
      notifications
        .filter((item) => item.userId === currentUser?.id)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    [notifications, currentUser]
  );
  const unreadCount = scopedNotifications.filter((item) => !item.read).length;

  const handleSearch = (event) => {
    event.preventDefault();
    navigate(`/search?q=${encodeURIComponent(searchValue.trim())}`);
  };

  return (
    <header className="panel no-print flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between">
      <div>
        <div className="text-sm uppercase tracking-[0.28em] text-slate-400">Operations command</div>
        <h1 className="font-display text-2xl font-bold">
          {location.pathname === "/" ? "Enterprise Dashboard" : location.pathname.slice(1).replace(/-/g, " ")}
        </h1>
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <form className="flex items-center gap-2" onSubmit={handleSearch}>
          <input
            value={searchValue}
            onChange={(event) => setSearchValue(event.target.value)}
            className="field min-w-[220px]"
            placeholder="Search tasks, projects, users..."
          />
          <button type="submit" className="btn-primary">
            Search
          </button>
        </form>

        <button type="button" className="btn-ghost" onClick={toggleTheme}>
          {theme === "light" ? "Dark mode" : "Light mode"}
        </button>

        <div className="relative">
          <button type="button" className="btn-ghost relative" onClick={() => setIsOpen((value) => !value)}>
            Notifications
            {unreadCount > 0 ? (
              <span className="ml-2 inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-coral px-2 text-xs font-bold text-white">
                {unreadCount}
              </span>
            ) : null}
          </button>

          {isOpen ? (
            <div className="panel absolute right-0 top-14 z-20 w-[360px] p-4">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-semibold">Activity alerts</h3>
                <button
                  type="button"
                  className="text-sm font-semibold text-brand-700"
                  onClick={() => dispatch(markAllNotificationsRead(currentUser.id))}
                >
                  Mark all as read
                </button>
              </div>
              <div className="grid gap-3">
                {scopedNotifications.length ? (
                  scopedNotifications.map((item) => (
                    <button
                      type="button"
                      key={item.id}
                      onClick={() => dispatch(markNotificationRead(item.id))}
                      className={`rounded-2xl border p-3 text-left ${
                        item.read ? "border-slate-200 bg-white/60" : "border-brand-200 bg-brand-50"
                      }`}
                    >
                      <div className="text-sm font-semibold text-slate-700">{item.message}</div>
                      <div className="mt-1 text-xs text-slate-500">{formatDateTime(item.createdAt)}</div>
                    </button>
                  ))
                ) : (
                  <div className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-500">No notifications yet.</div>
                )}
              </div>
            </div>
          ) : null}
        </div>

        <div className="flex items-center gap-3 rounded-2xl bg-slate-900 px-3 py-2 text-white">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-400 font-semibold text-slate-950">
            {getInitials(currentUser?.name)}
          </div>
          <div>
            <div className="text-sm font-semibold">{currentUser?.name}</div>
            <div className="text-xs text-slate-300">{currentUser?.role}</div>
          </div>
          <button type="button" className="btn bg-white/10 text-white hover:bg-white/20" onClick={logout}>
            Logout
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
