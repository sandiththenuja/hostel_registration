import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({ name: "", password: "" });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  // Redirect target: where the user was heading before being bounced to /login
//   const from = location.state?.from?.pathname || "/view";

  const onChange = (e) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await login(form.name.trim(), form.password);
      navigate("/view/registration-details", { replace: true });
    } catch (e) {
      setError(
        e.response?.data?.message ||
          e.message ||
          "Login failed. Check your credentials."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <form
        onSubmit={onSubmit}
        className="card w-full max-w-sm animate-fade-slide"
        noValidate
      >
        <h1 className="text-2xl font-bold text-slate-900 mb-1">Sign in</h1>
        <p className="text-sm text-slate-500 mb-6">
          Enter your credentials to continue.
        </p>

        {error && (
          <p className="mb-4 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 px-3 py-2 text-sm">
            {error}
          </p>
        )}

        <label className="block mb-4">
          <span className="label">Username</span>
          <input
            name="name"
            value={form.name}
            onChange={onChange}
            className="input"
            autoComplete="username"
            required
          />
        </label>

        <label className="block mb-6">
          <span className="label">Password</span>
          <input
            name="password"
            type="password"
            value={form.password}
            onChange={onChange}
            className="input"
            autoComplete="current-password"
            required
          />
        </label>

        <button type="submit" disabled={submitting} className="btn-primary w-full">
          {submitting ? (
            <>
              <span className="inline-block w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              Signing in…
            </>
          ) : (
            "Sign in"
          )}
        </button>
      </form>
    </div>
  );
}
