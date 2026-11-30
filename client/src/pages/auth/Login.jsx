import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  ArrowLeft,
  Eye,
  EyeOff,
  Phone,
  LockKeyhole,
  TrendingUp,
  ShieldCheck
} from "lucide-react";

function Login() {
  const [role, setRole] = useState("customer");
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({
    phone: "",
    password: ""
  });

  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setMessage(
      "Login is not connected to the authentication API yet. Your interface is ready."
    );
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

          <span className="mg-login-header-tag">SECURE ACCESS</span>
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
              <TrendingUp className="mg-login-trend" size={36} />
            </h1>

            <p>
              Your next step starts here. Access your
              Moregains account and keep your business journey moving.
            </p>

            <div className="mg-login-promo-note">
              <ShieldCheck size={20} />
              <span>Supporting your business journey, one step at a time.</span>
            </div>
          </div>

          <div className="mg-login-card">
            <Link to="/" className="mg-login-back">
              <ArrowLeft size={17} /> Back to home
            </Link>

            <div className="mg-login-heading">
              <span className="mg-section-tag">WELCOME BACK</span>
              <h2>Let's get you in.</h2>
              <p>Enter your details to access your account.</p>
            </div>

            <div className="mg-role-switch">
              <button
                type="button"
                className={role === "customer" ? "active" : ""}
                onClick={() => setRole("customer")}
              >
                Customer
              </button>

              <button
                type="button"
                className={role === "agent" ? "active" : ""}
                onClick={() => setRole("agent")}
              >
                Agent
              </button>
            </div>

            <form className="mg-login-form" onSubmit={handleSubmit}>
              <div className="mg-login-field">
                <label htmlFor="phone">Phone number</label>
                <div className="mg-login-input">
                  <Phone size={18} />
                  <span className="mg-phone-prefix">+234</span>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    placeholder="803 456 7890"
                    value={form.phone}
                    onChange={handleChange}
                    autoComplete="tel"
                    required
                  />
                </div>
              </div>

              <div className="mg-login-field">
                <label htmlFor="password">Password</label>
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
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>
                </div>

                <div className="mg-forgot-row">
                  <Link to="/forgot-password">Forgot password?</Link>
                </div>
              </div>

              {message && (
                <div className="mg-login-message" role="status">
                  {message}
                </div>
              )}

              <button type="submit" className="mg-login-submit">
                Sign in <ArrowUpRight size={19} />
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
          <span>© {new Date().getFullYear()} Moregains Services</span>
          <span>Empowering Businesses. Financing Growth.</span>
        </footer>
      </div>
    </main>
  );
}

export default Login;
