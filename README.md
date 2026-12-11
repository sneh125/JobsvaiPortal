# JobsvaiPortal

A role-based job portal frontend built with **HTML5**, **Tailwind CSS v4**, and **Modular Vanilla JavaScript**, featuring strict separation across **Public Website**, **Candidate Panel**, **Employer Panel**, and **Web Admin Console**.

---

## Folder Structure

```text
JobsvaiPortal/
├── README.md
└── web/
    ├── package.json
    ├── shared-ui/
    │   ├── css/
    │   │   ├── input.css          # Tailwind v4 source & theme variables
    │   │   └── style.css          # Compiled Tailwind output (generated)
    │   ├── js/
    │   │   ├── data.js            # Seeded data store & localStorage persistence
    │   │   ├── auth.js            # Role-based auth, OTP, reset, route guards
    │   │   └── main.js            # Shared navbar, toast notifications, formatters
    │   └── components/
    │       ├── header.html
    │       ├── footer.html
    │       └── sidebar.html
    ├── public-website/
    │   ├── index.html             # Homepage (hero search, categories, featured jobs, companies)
    │   ├── jobs.html              # Search & filter all active jobs + Apply modal
    │   ├── companies.html         # Verified companies directory
    │   ├── about.html             # Platform overview & role architecture
    │   ├── contact.html           # Contact form (logged to Admin Console)
    │   ├── login.html             # Role portal switcher
    │   └── assets/js/public.js
    ├── candidate-panel/
    │   ├── login.html
    │   ├── register.html
    │   ├── otp-verify.html        # 6-digit OTP verification
    │   ├── forgot-password.html   # 2-step OTP password reset
    │   ├── dashboard.html         # Protected Candidate Dashboard
    │   └── js/candidate.js
    ├── employer-panel/
    │   ├── login.html
    │   ├── register.html
    │   ├── company-verify.html    # CIN / GST / Business document submission
    │   ├── forgot-password.html   # 2-step OTP password reset
    │   ├── dashboard.html         # Protected Employer Dashboard
    │   └── js/employer.js
    └── web-admin/
        ├── login.html             # Admin Console Login
        ├── dashboard.html         # Protected Admin Dashboard
        └── js/admin.js
```

---

## Completed Features

### 1. Public Website (`web/public-website/`)
- Responsive header with dynamic session awareness (shows `Login`/`Register` when signed out, or `Dashboard`/`Logout` when signed in).
- Homepage with Hero Search, live stats strip, Job Categories, Featured Jobs, Top Verified Companies, and Role Portals guide.
- Interactive `jobs.html` search & filtering (keyword, location, category, job type, company) with job saving and an Apply Now modal.
- Verified Companies directory (`companies.html`) filtered to Admin-approved companies.
- Contact page (`contact.html`) storing inquiries for the Admin Console.

### 2. Role-Based Authentication & Strict Route Guards
- **Candidate Auth**: Login, Registration, 6-digit OTP Verification (demo OTP shown on screen), Forgot Password, Logout.
- **Employer Auth**: Login, Registration, Company Verification submission (`pending` / `under_review` / `verified`), Forgot Password, Logout.
- **Admin Auth**: Dedicated Admin Login and Logout.
- **Role Isolation**: `JobsvaiAuth.requireRole(role, loginPath)` prevents unauthenticated access and blocks cross-role access (e.g., a Candidate cannot open Employer or Admin dashboards).

### 3. Dashboards
- **Candidate Dashboard**: KPI cards, Applications tracking table, Saved Jobs with quick apply/remove, Recommended Jobs, and editable Candidate Profile.
- **Employer Dashboard**: Verification status banner, Post a Job form (immediately live on `jobs.html`), Manage Jobs (pause/activate/delete), and Applicants review (Shortlist / Hire / Reject).
- **Admin Dashboard**: Platform KPIs, Employer Verification approvals/rejections, Job Moderation, Filterable Users Directory, Interactive Role Permissions Matrix, and Public Contact Inquiries.

---

## Demo Credentials

| Role | Email | Password | Notes |
| --- | --- | --- | --- |
| **Candidate** | `candidate@jobsvai.com` | `Candidate@123` | Has seeded applications & saved jobs |
| **Employer (Verified)** | `employer@jobsvai.com` | `Employer@123` | `TechNova Solutions` (Verified) |
| **Employer (Pending)** | `hr@brightwave.in` | `Employer@123` | `BrightWave Digital` (`under_review`) |
| **Admin** | `admin@jobsvai.com` | `Admin@123` | Full platform governance |

> **OTP Testing Note:** When registering a new Candidate or requesting a Forgot Password OTP, the generated 6-digit demo OTP is displayed directly in a blue alert banner on screen for instant testing without an external SMS/email server.

---

## How to Run Locally

1. Open terminal inside `d:\Task\JobsvaiPortal\web`:
   ```powershell
   cd web
   npm install
   npm run css:build
   ```
2. Optional while editing HTML/CSS:
   ```powershell
   npm run css:watch
   ```
3. Open `web/public-website/index.html` using **VS Code Live Server** (right-click `index.html` -> **Open with Live Server**).

---

## Backend Integration Roadmap (Node.js / Django / Laravel)

All persistence and authentication currently run through two clean abstraction modules:
- `web/shared-ui/js/data.js` (`window.JobsvaiData`) — replace `localStorage` read/write helpers with `fetch()` calls to REST API endpoints (`/api/jobs`, `/api/companies`, `/api/applications`, `/api/contacts`).
- `web/shared-ui/js/auth.js` (`window.JobsvaiAuth`) — replace mock login/OTP/reset methods with JWT or session-cookie API endpoints (`/api/auth/login`, `/api/auth/register`, `/api/auth/verify-otp`, `/api/auth/reset-password`).
