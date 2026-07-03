# VAAP Energy — Employee Grievance Management System

Full-stack grievance portal built for **VAAP ENERGY PVT LTD**.

- **Frontend:** React (Vite) + Tailwind CSS
- **Backend:** Node.js + Express
- **Database:** MongoDB (Mongoose)
- **Auth:** JWT, role-based (Employee / HR / Manager / Admin)

## Features

- Employee grievance submission form (with optional anonymous submission)
- File/document attachments (up to 5 files per grievance)
- Status tracking for employees (Submitted → Under Review → In Progress → Resolved/Closed/Rejected)
- HR dashboard with search, filters, pagination, assignment, and status updates
- Comment threads on each case (HR can add internal-only notes)
- Email notifications (submission confirmation, new-ticket alert to HR + Admin + Manager, status-change alerts) sent from `no-reply@vaapenergy.com`
- Reporting & analytics: status/category/priority breakdowns, monthly trend, average resolution time
- **Unified Admin Dashboard**: user management (create any role, view all accounts, delete accounts, reset any account's password), pending-approval review, user analytics snapshot, and one-click CSV export of all tickets — all in one page
- Anonymous-submission privacy: HR/Manager views redact the submitter's identity; only Admins (and the employee themself) can see who filed an anonymous case

## Project structure

```
vaap-grievance-app/
├── backend/              Express API + MongoDB models
└── frontend/             React + Vite + Tailwind app
```

---

## 1. Local setup

### Prerequisites
- Node.js 18+ and npm
- MongoDB running locally (`mongod`) **or** a free MongoDB Atlas cluster

### Backend

```bash
cd backend
cp .env.example .env       # then edit .env (see below)
npm install
npm run seed                # creates 4 demo accounts (admin/hr/manager/employee)
npm run dev                  # starts on http://localhost:5000
```

Key `.env` values to set:
| Variable | Notes |
|---|---|
| `MONGO_URI` | local: `mongodb://localhost:27017/vaap_grievance` |
| `JWT_SECRET` | any long random string |
| `CLIENT_URL` | `http://localhost:5173` for local dev |
| `SMTP_*` | leave blank to just log emails to the console during dev |
| `HR_NOTIFICATION_EMAILS` | comma separated list, e.g. `hr@vaapenergy.com` |

### Frontend

```bash
cd frontend
cp .env.example .env        # VITE_API_URL=http://localhost:5000/api
npm install
npm run dev                  # starts on http://localhost:5173
```

### Demo accounts (created by `npm run seed`)

| Role | Email | Password |
|---|---|---|
| Admin | sravan.kumar@vaapenergy.com | Admin@123 |
| HR | ravisankar@vaapenergy.com | Hr@12345 |
| Manager | manager@vaapenergy.com | Manager@123 |
| Employee | employee@vaapenergy.com | Employee@123 |

**Change these passwords (or delete the seed accounts) before going to production.** Once logged in, an Admin can change any of these passwords (their own and everyone else's) from the Admin Dashboard's User Management tab — see "Admin password resets" below.

---

## 2. How the role model works

- **Employee** — can self-register at `/register` (restricted to `@vaapenergy.com` addresses if `ALLOWED_EMAIL_DOMAINS=vaapenergy.com` is set), **or** be created directly by an Admin from the Admin Dashboard's User Management tab. Self-registered accounts wait for Admin approval; Admin-created accounts are active immediately.
- **HR / Manager** — created only by an Admin (Admin Dashboard → User Management, or `POST /api/auth/staff`). Approved automatically since an Admin is vouching for them directly. Can see all cases, filter/search, assign, change status, and post comments (including internal-only notes).
- **Admin** — same access as HR/Manager, plus: create accounts of any role (employee/HR/Manager/Admin), view and delete any user account, approve/reject pending employee registrations, export all tickets to CSV, view user analytics — all from a single **Admin Dashboard** (`/admin`). Admins are also the only role that can see the true identity behind an *anonymous* submission. (An Admin cannot delete their own currently-logged-in account.)

### Pending approval workflow
1. Employee fills out `/register` with their name, work email, and password.
2. They get an email confirming their account is pending approval; all configured Admin emails (`ADMIN_NOTIFICATION_EMAILS`) get notified of the new request.
3. An Admin opens the **Admin Dashboard → Pending Approvals** tab and clicks **Approve** (or **Reject** to delete a bogus/duplicate request).
4. The employee gets an "you're approved" email and can now log in.

To restrict self-registration to your company domain, set `ALLOWED_EMAIL_DOMAINS=vaapenergy.com` in the backend `.env` (comma-separate multiple domains, leave blank to allow any domain). Accounts created directly by an Admin bypass this check.

### Ticket notifications
Whenever an employee raises a grievance/ticket, an automated email is sent from `no-reply@vaapenergy.com` to the employee (confirmation) and to the combined **HR + Admin + Manager** distribution list (configured via `HR_NOTIFICATION_EMAILS`, `ADMIN_NOTIFICATION_EMAILS`, and `MANAGER_NOTIFICATION_EMAILS` in the backend `.env`, comma-separated, duplicates automatically removed).

### Admin password resets
From the **Admin Dashboard → User Management** tab, an Admin can reset the password for *any* account — employee, HR, Manager, or another Admin — via the "Reset password" button next to each user. Two options:
- Leave the field blank and the system generates a random temporary password (e.g. `Vaap-7f3a2b91`).
- Or type a specific new password (minimum 6 characters) to set it directly.

Either way, the user is automatically emailed their new password from `no-reply@vaapenergy.com` so they can log back in (and should change it afterward). If SMTP isn't configured yet, the password is also shown directly in the modal so the Admin can share it manually. This is the same flow used to manage `ravisankar@vaapenergy.com` (HR) and `sravan.kumar@vaapenergy.com` (Admin) day-to-day — neither needs to go through "forgot password" since an Admin can reset for them directly.

### Self-service password change (everyone, including Admin)
Every logged-in user — employee, HR, Manager, or Admin — can change their own password from **My Profile** (click your name at the bottom of the sidebar, or go to `/profile`). The "Security" section there asks for the current password plus a new one (typed twice to confirm) and calls `POST /api/auth/change-password`. This is how an Admin like `sravan.kumar@vaapenergy.com` rotates their own password without needing another Admin to do it for them.

### Anonymous submissions
When an employee checks "Submit anonymously," the case is still linked to their account internally (so they can track it and get email confirmations), but the API redacts their name/department from every HR/Manager-facing response. Admins and the employee themself are the only ones who see the real identity.

### Setting up real email delivery
By default, emails just print to the backend console (handy for local dev). To send real emails, fill in `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASS` in the backend `.env`. A few options that work well at this scale:
- **Brevo** (free tier, 300 emails/day) — purpose-built for transactional app emails, recommended
- **Gmail SMTP** — works, but use an "App Password" (not your real password), and Gmail occasionally flags automated mail
- **Office 365 / Outlook** — if VAAP already has a Microsoft 365 subscription

---

## 3. Deploying to Azure (App Service + Cosmos DB for MongoDB — free tier)

This deploys the backend as an **Azure App Service** (Linux, Node.js) and the database on **Azure Cosmos DB for MongoDB (vCore or RU-based) free tier**. The frontend is built as static files and served either from the same App Service or from **Azure Static Web Apps** (also free tier) — both options are covered below.

> Azure currently offers one **free Cosmos DB account per subscription** (1000 RU/s + 25 GB on the RU-based API, or a free vCore tier depending on region/offer) and an **App Service Free/F1 plan** for light workloads. Check the current Azure free tier terms in the portal, since limits change over time.

### A. Create the Cosmos DB for MongoDB account
1. In the Azure Portal, search **Azure Cosmos DB** → **Create**.
2. Choose API: **Azure Cosmos DB for MongoDB**.
3. Pick the **Free Tier** option if offered for your subscription/region (one free account per subscription).
4. Once provisioned, go to **Connection String** in the left menu and copy it — it looks like:
   ```
   mongodb+srv://<user>:<password>@<cluster-name>.mongo.cosmos.azure.com/?ssl=true&retrywrites=false
   ```
5. Append your database name to the path, e.g. `.../vaap_grievance?ssl=true&retrywrites=false`. This full string is your `MONGO_URI`.

   **Note:** Cosmos DB's MongoDB API requires `retrywrites=false` in the connection string (Mongoose/MongoDB driver will otherwise error on writes) — this is already included in the connection string Azure gives you.

### B. Create the backend App Service
1. **Create a resource → Web App**.
2. Runtime stack: **Node 20 LTS**, Operating System: **Linux**, Pricing plan: **F1 (Free)** or **B1** if you need always-on/custom domains later (F1 sleeps after inactivity and has no SSH/SCM auto-deploy slots, fine for a demo/light internal tool).
3. After creation, go to **Configuration → Application settings** and add these (same keys as `backend/.env.example`):

   | Key | Value |
   |---|---|
   | `MONGO_URI` | the Cosmos DB connection string from step A |
   | `JWT_SECRET` | a long random string |
   | `JWT_EXPIRES_IN` | `7d` |
   | `ALLOWED_EMAIL_DOMAINS` | `vaapenergy.com` |
   | `CLIENT_URL` | your frontend URL (Static Web App or App Service URL) |
   | `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASS` | your SMTP provider (Brevo, Office 365, SendGrid, etc.) |
   | `EMAIL_FROM` | `"VAAP Energy Grievance Portal <no-reply@vaapenergy.com>"` |
   | `HR_NOTIFICATION_EMAILS` | comma-separated, e.g. `hr@vaapenergy.com` |
   | `ADMIN_NOTIFICATION_EMAILS` | comma-separated, e.g. `admin@vaapenergy.com` |
   | `MANAGER_NOTIFICATION_EMAILS` | comma-separated, e.g. `manager@vaapenergy.com` |
   | `WEBSITE_NODE_DEFAULT_VERSION` | `~20` |
   | `SCM_DO_BUILD_DURING_DEPLOYMENT` | `true` |

4. App Service automatically provides a `PORT` environment variable — `server.js` already reads `process.env.PORT`, no change needed.
5. **Startup command** (Configuration → General settings): `npm start`

### C. Deploy the backend code
Easiest path is **deploy from GitHub** via the **Deployment Center**:
1. Push this repo to GitHub.
2. In the App Service → **Deployment Center**, connect your GitHub repo/branch and set **App location** to `backend` (or use a GitHub Actions workflow scoped to the `backend/` folder).
3. Azure will build (`npm install`) and start (`npm start`) automatically on every push.

Or deploy via the Azure CLI from your machine:
```bash
az webapp up --name <your-app-name> --resource-group <your-rg> --runtime "NODE:20-lts" --sku F1
# then from inside backend/:
cd backend
zip -r ../backend.zip . -x "node_modules/*" "uploads/*"
az webapp deploy --resource-group <your-rg> --name <your-app-name> --src-path ../backend.zip --type zip
```

### D. Deploy the frontend (Azure Static Web Apps — free tier)
1. In `frontend/.env`, set `VITE_API_URL=https://<your-app-name>.azurewebsites.net/api`.
2. **Create a resource → Static Web App** → Free plan → connect the same GitHub repo.
3. Build configuration:
   - **App location:** `frontend`
   - **Output location:** `dist`
   - Azure auto-generates a GitHub Actions workflow that runs `npm install && npm run build` on every push.
4. Once deployed, go back to the backend App Service's `CLIENT_URL` setting and update it to the Static Web App's URL (e.g. `https://<name>.azurestaticapps.net`) so CORS allows it.

*(Alternative: skip Static Web Apps and serve the built frontend from the same App Service as static files behind Express — simpler single-service setup, but loses the free CDN/global edge that Static Web Apps gives you.)*

### E. File attachments on Azure
App Service's local filesystem (`backend/uploads`) is **not persistent** across restarts/scale-out on most plans. For production, swap the local `multer` disk storage for **Azure Blob Storage**:
- Install `@azure/storage-blob` and a multer Blob storage adapter (e.g. `multer-azure-blob-storage`), or upload manually in the controller after `multer.memoryStorage()`.
- Store the blob URL in `attachments[].filePath` instead of `/uploads/...`.
- This is the one piece of `backend/middleware/upload.js` you'll want to adjust before going fully production on Azure — the free tier works fine for testing without this change, but uploaded files may be lost when the app restarts or scales.

### F. Updating after future code changes
With GitHub-connected Deployment Center / Static Web Apps, just `git push` — both the backend and frontend redeploy automatically via their respective pipelines.

### Notes
- Cosmos DB for MongoDB free tier has RU/storage caps — fine for an internal grievance tool with light traffic, but monitor usage in the Cosmos DB **Metrics** blade.
- Set real `SMTP_*` credentials so the `no-reply@vaapenergy.com` notification emails (ticket confirmations, HR/Admin/Manager alerts, approval emails) actually send instead of just logging to console.
- The App Service **F1 Free** plan sleeps after ~20 minutes of inactivity (cold start on next request) and has a daily compute-minute cap — upgrade to **B1 (Basic)** if you need always-on behavior.
