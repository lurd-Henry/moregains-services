const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

const authRoutes = require("./routes/authRoutes");
const healthRoutes = require("./routes/healthRoutes");
const accessRoutes = require("./routes/accessRoutes");
const customerProfileRoutes = require("./routes/customerProfileRoutes");
const districtRoutes = require("./routes/districtRoutes");
const verificationRoutes = require("./routes/verificationRoutes");
const fieldVisitRoutes = require("./routes/fieldVisitRoutes");
const creditAssessmentRoutes = require("./routes/creditAssessmentRoutes");
const loanApplicationRoutes = require("./routes/loanApplicationRoutes");
const disbursementRoutes = require("./routes/disbursementRoutes");
const loanRoutes = require("./routes/loanRoutes");
const loanTermsRoutes = require("./routes/loanTermsRoutes");
const repaymentRoutes = require("./routes/repaymentRoutes");
const ledgerRoutes = require("./routes/ledgerRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const auditLogRoutes = require("./routes/auditLogRoutes");
const reportRoutes = require("./routes/reportRoutes");
const supportRoutes = require("./routes/supportRoutes");
const corsOptions = require("./config/corsOptions");

const notFound = require("./middleware/notFound");
const errorHandler = require("./middleware/errorHandler");

const app = express();

// Trust Render's reverse proxy.
app.set("trust proxy", 1);

// Security headers.
app.use(helmet());

// Cross-origin access.
app.use(cors(corsOptions));

// Request body limits.
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({
  extended: true,
  limit: "1mb",
}));

// General API rate limiting.
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests. Please try again later.",
  },
});

app.use("/api", apiLimiter);

// Root health response.
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Moregains Services API is running.",
  });
});

// API routes.
app.use("/api/health", healthRoutes);

app.use("/api/auth", authRoutes);
app.use("/api/access", accessRoutes);

app.use("/api/customer/profile", customerProfileRoutes);
app.use("/api/districts", districtRoutes);

app.use("/api/verifications", verificationRoutes);
app.use("/api/field-visits", fieldVisitRoutes);
app.use("/api/credit-assessments", creditAssessmentRoutes);

app.use("/api/loan-applications", loanApplicationRoutes);
app.use("/api/loan-applications", loanTermsRoutes);

app.use("/api/disbursements", disbursementRoutes);
app.use("/api/loans", loanRoutes);
app.use("/api/repayments", repaymentRoutes);
app.use("/api/support", supportRoutes);
app.use("/api/ledger", ledgerRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/audit-logs", auditLogRoutes);
app.use("/api/reports", reportRoutes);

// 404 handler.
app.use(notFound);

// Central error handler.
app.use(errorHandler);

module.exports = app;
