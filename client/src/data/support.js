export const initialTickets = [
  {
    id: "MG-SUP-00124",
    subject: "Application status enquiry",
    category: "Loan Application",
    priority: "Medium",
    status: "In Progress",
    createdAt: "2026-11-27T10:30:00",
    updatedAt: "2026-11-29T14:20:00",
    messages: [
      {
        id: 1,
        sender: "customer",
        name: "Henry Lawson",
        message: "I would like to know the current status of my loan application.",
        date: "2026-11-27T10:30:00",
      },
      {
        id: 2,
        sender: "support",
        name: "Moregains Support",
        message: "Thank you for contacting us. Your application is currently undergoing review by our operations team.",
        date: "2026-11-29T14:20:00",
      },
    ],
  },
  {
    id: "MG-SUP-00118",
    subject: "Repayment confirmation",
    category: "Repayments",
    priority: "Low",
    status: "Resolved",
    createdAt: "2026-11-20T09:15:00",
    updatedAt: "2026-11-21T11:00:00",
    messages: [
      {
        id: 1,
        sender: "customer",
        name: "Henry Lawson",
        message: "I made a repayment but haven't received confirmation.",
        date: "2026-11-20T09:15:00",
      },
      {
        id: 2,
        sender: "support",
        name: "Moregains Support",
        message: "Your repayment has been confirmed. Thank you for your patience.",
        date: "2026-11-21T11:00:00",
      },
    ],
  },
];

export const supportFAQs = [
  {
    question: "How do I apply for a loan?",
    answer:
      "Visit Apply for a Loan from your dashboard. Select a loan product, enter your requested amount, provide your business information and submit your application.",
  },
  {
    question: "How long does loan approval take?",
    answer:
      "Applications go through assessment and review. Processing times depend on the completeness of your information and the verification process.",
  },
  {
    question: "How can I track my application?",
    answer:
      "Visit My Applications on your dashboard to view your application status and progress.",
  },
  {
    question: "How do I make a repayment?",
    answer:
      "Visit the Repayments section of your dashboard to view repayment information. Available payment methods will be shown when payment integration is enabled.",
  },
  {
    question: "Can I apply for another loan?",
    answer:
      "Eligibility for another loan depends on your existing obligations, repayment history and Moregains assessment requirements.",
  },
  {
    question: "How do I update my business information?",
    answer:
      "Open Business Profile from your dashboard to review and update your business details.",
  },
];

export const formatSupportDate = (date) =>
  new Date(date).toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

export const formatSupportTime = (date) =>
  new Date(date).toLocaleTimeString("en-NG", {
    hour: "2-digit",
    minute: "2-digit",
  });
