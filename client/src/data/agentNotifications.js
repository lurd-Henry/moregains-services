export const initialAgentNotifications = [
  {
    id: "AGNT-NTF-001",
    title: "New customer assigned",
    message:
      "Grace Adeyemi has been assigned to your district for field verification.",
    category: "Customer Assignment",
    type: "customer",
    date: "2026-11-30",
    time: "09:15",
    read: false,
    important: true,
    link: "/agent/customers",
  },
  {
    id: "AGNT-NTF-002",
    title: "Verification pending",
    message:
      "You have 12 customer verifications waiting for field review.",
    category: "Verification",
    type: "verification",
    date: "2026-11-30",
    time: "08:40",
    read: false,
    important: true,
    link: "/agent/verifications",
  },
  {
    id: "AGNT-NTF-003",
    title: "Assessment reminder",
    message:
      "David Okoro's credit assessment is ready for completion.",
    category: "Assessment",
    type: "assessment",
    date: "2026-11-29",
    time: "15:20",
    read: true,
    important: false,
    link: "/agent/assessments",
  },
  {
    id: "AGNT-NTF-004",
    title: "Recommendation submitted",
    message:
      "Your recommendation for Grace Adeyemi's application has been submitted successfully.",
    category: "Recommendation",
    type: "recommendation",
    date: "2026-11-29",
    time: "13:10",
    read: true,
    important: false,
    link: "/agent/recommendations",
  },
  {
    id: "AGNT-NTF-005",
    title: "Recommendation reviewed",
    message:
      "Operations has reviewed one of your submitted recommendations.",
    category: "Recommendation",
    type: "recommendation",
    date: "2026-11-28",
    time: "11:45",
    read: false,
    important: false,
    link: "/agent/recommendations",
  },
  {
    id: "AGNT-NTF-006",
    title: "Visit scheduled",
    message:
      "A customer field visit has been added to your upcoming schedule.",
    category: "Field Visit",
    type: "visit",
    date: "2026-11-28",
    time: "09:30",
    read: true,
    important: false,
    link: "/agent/visits",
  },
  {
    id: "AGNT-NTF-007",
    title: "District update",
    message:
      "Operations has published a new update for Abule Egba district agents.",
    category: "Operations",
    type: "operations",
    date: "2026-11-27",
    time: "16:05",
    read: false,
    important: true,
    link: "/agent/dashboard",
  },
];

export const agentNotificationCategories = [
  "All",
  "Customer Assignment",
  "Verification",
  "Field Visit",
  "Assessment",
  "Recommendation",
  "Operations",
];

export const formatAgentNotificationDate = (date) => {
  if (!date) return "";

  return new Date(`${date}T00:00:00`).toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

export const formatAgentNotificationTime = (time) => {
  if (!time) return "";

  const [hours, minutes] = time.split(":");
  const date = new Date();

  date.setHours(Number(hours), Number(minutes), 0, 0);

  return date.toLocaleTimeString("en-NG", {
    hour: "numeric",
    minute: "2-digit",
  });
};
