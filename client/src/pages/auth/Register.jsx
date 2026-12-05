import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  ArrowLeft,
  ArrowRight,
  UserRound,
  Mail,
  Phone,
  LockKeyhole,
  Eye,
  EyeOff,
  ShieldCheck,
  Store
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

function Register() {
  const navigate = useNavigate();

  const { register } = useAuth();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    terms: false
  });

  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    if (form.password.length < 8) {
      setError("Your password must contain at least 8 characters.");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Your passwords do not match.");
      return;
    }

    if (!form.terms) {
      setError("Please accept the terms and conditions.");
      return;
    }

    const fullName = `${form.firstName.trim()} ${form.lastName.trim()}`;

    setLoading(true);

    try {
      await register({
        fullName,
        email: form.email.trim().toLowerCase(),
        phone: form.phone.trim(),
        password: form.password
      });

      navigate("/dashboard", { replace: true });

    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to create your account. Please try again."
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="register-page">

      <section className="register-visual">

        <Link to="/" className="register-brand">
          <span className="register-brand-icon">M</span>

          <span>
            moregains<span className="brand-dot">.</span>
          </span>
        </Link>

        <div className="register-visual-content">

          <span className="register-eyebrow">
            <Store size={16} />
            BUILT FOR BUSINESS OWNERS
          </span>

          <h1>
            Every great business deserves
            <span> room to grow.</span>
          </h1>

          <p>
            Your next chapter starts with a simple step.
            Create your account and explore financing
            opportunities designed to support your business.
          </p>

          <div className="register-benefit">

            <div className="register-benefit-icon">
              <ShieldCheck size={22} />
            </div>

            <div>
              <strong>A structured onboarding experience</strong>

              <span>
                Clear steps. Organized verification. Business focused.
              </span>
            </div>

          </div>

        </div>

        <span className="register-visual-footer">
          Empowering Businesses. Financing Growth.
        </span>

      </section>

      <section className="register-form-section">

        <div className="register-form-container">

          <Link to="/" className="register-back">
            <ArrowLeft size={17} />
            Back to home
          </Link>

          <div className="register-heading">

            <span className="register-step">
              GET STARTED
            </span>

            <h2>Create your account</h2>

            <p>
              Start your journey with Moregains Services.
              It only takes a few minutes.
            </p>

          </div>

          <form onSubmit={handleSubmit} className="register-form">

            <div className="register-input-row">

              <div className="register-field">

                <label htmlFor="firstName">
                  First name
                </label>

                <div className="register-input">

                  <UserRound size={18} />

                  <input
                    id="firstName"
                    name="firstName"
                    type="text"
                    placeholder="Your first name"
                    value={form.firstName}
                    onChange={handleChange}
                    autoComplete="given-name"
                    required
                  />

                </div>

              </div>

              <div className="register-field">

                <label htmlFor="lastName">
                  Last name
                </label>

                <div className="register-input">

                  <input
                    id="lastName"
                    name="lastName"
                    type="text"
                    placeholder="Your last name"
                    value={form.lastName}
                    onChange={handleChange}
                    autoComplete="family-name"
                    required
                  />

                </div>

              </div>

            </div>

            <div className="register-field">

              <label htmlFor="email">
                Email address
              </label>

              <div className="register-input">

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

            <div className="register-field">

              <label htmlFor="phone">
                Phone number
              </label>

              <div className="register-input">

                <Phone size={18} />

                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  placeholder="e.g. 08012345678"
                  value={form.phone}
                  onChange={handleChange}
                  autoComplete="tel"
                  required
                />

              </div>

            </div>

            <div className="register-field">

              <label htmlFor="password">
                Create password
              </label>

              <div className="register-input">

                <LockKeyhole size={18} />

                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="At least 8 characters"
                  value={form.password}
                  onChange={handleChange}
                  autoComplete="new-password"
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Toggle password visibility"
                >
                  {showPassword
                    ? <EyeOff size={18} />
                    : <Eye size={18} />
                  }
                </button>

              </div>

            </div>

            <div className="register-field">

              <label htmlFor="confirmPassword">
                Confirm password
              </label>

              <div className="register-input">

                <LockKeyhole size={18} />

                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="Enter your password again"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  autoComplete="new-password"
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                  aria-label="Toggle confirm password visibility"
                >
                  {showConfirmPassword
                    ? <EyeOff size={18} />
                    : <Eye size={18} />
                  }
                </button>

              </div>

            </div>

            <label className="register-terms">

              <input
                type="checkbox"
                name="terms"
                checked={form.terms}
                onChange={handleChange}
              />

              <span>
                I agree to Moregains' terms of service and privacy policy.
              </span>

            </label>

            {error && (
              <div className="register-message" role="alert">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="register-submit"
              disabled={loading}
            >
              {loading ? "Creating account..." : "Create account"}

              {!loading && <ArrowRight size={18} />}
            </button>

          </form>

          <p className="register-login">
            Already have an account?
            <Link to="/login"> Log in</Link>
          </p>

          <div className="register-security">
            <ShieldCheck size={16} />

            Your information is handled through a structured onboarding process.
          </div>

        </div>

      </section>

    </main>
  );
}

export default Register;
