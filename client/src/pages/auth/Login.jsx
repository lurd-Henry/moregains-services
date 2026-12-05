import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  ArrowUpRight,
  ArrowLeft,
  Eye,
  EyeOff,
  Mail,
  LockKeyhole,
  TrendingUp,
  ShieldCheck
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

function Login() {
  const navigate = useNavigate();

  const { login } = useAuth();

  const [showPassword, setShowPassword] = useState(false);

  const [form, setForm] = useState({
    email: "",
    password: ""
  });

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setLoading(true);

    try {
      const user = await login({
        email: form.email.trim().toLowerCase(),
        password: form.password
      });

      // Redirect according to the actual backend role
      switch (user.role) {
        case "customer":
          navigate("/dashboard", { replace: true });
          break;

        case "agent":
          navigate("/agent/dashboard", { replace: true });
          break;

        case "operations_admin":
        case "finance_admin":
        case "super_admin":
          navigate("/admin/dashboard", { replace: true });
          break;

        default:
          setMessage(
            "Your account role is not recognised. Please contact support."
          );
      }

    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        error.message ||
        "Unable to sign in. Please try again."
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="mg-login-page">
      <div className="mg-login-shell">

        <header className="mg-login-header">
          <Link to="/" className="mg-brand">
            <span className="mg-brand-mark">M</span>

            <span>
              moregains<span>.</span>
              <small>SERVICES</small>
            </span>
          </Link>

          <span className="mg-login-header-tag">
            SECURE ACCESS
          </span>
        </header>

        <section className="mg-login-content">

          <div className="mg-login-promo">

            <span className="mg-pill">
              <span className="mg-pill-dot" />
              MORE POSSIBILITIES
            </span>

            <h1>
              A little boost.
              <br />
              A bigger tomorrow.

              <TrendingUp
                className="mg-login-trend"
                size={36}
              />
            </h1>

            <p>
              Your next step starts here. Access your
              Moregains account and keep your business journey moving.
            </p>

            <div className="mg-login-promo-note">
              <ShieldCheck size={20} />

              <span>
                Supporting your business journey, one step at a time.
              </span>
            </div>

          </div>

          <div className="mg-login-card">

            <Link to="/" className="mg-login-back">
              <ArrowLeft size={17} />
              Back to home
            </Link>

            <div className="mg-login-heading">
              <span className="mg-section-tag">
                WELCOME BACK
              </span>

              <h2>Let's get you in.</h2>

              <p>
                Enter your details to access your account.
              </p>
            </div>

            <form
              className="mg-login-form"
              onSubmit={handleSubmit}
            >

              <div className="mg-login-field">
                <label htmlFor="email">
                  Email address
                </label>

                <div className="mg-login-input">
                  <Mail size={18} />

                  <input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={handleChange}
                    autoComplete="email"
                    required
                  />
                </div>
              </div>

              <div className="mg-login-field">
                <label htmlFor="password">
                  Password
                </label>

                <div className="mg-login-input">
                  <LockKeyhole size={18} />

                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={form.password}
                    onChange={handleChange}
                    autoComplete="current-password"
                    required
                  />

                  <button
                    type="button"
                    className="mg-password-toggle"
                    onClick={() =>
                      setShowPassword(!showPassword)
                    }
                    aria-label="Toggle password visibility"
                  >
                    {showPassword
                      ? <EyeOff size={19} />
                      : <Eye size={19} />
                    }
                  </button>
                </div>

                <div className="mg-forgot-row">
                  <Link to="/forgot-password">
                    Forgot password?
                  </Link>
                </div>
              </div>

              {message && (
                <div
                  className="mg-login-message"
                  role="alert"
                >
                  {message}
                </div>
              )}

              <button
                type="submit"
                className="mg-login-submit"
                disabled={loading}
              >
                {loading ? "Signing in..." : "Sign in"}

                {!loading && (
                  <ArrowUpRight size={19} />
                )}
              </button>

            </form>

            <div className="mg-login-register">
              <span>NEW TO MOREGAINS?</span>

              <p>
                Don't have an account?
                <Link to="/register"> Create one</Link>
              </p>
            </div>

            <div className="mg-login-security">
              <ShieldCheck size={16} />

              Your account security matters to us.
            </div>

          </div>

        </section>

        <footer className="mg-login-footer">
          <span>
            © {new Date().getFullYear()} Moregains Services
          </span>

          <span>
            Empowering Businesses. Financing Growth.
          </span>
        </footer>

      </div>
    </main>
  );
}

export default Login;
