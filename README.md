# 💸 FairShare — Modern Group Expense Splitting

[![Vercel Deployment](https://img.shields.io/badge/Deployment-Vercel-black?logo=vercel)](https://www.fairshare.buzz)
[![License: MIT](https://img.shields.io/badge/License-MIT-emerald.svg)](#-license)
[![PWA Ready](https://img.shields.io/badge/PWA-Installable-teal.svg)](https://www.fairshare.buzz)
[![PRs Welcome](https://img.shields.io/badge/PRs-Welcome-brightgreen.svg)](https://github.com/bibhab2005/FairShare)

**FairShare** is a full-stack, mobile-first Progressive Web App (PWA) designed to effortlessly split expenses, track shared balances, and settle debts among friends, roommates, and travel groups. 

Built with modern glassmorphism aesthetics, buttery-smooth micro-animations, integer-precision balance calculations, and seamless Google OAuth integration.

🌐 **Live URL:** [https://www.fairshare.buzz](https://www.fairshare.buzz)  
👨‍💻 **Developer:** [Bibhab Talukdar](https://portfolio-bi-bhab-personal.vercel.app/about)

---

## 🌟 Features Overview

### 👤 Unique Usernames & Onboarding
* **Custom Handles:** Every user can choose an `@username` (alphanumeric, dots, dashes, underscores).
* **Frictionless Member Invites:** Add group members by typing their short `@username` or email address, or share a direct group invite link (`/join/:id`).
* **Instant Availability Check:** Real-time debounced checks on registration, handle selection, and UPI ID updates.
* **Google OAuth Interception:** Any user signing up via Google is routed through a dedicated onboarding screen (`/set-username`) to pick their unique handle before accessing the dashboard.

### 📱 Progressive Web App (PWA)
* **Installable on Any Device:** Installable natively on iOS (Safari *Add to Home Screen*), Android (Chrome install prompt), and Desktop (Chrome / Edge).
* **Standalone Experience:** Runs borderless without browser address bars, complete with standalone app icons, splash screen, and offline service worker precaching via `vite-plugin-pwa` and Workbox.

### 🔐 Authentication & Profile Security
* **Dual Auth Providers:** Email/Password authentication (with `bcryptjs` hashing) and Google OAuth 2.0 (via `passport-google-oauth20`).
* **Secure Cookie Storage:** Authentication tokens (JWT) are stored in secure, `httpOnly`, `SameSite: Lax` cookies to safeguard against XSS and enable smooth redirects.
* **Profile Management:** Fully featured profile settings modal allowing users to instantly update their display name, `@username`, and **UPI ID** for easy payments.
* **Route Protection:** Protected routes with state synchronization (`ProtectedRoute` and `PublicRoute`).
* **Permanent Account Deletion (Kill Button):** Complete self-service account deletion accessible from the profile dropdown. Cleans up group memberships and permanently removes user data with custom confirmation modals.

### ⚖️ Smart Debt Simplification Engine
* **Greedy Graph Minimization:** Automatically simplifies multipartite debt graphs to minimize the total transactions required to settle balances across a group.
* **Integer Arithmetic:** All amounts are stored internally in **paise** (integers) to prevent floating-point rounding errors and ensure financial accuracy.
* **Settlement Workflows:** Record peer-to-peer settlement payments via `/api/expenses/settle` with dedicated settlement flags (`isSettlement`).

### 👥 Groups, Expenses & Exports
* **Group Collaboration:** Create, edit, and manage groups for trips, apartments, or events, or join via shareable invite links. Any member can add, view, or manage shared transactions.
* **Quick Bill Split (`/quick-split`):** Instant, no-signup bill splitter supporting itemized dishes, per-person shares, proportional tax/tip, mixed multi-payer cash/UPI payments, and copyable settlement summaries.
* **Automatic Background Sync:** Group expenses, balances, and dashboard totals automatically stay up to date via visibility-aware polling and tab-focus revalidation.
* **Flexible Splits:** Supports equal splitting across group members as well as custom split distributions.
* **CSV & PDF Exports:** Export group expense histories cleanly to **CSV** or formatted **PDF** reports (`jspdf` & `jspdf-autotable`).
* **Permanent 1-to-1 Settlement History:** Users have a dedicated global Settlement History dashboard tracking all payments they've made or received. These records act as immutable receipts and are preserved permanently even if the underlying group is deleted!
* **Visual Breakdown:** Spending visualizations and doughnut charts powered by **Recharts** highlighting top spenders.
* **Email Notifications:** Automated email alerts for group invites and expense updates powered by **Nodemailer** (with Ethereal fallback in development).
* **Safe Actions:** Destructive operations (removing a member, deleting a group, deleting an account) are guarded by animated, portal-mounted confirmation modals.

### 💬 Direct Developer Feedback
* **In-App Feedback Modal:** Integrated feedback modal accessible from the profile dropdown and home footer, providing a 1-click `mailto:` launch and copyable email button to reach the developer directly.

### 🛡️ Code Quality, Security & Reliability
* **Comprehensive Testing:** High test coverage for backend API routes and utils using **Jest**, **Supertest**, and **mongodb-memory-server**.
* **Robust Request Validation:** All API inputs are rigorously validated using **Zod** schemas via centralized middleware.
* **Security & Observability:** Protected with **Helmet**, IP-based **express-rate-limit**, **Morgan** + **Winston** structured logging, and MongoDB-backed **RequestLog** records with a 30-day TTL.
* **Continuous Integration (CI):** Automated **GitHub Actions** workflows enforce code quality (ESLint) and run tests on every commit.

---

## 🛠️ Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, Vite, React Router v7, Tailwind CSS, Framer Motion, Recharts, Lucide React, Lottie React, React Hot Toast, jsPDF |
| **PWA** | `vite-plugin-pwa`, Workbox, Web App Manifest |
| **Backend** | Node.js, Express.js (ES Modules), Zod, Helmet, express-rate-limit, Morgan, Winston, Nodemailer, `serverless-http`, ESLint |
| **Testing & CI** | Jest, Supertest, `mongodb-memory-server`, GitHub Actions |
| **Authentication** | Passport.js, Google OAuth 2.0, JSON Web Tokens (JWT), `bcryptjs`, `cookie-parser` |
| **Database** | MongoDB Atlas, Mongoose ODM |
| **Analytics & Hosting** | Vercel Serverless Functions, Vercel Web Analytics, Vercel Speed Insights |
    
*Note: Requires MongoDB replica set (Atlas default, or `mongod --replSet` locally) — transactions will fail on standalone instances.*

---

## 📂 Project Architecture

```text
fairshare/
├── .github/
│   └── workflows/
│       └── ci.yml           # GitHub Actions lint & test workflow
├── backend/
│   ├── src/
│   │   ├── config/          # Database connection, Passport strategy setup
│   │   ├── controllers/     # Auth, group, expense route handlers
│   │   ├── middleware/      # JWT auth (protect), Zod validation, error handling
│   │   ├── models/          # Mongoose schemas (User, Group, Expense, RequestLog)
│   │   ├── routes/          # Express route definitions
│   │   ├── tests/           # Jest & Supertest integration suites
│   │   ├── utils/           # Balance calculation, debt simplifier, logger, email service
│   │   ├── validators/      # Zod request validation schemas
│   │   └── server.js        # Express application entrypoint
│   ├── eslint.config.js
│   └── package.json
│
├── frontend/
│   ├── public/              # Manifest, PWA icons, assets
│   ├── src/
│   │   ├── core/            # Global components, API client, currency & export utils
│   │   ├── features/        # Feature modules (auth, groups, expenses)
│   │   ├── pages/           # Route views (Home, Dashboard, GroupDetails, QuickSplit, JoinGroup, AboutUs, Login, Register, SetUsername)
│   │   ├── App.jsx          # App root, React Router configuration, route guards
│   │   └── main.jsx         # React DOM root & service worker registration
│   ├── vercel.json          # Frontend SPA fallback rewrite rules
│   ├── vite.config.js       # Vite configuration with PWA integration
│   └── package.json
│
└── vercel.json              # Monorepo deployment and service rewrite rules
```

---

## 📡 REST API Reference

### Health
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :---: |
| `GET` | `/api/health` | Service health check | No |

### Authentication (`/api/auth`)
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :---: |
| `POST` | `/api/auth/register` | Register a new user (`name`, `username`, `email`, `password`) | No |
| `POST` | `/api/auth/login` | Login with email and password | No |
| `POST` | `/api/auth/logout` | Clear token cookie and log out | Yes |
| `GET` | `/api/auth/me` | Fetch currently authenticated user session | Yes |
| `GET` | `/api/auth/check-username` | Check if username is available (`?username=...`) | No |
| `GET` | `/api/auth/check-upi` | Check if UPI ID is available (`?upiId=...`) | No |
| `PUT` | `/api/auth/username` | Set username for user without one | Yes |
| `PUT` | `/api/auth/profile` | Update profile settings (Name, Username, UPI ID) | Yes |
| `DELETE` | `/api/auth/account` | Permanently delete account and remove from all groups | Yes |
| `GET` | `/api/auth/google` | Initiate Google OAuth 2.0 flow | No |
| `GET` | `/api/auth/google/callback` | Google OAuth callback handler | No |

### Groups (`/api/groups`)
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :---: |
| `GET` | `/api/groups` | Fetch all groups the logged-in user belongs to | Yes |
| `POST` | `/api/groups` | Create a new group (`name`, `description`) | Yes |
| `GET` | `/api/groups/:id` | Get details and members of a specific group | Yes |
| `PUT` | `/api/groups/:id` | Update group details (`name`, `description`) | Yes |
| `POST` | `/api/groups/:id/members` | Add a member to group by `emailOrUsername` | Yes |
| `DELETE` | `/api/groups/:id/members/:memberId` | Remove a member from the group | Yes |
| `DELETE` | `/api/groups/:id` | Delete group and all its expenses | Yes |
| `GET` | `/api/groups/:id/invite-info` | Fetch group metadata for invite links | Yes |
| `POST` | `/api/groups/:id/join` | Join a group via invite link | Yes |

### Expenses & Balances
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :---: |
| `GET` | `/api/expenses/group/:groupId` | Get all expenses recorded in a group | Yes |
| `POST` | `/api/expenses` | Create a new expense | Yes |
| `POST` | `/api/expenses/settle` | Record a peer-to-peer settlement payment | Yes |
| `DELETE` | `/api/expenses/:id` | Delete an expense | Yes |
| `GET` | `/api/expenses/settlements/my` | Get peer-to-peer settlement receipts across all groups | Yes |
| `GET` | `/api/balances/:groupId` | Compute simplified debts and net balances | Yes |

---

## 💻 Local Development Setup

### Prerequisites
* [Node.js](https://nodejs.org/) (v18 or higher recommended)
* [MongoDB](https://www.mongodb.com/) (Local replica set or MongoDB Atlas URI)
* [Google Cloud Console Project](https://console.cloud.google.com/) (Optional, for Google Login)

### 1. Clone Repository
```bash
git clone https://github.com/bibhab2005/FairShare.git
cd FairShare
```

### 2. Backend Setup
```bash
cd backend
npm install
```

Create a `.env` file in `backend/`:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/fairshare
JWT_SECRET=your_super_secret_jwt_key_here
FRONTEND_URL=http://localhost:5173

# Optional: Google OAuth
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_CALLBACK_URL=/api/auth/google/callback

# Optional: SMTP Email Notifications (defaults to Ethereal test account if omitted)
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=your_smtp_user
SMTP_PASS=your_smtp_password

# Optional: Logging
LOG_LEVEL=info
```

Start the backend development server:
```bash
npm run dev
```

### 3. Frontend Setup
Open a separate terminal:
```bash
cd frontend
npm install
npm run dev
```

The frontend will be available at **`http://localhost:5173`**.

---

## 🌐 Google OAuth Configuration

To test or deploy Google OAuth:
1. Navigate to **[Google Cloud Console Credentials](https://console.cloud.google.com/apis/credentials)**.
2. Select or create an **OAuth 2.0 Client ID** (Web application).
3. Under **Authorized JavaScript origins**, add:
   * `http://localhost:5173` *(Local frontend)*
   * `http://localhost:5000` *(Local backend)*
   * `https://www.fairshare.buzz` *(Production domain)*
4. Under **Authorized redirect URIs**, add:
   * `http://localhost:5000/api/auth/google/callback` *(Local)*
   * `https://www.fairshare.buzz/api/auth/google/callback` *(Production)*

---

## 🚀 Deployment

The repository is configured for deployment on **Vercel** via `vercel.json`:

```json
{
    "services": {
        "frontend": {
            "root": "frontend",
            "framework": "vite"
        },
        "backend": {
            "root": "backend",
            "entrypoint": "src/server.js"
        }
    },
    "rewrites": [
        {
            "source": "/api(/.*)?",
            "destination": {
                "type": "service",
                "service": "backend"
            }
        },
        {
            "source": "/(.*)",
            "destination": {
                "type": "service",
                "service": "frontend"
            }
        }
    ]
}
```

Environment variables required on Vercel:
* `MONGODB_URI`
* `JWT_SECRET`
* `FRONTEND_URL` (e.g. `https://www.fairshare.buzz`)
* `GOOGLE_CLIENT_ID`
* `GOOGLE_CLIENT_SECRET`
* `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` *(Optional, for production email notifications)*

---

## 🤝 Feedback & Contributions

Contributions, bug reports, and feature requests are very welcome!
* Submit an issue or PR on [GitHub](https://github.com/bibhab2005/FairShare).
* Reach out directly via the in-app **Feedback & Ideas** modal or email at: `bibhabtalukdar2005@gmail.com`.

---

## 📄 License

This project is licensed under the **MIT License**.
