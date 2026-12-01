export const initialFieldVisits = [
  {
    id: "VIS-2026-00124",
    customerId: "CUS-2026-00124",
    customerName: "Henry Lawson",
    businessName: "Henry Foods & More",
    district: "Abule Egba",

    scheduledDate: "2026-12-03",
    scheduledTime: "10:00 AM",

    status: "Scheduled",

    purpose: "Business verification and loan assessment",

    location: {
      address: "12 Adekunle Street, Abule Egba",
      area: "Abule Egba",
    },

    customerAvailable: null,

    businessObserved: "",
    notes: "",
    outcome: "",

    createdAt: "2026-11-30",
  },

  {
    id: "VIS-2026-00118",
    customerId: "CUS-2026-00108",
    customerName: "Grace Adeyemi",
    businessName: "Grace Fashion Hub",
    district: "Abule Egba",

    scheduledDate: "2026-11-28",
    scheduledTime: "2:00 PM",

    status: "Completed",

    purpose: "Business verification",

    location: {
      address: "44 College Road, Abule Egba",
      area: "Abule Egba",
    },

    customerAvailable: true,

    businessObserved:
      "Business was open and actively operating during the visit.",

    notes:
      "Observed active customer traffic and visible stock. Business location matched the information supplied during application.",

    outcome: "Verified",

    createdAt: "2026-11-26",
  },

  {
    id: "VIS-2026-00109",
    customerId: "CUS-2026-00076",
    customerName: "David Okoro",
    businessName: "David Electronics",
    district: "Abule Egba",

    scheduledDate: "2026-11-25",
    scheduledTime: "11:30 AM",

    status: "Completed",

    purpose: "Business verification",

    location: {
      address: "8 Market Road, Abule Egba",
      area: "Abule Egba",
    },

    customerAvailable: true,

    businessObserved:
      "Business location was found, but additional information was required.",

    notes:
      "Customer was available. Agent requested additional supporting information before completing recommendation.",

    outcome: "Needs Review",

    createdAt: "2026-11-23",
  },
];

export const formatVisitDate = (date) => {
  if (!date) return "—";

  return new Date(`${date}T00:00:00`).toLocaleDateString(
    "en-NG",
    {
      day: "numeric",
      month: "short",
      year: "numeric",
    }
  );
};

export const formatVisitCurrency = (amount) => {
  return `₦${Number(amount || 0).toLocaleString("en-NG")}`;
};
