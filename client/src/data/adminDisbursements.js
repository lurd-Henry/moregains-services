export const initialAdminDisbursements = [
  {
    id: "MG-DS-2026-001",
    applicationId: "MG-APP-2026-003",
    customerId: "MG-CU-0018",
    customer: "Tunde Bakare",
    businessName: "Tunde Electronics",
    phone: "08067891234",
    district: "Agege",
    agent: "Tunde Balogun",
    amount: 1000000,
    bank: "Access Bank",
    accountName: "Tunde Bakare",
    accountNumber: "0123456789",
    paymentMethod: "Bank Transfer",
    reference: "MGTRF2026001",
    initiatedDate: "2026-11-25",
    completedDate: "2026-11-26",
    status: "Disbursed",
    notes: "Funds successfully released."
  },
  {
    id: "MG-DS-2026-002",
    applicationId: "MG-APP-2026-006",
    customerId: "MG-CU-0021",
    customer: "Mary Johnson",
    businessName: "Mary's Fashion Hub",
    phone: "08034567891",
    district: "Ikeja",
    agent: "David Okafor",
    amount: 500000,
    bank: "GTBank",
    accountName: "Mary Johnson",
    accountNumber: "0987654321",
    paymentMethod: "Bank Transfer",
    reference: "MGTRF2026002",
    initiatedDate: "2026-11-29",
    completedDate: "",
    status: "Processing",
    notes: "Awaiting payment confirmation."
  },
  {
    id: "MG-DS-2026-003",
    applicationId: "MG-APP-2026-008",
    customerId: "MG-CU-0025",
    customer: "Samuel Ade",
    businessName: "Sam Ventures",
    phone: "08022223333",
    district: "Abule Egba",
    agent: "Tunde Balogun",
    amount: 300000,
    bank: "UBA",
    accountName: "Samuel Ade",
    accountNumber: "0112233445",
    paymentMethod: "Bank Transfer",
    reference: "MGTRF2026003",
    initiatedDate: "2026-11-30",
    completedDate: "",
    status: "Pending",
    notes: "Awaiting finance approval."
  },
  {
    id: "MG-DS-2026-004",
    applicationId: "MG-APP-2026-010",
    customerId: "MG-CU-0030",
    customer: "Grace Williams",
    businessName: "Grace Stores",
    phone: "08055556666",
    district: "Surulere",
    agent: "David Okafor",
    amount: 700000,
    bank: "First Bank",
    accountName: "Grace Williams",
    accountNumber: "0223344556",
    paymentMethod: "Bank Transfer",
    reference: "MGTRF2026004",
    initiatedDate: "2026-11-30",
    completedDate: "",
    status: "Failed",
    notes: "Transaction could not be completed."
  }
];

export const formatDisbursementCurrency = (amount) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0
  }).format(Number(amount) || 0);

export const formatDisbursementDate = (date) => {
  if (!date) return "—";

  return new Date(`${date}T00:00:00`).toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
};
