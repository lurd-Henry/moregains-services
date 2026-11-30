import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  Facebook,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  Phone
} from "lucide-react";

const footerGroups = [
  {
    title: "Company",
    links: [
      ["About Moregains", "/about"],
      ["Our Services", "/services"],
      ["Contact Us", "/contact"],
      ["Careers", "/careers"]
    ]
  },
  {
    title: "Products",
    links: [
      ["Business Financing", "/financing"],
      ["Loan Application", "/apply"],
      ["Customer Portal", "/login"],
      ["Agent Portal", "/agent/login"]
    ]
  },
  {
    title: "Resources",
    links: [
      ["Frequently Asked Questions", "/faqs"],
      ["Help Centre", "/help"],
      ["How It Works", "/#process"],
      ["Financial Education", "/resources"]
    ]
  },
  {
    title: "Legal",
    links: [
      ["Terms & Conditions", "/legal/terms"],
      ["Privacy Policy", "/legal/privacy"],
      ["Cookie Policy", "/legal/cookies"],
      ["Loan Agreement", "/legal/loan-agreement"],
      ["Responsible Lending", "/legal/responsible-lending"]
    ]
  }
];

function Footer() {
  return (
    <footer className="mg-footer">
      <div className="mg-footer-main">
        <div className="mg-footer-brand">
          <Link to="/" className="mg-brand">
            <span className="mg-brand-mark">M</span>
            <span>
              moregains<span>.</span>
              <small>SERVICES</small>
            </span>
          </Link>

          <p>
            Empowering businesses. Financing growth.
            Helping entrepreneurs take meaningful steps
            towards their business goals.
          </p>

          <div className="mg-footer-contact">
            <a href="mailto:hello@moregains.com">
              <Mail size={15} />
              Contact our team
            </a>
            <span>
              <MapPin size={15} />
              Nigeria
            </span>
          </div>

          <div className="mg-footer-socials">
            <a href="#" aria-label="Facebook"><Facebook size={17} /></a>
            <a href="#" aria-label="Instagram"><Instagram size={17} /></a>
            <a href="#" aria-label="LinkedIn"><Linkedin size={17} /></a>
          </div>
        </div>

        <div className="mg-footer-groups">
          {footerGroups.map((group) => (
            <div className="mg-footer-group" key={group.title}>
              <h4>{group.title}</h4>

              {group.links.map(([label, path]) => (
                <Link to={path} key={label}>
                  {label}
                  <ArrowUpRight size={12} />
                </Link>
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="mg-footer-account">
        <div>
          <span className="mg-footer-account-dot" />
          <div>
            <strong>Already part of Moregains?</strong>
            <p>Access your account and continue your journey.</p>
          </div>
        </div>

        <div className="mg-footer-account-actions">
          <Link to="/login">Customer Login</Link>
          <Link to="/demo-access">Explore Demo</Link>
        </div>
      </div>

      <div className="mg-footer-bottom">
        <span>© {new Date().getFullYear()} Moregains Services. All rights reserved.</span>

        <div>
          <Link to="/legal/terms">Terms</Link>
          <Link to="/legal/privacy">Privacy</Link>
          <Link to="/legal/cookies">Cookies</Link>
        </div>

        <span>Built around business growth.</span>
      </div>
    </footer>
  );
}

export default Footer;
