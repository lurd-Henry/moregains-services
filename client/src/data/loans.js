export const loans = [
  {
    id: "LN-2026-00031",
    applicationId: "MG-2026-00108",
    name: "Small Business Loan",
    amount: 250000,
    interestRate: 10,
    totalRepayment: 275000,
    amountPaid: 110000,
    outstandingBalance: 165000,
    monthlyRepayment: 27500,
    duration: 10,
    startDate: "2026-09-01",
    nextPaymentDate: "2026-12-15",
    maturityDate: "2027-06-01",
    status: "Active",
    progress: 40,
    repayments: [
      { id: 1, date: "2026-10-01", amount: 27500, status: "Paid" },
      { id: 2, date: "2026-11-01", amount: 27500, status: "Paid" },
      { id: 3, date: "2026-12-01", amount: 27500, status: "Paid" },
      { id: 4, date: "2027-01-01", amount: 27500, status: "Upcoming" },
      { id: 5, date: "2027-02-01", amount: 27500, status: "Upcoming" },
    ],
  },
  {
    id: "LN-2026-00018",
    applicationId: "MG-2026-00045",
    name: "Business Support Loan",
    amount: 150000,
    interestRate: 10,
    totalRepayment: 165000,
    amountPaid: 165000,
    outstandingBalance: 0,
    monthlyRepayment: 16500,
    duration: 10,
    startDate: "2026-01-01",
    nextPaymentDate: null,
    maturityDate: "2026-10-01",
    status: "Completed",
    progress: 100,
    repayments: [
      { id: 1, date: "2026-02-01", amount: 16500, status: "Paid" },
      { id: 2, date: "2026-03-01", amount: 16500, status: "Paid" },
      { id: 3, date: "2026-04-01", amount: 16500, status: "Paid" },
      { id: 4, date: "2026-05-01", amount: 16500, status: "Paid" },
    ],
  },
  {
    id: "LN-2026-00042",
    applicationId: "MG-2026-00108",
    name: "Business Growth Loan",
    amount: 500000,
    interestRate: 10,
    totalRepayment: 550000,
    amountPaid: 0,
    outstandingBalance: 550000,
    monthlyRepayment: 55000,
    duration: 10,
    startDate: null,
    nextPaymentDate: null,
    maturityDate: null,
    status: "Pending Disbursement",
    progress: 0,
    repayments: [],
  },
];

export const formatLoanCurrency = (amount) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(amount);

export const formatLoanDate = (date) => {
  if (!date) return "Not available";

  return new Date(`${date}T00:00:00`).toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};
