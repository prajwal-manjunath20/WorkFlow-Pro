import { NavLink } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const Sidebar = () => {
  const { currentUser } = useAuth();
  const links = [
    { to: "/", label: "Dashboard" },
    { to: "/projects", label: "Projects" },
    { to: "/tasks", label: "Tasks" },
    { to: "/search", label: "Search" },
    { to: "/settings", label: "Settings" }
  ];

  if (currentUser?.role === "Admin") {
    links.splice(3, 0, { to: "/users", label: "Users & Teams" });
    links.splice(4, 0, { to: "/reports", label: "Reports" });
  }

  return (
    <aside className="panel no-print flex min-h-[calc(100vh-2rem)] flex-col gap-6 p-6">
      <div>
        <div className="font-display text-2xl font-bold text-brand-700">WorkFlow Pro</div>
        <p className="mt-2 text-sm text-slate-500">Enterprise delivery cockpit</p>
      </div>

      <nav className="grid gap-2">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              `rounded-2xl px-4 py-3 text-sm font-semibold transition ${
                isActive ? "bg-brand-500 text-white" : "text-slate-600 hover:bg-brand-50"
              }`
            }
          >
            {link.label}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto rounded-3xl bg-brand-700 p-4 text-sm text-white">
        <div className="font-semibold">Signed in as {currentUser?.role}</div>
        <div className="mt-1 text-brand-100">{currentUser?.name}</div>
      </div>
    </aside>
  );
};

export default Sidebar;
