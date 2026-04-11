import { useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { backendMode } from "../api/dataSource";

const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, loading, error } = useAuth();
  const emailRef = useRef(null);
  const passwordRef = useRef(null);
  const [formState, setFormState] = useState({
    email: "",
    password: ""
  });
  const [showPassword, setShowPassword] = useState(false);
  const [validationError, setValidationError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!formState.email.trim()) {
      setValidationError("Email is required.");
      emailRef.current?.focus();
      return;
    }
    if (!formState.password.trim()) {
      setValidationError("Password is required.");
      passwordRef.current?.focus();
      return;
    }

    setValidationError("");
    try {
      await login(formState);
      navigate(location.state?.from ?? "/", { replace: true });
    } catch (requestError) {
      void requestError;
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-[2rem] bg-white shadow-panel lg:grid-cols-[1.1fr_0.9fr]">
        <section className="bg-brand-700 p-10 text-white">
          <div className="max-w-md">
            <div className="text-sm uppercase tracking-[0.35em] text-brand-100">WorkFlow Pro</div>
            <h1 className="mt-6 font-display text-5xl font-bold">Manage projects like an internal enterprise platform.</h1>
            <p className="mt-6 text-lg text-brand-100">
              {backendMode === "supabase"
                ? "Supabase mode is active. Sign in with a registered account from your project."
                : "Mock mode is active. Use the seeded accounts to explore admin operations, employee task flows, reporting, and collaboration."}
            </p>
            {backendMode === "mock" ? (
              <div className="mt-8 rounded-3xl bg-white/10 p-5 text-sm">
                <div className="font-semibold">Demo credentials</div>
                <div className="mt-3 space-y-1">
                  <div>Admin: admin@workflowpro.com / admin123</div>
                  <div>Employee: nisha@workflowpro.com / employee123</div>
                </div>
              </div>
            ) : (
              <div className="mt-8 rounded-3xl bg-white/10 p-5 text-sm">
                <div className="font-semibold">Supabase backend</div>
                <div className="mt-3">Run the SQL files in `/supabase`, add your `.env`, then sign in with a created account.</div>
              </div>
            )}
          </div>
        </section>

        <section className="p-10">
          <h2 className="font-display text-3xl font-bold text-ink">Sign in</h2>
          <p className="mt-2 text-slate-500">Continue into your task and delivery workspace.</p>

          <form className="mt-8 grid gap-4" onSubmit={handleSubmit}>
            <input
              ref={emailRef}
              className="field"
              type="email"
              placeholder="Work email"
              value={formState.email}
              onChange={(event) => setFormState((current) => ({ ...current, email: event.target.value }))}
            />
            <input
              ref={passwordRef}
              className="field"
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              value={formState.password}
              onChange={(event) => setFormState((current) => ({ ...current, password: event.target.value }))}
            />
            <label className="flex items-center gap-2 text-sm text-slate-500">
              <input
                type="checkbox"
                checked={showPassword}
                onChange={(event) => setShowPassword(event.target.checked)}
              />
              Show password
            </label>

            {(validationError || error) ? (
              <div className="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{validationError || error}</div>
            ) : null}

            <button className="btn-primary py-3" type="submit" disabled={loading}>
              {loading ? "Signing in..." : "Login"}
            </button>
          </form>

          <div className="mt-6 text-sm text-slate-500">
            Need an account?{" "}
            <Link className="font-semibold text-brand-700" to="/register">
              Register
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
};

export default LoginPage;
