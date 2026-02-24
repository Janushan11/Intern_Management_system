# Skill Nest – Internship Management System

A full-stack MERN web application that combines **Internship Portal + Job Board + Intern Diary + CV Builder** into one platform, making internship placement and monitoring digital and streamlined.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite, Tailwind CSS, React Router v6 |
| Backend | Node.js + Express |
| Database | MongoDB + Mongoose |
| Auth | JWT (access token) + bcryptjs |

## User Roles

- **Admin** – Manage users, view reports, approve blogs
- **Company/Employer** – Post internship/jobs, manage applicants
- **Student/Intern** – Browse jobs, take quizzes, submit diary, build CV, write blogs
- **Supervisor** – Approve diary entries, add weekly progress

## Features

### Admin Module
- Dashboard with metrics (user counts, active posts, diary stats)
- User management (approve/disable companies, supervisors, interns)
- Reports: applications, diary submissions, feedback ratings (CSV export)

### Company Module
- Register & login as company
- Create/edit/close internship or job posts with required skills
- View applicant list per post; accept/reject applicants

### Skill Assessment (Student)
- Domain-based quizzes stored in DB
- Instant score + weak area identification
- Rule-based learning recommendations

### Diary Management
- Intern: Submit daily diary entries, apply for leave, view calendar
- Supervisor: Approve/reject entries with comments, add weekly progress notes

### Feedback & Blog
- Post-internship feedback with 1–5 star rating
- Blog creation with admin approval workflow; like & comment

### CV Builder (Student)
- Multi-step form: Personal Info → Education → Skills/Experience → Projects/Certs
- 3 CV templates (Classic, Modern, Minimal)
- Live preview & print/download as PDF
- Saved to MongoDB

## Monorepo Structure

```
/
├── client/          # React + Vite frontend
│   ├── src/
│   │   ├── api/         # Axios instance
│   │   ├── context/     # AuthContext
│   │   ├── components/  # Layout, ProtectedRoute
│   │   └── pages/       # admin/, company/, student/, supervisor/, auth/
│   └── package.json
├── server/          # Node.js + Express backend
│   ├── src/
│   │   ├── config/      # DB connection
│   │   ├── controllers/ # Business logic
│   │   ├── middleware/  # Auth, validation
│   │   ├── models/      # Mongoose schemas
│   │   ├── routes/      # API routes
│   │   └── seed.js      # Sample data
│   └── package.json
└── README.md
```

## Setup

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)

### 1. Clone & install

```bash
# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### 2. Configure environment

```bash
cd server
cp .env.example .env
# Edit .env and set MONGO_URI and JWT_SECRET
```

### 3. Seed sample data (optional)

```bash
cd server
npm run seed
```

This creates sample users with these credentials:

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@skillnest.com | Admin@123 |
| Company | techcorp@skillnest.com | Company@123 |
| Company | webdev@skillnest.com | Company@123 |
| Student | alice@skillnest.com | Student@123 |
| Student | bob@skillnest.com | Student@123 |
| Student | carol@skillnest.com | Student@123 |
| Supervisor | sup1@skillnest.com | Super@123 |
| Supervisor | sup2@skillnest.com | Super@123 |

### 4. Run the application

```bash
# Terminal 1 – Start backend (http://localhost:5000)
cd server
npm run dev

# Terminal 2 – Start frontend (http://localhost:5173)
cd client
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/login | Login |
| GET | /api/auth/me | Current user (protected) |
| GET | /api/admin/dashboard | Dashboard metrics |
| GET | /api/admin/users | List all users |
| PUT | /api/admin/users/:id/approve | Approve user |
| GET | /api/admin/reports/applications | Applications report |
| POST | /api/jobs | Create job post |
| GET | /api/jobs | List open jobs |
| POST | /api/jobs/:id/apply | Student applies |
| POST | /api/quiz | Create quiz (admin) |
| POST | /api/quiz/:id/attempt | Submit quiz attempt |
| POST | /api/diary | Submit diary entry |
| PUT | /api/diary/:id/approve | Supervisor approve/reject |
| POST | /api/feedback | Submit feedback |
| POST | /api/blog | Create blog post |
| POST | /api/cv | Save CV |
| GET | /api/cv/me | Get my CV |
