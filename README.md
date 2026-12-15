# FolioCraft — Professional Portfolio SaaS

**InternID:** CIS1114

A clean, full-stack **Professional Portfolio SaaS** application built with React, Vite, Tailwind CSS, Node.js, Express, and MongoDB. Users can register, log in, manage their professional profile, skills, education, and projects in a private dashboard, and share their responsive portfolio through a unique public URL.

## Features

- **Landing Page**: Responsive home page with navigation bar, introduction, feature highlights, and clear calls to action.
- **Secure Authentication**: User registration, login, and logout using `bcryptjs` password hashing and JSON Web Tokens (JWT).
- **Dashboard**: Protected workspace to manage all portfolio sections with instant persistence in MongoDB.
- **Profile Management**: Edit full name, unique username, profile photo (URL or image upload), professional title, short bio, contact email, location, education history, and social media links.
- **Skills Management**: Add categorized skills (with duplicate prevention) and remove skills anytime.
- **Projects Management**: Add, edit, and delete projects with title, description, technologies used, and external project link.
- **Public Portfolio & Share URL**: Each user receives a unique public URL (`/u/:username`, also accessible by portfolio ID) that anyone can view without logging in, with a one-click copy link button.

## Technology Stack

- **Frontend**: React 18, Vite, React Router, Tailwind CSS, Lucide Icons
- **Backend**: Node.js, Express.js
- **Database**: MongoDB with Mongoose
- **Authentication**: JSON Web Tokens (`jsonwebtoken`) & `bcryptjs`

## Project Structure

```text
professional-portfolio-saas/
├── .gitignore
├── README.md
├── backend/
│   ├── .env.example
│   ├── package.json
│   ├── src/
│   │   ├── config/db.js
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── app.js
│   │   └── server.js
│   └── tests/api.test.js
└── frontend/
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── tailwind.config.js
    ├── vite.config.js
    └── src/
        ├── api/client.js
        ├── components/
        ├── context/
        ├── pages/
        ├── App.jsx
        └── main.jsx
```

## Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- [MongoDB](https://www.mongodb.com/) (local MongoDB Community Server or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster)

## Installation & Setup

### 1. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in `backend/` based on `backend/.env.example`:

```bash
cp .env.example .env
```

Update `backend/.env` with your MongoDB connection string and a strong JWT secret:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/portfolio-saas
JWT_SECRET=your_long_random_secret_key
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

### 2. Frontend Setup

Open a new terminal in the project root:

```bash
cd frontend
npm install
```

*(Optional)* Create `frontend/.env` from `frontend/.env.example` if your backend runs on a non-default URL:

```bash
cp .env.example .env
```

## Running the Application

1. **Start MongoDB** (if running locally, ensure your MongoDB service is active).
2. **Start the backend server** (from `backend/`):
   ```bash
   npm run dev
   ```
   The API will run at `http://localhost:5000`.

3. **Start the frontend development server** (from `frontend/`):
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173` in your browser.

## Running Tests & Build Verification

Run the backend API integration tests (uses `mongodb-memory-server` to test MongoDB persistence, auth, ownership isolation, and CRUD endpoints):

```bash
cd backend
npm test
```

Build the frontend for production:

```bash
cd frontend
npm run build
```

## API Overview

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Server health check |
| `POST` | `/api/auth/register` | Public | Register a new user & create portfolio |
| `POST` | `/api/auth/login` | Public | Authenticate user & return JWT |
| `GET` | `/api/auth/me` | Private | Get currently authenticated user |
| `GET` | `/api/portfolios/me` | Private | Get logged-in user's portfolio |
| `PUT` | `/api/portfolios/me/profile` | Private | Update profile, education & social links |
| `POST` | `/api/portfolios/me/skills` | Private | Add a skill |
| `DELETE` | `/api/portfolios/me/skills/:skillId` | Private | Delete a skill |
| `POST` | `/api/portfolios/me/projects` | Private | Add a project |
| `PUT` | `/api/portfolios/me/projects/:projectId` | Private | Update a project |
| `DELETE` | `/api/portfolios/me/projects/:projectId` | Private | Delete a project |
| `GET` | `/api/portfolios/public/:identifier` | Public | Fetch public portfolio by username or ID |
