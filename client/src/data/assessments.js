export const initialAssessments = [
  {
    id: "ASM-2026-00108",
    customerId: "CUS-2026-00108",
    customerName: "Grace Adeyemi",
    applicationId: "MG-2026-00108",
    visitId: "VIS-2026-00118",

    businessStability: 5,
    revenueConsistency: 5,
    repaymentCapacity: 4,
    businessExperience: 5,
    customerReliability: 4,

    monthlyRevenue: 1200000,
    monthlyExpenses: 720000,
    existingObligations: 80000,

    requestedAmount: 250000,

    riskLevel: "Low",

    score: 23,

    status: "Completed",

    strengths:
      "Established business with consistent operations and strong observed customer activity.",

    concerns:
      "Existing financial obligations should continue to be monitored.",

    notes:
      "Overall business condition appears suitable for the requested loan amount.",

    assessedAt: "2026-11-29",
  },

  {
    id: "ASM-2026-00076",
    customerId: "CUS-2026-00076",
    customerName: "David Okoro",
    applicationId: "MG-2026-00076",
    visitId: "VIS-2026-00109",

    businessStability: 3,
    revenueConsistency: 3,
    repaymentCapacity: 2,
    businessExperience: 3,
    customerReliability: 3,

    monthlyRevenue: 620000,
    monthlyExpenses: 470000,
    existingObligations: 90000,

    requestedAmount: 150000,

    riskLevel: "Medium",

    score: 14,

    status: "Completed",

    strengths:
      "Business has an established operating location and customer base.",

    concerns:
      "Additional financial information is required before a final recommendation.",

    notes:
      "Assessment requires further review before recommendation.",

    assessedAt: "2026-11-27",
  },
];

export const assessmentCriteria = [
  {
    key: "businessStability",
    label: "Business Stability",
    description:
      "How stable and established does the business appear?",
  },

  {
    key: "revenueConsistency",
    label: "Revenue Consistency",
    description:
      "How consistent does the reported business income appear?",
  },

  {
    key: "repaymentCapacity",
    label: "Repayment Capacity",
    description:
      "How comfortably could the customer handle the requested repayment?",
  },

  {
    key: "businessExperience",
    label: "Business Experience",
    description:
      "How much relevant operating experience does the customer have?",
  },

  {
    key: "customerReliability",
    label: "Customer Reliability",
    description:
      "How reliable does the customer appear based on available information?",
  },
];

export const formatAssessmentCurrency = (amount) => {
  return `₦${Number(amount || 0).toLocaleString("en-NG")}`;
};

export const calculateAssessmentScore = (assessment) => {
  const keys = assessmentCriteria.map(
    (criterion) => criterion.key
  );

  return keys.reduce(
    (total, key) => total + Number(assessment[key] || 0),
    0
  );
};

export const getAssessmentRisk = (score) => {
  if (score >= 21) return "Low";
  if (score >= 15) return "Medium";
  return "High";
};
