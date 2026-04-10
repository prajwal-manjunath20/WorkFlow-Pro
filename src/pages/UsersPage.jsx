import { useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import Modal from "../components/common/Modal";
import StatusBadge from "../components/common/StatusBadge";
import { createUser, updateUser } from "../features/users/usersSlice";
import { backendMode } from "../api/dataSource";

const initialInvite = {
  name: "",
  email: "",
  role: "Employee",
  title: "Team Member"
};

const UsersPage = () => {
  const dispatch = useDispatch();
  const users = useSelector((state) => state.users.items);
  const projects = useSelector((state) => state.projects.items);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [formState, setFormState] = useState(initialInvite);
  const [error, setError] = useState("");

  const filteredUsers = useMemo(() => {
    const query = search.toLowerCase();
    return users.filter((user) => {
      const matchesQuery = [user.name, user.email, user.title].some((field) => field.toLowerCase().includes(query));
      const matchesRole = !roleFilter || user.role === roleFilter;
      return matchesQuery && matchesRole;
    });
  }, [users, search, roleFilter]);

  const teamOverview = useMemo(
    () =>
      users.map((user) => ({
        ...user,
        projectNames: projects.filter((project) => project.memberIds.includes(user.id)).map((project) => project.name)
      })),
    [users, projects]
  );

  const handleInvite = async (event) => {
    event.preventDefault();
    if (!formState.name.trim() || !formState.email.trim()) {
      setError("Name and email are required.");
      return;
    }
    await dispatch(createUser(formState));
    setFormState(initialInvite);
    setModalOpen(false);
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
      <section className="grid gap-6">
        <div className="panel grid gap-4 p-5 lg:grid-cols-[1fr_220px_auto]">
          <input className="field" placeholder="Search users" value={search} onChange={(event) => setSearch(event.target.value)} />
          <select className="field" value={roleFilter} onChange={(event) => setRoleFilter(event.target.value)}>
            <option value="">All roles</option>
            <option value="Admin">Admin</option>
            <option value="Employee">Employee</option>
          </select>
          <button type="button" className="btn-primary" onClick={() => setModalOpen(true)}>
            Invite User
          </button>
        </div>

        <div className="panel overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-slate-50 text-left text-sm text-slate-500">
                <tr>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="border-t border-slate-100">
                    <td className="px-4 py-4">
                      <div className="font-semibold">{user.name}</div>
                      <div className="text-sm text-slate-500">{user.email}</div>
                    </td>
                    <td className="px-4 py-4">
                      <select
                        className="field max-w-40"
                        value={user.role}
                        onChange={(event) => dispatch(updateUser({ id: user.id, changes: { role: event.target.value } }))}
                      >
                        <option value="Admin">Admin</option>
                        <option value="Employee">Employee</option>
                      </select>
                    </td>
                    <td className="px-4 py-4">
                      <StatusBadge value={user.active ? "Active" : "On Hold"} />
                    </td>
                    <td className="px-4 py-4">
                      <button
                        type="button"
                        className="btn-ghost text-rose-700"
                        onClick={() => dispatch(updateUser({ id: user.id, changes: { active: !user.active } }))}
                      >
                        {user.active ? "Deactivate" : "Reactivate"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="panel p-6">
        <h3 className="font-semibold">Team overview</h3>
        <div className="mt-5 grid gap-3">
          {teamOverview.map((user) => (
            <div key={user.id} className="rounded-3xl border border-slate-200 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-semibold">{user.name}</div>
                  <div className="text-sm text-slate-500">{user.title}</div>
                </div>
                <StatusBadge value={user.role} />
              </div>
              <div className="mt-3 text-sm text-slate-600">
                {user.projectNames.length ? user.projectNames.join(", ") : "No projects assigned"}
              </div>
            </div>
          ))}
        </div>
      </section>

      <Modal title="Invite or add user" open={modalOpen} onClose={() => setModalOpen(false)}>
        <form className="grid gap-4" onSubmit={handleInvite}>
          {backendMode === "supabase" ? (
            <div className="rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-700">
              This creates a workspace profile. Teammates can later register with the same email to claim access through Supabase Auth.
            </div>
          ) : null}
          <input
            className="field"
            placeholder="Full name"
            value={formState.name}
            onChange={(event) => setFormState((current) => ({ ...current, name: event.target.value }))}
          />
          <input
            className="field"
            placeholder="Work email"
            value={formState.email}
            onChange={(event) => setFormState((current) => ({ ...current, email: event.target.value }))}
          />
          <div className="grid gap-4 md:grid-cols-2">
            <select
              className="field"
              value={formState.role}
              onChange={(event) => setFormState((current) => ({ ...current, role: event.target.value }))}
            >
              <option value="Employee">Employee</option>
              <option value="Admin">Admin</option>
            </select>
            <input
              className="field"
              placeholder="Title"
              value={formState.title}
              onChange={(event) => setFormState((current) => ({ ...current, title: event.target.value }))}
            />
          </div>

          {error ? <div className="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div> : null}

          <div className="flex justify-end gap-3">
            <button type="button" className="btn-ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Add user
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default UsersPage;
