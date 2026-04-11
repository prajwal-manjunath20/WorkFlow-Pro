import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { backendMode } from "../api/dataSource";

const RegisterPage = () => {
  const navigate = useNavigate();
  const { register, loading, error, authNotice } = useAuth();
  const nameRef = useRef(null);
  const [formState, setFormState] = useState({
    name: "",
    email: "",
    password: "",
    role: "Employee",
    title: "Team Member"
  });
  const [showPassword, setShowPassword] = useState(false);
  const [validationError, setValidationError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!formState.name.trim()) {
      setValidationError("Name is required.");
      nameRef.current?.focus();
      return;
    }
    if (!formState.email.trim() || !formState.password.trim()) {
      setValidationError("Email and password are required.");
      return;
    }

    setValidationError("");
    try {
      const user = await register(formState);
      if (user) {
        navigate("/", { replace: true });
      }
    } catch (requestError) {
      void requestError;
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <div className="panel w-full max-w-2xl p-8">
        <h1 className="font-display text-3xl font-bold">Create your workspace account</h1>
        <p className="mt-2 text-slate-500">
          {backendMode === "supabase"
            ? "Create an account connected to your Supabase workspace."
            : "This creates a new employee-style user in the mock backend."}
        </p>

        <form className="mt-8 grid gap-4" onSubmit={handleSubmit}>
          <input
            ref={nameRef}
            className="field"
            placeholder="Full name"
            value={formState.name}
            onChange={(event) => setFormState((current) => ({ ...current, name: event.target.value }))}
          />
          <input
            className="field"
            type="email"
            placeholder="Email"
            value={formState.email}
            onChange={(event) => setFormState((current) => ({ ...current, email: event.target.value }))}
          />
          <input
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
              placeholder="Job title"
              value={formState.title}
              onChange={(event) => setFormState((current) => ({ ...current, title: event.target.value }))}
            />
          </div>

          {(validationError || error || authNotice) ? (
            <div className={`rounded-2xl px-4 py-3 text-sm ${error || validationError ? "bg-rose-50 text-rose-700" : "bg-emerald-50 text-emerald-700"}`}>
              {validationError || error || authNotice}
            </div>
          ) : null}

          <button className="btn-primary py-3" type="submit" disabled={loading}>
            {loading ? "Creating..." : "Register"}
          </button>
        </form>

        <div className="mt-6 text-sm text-slate-500">
          Already have access?{" "}
          <Link className="font-semibold text-brand-700" to="/login">
            Back to login
          </Link>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
