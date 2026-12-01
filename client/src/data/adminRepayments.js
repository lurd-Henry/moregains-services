export const initialAdminRepayments = [
  {
    id: "MG-RP-2026-001",
    loanId: "MG-LN-2026-001",
    customerId: "MG-CU-0018",
    customer: "Tunde Bakare",
    businessName: "Tunde Electronics",
    amount: 91667,
    paymentMethod: "Bank Transfer",
    reference: "MGPAY2026001",
    dueDate: "2026-12-26",
    paymentDate: "2026-12-26",
    status: "Successful",
    notes: "December repayment."
  },
  {
    id: "MG-RP-2026-002",
    loanId: "MG-LN-2026-002",
    customerId: "MG-CU-0021",
    customer: "Mary Johnson",
    businessName: "Mary's Fashion Hub",
    amount: 45833,
    paymentMethod: "Bank Transfer",
    reference: "MGPAY2026002",
    dueDate: "2026-12-01",
    paymentDate: "",
    status: "Pending",
    notes: "Awaiting payment confirmation."
  },
  {
    id: "MG-RP-2026-003",
    loanId: "MG-LN-2026-004",
    customerId: "MG-CU-0025",
    customer: "Samuel Ade",
    businessName: "Sam Ventures",
    amount: 64167,
    paymentMethod: "Bank Transfer",
    reference: "MGPAY2026003",
    dueDate: "2026-11-25",
    paymentDate: "",
    status: "Overdue",
    notes: "Repayment has passed its due date."
  },
  {
    id: "MG-RP-2026-004",
    loanId: "MG-LN-2026-005",
    customerId: "MG-CU-0030",
    customer: "Grace Williams",
    businessName: "Grace Stores",
    amount: 18333,
    paymentMethod: "Cash",
    reference: "MGPAY2026004",
    dueDate: "2026-11-28",
    paymentDate: "",
    status: "Failed",
    notes: "Payment was not confirmed."
  }
];

export const formatRepaymentCurrency = (amount) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0
  }).format(Number(amount) || 0);

export const formatRepaymentDate = (date) => {
  if (!date) return "—";

  return new Date(`${date}T00:00:00`).toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
};
