export const initialVerifications = [
  {
    id: "VRF-2026-00108",
    customerId: "CUS-2026-00108",
    customerName: "Grace Adeyemi",
    applicationId: "MG-2026-00108",
    businessName: "Grace Fashion Hub",
    businessType: "Fashion and Retail",
    district: "Abule Egba",
    address: "12 Market Road, Abule Egba, Lagos",
    phone: "08031234567",
    assignedDate: "2026-11-27",
    visitDate: "2026-11-29",
    status: "Verified",
    personalInformation: "Confirmed",
    businessLocation: "Confirmed",
    businessOperations: "Confirmed",
    businessOwnership: "Confirmed",
    agentNotes:
      "Customer was available during the visit. Business location and operations were observed.",
    followUpNotes: "",
    verifiedAt: "2026-11-29",
  },
  {
    id: "VRF-2026-00109",
    customerId: "CUS-2026-00076",
    customerName: "David Okoro",
    applicationId: "MG-2026-00076",
    businessName: "David Electronics",
    businessType: "Electronics",
    district: "Abule Egba",
    address: "8 Oke Street, Abule Egba, Lagos",
    phone: "08023456789",
    assignedDate: "2026-11-28",
    visitDate: "",
    status: "Pending",
    personalInformation: "Pending",
    businessLocation: "Pending",
    businessOperations: "Pending",
    businessOwnership: "Pending",
    agentNotes: "",
    followUpNotes: "",
    verifiedAt: "",
  },
  {
    id: "VRF-2026-00110",
    customerId: "CUS-2026-00110",
    customerName: "Sarah Ibrahim",
    applicationId: "MG-2026-00110",
    businessName: "Sarah Foods and Groceries",
    businessType: "Food and Groceries",
    district: "Abule Egba",
    address: "24 Agege Motor Road, Abule Egba, Lagos",
    phone: "08045678912",
    assignedDate: "2026-11-28",
    visitDate: "2026-11-30",
    status: "In Review",
    personalInformation: "Confirmed",
    businessLocation: "Confirmed",
    businessOperations: "Pending",
    businessOwnership: "Confirmed",
    agentNotes:
      "Customer and business location were confirmed. Additional operational details are being reviewed.",
    followUpNotes: "",
    verifiedAt: "",
  },
  {
    id: "VRF-2026-00111",
    customerId: "CUS-2026-00111",
    customerName: "Samuel Bello",
    applicationId: "MG-2026-00111",
    businessName: "Bello Phone Accessories",
    businessType: "Phone Accessories",
    district: "Abule Egba",
    address: "5 Lagos-Abeokuta Expressway, Abule Egba",
    phone: "08056789123",
    assignedDate: "2026-11-29",
    visitDate: "2026-11-30",
    status: "Needs Follow-up",
    personalInformation: "Confirmed",
    businessLocation: "Needs Follow-up",
    businessOperations: "Pending",
    businessOwnership: "Needs Follow-up",
    agentNotes:
      "The business location could not be fully confirmed during the initial visit.",
    followUpNotes:
      "Schedule another visit and request additional business ownership information.",
    verifiedAt: "",
  },
  {
    id: "VRF-2026-00112",
    customerId: "CUS-2026-00112",
    customerName: "Mary Johnson",
    applicationId: "MG-2026-00112",
    businessName: "Mary Beauty Store",
    businessType: "Beauty and Cosmetics",
    district: "Abule Egba",
    address: "19 Command Road, Abule Egba, Lagos",
    phone: "08067891234",
    assignedDate: "2026-11-30",
    visitDate: "",
    status: "Pending",
    personalInformation: "Pending",
    businessLocation: "Pending",
    businessOperations: "Pending",
    businessOwnership: "Pending",
    agentNotes: "",
    followUpNotes: "",
    verifiedAt: "",
  },
];

export const verificationChecks = [
  {
    key: "personalInformation",
    label: "Personal information",
    description:
      "Confirm that the customer's submitted personal information is consistent with the information available during the review.",
  },
  {
    key: "businessLocation",
    label: "Business location",
    description:
      "Confirm that the business exists at the submitted operating address.",
  },
  {
    key: "businessOperations",
    label: "Business operations",
    description:
      "Observe whether the business is operating as described.",
  },
  {
    key: "businessOwnership",
    label: "Business ownership",
    description:
      "Record whether the customer's stated relationship with the business is supported by the available information.",
  },
];

export const verificationStatuses = [
  "Pending",
  "In Review",
  "Verified",
  "Needs Follow-up",
];

export const verificationCheckStatuses = [
  "Pending",
  "Confirmed",
  "Needs Follow-up",
];

export const formatVerificationDate = (date) => {
  if (!date) return "Not scheduled";

  return new Date(`${date}T00:00:00`).toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};
