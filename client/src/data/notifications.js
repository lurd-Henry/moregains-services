export const initialNotifications = [
  {
    id: "NTF-001",
    title: "Loan application received",
    message:
      "Your Business Growth Loan application has been successfully submitted. Our team will review your application and keep you updated.",
    category: "Applications",
    date: "2026-11-30T10:30:00",
    read: false,
    important: true,
  },
  {
    id: "NTF-002",
    title: "Agent assigned to your application",
    message:
      "Michael Adeyemi has been assigned to your application. He will contact you regarding the next stage of your business verification.",
    category: "Applications",
    date: "2026-11-29T14:15:00",
    read: false,
    important: false,
  },
  {
    id: "NTF-003",
    title: "Repayment reminder",
    message:
      "Your next loan repayment of ₦27,500 is scheduled for December 15, 2026. Please ensure you make your repayment before the due date.",
    category: "Repayments",
    date: "2026-11-28T09:00:00",
    read: false,
    important: true,
  },
  {
    id: "NTF-004",
    title: "Profile information updated",
    message:
      "Your personal profile information was successfully updated.",
    category: "Account",
    date: "2026-11-25T16:20:00",
    read: true,
    important: false,
  },
  {
    id: "NTF-005",
    title: "Business verification required",
    message:
      "Your business profile is awaiting verification. Please ensure that your business address and supporting information are complete.",
    category: "Verification",
    date: "2026-11-23T11:45:00",
    read: true,
    important: true,
  },
  {
    id: "NTF-006",
    title: "Payment successfully recorded",
    message:
      "Your repayment of ₦27,500 has been recorded successfully. You can view the transaction details in your repayment history.",
    category: "Repayments",
    date: "2026-11-01T12:00:00",
    read: true,
    important: false,
  },
  {
    id: "NTF-007",
    title: "Welcome to Moregains",
    message:
      "Welcome to Moregains Services! We're excited to support your business growth. Complete your profile to get started.",
    category: "General",
    date: "2026-10-20T08:00:00",
    read: true,
    important: false,
  },
];

export const formatNotificationDate = (date) => {
  const notificationDate = new Date(date);

  if (Number.isNaN(notificationDate.getTime())) {
    return "Date unavailable";
  }

  return notificationDate.toLocaleString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

export const getNotificationTime = (date) => {
  const notificationDate = new Date(date);
  const now = new Date();

  if (Number.isNaN(notificationDate.getTime())) return "";

  const difference = now - notificationDate;
  const minutes = Math.floor(difference / 60000);
  const hours = Math.floor(difference / 3600000);
  const days = Math.floor(difference / 86400000);

  if (minutes < 1 && difference >= 0) return "Just now";
  if (minutes < 60 && difference >= 0) return `${minutes}m ago`;
  if (hours < 24 && difference >= 0) return `${hours}h ago`;
  if (days < 7 && difference >= 0) return `${days}d ago`;

  return notificationDate.toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
  });
};
