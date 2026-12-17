import React, { useState } from "react";
import "../auth.form.scss";
import { Link } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth.js";

const Register = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [username, setusername] = useState("");
  const [email, setemail] = useState("");
  const [password, setpassword] = useState("");
  const [error, setError] = useState("");

  const navigate = useNavigate();
  const { loading, handleRegister } = useAuth();

  const submitHandler = async (e) => {
    e.preventDefault();
    setError("");
    const result = await handleRegister({ username, email, password });
    if (result?.ok) {
      navigate("/");
    } else {
      setError(result?.message || "Registration failed");
    }
  };

  return (
    <main>
      <div className="form-container">
        <h1>Create account</h1>
        <p className="form-subtitle">Join us — it only takes a minute.</p>

        <form onSubmit={submitHandler}>
          {error && (
            <p className="form-error" role="alert" style={{ color: "#f87171", marginBottom: "0.75rem" }}>
              {error}
            </p>
          )}
          <div className="input-row">
            <div className="input-group">
              <label htmlFor="firstName">Username</label>
              <input
                type="text"
                id="firstName"
                name="firstName"
                placeholder="Alex"
                required
                onChange={(e) => {
                  setusername(e.target.value);
                }}
              />
            </div>
            {/* <div className="input-group">
              <label htmlFor="lastName">Last name</label>
              <input
                type="text"
                id="lastName"
                name="lastName"
                placeholder="Johnson"
                required
              />
            </div> */}
          </div>

          <div className="input-group">
            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              name="email"
              placeholder="you@example.com"
              required
              onChange={(e) => {
                setemail(e.target.value);
              }}
            />
          </div>

          <div className="input-group">
            <label htmlFor="password">Password</label>
            <div className="input-wrapper">
              <input
                type={showPassword ? "text" : "password"}
                id="password"
                name="password"
                placeholder="Min. 8 characters"
                required
                onChange={(e) => {
                  setpassword(e.target.value);
                }}
              />
              <button
                type="button"
                className="toggle-visibility"
                onClick={() => setShowPassword((p) => !p)}
                aria-label="Toggle password visibility"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          {/* <div className="input-group">
            <label htmlFor="confirmPassword">Confirm password</label>
            <div className="input-wrapper">
              <input
                type={showConfirm ? "text" : "password"}
                id="confirmPassword"
                name="confirmPassword"
                placeholder="Re-enter your password"
                required
              />
              <button
                type="button"
                className="toggle-visibility"
                onClick={() => setShowConfirm((p) => !p)}
                aria-label="Toggle confirm password visibility"
              >
                {showConfirm ? "Hide" : "Show"}
              </button>
            </div>
          </div> */}

          <p className="terms-text">
            By signing up, you agree to our{" "}
            <a href="/terms">Terms of Service</a> and{" "}
            <a href="/privacy">Privacy Policy</a>.
          </p>

          <button type="submit" className="primary-button" disabled={loading}>
            {loading ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p className="form-footer">
          Already have an account?
          <Link to="/login">Sign in</Link>
        </p>
      </div>
    </main>
  );
};

export default Register;
