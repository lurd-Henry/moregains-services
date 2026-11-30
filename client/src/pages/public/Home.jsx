import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  ArrowRight,
  ShieldCheck,
  Wallet,
  TrendingUp,
  Clock3,
  Store,
  CheckCircle2,
  Menu,
  X
} from "lucide-react";
import { useState } from "react";

function Home() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <main className="mg-home">
      <nav className="mg-navbar">
        <Link to="/" className="mg-brand">
          <span className="mg-brand-mark">M</span>
          <span>
            moregains<span>.</span>
            <small>SERVICES</small>
          </span>
        </Link>

        <div className={`mg-nav-links ${menuOpen ? "open" : ""}`}>
          <a href="#about" onClick={() => setMenuOpen(false)}>About</a>
          <a href="#benefits" onClick={() => setMenuOpen(false)}>Benefits</a>
          <a href="#process" onClick={() => setMenuOpen(false)}>How it works</a>
        </div>

        <div className="mg-nav-actions">
          <Link to="/login" className="mg-nav-login">Log in</Link>
          <Link to="/register" className="mg-nav-button">
            Get started <ArrowUpRight size={17} />
          </Link>
        </div>

        <button
          className="mg-menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
        >
          {menuOpen ? <X /> : <Menu />}
        </button>
      </nav>

      <section className="mg-hero" id="about">
        <div className="mg-hero-copy">
          <span className="mg-pill">
            <span className="mg-pill-dot" />
            MORE POSSIBILITIES
          </span>

          <h1>
            A little boost.
            <br />
            A bigger <span>tomorrow.</span>
          </h1>

          <p>
            Your business has somewhere to go.
            We're here to help you take the next step with
            accessible financing opportunities designed
            around growing businesses.
          </p>

          <div className="mg-hero-actions">
            <Link to="/register" className="mg-primary-button">
              Get started <ArrowRight size={18} />
            </Link>
            <Link to="/login" className="mg-secondary-button">
              Access your account
            </Link>
          </div>

          <div className="mg-trust-note">
            <ShieldCheck size={18} />
            A structured approach to business financing.
          </div>
        </div>

        <div className="mg-hero-visual">
          <div className="mg-preview-top">
            <div>
              <span className="mg-preview-label">MOREGAINS ACCOUNT</span>
              <h3>Business growth starts here.</h3>
            </div>
            <span className="mg-preview-avatar">M</span>
          </div>

          <div className="mg-preview-balance">
            <span>YOUR FINANCIAL JOURNEY</span>
            <div className="mg-preview-amount">₦120,000</div>
            <div className="mg-preview-status">
              <CheckCircle2 size={15} />
              Example loan amount
            </div>
            <div className="mg-preview-progress">
              <span />
            </div>
            <div className="mg-preview-progress-text">
              <span>Business financing</span>
              <span>Explore opportunities</span>
            </div>
          </div>

          <div className="mg-preview-bottom">
            <div className="mg-preview-icon">
              <Wallet size={21} />
            </div>
            <div>
              <strong>One step at a time.</strong>
              <span>Track your application and progress.</span>
            </div>
            <ArrowUpRight size={20} />
          </div>

          <div className="mg-floating-tag">
            <TrendingUp size={17} />
            <span>Room to grow</span>
          </div>
        </div>
      </section>

      <section className="mg-stats-strip">
        <div>
          <ShieldCheck size={21} />
          <span>Structured verification</span>
        </div>
        <div>
          <Store size={21} />
          <span>Business focused</span>
        </div>
        <div>
          <Clock3 size={21} />
          <span>Organized application process</span>
        </div>
      </section>

      <section className="mg-benefits" id="benefits">
        <div className="mg-section-heading">
          <span className="mg-section-tag">WHY MOREGAINS</span>
          <h2>
            Financial support with
            <span> business in mind.</span>
          </h2>
          <p>
            Every business journey is different.
            Your financing experience should recognize that.
          </p>
        </div>

        <div className="mg-benefit-grid">
          <article className="mg-benefit-card">
            <div className="mg-benefit-icon">
              <Wallet size={24} />
            </div>
            <h3>Business financing</h3>
            <p>
              Explore financing opportunities designed to support
              small businesses and entrepreneurs.
            </p>
            <ArrowUpRight size={19} />
          </article>

          <article className="mg-benefit-card">
            <div className="mg-benefit-icon">
              <ShieldCheck size={24} />
            </div>
            <h3>Structured verification</h3>
            <p>
              A guided onboarding process for personal information,
              identity and business details.
            </p>
            <ArrowUpRight size={19} />
          </article>

          <article className="mg-benefit-card">
            <div className="mg-benefit-icon">
              <TrendingUp size={24} />
            </div>
            <h3>Growth focused</h3>
            <p>
              A platform designed around the real needs of
              business owners and their growth journey.
            </p>
            <ArrowUpRight size={19} />
          </article>
        </div>
      </section>

      <section className="mg-process" id="process">
        <div className="mg-process-copy">
          <span className="mg-section-tag">YOUR JOURNEY</span>
          <h2>
            From an idea
            <br />
            to <span>what's next.</span>
          </h2>
          <p>
            Getting started shouldn't feel complicated.
            Our onboarding journey is organized into clear steps
            so you can understand where you are and what comes next.
          </p>
          <Link to="/register" className="mg-primary-button">
            Start your journey <ArrowRight size={18} />
          </Link>
        </div>

        <div className="mg-process-steps">
          {[
            ["01", "Create your account", "Provide your basic personal details."],
            ["02", "Complete verification", "Submit your identity and business information."],
            ["03", "Meet your agent", "Your assigned agent reviews your application."],
            ["04", "Explore financing", "Follow your application and its progress."]
          ].map(([number, title, description]) => (
            <div className="mg-process-step" key={number}>
              <span>{number}</span>
              <div>
                <h3>{title}</h3>
                <p>{description}</p>
              </div>
              <CheckCircle2 size={20} />
            </div>
          ))}
        </div>
      </section>

      <section className="mg-cta">
        <div>
          <span>YOUR NEXT CHAPTER STARTS HERE</span>
          <h2>Let's make gains together.</h2>
          <p>Take the first step towards your business goals.</p>
        </div>
        <Link to="/register" className="mg-cta-button">
          Get started <ArrowUpRight size={19} />
        </Link>
      </section>

      <footer className="mg-footer">
        <Link to="/" className="mg-brand">
          <span className="mg-brand-mark">M</span>
          <span>
            moregains<span>.</span>
            <small>SERVICES</small>
          </span>
        </Link>

        <p>Empowering Businesses. Financing Growth.</p>

        <div>
          <Link to="/login">Log in</Link>
          <Link to="/register">Register</Link>
        </div>

        <small>© {new Date().getFullYear()} Moregains Services.</small>
      </footer>
    </main>
  );
}

export default Home;
