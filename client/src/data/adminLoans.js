export const initialAdminLoans = [
  {
    id: "MG-LN-2026-001",
    applicationId: "MG-APP-2026-003",
    customerId: "MG-CU-0018",
    customer: "Tunde Bakare",
    businessName: "Tunde Electronics",
    phone: "08067891234",
    district: "Agege",
    agent: "Tunde Balogun",

    loanType: "Business Loan",
    principal: 1000000,
    interestRate: 10,
    duration: 12,

    totalRepayable: 1100000,
    amountPaid: 275000,
    outstandingBalance: 825000,

    disbursementDate: "2026-11-26",
    firstRepaymentDate: "2026-12-26",
    maturityDate: "2027-11-26",

    repaymentFrequency: "Monthly",
    status: "Active"
  },
  {
    id: "MG-LN-2026-002",
    applicationId: "MG-APP-2026-006",
    customerId: "MG-CU-0030",
    customer: "Sarah Williams",
    businessName: "Sarah Beauty Store",
    phone: "08034567890",
    district: "Ikeja",
    agent: "Chioma Okafor",

    loanType: "Business Loan",
    principal: 500000,
    interestRate: 8,
    duration: 6,

    totalRepayable: 540000,
    amountPaid: 180000,
    outstandingBalance: 360000,

    disbursementDate: "2026-08-10",
    firstRepaymentDate: "2026-09-10",
    maturityDate: "2027-02-10",

    repaymentFrequency: "Monthly",
    status: "Active"
  },
  {
    id: "MG-LN-2026-003",
    applicationId: "MG-APP-2026-007",
    customerId: "MG-CU-0035",
    customer: "David Okoro",
    businessName: "David Provisions",
    phone: "08045678901",
    district: "Abule Egba",
    agent: "Michael Adeyemi",

    loanType: "Business Loan",
    principal: 300000,
    interestRate: 10,
    duration: 6,

    totalRepayable: 330000,
    amountPaid: 330000,
    outstandingBalance: 0,

    disbursementDate: "2026-04-01",
    firstRepaymentDate: "2026-05-01",
    maturityDate: "2026-10-01",

    repaymentFrequency: "Monthly",
    status: "Completed"
  },
  {
    id: "MG-LN-2026-004",
    applicationId: "MG-APP-2026-008",
    customerId: "MG-CU-0040",
    customer: "Grace Adeola",
    businessName: "Grace Catering",
    phone: "08056789012",
    district: "Surulere",
    agent: "Unassigned",

    loanType: "Business Loan",
    principal: 700000,
    interestRate: 12,
    duration: 12,

    totalRepayable: 784000,
    amountPaid: 130000,
    outstandingBalance: 654000,

    disbursementDate: "2026-06-01",
    firstRepaymentDate: "2026-07-01",
    maturityDate: "2027-06-01",

    repaymentFrequency: "Monthly",
    status: "Overdue"
  },
  {
    id: "MG-LN-2026-005",
    applicationId: "MG-APP-2026-009",
    customerId: "MG-CU-0045",
    customer: "Peter James",
    businessName: "PJ Mobile Accessories",
    phone: "08067890123",
    district: "Yaba",
    agent: "Emmanuel James",

    loanType: "Business Loan",
    principal: 200000,
    interestRate: 10,
    duration: 3,

    totalRepayable: 220000,
    amountPaid: 0,
    outstandingBalance: 220000,

    disbursementDate: "2026-11-15",
    firstRepaymentDate: "2026-12-15",
    maturityDate: "2027-02-15",

    repaymentFrequency: "Monthly",
    status: "Active"
  }
];

export const formatLoanCurrency = (amount) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0
  }).format(Number(amount) || 0);

export const formatLoanDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
};
