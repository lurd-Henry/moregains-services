# Moregains Services

**Empowering Businesses. Financing Growth.**

Moregains Services is a digital microfinance and loan management platform designed to make business financing more accessible, organized, and transparent.

The platform connects customers, field agents, and administrators through dedicated portals for loan applications, customer verification, loan management, repayment tracking, and financial operations.

## Features

### Customer Portal
- Customer registration and authentication.
- Personal and business profile management.
- Loan application submission and tracking.
- Loan details and repayment history.
- Repayment receipt submission.
- Account notifications.

### Agent Portal
- Agent-specific dashboard.
- Access to assigned customers.
- Customer onboarding and verification workflows.
- Loan application review and recommendations.
- Repayment submission for assigned customers.

### Administration Portal
- Administrative dashboard.
- Customer and agent management.
- Loan application oversight.
- Loan approval and disbursement workflows.
- Repayment confirmation and rejection.
- Financial monitoring and operational management.

## Technology Stack

### Frontend
- React.js
- Vite
- React Router
- Axios
- Lucide React

### Backend
- Node.js
- Express.js
- PostgreSQL
- JSON Web Tokens (JWT)
- bcryptjs

### Infrastructure and Services
- Neon PostgreSQL
- Render
- Cloudinary (planned for receipt and document uploads)

## Project Structure

```text
moregains-services/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── data/
│   │   ├── pages/
│   │   │   ├── customer/
│   │   │   ├── agent/
│   │   │   └── admin/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── index.css
│   └── package.json
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   └── app.js
│   └── package.json
│
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

- Node.js
- npm
- PostgreSQL database

### 1. Clone the Repository

```bash
git clone https://github.com/lurd-Henry/moregains-services.git
cd moregains-services
```

### 2. Install Frontend Dependencies

```bash
cd client
npm install
```

### 3. Install Backend Dependencies

```bash
cd ../server
npm install
```

### 4. Configure Environment Variables

Create an environment file in the `server` directory.

Example:

```env
PORT=5000
NODE_ENV=development
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_jwt_secret
CLIENT_URL=http://localhost:5173
```

Create a frontend environment file in the `client` directory:

```env
VITE_API_URL=http://localhost:5000
```

Never commit real environment variables, database credentials, API keys, or authentication secrets.

### 5. Run the Application

Start the backend:

```bash
cd server
npm start
```

Start the frontend in another terminal:

```bash
cd client
npm run dev
```

## Deployment

The project is configured for deployment using Render.

- **Frontend:** https://moregains-services.onrender.com
- **Backend API:** https://moregains-api.onrender.com

The frontend communicates with the backend through the configured API URL.

## Security

Moregains Services is designed with security-conscious practices, including:

- Password hashing.
- JWT-based authentication.
- Role-based access control.
- Protected API routes.
- Input validation.
- Security middleware.
- Environment-based configuration.

Identity verification and sensitive financial integrations must use properly authorized production services before real customer onboarding or transactions.

## Project Status

Moregains Services is under active development.

The platform is being developed incrementally, with customer, agent, and administrative workflows being integrated with the backend.

Some integrations and features are still in progress and should not be considered production-ready.

## Author

**Henry Blessing**

GitHub: https://github.com/lurd-Henry

---

*Moregains Services — Empowering Businesses. Financing Growth.*
