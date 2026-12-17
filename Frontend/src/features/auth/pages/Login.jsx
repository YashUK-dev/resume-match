import React, { useState } from "react";
import "../auth.form.scss";
import { Link, useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth.js";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { loading, handleLogin } = useAuth();

  const submitHandler = async (e) => {
    e.preventDefault();
    setError("");
    const result = await handleLogin({ email, password });
    if (result?.ok) {
      navigate("/");
    } else {
      setError(result?.message || "Login failed");
    }
  };

  // ✅ early return comes AFTER all hook declarations
  if (loading) {
    return (
      <main>
        <h1>Loading</h1>
      </main>
    );
  }

  return (
    <main>
      <div className="form-container">
        <h1>Welcome back</h1>
        <p className="form-subtitle">Sign in to your account to continue.</p>

        <form onSubmit={submitHandler}>
          {error && (
            <p className="form-error" role="alert" style={{ color: "#f87171", marginBottom: "0.75rem" }}>
              {error}
            </p>
          )}
          <div className="input-group">
            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              name="email"
              placeholder="you@example.com"
              required
              onChange={(e) => setEmail(e.target.value)}
              value={email}
            />
          </div>

          <div className="input-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              name="password"
              placeholder="••••••••"
              required
              onChange={(e) => setPassword(e.target.value)}
              value={password}
            />
          </div>

          <Link to="/forgot-password" className="forgot-link">
            Forgot password?
          </Link>

          <button type="submit" className="primary-button" disabled={loading}>
            Sign in
          </button>
        </form>

        <p className="form-footer">
          Don't have an account?
          <Link to="/register">Sign up</Link>
        </p>
      </div>
    </main>
  );
};

export default Login;
