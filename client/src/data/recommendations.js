export const initialRecommendations = [
  {
    id: "REC-2026-00108",
    assessmentId: "ASM-2026-00108",
    customerId: "CUS-2026-00108",
    customerName: "Grace Adeyemi",
    applicationId: "MG-2026-00108",
    requestedAmount: 250000,
    recommendedAmount: 250000,
    decision: "Recommended",
    conditions: "Customer should maintain the verified business location and continue regular repayments.",
    reasoning:
      "The customer demonstrates stable business operations, consistent revenue, strong repayment capacity, and relevant business experience.",
    additionalNotes:
      "Assessment findings support the requested amount. No major concerns were identified during the review.",
    submittedAt: "2026-11-29",
    status: "Submitted",
  },
  {
    id: "REC-2026-00076",
    assessmentId: "ASM-2026-00076",
    customerId: "CUS-2026-00076",
    customerName: "David Okoro",
    applicationId: "MG-2026-00076",
    requestedAmount: 150000,
    recommendedAmount: 100000,
    decision: "Recommended with Conditions",
    conditions:
      "Additional financial information should be provided before final approval. Recommended amount should remain below the original request.",
    reasoning:
      "The business is established, but repayment capacity and existing obligations require additional caution.",
    additionalNotes:
      "A reduced recommendation may provide a more conservative starting point.",
    submittedAt: "2026-11-27",
    status: "Submitted",
  },
];

export const recommendationDecisions = [
  {
    value: "Recommended",
    label: "Recommended",
    description: "The application is suitable for the requested amount.",
  },
  {
    value: "Recommended with Conditions",
    label: "Recommended with Conditions",
    description: "The application may proceed if specified conditions are satisfied.",
  },
  {
    value: "Do Not Recommend",
    label: "Do Not Recommend",
    description: "The available information does not support recommending the application.",
  },
  {
    value: "Needs Further Review",
    label: "Needs Further Review",
    description: "More information or investigation is required before making a recommendation.",
  },
];

export const formatRecommendationCurrency = (amount) =>
  `₦${Number(amount || 0).toLocaleString("en-NG")}`;

export const getRecommendationDecisionClass = (decision) => {
  switch (decision) {
    case "Recommended":
      return "recommended";

    case "Recommended with Conditions":
      return "conditional";

    case "Do Not Recommend":
      return "not-recommended";

    case "Needs Further Review":
      return "review";

    default:
      return "";
  }
};
