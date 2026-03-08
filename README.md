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
2. Setup Backend:
   ```bash
   cd server
   npm install
   npm run dev
   ```
3. Setup Frontend:
   ```bash
   cd client
   npm install
   npm run dev
   ```

## Technologies Used

- **Frontend**: React, Vite, React Router, Axios, Tailwind CSS (optional).
- **Backend**: Node.js, Express.js.
- **Database**: MongoDB (Mongoose).
- **Security**: JWT, Bcrypt.js.
