import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { errorMessage } from "../api/axios.js";
import LoginLayout from "./LoginLayout.jsx";

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(form.email, form.password);
      navigate("/");
    } catch (err) {
      setError(errorMessage(err, "Login failed"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <LoginLayout
      title="Log in"
      subtitle="Use your email and password to open your saved pages."
      footer={<>New here? <Link to="/register">Create an account</Link></>}
    >
      <form onSubmit={submit} className="form">
        <label>Email
          <input name="email" type="email" required autoComplete="email" value={form.email} onChange={change} />
        </label>
        <label>Password
          <input name="password" type="password" required autoComplete="current-password" value={form.password} onChange={change} />
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn btn-primary" disabled={loading}>{loading ? "Logging in…" : "Log in"}</button>
      </form>
    </LoginLayout>
  );
}
