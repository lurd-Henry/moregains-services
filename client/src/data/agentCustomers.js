export const agentCustomers = [
  {
    id: "CUS-2026-00124",
    name: "Henry Lawson",
    phone: "0803 456 7821",
    email: "henry.lawson@example.com",
    gender: "Male",
    state: "Lagos",
    district: "Abule Egba",

    business: {
      name: "Henry Foods & More",
      category: "Food & Grocery",
      type: "Sole Proprietorship",
      address: "12 Adekunle Street, Abule Egba",
      yearsOperating: 3,
      monthlyRevenue: 850000,
      employees: 4,
    },

    application: {
      id: "MG-2026-00124",
      product: "Business Growth Loan",
      amount: 500000,
      status: "Under Review",
    },

    verificationStatus: "Pending",
    assessmentStatus: "Not Started",
    recommendationStatus: "Pending",

    registeredAt: "2026-11-18",
    lastActivity: "2026-11-28",
  },

  {
    id: "CUS-2026-00108",
    name: "Grace Adeyemi",
    phone: "0812 774 2190",
    email: "grace.adeyemi@example.com",
    gender: "Female",
    state: "Lagos",
    district: "Abule Egba",

    business: {
      name: "Grace Fashion Hub",
      category: "Fashion",
      type: "Registered Business",
      address: "44 College Road, Abule Egba",
      yearsOperating: 5,
      monthlyRevenue: 1200000,
      employees: 7,
    },

    application: {
      id: "MG-2026-00108",
      product: "Small Business Loan",
      amount: 250000,
      status: "Approved",
    },

    verificationStatus: "Verified",
    assessmentStatus: "Completed",
    recommendationStatus: "Recommended",

    registeredAt: "2026-11-10",
    lastActivity: "2026-11-27",
  },

  {
    id: "CUS-2026-00076",
    name: "David Okoro",
    phone: "0806 981 4432",
    email: "david.okoro@example.com",
    gender: "Male",
    state: "Lagos",
    district: "Abule Egba",

    business: {
      name: "David Electronics",
      category: "Electronics",
      type: "Sole Proprietorship",
      address: "8 Market Road, Abule Egba",
      yearsOperating: 2,
      monthlyRevenue: 620000,
      employees: 2,
    },

    application: {
      id: "MG-2026-00076",
      product: "Business Support Loan",
      amount: 150000,
      status: "Rejected",
    },

    verificationStatus: "Needs Review",
    assessmentStatus: "Completed",
    recommendationStatus: "Not Recommended",

    registeredAt: "2026-10-29",
    lastActivity: "2026-11-25",
  },

  {
    id: "CUS-2026-00139",
    name: "Blessing Williams",
    phone: "0814 332 9087",
    email: "blessing.williams@example.com",
    gender: "Female",
    state: "Lagos",
    district: "Abule Egba",

    business: {
      name: "Blessing Beauty Studio",
      category: "Beauty & Personal Care",
      type: "Sole Proprietorship",
      address: "21 Unity Avenue, Abule Egba",
      yearsOperating: 4,
      monthlyRevenue: 730000,
      employees: 3,
    },

    application: {
      id: "MG-2026-00139",
      product: "Business Growth Loan",
      amount: 350000,
      status: "Submitted",
    },

    verificationStatus: "In Progress",
    assessmentStatus: "Not Started",
    recommendationStatus: "Pending",

    registeredAt: "2026-11-22",
    lastActivity: "2026-11-29",
  },

  {
    id: "CUS-2026-00151",
    name: "Samuel Ibrahim",
    phone: "0809 221 6714",
    email: "samuel.ibrahim@example.com",
    gender: "Male",
    state: "Lagos",
    district: "Abule Egba",

    business: {
      name: "Sam's Provision Store",
      category: "Retail",
      type: "Sole Proprietorship",
      address: "5 Alhaji Musa Street, Abule Egba",
      yearsOperating: 6,
      monthlyRevenue: 980000,
      employees: 5,
    },

    application: {
      id: "MG-2026-00151",
      product: "Business Growth Loan",
      amount: 450000,
      status: "Submitted",
    },

    verificationStatus: "Pending",
    assessmentStatus: "Not Started",
    recommendationStatus: "Pending",

    registeredAt: "2026-11-26",
    lastActivity: "2026-11-29",
  },
];

export const formatAgentCurrency = (amount) => {
  return `₦${Number(amount || 0).toLocaleString("en-NG")}`;
};

export const formatAgentDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};
