import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { errorMessage } from "../api/axios.js";
import RegisterLayout from "./RegisterLayout.jsx";

export default function Register() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (form.password.length < 6) return setError("Password must be at least 6 characters.");
    setLoading(true);
    try {
      await register(form.name, form.email, form.password);
      navigate("/");
    } catch (err) {
      setError(errorMessage(err, "Registration failed"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <RegisterLayout
      title="Create your account"
      subtitle="It takes a few seconds. Your scraped pages stay private to you."
      footer={<>Already registered? <Link to="/login">Log in</Link></>}
    >
      <form onSubmit={submit} className="form">
        <label>Name
          <input name="name" required minLength={2} autoComplete="name" value={form.name} onChange={change} />
        </label>
        <label>Email
          <input name="email" type="email" required autoComplete="email" value={form.email} onChange={change} />
        </label>
        <label>Password
          <input name="password" type="password" required minLength={6} autoComplete="new-password" value={form.password} onChange={change} />
          <small className="muted">At least 6 characters.</small>
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn btn-primary" disabled={loading}>{loading ? "Creating account…" : "Create account"}</button>
      </form>
    </RegisterLayout>
  );
}
