import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function RegisterUserPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: "", password: "", confirm: "" });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const onChange = (e) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm) {
      setError("Passwords do not match.");
      return;
    }
    if (form.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      await register(form.name.trim(), form.password);
      navigate("/view/registration-details", { replace: true });
    } catch (e) {
      setError(
        e.response?.data?.message ||
          e.message ||
          "Registration failed."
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
        <h1 className="text-2xl font-bold text-slate-900 mb-1">Create account</h1>
        <p className="text-sm text-slate-500 mb-6">
          Register to book a room.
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

        <label className="block mb-4">
          <span className="label">Password</span>
          <input
            name="password"
            type="password"
            value={form.password}
            onChange={onChange}
            className="input"
            autoComplete="new-password"
            required
          />
        </label>

        <label className="block mb-6">
          <span className="label">Confirm password</span>
          <input
            name="confirm"
            type="password"
            value={form.confirm}
            onChange={onChange}
            className="input"
            autoComplete="new-password"
            required
          />
        </label>

        <button type="submit" disabled={submitting} className="btn-primary w-full">
          {submitting ? (
            <>
              <span className="inline-block w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              Creating account…
            </>
          ) : (
            "Create account"
          )}
        </button>

        <p className="text-sm text-slate-500 mt-4 text-center">
          Already have one?{" "}
          <Link to="/login" className="text-brand-600 font-semibold hover:underline">
            Sign in
          </Link>
        </p>
      </form>
    </div>
  );
}
