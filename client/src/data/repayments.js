import { loans } from "./loans";

export const repayments = [
  {
    id: "RP-2026-00101",
    loanId: "LN-2026-00031",
    loanName: "Small Business Loan",
    amount: 27500,
    date: "2026-10-01",
    paymentMethod: "Bank Transfer",
    status: "Successful",
    reference: "MGTRX20261001001",
  },
  {
    id: "RP-2026-00102",
    loanId: "LN-2026-00031",
    loanName: "Small Business Loan",
    amount: 27500,
    date: "2026-11-01",
    paymentMethod: "Bank Transfer",
    status: "Successful",
    reference: "MGTRX20261101002",
  },
  {
    id: "RP-2026-00103",
    loanId: "LN-2026-00031",
    loanName: "Small Business Loan",
    amount: 27500,
    date: "2026-12-01",
    paymentMethod: "Bank Transfer",
    status: "Successful",
    reference: "MGTRX20261201003",
  },
  {
    id: "RP-2026-00104",
    loanId: "LN-2026-00031",
    loanName: "Small Business Loan",
    amount: 27500,
    date: "2027-01-01",
    paymentMethod: "Bank Transfer",
    status: "Pending",
    reference: "MGTRX20270101004",
  },
  {
    id: "RP-2026-00105",
    loanId: "LN-2026-00031",
    loanName: "Small Business Loan",
    amount: 27500,
    date: "2027-02-01",
    paymentMethod: "Bank Transfer",
    status: "Failed",
    reference: "MGTRX20270201005",
  },
];

export const upcomingRepayments = loans
  .filter((loan) => loan.status === "Active" && loan.nextPaymentDate)
  .map((loan) => ({
    id: `DUE-${loan.id}`,
    loanId: loan.id,
    loanName: loan.name,
    amount: loan.monthlyRepayment,
    dueDate: loan.nextPaymentDate,
    status: "Upcoming",
  }));

export const formatRepaymentCurrency = (amount) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(amount);

export const formatRepaymentDate = (date) => {
  if (!date) return "Not available";

  return new Date(`${date}T00:00:00`).toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};
