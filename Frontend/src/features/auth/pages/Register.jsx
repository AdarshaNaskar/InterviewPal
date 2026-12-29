import { useState } from "react";
import "../auth.form.scss";
import { useNavigate, Link } from "react-router";
import { useAuth } from "../hooks/useAuth";

import EyeOpen from "../../../assets/eye.svg";
import EyeClosed from "../../../assets/eye-off.svg";

const Register = () => {
  const navigate = useNavigate();
  const { loading, handleRegister } = useAuth();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    setError("");

    // Empty field validation
    if (!username.trim() || !email.trim() || !password) {
      setError("Please enter a username, email and password.");
      return;
    }

    // Email format validation
    if (e.currentTarget.elements.email.validity.typeMismatch) {
      setError("Please enter a valid email address.");
      return;
    }

    try {
      await handleRegister({
        username: username.trim(),
        email: email.trim(),
        password,
      });

      navigate("/login");
    } catch (err) {
      const status = err.response?.status;
      const message = err.response?.data?.message;

      if (status === 400 && message === "Account Already Exists.") {
        setError("That username or email is already in use.");
      } else if (status === 429) {
        setError("Too many attempts. Please try again later.");
      } else if (err.request && !err.response) {
        setError(
          "Unable to connect to the server. Please check your internet connection.",
        );
      } else {
        setError("Registration failed. Please try again later.");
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
        <h1>Register</h1>

        <form onSubmit={handleSubmit} noValidate>
          <div className="input-group">
            <label htmlFor="username">Username</label>

            <input
              type="text"
              id="username"
              name="username"
              value={username}
              autoComplete="username"
              placeholder="Enter username"
              onChange={(e) => {
                setUsername(e.target.value);
                setError("");
              }}
              required
            />
          </div>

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
                autoComplete="new-password"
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
            Register
          </button>
        </form>

        <p>
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </div>
    </main>
  );
};

export default Register;
