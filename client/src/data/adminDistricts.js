export const initialAdminDistricts = [
  {
    id: "MG-DT-001",
    name: "Abule Egba",
    code: "ABE",
    state: "Lagos",
    region: "Lagos Mainland",
    address: "Abule Egba, Lagos",
    supervisor: "Michael Adeyemi",
    supervisorId: "MG-AG-0018",
    status: "Active",
    agents: 1,
    customers: 48,
    applications: 16,
    activeLoans: 12,
    createdAt: "2026-01-10"
  },
  {
    id: "MG-DT-002",
    name: "Ikeja",
    code: "IKJ",
    state: "Lagos",
    region: "Lagos Mainland",
    address: "Ikeja, Lagos",
    supervisor: "Chioma Okafor",
    supervisorId: "MG-AG-0019",
    status: "Active",
    agents: 2,
    customers: 73,
    applications: 24,
    activeLoans: 19,
    createdAt: "2026-01-15"
  },
  {
    id: "MG-DT-003",
    name: "Agege",
    code: "AGE",
    state: "Lagos",
    region: "Lagos Mainland",
    address: "Agege, Lagos",
    supervisor: "Tunde Balogun",
    supervisorId: "MG-AG-0020",
    status: "Active",
    agents: 1,
    customers: 36,
    applications: 11,
    activeLoans: 8,
    createdAt: "2026-02-01"
  },
  {
    id: "MG-DT-004",
    name: "Surulere",
    code: "SUR",
    state: "Lagos",
    region: "Lagos Mainland",
    address: "Surulere, Lagos",
    supervisor: "Unassigned",
    supervisorId: "",
    status: "Active",
    agents: 1,
    customers: 21,
    applications: 8,
    activeLoans: 5,
    createdAt: "2026-02-12"
  },
  {
    id: "MG-DT-005",
    name: "Yaba",
    code: "YAB",
    state: "Lagos",
    region: "Lagos Mainland",
    address: "Yaba, Lagos",
    supervisor: "Emmanuel James",
    supervisorId: "MG-AG-0022",
    status: "Inactive",
    agents: 1,
    customers: 28,
    applications: 7,
    activeLoans: 4,
    createdAt: "2026-03-01"
  },
  {
    id: "MG-DT-006",
    name: "Lekki",
    code: "LEK",
    state: "Lagos",
    region: "Lagos Island",
    address: "Lekki, Lagos",
    supervisor: "Unassigned",
    supervisorId: "",
    status: "Active",
    agents: 0,
    customers: 0,
    applications: 0,
    activeLoans: 0,
    createdAt: "2026-04-10"
  },
  {
    id: "MG-DT-007",
    name: "Victoria Island",
    code: "VIC",
    state: "Lagos",
    region: "Lagos Island",
    address: "Victoria Island, Lagos",
    supervisor: "Unassigned",
    supervisorId: "",
    status: "Active",
    agents: 0,
    customers: 0,
    applications: 0,
    activeLoans: 0,
    createdAt: "2026-05-05"
  }
];

export const formatDistrictDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
};
