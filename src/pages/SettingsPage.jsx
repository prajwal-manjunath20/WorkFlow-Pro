import { useState } from "react";
import { useDispatch } from "react-redux";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { updateUser } from "../features/users/usersSlice";

const SettingsPage = () => {
  const dispatch = useDispatch();
  const { currentUser, updateCurrentUser } = useAuth();
  const { settings, theme, toggleTheme, updateSettings } = useTheme();
  const [name, setName] = useState(currentUser?.name ?? "");
  const [password, setPassword] = useState("");
  const [avatar, setAvatar] = useState(currentUser?.avatar ?? "");
  const [message, setMessage] = useState("");

  const handleAvatarChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setAvatar(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleProfileSave = async (event) => {
    event.preventDefault();
    const changes = {
      name,
      avatar,
      notificationPrefs: {
        assignments: settings.notificationsEnabled,
        overdue: settings.notificationsEnabled,
        comments: settings.notificationsEnabled
      }
    };
    if (password.trim()) {
      changes.password = password;
    }
    await dispatch(updateUser({ id: currentUser.id, changes }));
    updateCurrentUser(changes);
    setPassword("");
    setMessage("Profile and preferences updated.");
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
      <section className="panel p-6">
        <h3 className="font-semibold">Profile</h3>
        <form className="mt-5 grid gap-4" onSubmit={handleProfileSave}>
          <div className="flex items-center gap-4">
            <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full bg-brand-100 text-xl font-bold text-brand-700">
              {avatar ? <img src={avatar} alt="Profile preview" className="h-full w-full object-cover" /> : name.slice(0, 1)}
            </div>
            <label className="btn-ghost cursor-pointer">
              Upload picture
              <input type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
            </label>
          </div>

          <input className="field" value={name} onChange={(event) => setName(event.target.value)} placeholder="Full name" />
          <input className="field" type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Change password" />

          {message ? <div className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{message}</div> : null}

          <button type="submit" className="btn-primary">
            Save profile
          </button>
        </form>
      </section>

      <section className="panel p-6">
        <h3 className="font-semibold">Application settings</h3>
        <div className="mt-5 grid gap-4">
          <div className="flex items-center justify-between rounded-3xl border border-slate-200 p-4">
            <div>
              <div className="font-semibold">Theme mode</div>
              <div className="text-sm text-slate-500">Currently using {theme} mode</div>
            </div>
            <button type="button" className="btn-secondary" onClick={toggleTheme}>
              Toggle theme
            </button>
          </div>

          <div className="flex items-center justify-between rounded-3xl border border-slate-200 p-4">
            <div>
              <div className="font-semibold">Notification preferences</div>
              <div className="text-sm text-slate-500">Enable assignment, overdue, and comment alerts</div>
            </div>
            <label className="flex items-center gap-3 font-semibold">
              <input
                type="checkbox"
                checked={settings.notificationsEnabled}
                onChange={(event) => updateSettings({ notificationsEnabled: event.target.checked })}
              />
              Enabled
            </label>
          </div>
        </div>
      </section>
    </div>
  );
};

export default SettingsPage;
