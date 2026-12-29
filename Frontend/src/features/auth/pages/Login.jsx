import { useState } from "react";
import "../auth.form.scss";
import { useNavigate, Link } from "react-router";
import { useAuth } from "../hooks/useAuth";

import EyeOpen from "../../../assets/eye.svg";
import EyeClosed from "../../../assets/eye-off.svg";

const Login = () => {
  const { loading, handleLogin } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    setError("");

    // Empty field validation
    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    // Email format validation
    if (e.currentTarget.elements.email.validity.typeMismatch) {
      setError("Please enter a valid email address.");
      return;
    }

    try {
      await handleLogin({
        email: email.trim(),
        password,
      });

      navigate("/");
    } catch (err) {
      const status = err.response?.status;

      if (status === 400 || status === 401) {
        setError("Invalid email or password.");
      } else if (status === 429) {
        setError("Too many login attempts. Please try again later.");
      } else if (err.request && !err.response) {
        setError(
          "Unable to connect to the server. Please check your internet connection.",
        );
      } else {
        setError("Something went wrong. Please try again later.");
      }
    }
  };

  if (loading) {
    return (
      <main className="loading-screen">
        <div className="loading-screen__spinner">
          <div className="loading-screen__ring" />
          <div className="loading-screen__ring-inner" />
          <div className="loading-screen__dot" />
        </div>

        <p className="loading-screen__text">Loading...</p>

        <div className="loading-screen__dots">
          <span />
          <span />
          <span />
        </div>
      </main>
    );
  }

  return (
    <main>
      <div className="form-container">
        <h1>Login</h1>

        <form onSubmit={handleSubmit} noValidate>
          <div className="input-group">
            <label htmlFor="email">Email</label>

            <input
              type="email"
              id="email"
              name="email"
              value={email}
              autoComplete="email"
              placeholder="Enter email address"
              onChange={(e) => {
                setEmail(e.target.value);
                setError("");
              }}
              required
            />
          </div>

          <div className="input-group">
            <label htmlFor="password">Password</label>

            <div className="password-wrapper">
              <input
                type={showPassword ? "text" : "password"}
                id="password"
                name="password"
                value={password}
                autoComplete="current-password"
                placeholder="Enter the password"
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError("");
                }}
                required
              />

              <button
                type="button"
                className="toggle-password"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <img src={EyeOpen} alt="" />
                ) : (
                  <img src={EyeClosed} alt="" />
                )}
              </button>
            </div>

            <div className="forgot-password-link">
              <Link to="/forgot-password">Forgot Password?</Link>
            </div>
          </div>

          {error && (
            <p role="alert" style={{ color: "#f87171" }}>
              {error}
            </p>
          )}

          <button
            type="submit"
            className="button primary-button"
            disabled={loading}
          >
            Login
          </button>
        </form>

        <p>
          New Here? <Link to="/register">Register</Link>
        </p>
      </div>
    </main>
  );
};

export default Login;
