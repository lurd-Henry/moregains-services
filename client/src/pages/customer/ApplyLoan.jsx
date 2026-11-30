import { useState } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../../layouts/DashboardLayout.jsx";

const loanProducts = [
  {
    name: "Small Business Loan",
    description: "For everyday business needs and working capital.",
    min: 50000,
    max: 300000,
    interest: "10%",
  },
  {
    name: "Business Growth Loan",
    description: "For business expansion and equipment purchases.",
    min: 100000,
    max: 1000000,
    interest: "12%",
  },
  {
    name: "Business Support Loan",
    description: "Extra financial support for eligible small businesses.",
    min: 25000,
    max: 200000,
    interest: "8%",
  },
];

const initialForm = {
  product: "",
  amount: "",
  duration: "6",
  purpose: "",
  otherPurpose: "",
  businessName: "",
  businessType: "",
  businessAddress: "",
  monthlyRevenue: "",
  monthlyExpenses: "",
  employees: "",
  additionalInformation: "",
  declaration: false,
};

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));

function ApplyLoan() {
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);

  const selectedProduct = loanProducts.find(
    (product) => product.name === form.product
  );

  const updateForm = (key, value) => {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));
  };

  const amount = Number(form.amount || 0);

  const estimatedInterest = selectedProduct
    ? amount * (Number(selectedProduct.interest.replace("%", "")) / 100)
    : 0;

  const estimatedTotal = amount + estimatedInterest;

  const monthlyRepayment =
    Number(form.duration) > 0
      ? estimatedTotal / Number(form.duration)
      : 0;

  const validateStep = () => {
    if (step === 1) {
      if (!form.product) {
        alert("Please select a loan product.");
        return false;
      }

      if (
        !amount ||
        amount < selectedProduct.min ||
        amount > selectedProduct.max
      ) {
        alert(
          `Enter an amount between ${formatCurrency(selectedProduct.min)} and ${formatCurrency(selectedProduct.max)}.`
        );
        return false;
      }

      if (!form.duration) {
        alert("Please select a repayment duration.");
        return false;
      }

      return true;
    }

    if (step === 2) {
      if (!form.businessName || !form.businessType) {
        alert("Please provide your business name and business type.");
        return false;
      }

      if (!form.businessAddress || !form.monthlyRevenue) {
        alert("Please complete your business address and monthly revenue.");
        return false;
      }

      return true;
    }

    if (step === 3) {
      if (!form.purpose) {
        alert("Please select your loan purpose.");
        return false;
      }

      if (
        form.purpose === "Other" &&
        !form.otherPurpose.trim()
      ) {
        alert("Please explain your loan purpose.");
        return false;
      }

      if (!form.declaration) {
        alert("Please accept the application declaration.");
        return false;
      }

      return true;
    }

    return true;
  };

  const nextStep = () => {
    if (validateStep()) {
      setStep((previous) => Math.min(previous + 1, 4));
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const previousStep = () => {
    setStep((previous) => Math.max(previous - 1, 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const submitApplication = () => {
    if (!validateStep()) return;

    setSubmitting(true);

    const application = {
      id: `MG-2026-${Math.floor(10000 + Math.random() * 89999)}`,
      product: form.product,
      amount,
      duration: Number(form.duration),
      interest: selectedProduct.interest,
      estimatedTotal,
      monthlyRepayment,
      purpose:
        form.purpose === "Other"
          ? form.otherPurpose
          : form.purpose,
      businessName: form.businessName,
      businessType: form.businessType,
      businessAddress: form.businessAddress,
      monthlyRevenue: Number(form.monthlyRevenue),
      monthlyExpenses: Number(form.monthlyExpenses || 0),
      employees: form.employees,
      additionalInformation: form.additionalInformation,
      status: "Submitted",
      progress: 10,
      submittedAt: new Date().toISOString(),
    };

    const existing = JSON.parse(
      localStorage.getItem("moregains_customer_applications") || "[]"
    );

    localStorage.setItem(
      "moregains_customer_applications",
      JSON.stringify([application, ...existing])
    );

    setTimeout(() => {
      setSubmitting(false);
      navigate("/dashboard/applications");
    }, 700);
  };

  return (
    <DashboardLayout activePage="Apply for a Loan" role="customer">
      <div className="mg-apply-page">

        <div className="mg-page-heading">
          <div>
            <span className="mg-apply-eyebrow">FINANCIAL SUPPORT</span>
            <h1>Apply for a Loan</h1>
            <p>
              Tell us about your business and what you need funding for.
            </p>
          </div>
        </div>

        <div className="mg-apply-progress-card">
          <div className="mg-apply-progress-top">
            <span>Application Progress</span>
            <strong>Step {step} of 4</strong>
          </div>

          <div className="mg-apply-progress-track">
            <div
              className="mg-apply-progress-fill"
              style={{ width: `${(step / 4) * 100}%` }}
            />
          </div>

          <div className="mg-apply-step-labels">
            {["Loan Details", "Business Details", "Loan Purpose", "Review"].map(
              (label, index) => (
                <span
                  key={label}
                  className={step >= index + 1 ? "active" : ""}
                >
                  {label}
                </span>
              )
            )}
          </div>
        </div>

        <div className="mg-apply-content">

          {/* STEP 1 */}

          {step === 1 && (
            <section className="mg-apply-card">
              <div className="mg-apply-section-heading">
                <h2>Choose Your Loan</h2>
                <p>Select the financial product that suits your needs.</p>
              </div>

              <div className="mg-apply-products">
                {loanProducts.map((product) => (
                  <button
                    type="button"
                    key={product.name}
                    className={`mg-apply-product ${form.product === product.name ? "selected" : ""}`}
                    onClick={() => {
                      updateForm("product", product.name);
                      updateForm("amount", "");
                    }}
                  >
                    <span className="mg-apply-product-radio">
                      {form.product === product.name ? "✓" : ""}
                    </span>

                    <strong>{product.name}</strong>
                    <p>{product.description}</p>

                    <div>
                      <span>Loan range</span>
                      <b>
                        {formatCurrency(product.min)} – {formatCurrency(product.max)}
                      </b>
                    </div>

                    <small>{product.interest} estimated interest</small>
                  </button>
                ))}
              </div>

              {selectedProduct && (
                <>
                  <div className="mg-apply-field">
                    <label>How much do you want to borrow?</label>
                    <input
                      type="number"
                      min={selectedProduct.min}
                      max={selectedProduct.max}
                      placeholder="Enter loan amount"
                      value={form.amount}
                      onChange={(event) =>
                        updateForm("amount", event.target.value)
                      }
                    />

                    <small>
                      Minimum: {formatCurrency(selectedProduct.min)} ·
                      Maximum: {formatCurrency(selectedProduct.max)}
                    </small>
                  </div>

                  <div className="mg-apply-field">
                    <label>Preferred Repayment Duration</label>
                    <select
                      value={form.duration}
                      onChange={(event) =>
                        updateForm("duration", event.target.value)
                      }
                    >
                      <option value="3">3 months</option>
                      <option value="6">6 months</option>
                      <option value="9">9 months</option>
                      <option value="12">12 months</option>
                    </select>
                  </div>

                  {amount > 0 && (
                    <div className="mg-apply-estimate">
                      <h3>Estimated Repayment Summary</h3>

                      <div>
                        <span>Loan Amount</span>
                        <strong>{formatCurrency(amount)}</strong>
                      </div>

                      <div>
                        <span>Estimated Interest</span>
                        <strong>{formatCurrency(estimatedInterest)}</strong>
                      </div>

                      <div>
                        <span>Total Estimated Repayment</span>
                        <strong>{formatCurrency(estimatedTotal)}</strong>
                      </div>

                      <div className="highlight">
                        <span>Estimated Monthly Repayment</span>
                        <strong>{formatCurrency(monthlyRepayment)}</strong>
                      </div>

                      <small>
                        Illustrative estimate only. Final rates, fees and
                        repayment terms are subject to assessment and approval.
                      </small>
                    </div>
                  )}
                </>
              )}
            </section>
          )}

          {/* STEP 2 */}

          {step === 2 && (
            <section className="mg-apply-card">
              <div className="mg-apply-section-heading">
                <h2>Business Information</h2>
                <p>Provide details about the business requesting funding.</p>
              </div>

              <div className="mg-apply-form-grid">
                <div className="mg-apply-field">
                  <label>Business Name *</label>
                  <input
                    value={form.businessName}
                    onChange={(event) =>
                      updateForm("businessName", event.target.value)
                    }
                    placeholder="Enter business name"
                  />
                </div>

                <div className="mg-apply-field">
                  <label>Business Category *</label>
                  <select
                    value={form.businessType}
                    onChange={(event) =>
                      updateForm("businessType", event.target.value)
                    }
                  >
                    <option value="">Select category</option>
                    <option>Retail and Trading</option>
                    <option>Fashion and Tailoring</option>
                    <option>Food and Catering</option>
                    <option>Agriculture</option>
                    <option>Transportation</option>
                    <option>Technology</option>
                    <option>Beauty and Personal Care</option>
                    <option>Other Services</option>
                  </select>
                </div>

                <div className="mg-apply-field full">
                  <label>Business Address *</label>
                  <textarea
                    value={form.businessAddress}
                    onChange={(event) =>
                      updateForm("businessAddress", event.target.value)
                    }
                    placeholder="Enter your business location"
                    rows="3"
                  />
                </div>

                <div className="mg-apply-field">
                  <label>Average Monthly Revenue (₦) *</label>
                  <input
                    type="number"
                    min="0"
                    value={form.monthlyRevenue}
                    onChange={(event) =>
                      updateForm("monthlyRevenue", event.target.value)
                    }
                    placeholder="e.g. 350000"
                  />
                </div>

                <div className="mg-apply-field">
                  <label>Average Monthly Expenses (₦)</label>
                  <input
                    type="number"
                    min="0"
                    value={form.monthlyExpenses}
                    onChange={(event) =>
                      updateForm("monthlyExpenses", event.target.value)
                    }
                    placeholder="e.g. 150000"
                  />
                </div>

                <div className="mg-apply-field">
                  <label>Number of Employees</label>
                  <select
                    value={form.employees}
                    onChange={(event) =>
                      updateForm("employees", event.target.value)
                    }
                  >
                    <option value="">Select</option>
                    <option>Just me</option>
                    <option>2–5</option>
                    <option>6–10</option>
                    <option>11–20</option>
                    <option>More than 20</option>
                  </select>
                </div>
              </div>
            </section>
          )}

          {/* STEP 3 */}

          {step === 3 && (
            <section className="mg-apply-card">
              <div className="mg-apply-section-heading">
                <h2>Loan Purpose</h2>
                <p>Help us understand how the funds will support your business.</p>
              </div>

              <div className="mg-apply-field">
                <label>What will you use the loan for? *</label>

                <div className="mg-apply-purpose-options">
                  {[
                    "Purchase of inventory",
                    "Business expansion",
                    "Equipment and machinery",
                    "Working capital",
                    "Business renovation",
                    "Other",
                  ].map((purpose) => (
                    <button
                      type="button"
                      key={purpose}
                      className={form.purpose === purpose ? "selected" : ""}
                      onClick={() => updateForm("purpose", purpose)}
                    >
                      {form.purpose === purpose ? "✓ " : "+ "}
                      {purpose}
                    </button>
                  ))}
                </div>
              </div>

              {form.purpose === "Other" && (
                <div className="mg-apply-field">
                  <label>Explain your loan purpose</label>
                  <textarea
                    rows="3"
                    value={form.otherPurpose}
                    onChange={(event) =>
                      updateForm("otherPurpose", event.target.value)
                    }
                    placeholder="Tell us what you need the loan for..."
                  />
                </div>
              )}

              <div className="mg-apply-field">
                <label>Additional Information</label>
                <textarea
                  rows="5"
                  value={form.additionalInformation}
                  onChange={(event) =>
                    updateForm("additionalInformation", event.target.value)
                  }
                  placeholder="Share anything else that may help us understand your business and funding needs..."
                />
              </div>

              <label className="mg-apply-declaration">
                <input
                  type="checkbox"
                  checked={form.declaration}
                  onChange={(event) =>
                    updateForm("declaration", event.target.checked)
                  }
                />

                <span>
                  I confirm that the information provided is accurate and
                  complete to the best of my knowledge. I understand that
                  submitting this application does not guarantee loan approval.
                </span>
              </label>
            </section>
          )}

          {/* STEP 4 */}

          {step === 4 && (
            <section className="mg-apply-card">
              <div className="mg-apply-section-heading">
                <h2>Review Your Application</h2>
                <p>Check your information before submitting.</p>
              </div>

              <div className="mg-apply-review-group">
                <div className="mg-apply-review-heading">
                  <h3>Loan Details</h3>
                  <button onClick={() => setStep(1)}>Edit</button>
                </div>

                <div className="mg-apply-review-row">
                  <span>Loan Product</span>
                  <strong>{form.product}</strong>
                </div>

                <div className="mg-apply-review-row">
                  <span>Requested Amount</span>
                  <strong>{formatCurrency(amount)}</strong>
                </div>

                <div className="mg-apply-review-row">
                  <span>Repayment Duration</span>
                  <strong>{form.duration} months</strong>
                </div>

                <div className="mg-apply-review-row">
                  <span>Estimated Total Repayment</span>
                  <strong>{formatCurrency(estimatedTotal)}</strong>
                </div>
              </div>

              <div className="mg-apply-review-group">
                <div className="mg-apply-review-heading">
                  <h3>Business Details</h3>
                  <button onClick={() => setStep(2)}>Edit</button>
                </div>

                <div className="mg-apply-review-row">
                  <span>Business Name</span>
                  <strong>{form.businessName}</strong>
                </div>

                <div className="mg-apply-review-row">
                  <span>Category</span>
                  <strong>{form.businessType}</strong>
                </div>

                <div className="mg-apply-review-row">
                  <span>Monthly Revenue</span>
                  <strong>{formatCurrency(form.monthlyRevenue)}</strong>
                </div>
              </div>

              <div className="mg-apply-review-group">
                <div className="mg-apply-review-heading">
                  <h3>Loan Purpose</h3>
                  <button onClick={() => setStep(3)}>Edit</button>
                </div>

                <div className="mg-apply-review-row">
                  <span>Purpose</span>
                  <strong>
                    {form.purpose === "Other"
                      ? form.otherPurpose
                      : form.purpose}
                  </strong>
                </div>
              </div>

              <div className="mg-apply-final-notice">
                Your application will be submitted for review. A district
                agent may contact you for additional information or business
                verification.
              </div>
            </section>
          )}

          {/* NAVIGATION */}

          <div className="mg-apply-actions">
            {step > 1 ? (
              <button
                className="mg-apply-back-button"
                onClick={previousStep}
              >
                ← Back
              </button>
            ) : (
              <button
                className="mg-apply-back-button"
                onClick={() => navigate("/dashboard")}
              >
                Cancel
              </button>
            )}

            {step < 4 ? (
              <button
                className="mg-apply-next-button"
                onClick={nextStep}
              >
                Continue →
              </button>
            ) : (
              <button
                className="mg-apply-next-button"
                onClick={submitApplication}
                disabled={submitting}
              >
                {submitting ? "Submitting..." : "Submit Application"}
              </button>
            )}
          </div>

          <p className="mg-apply-demo-note">
            🔒 Your information is currently handled in a frontend demo.
            Secure application processing will be enabled with the backend.
          </p>

        </div>
      </div>
    </DashboardLayout>
  );
}

export default ApplyLoan;
