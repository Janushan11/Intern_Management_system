# Skill Nest - MERN Application

Skill Nest is a comprehensive internship management platform built using the MERN stack (MongoDB, Express, React, Node.js).

## Project Structure

```text
skill-nest/
│
├── client/        (Frontend - React + Vite)
├── server/        (Backend - Node + Express)
└── README.md
```

## Frontend Architecture (client/)

- **assets/**: Images, icons, and static files.
- **components/**: Reusable UI components (Common, Intern, Supervisor, Admin, Blog).
- **pages/**: Main screens (Login, Dashboard, Job Portal, etc.).
- **context/**: Global state management.
- **services/**: API communication logic.
- **utils/**: Helper functions and constants.
- **routes/**: Application routing configuration.

## Backend Architecture (server/)

- **config/**: Database and environment configuration.
- **controllers/**: Business logic layer.
- **models/**: MongoDB schema definitions.
- **routes/**: REST API endpoint definitions.
- **middleware/**: Auth, authorization, and error handling.
- **utils/**: Helper functions (token generation, etc.).

## Getting Started

### Prerequisites

- Node.js (v14+)
- MongoDB

### Installation

1. Clone the repository.
2. Configure backend environment:
   ```bash
   # macOS/Linux
   cp server/.env.example server/.env
   # Windows (CMD)
   copy server\.env.example server\.env
   ```
3. Edit `server/.env` and set your own values:
   ```env
   MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/<database-name>?retryWrites=true&w=majority
   JWT_SECRET=replace_with_a_long_random_secret
   CLIENT_URL=http://localhost:5173
   ```
4. Install & run backend:
   ```bash
   cd server
   npm install
   npm run dev
   ```
5. Configure frontend environment:
   ```bash
   # macOS/Linux
   cp client/.env.example client/.env
   # Windows (CMD)
   copy client\.env.example client\.env
   ```
6. Install & run frontend:
   ```bash
   cd client
   npm install
   npm run dev
   ```

### MongoDB / Mongoose Connection

The backend connects to MongoDB through Mongoose in [server/config/db.js](server/config/db.js). Set `MONGODB_URI` in `server/.env` to either:

- A MongoDB Atlas connection string
- A local MongoDB string such as `mongodb://127.0.0.1:27017/skillnest`

If Atlas SRV DNS lookup fails on a shared network, you can also set `MONGODB_DIRECT_URI` in `server/.env` as a fallback replica-set connection string.

## Technologies Used

- **Frontend**: React, Vite, React Router, Axios, Tailwind CSS (optional).
- **Backend**: Node.js, Express.js.
- **Database**: MongoDB (Mongoose).
- **Security**: JWT, Bcrypt.js.

## Playwright E2E Testing

The end-to-end suite lives under the dedicated `playwright/` folder:

```text
playwright/
├── playwright.config.js
├── .env.playwright.example
├── fixtures/
├── pages/
├── tests/
└── utils/
```

### Install Playwright

1. Install dependencies from the project root:
   ```bash
   npm install
   ```
2. Install the Playwright browser binaries:
   ```bash
   npx playwright install
   ```
3. Copy the sample env file into the `playwright/` folder and adjust the test credentials if your seeded users differ:
   ```bash
   copy playwright\.env.playwright.example playwright\.env.playwright
   ```

### Required Environment Variables

The Playwright suite reads values from `playwright/.env.playwright` or the shell environment:

- `PW_BASE_URL`
- `PW_INTERN_EMAIL`
- `PW_INTERN_PASSWORD`
- `PW_SUPERVISOR_EMAIL`
- `PW_SUPERVISOR_PASSWORD`
- `PW_HR_EMAIL`
- `PW_HR_PASSWORD`
- `PW_ADMIN_EMAIL`
- `PW_ADMIN_PASSWORD`

The defaults in `playwright/.env.playwright.example` match the seeded accounts in `server/seed/defaultUsers.js`.

### Run The Suite

- Run the full suite:
  ```bash
  npm run test:e2e
  ```
- Run the suite in headed mode:
  ```bash
  npm run test:e2e:headed
  ```
- Open the Playwright UI runner:
  ```bash
  npm run test:e2e:ui
  ```
- Debug a test interactively:
  ```bash
  npm run test:e2e:debug
  ```
- Open the HTML report after a run:
  ```bash
  npm run test:e2e:report
  ```

### Run A Single Spec

```bash
npx playwright test -c playwright/playwright.config.js playwright/tests/e2e/intern.spec.js
```

You can also target one test by name:

```bash
npx playwright test -c playwright/playwright.config.js playwright/tests/auth/auth.spec.js --grep "valid login for admin"
```

### How Auth State Works

- `playwright/tests/auth.setup.js` logs in through the real UI for `intern`, `supervisor`, `hr`, and `admin`.
- Storage state files are written to `playwright/.auth/`.
- The role-based specs reuse those saved sessions with `storageState`, which keeps tests faster and avoids repeating login inside every workflow test.
- Public smoke and authentication tests still run without reused auth so the sign-in flow is covered directly.
